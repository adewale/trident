# Parser gaps and publication ownership — 30 November 2026

Trident measures existing public interfaces. [Agentic Mermaid PR #634](https://github.com/adewale/agentic-mermaid/pull/634) is closed without merging: no independent product requirement justified adding parser APIs for this benchmark. Trident no longer dispatches to its proposed `parseRailroad`, consumes its `consumeCurveEntry` events, or admits its candidate archive as reviewed.

## What belongs in the comparison

Published releases form the release comparison. The exact unmodified upstream source artifact `9069a4a54702e2a6e22d24f622bd7fc567eccaf2` is a separately identified HEAD measurement, not a published release. Its archive SHA-256 is `69334b2ab5c432658546a161d81e0a5e4017812b7c49439c49cac7b5710a5985`. HEAD denotes this frozen revision, not an automatically advancing branch.

The local compatibility branch and closed SDK candidate belong only to the [historical experimental appendix](parser-api-experiment-2026-11-30.md). Their outputs cannot stand in for upstream or improve the normal comparison's headline. The previous all-project measurements and their immutable evidence remain dated observations; this cleanup recollects the affected upstream implementation and its reference.

Existing public native observations remain valid adapter inputs under the same rules for every project: no source-language reconstruction, invented defaults, output-text decoding, or requirement that upstream expose a new API. Missing access remains explicit. Corpus admission, original assertions and scoring definitions are unchanged.

## Semantic equivalence of callback presence

The existing public `collectActionRecords` API establishes a declared callback's semantic class target. Its `executable:false` flag does not establish execution. The pinned Mermaid `classDb.setClickEvent` sets `haveCallback = true` after calling `setClickFunc`; `setClickFunc` can return early when security is not `loose`. Thus the original ordinal-26 assertion reads declaration presence independently of executable registration. The narrow presence adapter is retained. It does not claim callable payloads, clickable styling, or event binding. [Native action fixtures and controls](../tests/fidelity-agentic-class-actions.test.ts) cover no action, links, separate targets, duplicates and malformed identities.

The released 0.5.6 class-style correction also remains: public renderer parser observations supply native style order. One formerly unknown callback passes and the other fails its original assertion because that release replaces class membership. The adapter preserves that failure. [Native evidence](evidence/parser-gap-closure-2026-11-29/stable-class/README.md).

## A consistent evidence standard

The fresh native review confirms 81 remaining absence callbacks for upstream. It leaves 26 Agentflow diagnostic/lifecycle reads and three Sequence implicit-wrap reads unconfirmed. A missing body field does not prove that every public API lacks the behavior; authored wrap flags do not establish Mermaid's external default. The four Railroad header cases and three keyed Radar entry cases also remain unassessed without #634. There is no benchmark obligation to add APIs for them.

The same diagnostic/wrap retractions now apply to older frozen `927b907` and local `e78e68a` artifacts, supported by the retained native-equivalence review. [Exact scoped corrections](evidence/fidelity-model-concept-disproof-2026-11-30-agentic-consistency.json) override inherited confirmations without awarding passes. Historical reports preserve their old counts; differences in review confidence are not SDK regressions.

The 137 retained assertion/native failures remain failures. Their [triage](evidence/parser-gap-closure-2026-11-29/failure-triage/README.md) identifies 70 diagnostic-format differences, 48 documented/native-contract differences, ten grammar-versus-semantic contract mismatches, eight unresolved choices and one confirmed ER empty-identity SVG defect. Triage does not change the score.

## Generic Trident repairs

The PR retains release updates and independently qualified adapters for other implementations, obsolete managed-output removal, process/cache safety, and publication ownership fixes. Regeneration writes the wholly generated [facts page](current-benchmark-facts.md); it never reads, rewrites or deletes human documents. [Separate-process schedules and the original NoLostEdit property](evidence/fact-publication-ownership-2026-11-29/README.md) verify this boundary. Historical release result pointers remain unchanged.

## Validation

The fresh run collected all 352 selected files for unmodified upstream and a new reference. The reference has 7,364 expanded callbacks, with the same names and qualifications as the prior full campaign. On its frozen 3,327-key scored population:

| Artifact | Pass | Failure | Verified refusal | Confirmed absence | Unassessed |
|---|---:|---:|---:|---:|---:|
| Unmodified upstream `9069a4a5` | 2,957 | 137 | 116 | 81 | 36 |

Every scored raw and classified disposition matches the earlier upstream row; no prior raw pass is lost across the full affected workload. The original 180-key set remains 139 passes, five failures, six confirmed absences and 30 unassessed. Its 84 binding cases remain 80 passes and four failures. No result from the closed experiment supplies these counts.

[Portable evidence and independent recount](evidence/fidelity-principled-2026-11-30/README.md) bind worker `9c9034b297ef63c8d071aacb97834be9691ee7a1`, control `58477ed9637d18144736b50bb0c49d2c96931dda45ff50c797d05e3ca3e30285`, exact reviews and the unchanged key SHA-256 `74aa5d6f1373635c053228b184245004444c55b5193fd6a5b8317deca28b0f8d`. The offline Python recount reproduces every classification and checks both complete reference rows. This is an affected-implementation recheck, not a recollection of the other projects.

Local validation passes 82 focused tests / 840 assertions, canonical typecheck, lint and snapshot verification. Exact-head CI is tracked on [Trident PR #106](https://github.com/adewale/trident/pull/106/checks). Earlier Drawing and speed measurements retain their original campaign identity; this cleanup does not remeasure them.
