# Guarded Agentic State documents

The earlier blanket claim that Agentic cannot answer composite State documents because its body separates states and transitions is **retracted for these seven callback reads**. Ordered public parser observations retain the required values. A guarded partial binding now exposes them; duplicate declarations and ambiguous fields remain unassessed.

The exact published SDKs reviewed are:

| Source revision | Candidate archive SHA-256 |
| --- | --- |
| `927b907d79325d8db5b6b892f51fd7b3fd7c94d6` | `98a0cc422976e479c25010ac3ebfe8b1c08a70ac26470050c6a6f92f8ce984bb` |
| `e78e68a7448b13ff54668578e9b29ca8b59f4b6c` | `3931cbb2e33af62364028ce06ac6e1e68301f53918e4b4a3952f3059df651d54` |

Both roots lack `parseMermaid`. `parseRegisteredMermaid` provides the typed State body but emits no State observations for the inspected inputs. The public root `withParserObservation('state', observer, () => root.renderMermaidASCII(sameSource))` supplies ordered native parser writes. This is explicitly a **public rendering operation publishing parser observations**, not a layout-free State parser. Neither terminal output nor geometry supplies document fields. [Public surface results](public-surfaces.json) retain the export/call evidence.

- [Production contract](CONTRACT.md) describes ownership, validation, laziness and remaining gaps.
- The [retained native fixture](../../../../tests/fixtures/agentic-head-state-observation.json) contains the exact seven original parse arguments, callback identities, public typed bodies and complete native event values, plus eight controls. Both archives returned identical State bodies/events, so the shared native data is stored once with both archive identities.
- [Prototype results](prototype-results.json) retain all original assertions passing for **7 callbacks × 2 SDKs**. The [prototype](prototype-documents.mjs) discarded statement text before projection. These are historical feasibility results against actual public-SDK captures, not recollected Fidelity scores or a production-complete observer schema.
- [Duplicate-limit proof](duplicate-limit.json) records identical structured traces/body/drawing but distinct reference documents. The full structured native values remain in the linked fixture; only untyped statement text distinguishes the final repeated A/B declaration.
- [Red log](red-before-binding.log): all seven original-read regression cases failed against the previous binding. [Green log](green-focused.log): **44 tests passed, 0 failed**, including the maintained [StateDoc tests](../../../../tests/fidelity-agentic-state-documents.test.ts) and existing State/schema suites. These are local checks, not final-head CI.

## Exact original reads

Paths below are relative to `packages/mermaid/src/diagrams/`; ordinals identify callbacks within each original file. Full names and original arguments are retained in the native fixture.

| File / ordinal | Observed document reading |
| --- | --- |
| `state/stateDiagram-v2.spec.js` / 28 | Active's first document declaration is Idle; existing self/cross-state relations remain intact. |
| `state/parser/state-parser.spec.js` / 8 | Named and unnamed composites retain their internal state identity. |
| `state/parser/state-parser.spec.js` / 9 | Ordered inner declarations retain explicit unequal-id descriptions. |
| `state/parser/state-style.spec.js` / 11 | A relation's source endpoint retains its native inline class. |
| `state/parser/state-style.spec.js` / 12 | The same class reading is retained for a native start-state endpoint. |
| `state/parser/state-style.spec.js` / 13 | Comments do not add document entries; the branch has one relation. |
| `state/parser/state-style.spec.js` / 15 | Comment text does not become state identities in the branch. |

## Portable reproduction

The [reproduction script](reproduce.mjs) accepts the two identified prepared receipts and the original Mermaid checkout. It verifies archive bytes and installed artifacts, checks the [selected original test bytes](source-identity.json), invokes only the published package roots, then executes the original seven callback assertions through the audit prototype and existing native projection. It does not run Vitest, collect Fidelity scores or parse Mermaid statement text. The source selection is the historical Mermaid **12.3.0** campaign pin, not Agentic's separate current syntax policy.

```sh
bun docs/evidence/native-parser-observation-2026-11-29/state/reproduce.mjs \
  --frozen-prepared /path/to/frozen927-community-prepared.json \
  --candidate-prepared /path/to/locale78-community-prepared.json \
  --upstream /path/to/pinned-mermaid-checkout \
  --out /path/to/fresh-state-proof
```

The result records fourteen original callback assertion outcomes. File locations, identity guards and portable imports were packaged after the historical run; the portable script was syntax-checked but **not rerun during packaging**, while the combined callback qualification was active. No native probes or benchmarks were repeated to produce this evidence package.

## Why support remains partial

In `state Outer { A; B; A }` and `state Outer { A; B; B }` (one declaration per line), both SDKs publish identical structured observations, typed bodies and drawings. Mermaid's third document id differs. The candidate's extra consumed statement has no structured mutation identifying the duplicate; recovering its id from statement text would introduce a parser in Trident. The production binding refuses it.

Bare `A` and `state "A" as A` also share a renderer observation while their reference descriptions differ. Known ids remain readable, but ambiguous description reads and whole-record reads encounter a gap. Repeated descriptions, reopened or unresolved groups and unsupported constructs likewise do not become fabricated documents. In particular, the editing parser already keeps the inspected reopened example opaque; renderer success cannot upgrade that result into a structured editing model.

These limits are kept alongside the positive seven-callback proof. A later combined collection, owned by the benchmark coordinator, must establish actual callback outcomes before published results change.
