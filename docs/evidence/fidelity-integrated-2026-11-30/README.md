# Final integrated Fidelity evidence — 30 November 2026

Companion to [the parser gap closure report](../../parser-gap-closure-2026-11-30.md). This is a fresh full Fidelity collection, with a new source-bound control and every applicable candidate. No DaveBench timing or Drawing workload was rerun. Historical 174 timing repetitions and Drawing results keep their original campaign attribution. Root separately verified that base9069 and candidatea651 produce identical SVG/terminal outputs and outcomes over 1,338 documentation inputs; that is output parity, not a new speed or Drawing score.

## Exact scope, artifacts and control

The executing Trident worker is `313feabeb361a2ecfa6932c9c9fc2bdd3353dca1`. Its [freeze receipt](worker-freeze.json) seals the executing closure and prepared inputs; later docs/test-only descendant commits do not change that closure. Mermaid is pinned to `2086904e76c692331e34a45d7cc3bc30860d040e` (12.3.0). The fresh full [control receipt](control-receipt.json) is **`973e582dee79075c065fd6c491017aee394d3c24f9dafa686a1dacb4272585f7`**: 7,364 expanded callbacks, 7,346 passing and 18 original skips. Every variant shares it. A separate fresh 17-file qualification used control `f101d690…` and was not reused as a full-suite control.

All five reductions have the identical **3,327 scored source keys**, SHA256 **`74aa5d6f1373635c053228b184245004444c55b5193fd6a5b8317deca28b0f8d`**, matching the prior campaign exactly. Keys are pinned file plus its callback ordinal, with the original name checked; duplicate titles are never joined. The independent Python reduction recomputed v3 scope from all raw cases/surfaces/setup failures, including the 1,517 scoped-out callbacks. [Scope exclusions](scope-exclusions.json.gz) and per-scope hashes are retained.

The main cohort has **24 actual rows: reference plus 23 applicable candidates**. Three catalog projects remain explicitly n/a, covering all 27 prepared entries. Only the Agentic peer was replaced in the fresh prepared cohort, placed first; every other prepared entry stayed identical. Four additional Agentic SDK rows were independently collected using the same completed full control. [Provenance](provenance.json) binds raw files, actual execution receipts, source/review hashes and artifacts. Candidate **a651db1b977fa48e5053cdb392d5f824c0f19eef** has archive **efd4e57c8f6f21c87f6597203f07eba5572eff2fd58c4bea0acc2223edb62fbf**; base **9069a4a54702e2a6e22d24f622bd7fc567eccaf2** has archive **69334b2ab5c432658546a161d81e0a5e4017812b7c49439c49cac7b5710a5985**. Frozen927, e78 and published0.5.6 retain their original receipts. Versions/revisions are not silently substituted.

## Verified scores

| Artifact | Passed | Failed | Verified refusal | Confirmed absence | Unassessed |
|---|---:|---:|---:|---:|---:|
| Candidate a651 | 2,969 | 137 | 111 | 81 | 29 |
| Base 9069 | 2,957 | 137 | 116 | 81 | 36 |
| Frozen HEAD 927 | 2,957 | 137 | 116 | 110 | 7 |
| Compatibility e78 | 2,957 | 137 | 116 | 110 | 7 |
| Published 0.5.6 | 2,336 | 110 | 708 | 166 | 7 |

The five complete official reductions are retained compressed: [candidate](official-candidate.json.gz), [base9069](official-base9069.json.gz), [frozen927](official-frozen927.json.gz), [e78](official-locale78.json.gz), [stable](official-stable.json.gz). Their decompressed SHA256 values are in provenance. [Independent summary](analysis-summary.json) verifies every candidate row against those official results; it does not replace fresh rows with old data.

Candidate versus base9069 gains **12 passes**: three detailed Radar callbacks and nine Railroad error controls. Seven were unassessed and five were verified refusals on base. [Exact keys/names and previous dispositions](sdk-twelve-gains.json) retain each transition. Railroad indices are ABNF10/11, EBNF12/13, PEG12/13 and railroad14/15/16; Radar indices61/62/63. These are actual original assertions, not review-forced passes.

The class callback-presence binding adds **one pass on the same frozen927/e78 artifacts**, and also reads the actual typed value on base/candidate. This is a Trident binding gain, separate from the 12 SDK API gains. Stable's two class-style gaps become one pass and one genuine native failure: its older parser replaces the pink fill with the later bold style. No false pass is required. The [17-file qualification](qualification.json) includes native call counts and all guarded target observations.

## Review corrections and the original 180/84

