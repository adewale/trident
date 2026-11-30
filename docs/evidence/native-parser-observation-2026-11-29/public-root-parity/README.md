# Public root / lean parser parity

**Zero differences across 2,730 comparisons** of the two verified Agentic 0.5.7 packages below. Each package compares public root `./dist/index.js` against public lean `./dist/agent-core.js`.

| Method | Comparisons per package |
|---|---:|
| `parseRegisteredMermaid` | 1,087 |
| `parseClassDiagram` | 43 |
| `parseSequenceDiagram` | 130 |
| `parseErDiagram` | 69 |
| `parseUsecaseModel` | 24 |
| `parseAgentflowModel` | 12 |

The registered parser covers every occurrence in [community-corpus.json](../../../../corpus/community-corpus.json): six core plus 1,081 workloads, 1,084 distinct sources, 33 families. Each strict parser covers every occurrence declared as its family. Both entries return the same 1,086 `ok:true` results, including preserved representations, and one identical `ok:false` result: `authored:directionless-graph` (flowchart). All strict calls return matching models. No call throws.

## Identity and comparison

| Label | Source revision | Verified archive SHA-256 |
|---|---|---|
| frozen927 | `927b907d79325d8db5b6b892f51fd7b3fd7c94d6` | `98a0cc422976e479c25010ac3ebfe8b1c08a70ac26470050c6a6f92f8ce984bb` |
| locale78 | `e78e68a7448b13ff54668578e9b29ca8b59f4b6c` | `3931cbb2e33af62364028ce06ac6e1e68301f53918e4b4a3952f3059df651d54` |

The recorded run verifies the provided artifact and installed package closure before importing either public entry; it also independently hashes the archive. Exact own keys/order and values are compared, retaining Maps, Sets, explicit undefined, array holes and special numeric values. Six encoding controls ensure those distinctions cannot collapse. No model functions, accessors, symbols or cycles occurred. Error stacks and object prototype identity are excluded; native exception-path parity is unproved because this population throws no exceptions.

[summary.json](summary.json) records corpus identity, verified package closure identities and counts. The compressed [frozen927](frozen927.json.gz) and [locale78](locale78.json.gz) records retain every occurrence id/family/method, status, paired snapshot hashes and any full differences (none). This establishes data parity for these sources/packages, not all inputs, future packages, rendering, observer streams or performance.

## Reproduce

From this repository, with Bun and the two exact packages already prepared:

```sh
bun docs/evidence/native-parser-observation-2026-11-29/public-root-parity/probe.ts \
  --frozen-prepared /path/to/frozen927-community-prepared.json \
  --candidate-prepared /path/to/locale78-community-prepared.json \
  --out /path/to/new-parity-output
```

The portable probe requires a fresh output directory and the retained archive/revision identities. It uses public package export entries and repository-relative corpus/helpers; prepared receipts supply installation/archive locations. No source checkout is imported. Raw snapshots are stored only for differences; complete paired hashes are retained for every comparison. Corpus files, benchmark definitions and tracked runner files are unchanged.
