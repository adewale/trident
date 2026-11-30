> Historical experiment, superseded by the [unmodified-upstream comparison](parser-gap-closure-2026-11-30.md). SDK PR #634 was closed without merging. Its candidate-only adapter paths and artifact admission have been removed. The 12 extra passes below describe a locally modified product, not upstream capability or a benchmark requirement. Older absence classifications below retain their original review scope; current review retracts the same overbroad claims consistently across the reviewed 0.5.7 source artifacts. Evidence bundles remain immutable.

# Parser gaps and publication ownership — 30 November 2026

This continues the [completed native-observation campaign](agentic-mermaid-follow-up-2026-11-29.md). Historical release measurements remain unchanged. The new Agentic SDK candidate is [PR #634](https://github.com/adewale/agentic-mermaid/pull/634), based on a newer upstream commit; it is not a published release or the older local compatibility branch.

## Native SDK changes

Radar now emits a typed `consumeCurveEntry` event after numeric decoding and before first-value-wins normalization. It preserves duplicate keyed entries and their input order. Trident reads those native fields and projects axis references without parsing statement text or the opaque pending-curve expression. Older packages still cannot supply duplicate multiplicity.

Root and `agent/core` export strict `parseRailroad(source, notation?)`. Default calls require a diagram header; explicit notation selects IR, EBNF, ABNF or PEG and accepts fragments through the same native grammar. This matters for the four former missing-header callbacks: their fragments are valid, but the original headed-parser contract must reject them. Trident supplies the exact original source and one argument. It does not prepend headers or supply a notation to manufacture the expected result. Automatic selection skips hidden YAML/comments using the native token tables.

The package checks cover 24 root/core Railroad cases, Radar duplicates/order, misleading headers and a bare-package TypeScript consumer. The SDK's 169 focused tests pass. Its separate shared-grammar qualification covers 103 overlapping tests. [Installed package evidence](evidence/parser-gap-closure-2026-11-29/sdk-public-api/README.md).

## Released class behavior and public action metadata

The two additional 0.5.6 class-style gaps are assessed through a lazy public renderer parser observation. Ordinal 8 passes; ordinal 9 fails the original assertion because released 0.5.6 replaces `pink` membership with `bold`. HEAD accumulates memberships. The adapter preserves the actual release result rather than adding the missing fill. [Exact native proof](evidence/parser-gap-closure-2026-11-29/stable-class/README.md).

Review also found typed callback-presence metadata in the public `collectActionRecords` API. Its records can establish a callback's target and presence while still declaring `executable: false`. That distinction supports a narrow `haveCallback` read; it does not supply a callable function, execute callbacks, or change link/security behavior. The exact generic-class callback is `packages/mermaid/src/diagrams/class/classDiagram.spec.ts`, ordinal 26. It passes on all four 0.5.7 archives through their existing public metadata. Released 0.5.6 preserves that exact input as an opaque body; action records do not manufacture missing typed class identities.

## Full Fidelity results

The fresh collection covers all 352 selected files for the 24 applicable rows (the reference and 23 candidates), plus four additional Agentic variants under the same full control. Three private-parser renderers remain not applicable. The reference has 7,364 expanded callbacks: 7,346 pass, zero fail and 18 are skipped/pending. The scored population remains exactly **3,327 keys**, SHA-256 `74aa5d6f1373635c053228b184245004444c55b5193fd6a5b8317deca28b0f8d`.

| Agentic artifact | Pass | Assertion/native failure | Verified refusal | Confirmed absence | Unassessed |
|---|---:|---:|---:|---:|---:|
| Published 0.5.6 | 2,336 | 110 | 708 | 166 | 7 |
| Frozen HEAD `927b907` | 2,957 | 137 | 116 | 110 | 7 |
| Local compatibility `e78e68a` | 2,957 | 137 | 116 | 110 | 7 |
| New upstream base `9069a4a5` | 2,957 | 137 | 116 | 81 | 36 |
| SDK PR #634 candidate `a651db1b` | **2,969** | 137 | 111 | 81 | **29** |

The candidate gains **12 passes with zero lost base passes**: nine Railroad error-handling callbacks and three Radar entry callbacks. Seven move from unknown to passed; five move from verified refusal to passed because the public strict parser now reports the native syntax error that the original assertion expects. These are improved parser access and diagnostics, not twelve newly implemented grammar features.

| Target | Original pinned file | Expanded ordinals |
|---|---|---|
| ABNF missing header / semicolon | `packages/mermaid/src/diagrams/railroad/parser/abnfDiagram.spec.ts` | 10, 11 |
| EBNF missing header / semicolon | `packages/mermaid/src/diagrams/railroad/parser/ebnfDiagram.spec.ts` | 12, 13 |
| PEG missing header / semicolon | `packages/mermaid/src/diagrams/railroad/parser/pegDiagram.spec.ts` | 12, 13 |
| IR missing header / semicolon / unterminated string | `packages/mermaid/src/diagrams/railroad/parser/railroadDiagram.spec.ts` | 14, 15, 16 |
| Keyed Radar entries | `packages/parser/tests/radar.test.ts` | 61, 62, 63 |

The same frozen `927b907` / local `e78e68a` artifacts each gain one Class callback-presence pass over the previous harness, with every old pass retained. Published 0.5.6 gains one style pass and one genuine style failure, closing its two former unknowns. All 22 unchanged peer implementations retain every prior raw/scored pass and every classified disposition. No prior-campaign rows are substituted for fresh observations.

The raw scored outcomes are identical between frozen `927b907` and upstream `9069a4a5` on this workload. Their known-absence/unknown totals differ because the new revisions receive a stricter fresh evidence review, explained below. A shared package version does not transfer an older artifact's review.

### The original 180 and 84 keys

These are fixed historical key sets, not the whole current unknown population.

| Artifact / review scope | Passed | Failed | Confirmed absence | Unassessed |
|---|---:|---:|---:|---:|
| Frozen `927b907` / local `e78e68a` with their retained historical reviews | 139 | 5 | 32 | 4 |
| Upstream `9069a4a5` with fresh review | 139 | 5 | 6 | 30 |
| SDK candidate with fresh review | **143** | 5 | 6 | **26** |

All **84 original HEAD operation-binding cases remain assessed: 80 pass and four fail native assertions**. The four original remaining Railroad unknowns now pass, and callback metadata adds another original-key pass. Fresh review reopens 26 Agentflow claims previously labeled absent, so this report does **not** claim that all original 180 are assessed.

[Portable full collection, exact callback vectors and independent recount](evidence/fidelity-integrated-2026-11-30/README.md) retain all five official reductions, transitions and guards. The independent Python recount covers **93,156 scored positions across 28 rows**, verifies the source-key/name joins and reproduces the official classifications.

## Why 29 comparisons remain unknown

The fresh review does not transfer broad absence claims merely because both packages say version 0.5.7. Of the prior 111 confirmed-absence callbacks, 81 are independently reconfirmed for the new base and candidate. Typed Class action records disprove one absence and now support the actual callback-presence assertion. The other 29 remain unconfirmed:

- **26 Agentflow callbacks**, all from the original 180, concern parser diagnostics and their parse/getData lifecycle. Public verification does return warnings, but those warnings do not establish the tested parser-stage codes, severity, positions or lifecycle. Trident does not synthesize that state from verification output.
- **Three Sequence callbacks** (`sequenceDiagram.spec.js` ordinals 0, 46 and 48) read a wrap default when no wrapping was authored. Native authored configuration does produce true/false flags, disproving a universal absence claim, but the plain-source flag is omitted. Trident does not substitute Mermaid's external default.

The older artifact rows retain their separately recorded historical reviews for reproducibility. Known-absence versus unknown differences across these review scopes are therefore **changes in evidence qualification, not demonstrated SDK regressions**. The native model review found no differences between frozen `927b907` and upstream `9069a4a5` across the reviewed 1,087 registered corpus models, 278 strict-family calls and retained model probes; candidate changes are the explicit parser APIs and richer observations. Actual passing-callback transitions are reported separately from review-only classification changes. [Scoped review, exact unknown keys and native witnesses](evidence/parser-gap-closure-2026-11-29/reviews/README.md).

## What the 137 retained failures mean

All 137 frozen-HEAD failure keys were reviewed without changing their scores:

| Finding | Callbacks |
|---|---:|
| Diagnostic wording/format compatibility differences | 70 |
| Documented or native-contract differences | 48 |
| Trident grammar-AST versus semantic parser contract mismatches | 10 |
| Unresolved policy choices | 8 |
| Confirmed SDK defect | 1 |

The confirmed defect accepts an empty quoted ER identity in parsing and ASCII, then fails SVG scene validation on empty ownership. The ten GitGraph contract mismatches remain scored failures; this triage does not grant passes or silently remove callbacks. The eight unresolved choices concern mid-label `%%` text (three Agentflow cases), Cynefin self-loops (two), Timeline separator whitespace (two) and a Journey empty actor (one).

The paired frozen `927b907` / local `e78e68a` native records show no normalized behavioral differences for these retained inputs. The ledger preserves original assertions, exact keys, public native calls, source evidence and confidence. [Triage and reproductions](evidence/parser-gap-closure-2026-11-29/failure-triage/README.md).

## Human prose has a separate owner

Regeneration now writes current facts to the wholly generated [facts page](current-benchmark-facts.md). Human documents link to named anchors; the generator never reads, rewrites or deletes those documents. All 30 fact values and the four numeric/catalog input blobs remain unchanged.

This closes the late external editor race by removing overlapping writes. Actual separate-process saves before preparation, after temporary-file preparation and after the final comparison survive; late deletions remain deleted. The original `NoLostEdit` invariant is retained and passes in the bounded new model. Restoring mixed ownership makes it fail. This is not a claim of stronger rename atomicity, a multi-file transaction or preservation of manual edits to generated files. [Actual schedules, original property and counterexample](evidence/fact-publication-ownership-2026-11-29/README.md).

## Output and timing boundaries

Against upstream base `9069a4a5`, the candidate has identical SVG and plain ASCII outcomes on all 1,338 frozen accepted documentation occurrences: each format has 1,332 identical successful byte outputs and six identical refusals. This is one untimed output-parity check. It does not remeasure Drawing, native PNG or speed.

The earlier 174 timed passes and 4,445 Drawing observations retain their original `71fe438` campaign identity. The separate local compatibility candidate `e78e68a` still contains the Gantt/Journey/restricted-theme-paint fixes and is excluded from SDK PR #634. New upstream `9069a4a5` changes are measured separately from our parser API changes.

## Exact artifacts and validation

| Artifact | Source revision | Archive SHA-256 |
|---|---|---|
| New upstream base, package 0.5.7 | `9069a4a54702e2a6e22d24f622bd7fc567eccaf2` | `69334b2ab5c432658546a161d81e0a5e4017812b7c49439c49cac7b5710a5985` |
| SDK PR #634 candidate, package 0.5.7 | `a651db1b977fa48e5053cdb392d5f824c0f19eef` | `efd4e57c8f6f21c87f6597203f07eba5572eff2fd58c4bea0acc2223edb62fbf` |

The executing Trident worker is `313feabeb361a2ecfa6932c9c9fc2bdd3353dca1`. Full control `973e582dee79075c065fd6c491017aee394d3c24f9dafa686a1dacb4272585f7` uses Mermaid source pin `2086904e76c692331e34a45d7cc3bc30860d040e`. The distinct 17-file qualification control is `f101d6906416ea98ea24aa512faa17ed9505d50e62bde88b2e690e78ab005e9a`; it is not reused as the full oracle. Source, input, prepared-artifact and review-byte seals remain unchanged throughout the full collection. Two earlier diagnostic attempts are retained as source-drift-invalid and version-gate-blocked, never used as measurements.

Local validation passes 208 focused tests / 1,579 assertions, canonical typecheck, lint and snapshot verification. The repaired path-alias schedules pass native macOS CI. The worker closure passed Trident CI on documentation/test descendant `6047647`: Linux **1,489 passed / 21 skipped / zero failed**, macOS **1,486 passed / 24 skipped / zero failed**, each 1,510 tests across 184 files. Native Flutter verification and action pinning also pass. Final report/data publication does not change the measured worker closure.

SDK canonical pre-push passes eight checks; one Playwright Chromium payload check is visibly skipped by the runner. SDK exact-head CI passes all three unit shards (17,615 passed, 79 skipped, zero failed) and all browser, consumer, semantic, quality and layout gates. CI checked merge `0357727674c6cb2f81a98537e537b0d424a71b2f`, with parents `9069a4a5` and `a651db1b`; live upstream main still matched that base. Final exact-head checks are tracked on [SDK PR #634](https://github.com/adewale/agentic-mermaid/pull/634/checks) and [Trident PR #106](https://github.com/adewale/trident/pull/106/checks). Neither PR is merged.
