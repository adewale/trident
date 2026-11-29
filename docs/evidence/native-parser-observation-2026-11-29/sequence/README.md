# Native sequence ignored-statement evidence

The existing public root observer identifies statements the candidate's **successful strict** `parseSequenceDiagram` consumes without a semantic value. Classification is published only after that same strict call returns. A malformed unknown statement can emit `unrecognized` before throwing; the incomplete observation must not escape as successful native data. Lenient `parseRegisteredMermaid(...).ok` alone is insufficient.

The view associates complete native raw witness text with native opaque records, checking recursive occurrence counts. It does not infer a comment grammar, reinterpret normalized coordinates as physical source positions or use equality of render models to discard opaque controls. Native autonumber/title/properties/box kinds remain distinct. Typed notes, activations, messages and nested fragments preserve their native order.

The [unit fixture](../../../../tests/fixtures/agentic-head-sequence-observations.json) retains actual public replies/observations for the original three hash-comment inputs and adversarial controls. The [regression tests](../../../../tests/fidelity-agentic-sequence-observation.test.ts) cover successful strict classification, controls, refusals, duplicate/missing/mutating witnesses and nested event ordering.

## Independent isolated proof

The original three pinned getter assertions were run against **both actual SDK artifacts** using isolated baseline/current Trident dependency closures. Baseline `71fe438` fails all six artifact checks with the empty-block/one-message ambiguity; the reviewed current closure passes all six. These are three distinct callbacks checked twice, not six distinct upstream tests.

- [Baseline results](baseline71-callback-proof.json) and [red log](baseline71-red.log).
- [Current results](current-callback-proof.json) and [green log](current-green.log).
- [Isolated regression run](isolated-tests-green.log): **23 tests, 175 assertions, zero failures**.
- [Source closure manifests](baseline71-sources.json), [current closure](current-sources.json) and [reviewed file hashes](reviewed-files.json) identify exactly what was exercised.
- [summary.json](summary.json) records artifact identities and evidence/fixture digests.

The loop list is `[5,10,6,11]`; both opt lists are `[5,15,6,16]`. The exact original assertions read the fragment label `-:<>,`, or an empty opt label and the following message text. This is a targeted original-assertion reproduction, not a full pinned Fidelity campaign.

[Independent negative transport controls](guard-review.json) show that missing, duplicate, malformed or mutating ignored witnesses do not authorize skipping. A transport truncated to retain only a genuine ignored witness remains accepted: this classifier is **not a whole-trace completeness validator**. Its trust boundary is the synchronous successful strict factory plus the genuine native witness and separately returned complete typed body. It does not infer unrelated omitted events. External/persisted carriers would require their own integrity/completeness contract; no incorrect result from the reviewed factory was demonstrated.

For reproduction, use separate baseline/current view directories and the two prepared SDK artifacts with [reproduce.mjs](reproduce.mjs). Its baseline process intentionally exits nonzero when the three original assertions remain unassessed. The portable adapter was packaged without rerunning parsers or benchmarks. No candidate features or private parser exports are required.
