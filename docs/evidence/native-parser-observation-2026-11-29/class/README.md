# Native class definition/assignment order

The strict public root `withParserObservation('class', observer, () => parseClassDiagram(source))` supplies the same parsed model and its native classified statements/mutation snapshots. The view translates those snapshots; it does not lex statement text, parse authored CSS or import private parser code.

Native definitions carry `{name, props}`; declarations and ordinary assignments retain class snapshots. The `cssClass` fast path does not emit its own assignment mutation. Final native membership is therefore used only when the native statement phase proves that every membership-changing statement precedes all definitions. An unobserved assignment interleaved with definitions remains a binding gap. Class populations/fields and merged definitions must agree with the returned native model; missing/malformed carriers, unknown kinds, inconsistent bodies and unresolved style/grouping boundaries fail closed as gaps.

The [actual unit fixture](../../../../tests/fixtures/agentic-class-observation-models.json) retains eight public-parser inputs for **both** frozen `927b907` and local compatibility `e78e68a`, including the exact two class callbacks. The [owning regression file](../../../../tests/fidelity-agentic-class-observation.test.ts) covers ordered definitions, before/after assignment, repeated definitions, inline styles, explicit assignments and class members. Negative controls retain incomplete, duplicate, mismatched and ambiguous observations as gaps. Product source contracts are `src/class/parser.ts`, `src/class/types.ts` and `src/shared/parser-observation.ts` at the recorded Agentic revisions.

Recorded red/green evidence:

- [red.log](red.log): six focused tests fail before the view change.
- [green-related.log](green-related.log): 66 related tests pass across five files; [initial boundary run](green-initial.log): 24 pass.
- [typecheck](typecheck.log) and [lint](lint.log) pass.
- [summary.json](summary.json) records artifact identities, scope and evidence/fixture digests.

These are native-capture regression proofs, not a claim that final pinned callback results follow from fixture tests. The combined worker collection is reported separately. Published 0.5.6 lacks the strict public `parseClassDiagram` export and uses an older editing-model path. That does not establish absence across its other public surfaces. These proofs qualify the strict model/observer path on the two recorded 0.5.7 artifacts; a missing carrier on that eligible strict path is a Trident binding gap.

For an isolated reproduction, place baseline `71fe438` and current Trident view closures in separate directories, retain the two prepared SDK artifacts, and use [reproduce.mjs](reproduce.mjs) with the arguments shown in its usage. It calls only public SDK exports and the selected view closures. This portable adapter of the evidence procedure was packaged without rerunning parsers or benchmarks.