The [eight approved review inputs](review-freeze.json) are exact-byte bound. The new [artifact-scoped review](../fidelity-model-concept-review-2026-11-29-agentic-parser-api.json) does not inherit old revision claims blindly. From the prior 111 known absences, **81 remain confirmed, one class callback becomes an actual pass, and 29 are reopened as unassessed**: **26 Agentflow diagnostic reads and three wrap reads**. [Exact review delta](review-delta.json) keeps all 111 keys and the 29 categories. These are corrected confidence claims, not 29 newly failing capabilities. No unsupported result is forced into a known nonpass to achieve zero gaps.

The original 180 unassessed callbacks and its 84 binding-gap subset remain the exact original source-key selections; they are not renamed to the 84 later feature/regression targets. Their present dispositions are:

| Artifact | Pass | Fail | Verified refusal | Confirmed absence | Unassessed | Original binding84: pass / fail / refusal / absence / unassessed |
|---|---:|---:|---:|---:|---:|---|
| Candidate a651 | 143 | 5 | 0 | 6 | 26 | 80 / 4 / 0 / 0 / 0 |
| Base 9069 | 139 | 5 | 0 | 6 | 30 | 80 / 4 / 0 / 0 / 0 |
| Frozen HEAD 927 | 139 | 5 | 0 | 32 | 4 | 80 / 4 / 0 / 0 / 0 |
| Compatibility e78 | 139 | 5 | 0 | 32 | 4 | 80 / 4 / 0 / 0 / 0 |
| Published 0.5.6 | 38 | 3 | 125 | 10 | 4 | 35 / 2 / 47 / 0 / 0 |

[Every original case](original-180.json) and [every current unassessed case](remaining-unassessed.json) is retained. In particular, the new review reopens 26 of the original 180 on the new SDK artifacts; the report does not claim all 180 are now assessed. The original binding84 on the 0.5.7 artifacts has **80 passes and four assertion/native failures**, with no binding gaps.

## Regression and independent checks

- **Zero old scored or raw pass losses** for matching frozen927, e78 and stable artifacts. The previous 299 raw-pass selected key sets for frozen927/e78 also retain every pass.
- **Zero candidate-versus-base9069 scored or raw pass losses.** Cross-frozen-versus-new-SDK transitions are retained separately and do not misattribute upstream changes to Trident or the new API.
- **All 137 prior scored assertion/native-failure keys remain failures** in the matching frozen/e78 comparisons. The SDK API gains do not claim those compatibility differences were fixed.
- **All 22 unchanged non-Agentic candidates** retain actual prepared/job/artifact identities, parser provenance, raw callback statuses, scored classifications and all previous passes. The independent summary includes their previous/current counts and transition matrices. Reason-only message differences are counted separately; they are not scored changes. Reference names and qualification also match the previous full control.
- The independent stdlib reducer recomputed scope and classification from full raw data, using scoped reviews and actual oracle verdicts, then checked every official row. It passed with `ready: true`, no problems. Full raw analysis is 27.9MB because of verbose failure messages; this summary preserves transition identities and reason digests instead of copying those repeated strings.

A separate third-party agent also independently recounted **93,156 scored positions, 28 execution jobs and 120 official rows** from the raw files. Its [unaltered receipt](third-party-recount.json) confirms the five Agentic reductions, exact transitions/original180/84 and zero peer/pass-loss discrepancies. The [executed stdlib source snapshot](third-party-recount.py.txt) is retained for provenance; its historical workspace paths require the original raw collections and are not portable dependencies. The offline vector recount below remains the portable consumer.

The source-drift and missing-artifact-review qualification attempts remain [rejected diagnostics](prior-attempts.json), not benchmark data or reusable controls. Final qualification used a fresh control after the exact native schema review and class binding were frozen. No collection guards were weakened.

## Portable recount

[Compressed vectors](scored-callback-vectors.json.gz) preserve all **28 measured scored rows** (24 main plus four SDK variants), every exact scored key/name, raw disposition, full scored reason strings, native/assessment provenance, calls/rejections, unsupported verdicts, refused-source digests and recorded surfaces. [Vector manifest](scored-callback-vectors-manifest.json) binds compressed/decompressed bytes and control. The complete [oracle verification](refusal-verification.json.gz) supports refusal recount. Review paths are relative and point to retained files in the parent evidence directory.

From any checkout, with Python3 and no parser artifacts, Node or network:

```sh
python3 docs/evidence/fidelity-integrated-2026-11-30/recount.py docs/evidence/fidelity-integrated-2026-11-30
```

[Recorded recount output](recount-output.json) verifies all 28 rows against the compressed evidence and exact review/oracle hashes. This independent portable pass is distinct from the full-raw independent scope check: vectors intentionally omit inventory raw rows and cannot recollect SDKs or recreate all scope inputs without the original collections. [Input hashes](input-sha256.json), [provenance](provenance.json) and [manifest](manifest.json) preserve that boundary. Historical local paths in receipts are observations, not portable dependencies. Native outputs, binaries, caches and workspace-bound orchestration scripts are not copied into this bundle. Every count shown comes from actual retained runs under the unchanged definition.
