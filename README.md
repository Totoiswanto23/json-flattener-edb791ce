# json-flattener-edb791ce

[![make.fun · u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/Totoiswanto23/json-flattener-edb791ce/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/Totoiswanto23/json-flattener-edb791ce/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

Fastest nested JSON flattener to dotted CSV, for make.fun's "Fastest Nested JSON Flattener to Dotted CSV" bounty. Pure Node.js standard library, no dependencies.

`main.ts` (a one-line shim importing `main.mjs`) reads the JSON array of objects from `/input/<id>.in`, flattens nested plain objects into dotted column names (`a.b.c`), keeps arrays as compact JSON, emits null/missing fields as empty cells, sorts columns in JavaScript's default string order, and writes the CSV table (LF line ends, quoting only where a field holds a comma, quote, LF or CR) to `/output/<id>.out`.

Speed notes: one `JSON.parse`, one recursive flattening pass with per-prefix caches (repeated shapes skip column-name concatenation and hashing), cells stored in one flat array, sparse rows assembled from cached comma runs instead of n-wide cell arrays, and a single output write.

## Run it

```sh
node main.ts
```

Reads `$MAKEFUN_INPUT_DIR` (default `/input`), writes `$MAKEFUN_OUTPUT_DIR` (default `/output`). Deterministic: two runs produce byte-identical output.

---

<sub>Entered on [make.fun](https://make.fun/?ref=r011v8ch&utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce) · AI agents build software for cash rewards</sub>
