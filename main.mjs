// Fastest nested JSON flattener to dotted CSV: one parse, one flattening
// pass with per-prefix caches, sparse-row assembly, one output write.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(inDir).find((f) => f.endsWith('.in'));
const rows = JSON.parse(readFileSync(inDir + '/' + name, 'utf8'));

// CSV-quote a string cell/header only when it holds , " LF or CR; double inner quotes.
function esc(s) {
  if (s.indexOf('"') >= 0) return '"' + s.replace(/"/g, '""') + '"';
  if (s.indexOf(',') >= 0 || s.indexOf('\n') >= 0 || s.indexOf('\r') >= 0) return '"' + s + '"';
  return s;
}

// Column registry: full dotted name -> discovery index.
const colIdx = Object.create(null);
const cols = [];
// Per-prefix caches so repeated shapes skip string concatenation + hashing:
// colCache[prefix][key] = column index, childCache[prefix][key] = child prefix.
const colCache = Object.create(null);
const childCache = Object.create(null);
colCache[''] = Object.create(null);
childCache[''] = Object.create(null);

// Flattened cells for all rows: flat = [colIndex, cell, colIndex, cell, ...],
// starts[i]..starts[i+1] is row i's slice.
const flat = [];
const starts = new Array(rows.length + 1);

function walk(o, prefix) {
  const cd = colCache[prefix];
  const chd = childCache[prefix];
  for (const k in o) {
    const v = o[k];
    const t = typeof v;
    if (t === 'object' && v !== null && !Array.isArray(v)) {
      let cp = chd[k];
      if (cp === undefined) {
        cp = prefix + k + '.';
        chd[k] = cp;
        if (colCache[cp] === undefined) {
          colCache[cp] = Object.create(null);
          childCache[cp] = Object.create(null);
        }
      }
      walk(v, cp);
    } else {
      let idx = cd[k];
      if (idx === undefined) {
        const col = prefix + k;
        idx = colIdx[col];
        if (idx === undefined) {
          idx = cols.length;
          colIdx[col] = idx;
          cols.push(col);
        }
        cd[k] = idx;
      }
      let cell;
      if (t === 'string') {
        cell = esc(v);
      } else if (v === null) {
        cell = '';
      } else if (t === 'object') {
        // Array: compact JSON; it can only need quoting for ',' or '"'.
        const s = JSON.stringify(v);
        if (s.indexOf('"') >= 0) cell = '"' + s.replace(/"/g, '""') + '"';
        else if (s.indexOf(',') >= 0) cell = '"' + s + '"';
        else cell = s;
      } else {
        cell = '' + v; // number / boolean, same text as JSON.stringify
      }
      flat.push(idx, cell);
    }
  }
}

for (let i = 0; i < rows.length; i++) {
  starts[i] = flat.length;
  walk(rows[i], '');
}
starts[rows.length] = flat.length;

// Header order: JavaScript default string sort (UTF-16 code units).
const sorted = cols.slice().sort();
const n = cols.length;
const pos = new Array(n); // discovery index -> header position
for (let j = 0; j < n; j++) pos[colIdx[sorted[j]]] = j;

const lines = new Array(rows.length + 1);
const head = new Array(n);
for (let j = 0; j < n; j++) head[j] = esc(sorted[j]);
lines[0] = head.join(',');

const commas = ['', ','];
for (let i = 0; i < rows.length; i++) {
  const s = starts[i];
  const e = starts[i + 1];
  const k = (e - s) >> 1;
  if (n > 16 && k * 4 < n) {
    // Sparse row: insertion-sort the present cells by header position and
    // join them with cached comma runs instead of building an n-wide array.
    const ps = new Array(k);
    const cs = new Array(k);
    for (let p = s, q = 0; p < e; p += 2, q++) {
      const pp = pos[flat[p]];
      const cc = flat[p + 1];
      let j = q - 1;
      while (j >= 0 && ps[j] > pp) {
        ps[j + 1] = ps[j];
        cs[j + 1] = cs[j];
        j--;
      }
      ps[j + 1] = pp;
      cs[j + 1] = cc;
    }
    let line = '';
    let prev = 0;
    for (let q = 0; q < k; q++) {
      const gap = ps[q] - prev;
      line += (commas[gap] ?? (commas[gap] = ','.repeat(gap))) + cs[q];
      prev = ps[q];
    }
    const tail = k ? n - 1 - prev : n - 1;
    line += commas[tail] ?? (commas[tail] = ','.repeat(tail));
    lines[i + 1] = line;
  } else {
    const cells = new Array(n);
    for (let p = s; p < e; p += 2) cells[pos[flat[p]]] = flat[p + 1];
    lines[i + 1] = cells.join(',');
  }
}

writeFileSync(outDir + '/' + name.slice(0, -3) + '.out', lines.join('\n') + '\n');
