# Generated-only fact publication

The user authorized closing the last prose lost-update race by changing file ownership. Baseline Trident: `d711e6a` ([full revision in manifest](manifest.json)). `results:snapshot` now publishes facts only in [current-benchmark-facts.md](../../current-benchmark-facts.md), alongside its existing fully generated reports. Handwritten documents link to stable fact anchors. They are never read, compared, replaced or deleted by the generator. This removes the generator's ability to overwrite an editor's changes to those documents; it does not claim a filesystem compare-and-swap operation.

Source: [snapshot ownership/output list](../../../unified/results-snapshot.ts), [fact calculation/page](../../../unified/published-facts.ts). Actual regressions: [publication tests](../../../tests/published-facts.test.ts), [concurrency tests](../../../tests/results-snapshot-concurrency.test.ts), [separate-process driver](../../../tests/fixtures/results-snapshot-race-driver.mjs). The fixture intentionally retains a legacy fact marker in README so baseline generation exercises its real mixed-document replacement. Current product documents were manually migrated to descriptive links, without copying numeric labels that could drift.

## Actual before/after schedules

A dependency hook pauses at a real publication boundary and invokes an independent Bun process to save/delete README. The baseline target is README's pending replacement; the new target is the standalone fact page's pending replacement. Neither version is given a fictitious filesystem write. The late hook runs after the guard, just before the actual `renameSync` syscall. Both generations return successfully:

- [Baseline late-editor replay](baseline-late.repro.json): the editor saves `Edited prose.`, then README rename restores `Original prose.`. This is the original remaining race, reproduced against d711 source copied without behavioral changes (only import paths adjusted outside the repo).
- [Repaired late-editor replay](late.repro.json): the editor saves `Edited prose.`, then the fact-page rename leaves that prose intact. `humanAccesses` is empty; every recorded publication target is generated. A later generation/check also preserves exactly the edit.
- [Before preparation](before.repro.json) and [after temporary preparation](edit.repro.json) saves also survive. [Deletion after preparation](delete.repro.json) and [deletion after the final guard](late-delete.repro.json) stay deleted, including after retry. The generator never recreates the human document.

The same test suite retains cooperative writer/checker/alias/different-TMPDIR exclusion and changed-input/mixed-generation aborts. [Red](red.log): **4 pass, 7 fail** against the prior implementation. [Final green](green.log): **31 pass, 0 fail, 239 assertions** across concurrency, published facts and league report tests. [Typecheck](typecheck.log), [lint](lint.log) and [snapshot check](snapshot-check.log) pass. Every one of the **30 computed fact names/values** matches d711 on unchanged current input files, including display names ([comparison](facts-equivalence.json)). Existing generated report and numeric evidence bytes were not changed by this migration.

## Original invariant retained

The earlier [FactGuard model](FactGuard.tla), [original NoLostEdit configuration](FactGuardOriginal.cfg) and [failed result](FactGuardOriginal.result.json) are copied verbatim; the [historical bundle](../state-machine-continuation-2026-11-29/README.md) remains unchanged. The new [FactOwnership model](FactOwnership.tla) retains the identical safety predicate:

```tla
NoLostEdit == (edited /\ pc = "published") => document = 1
```

It still permits the editor to save at every boundary. Read, temporary preparation, guard read and rename are separate actions. The implementation change is modeled by the actual target of rename: with `GeneratedOnly=TRUE`, it writes `facts` and leaves the human `document` untouched; the mutation restores mixed-document capture/replace. The property is not replaced by the earlier narrower `ObservedEditsPreserved`.

EveryState **0.4.1**, one exhaustive worker, one generator/editor/document/save and one generated fact publication:

| Configuration | Distinct/generated | Depth | Result |
|---|---:|---:|---|
| [Generated-only ownership](FactOwnership.cfg) | **10/14** | 6 | [exit0, original NoLostEdit passes](model-pass.json) |
| [Mixed-ownership mutation](FactOwnershipMixed.cfg) | **14/15** | 6 | [exit12, NoLostEdit violated](model-mutation.json) |

[Repaired late trace](late.trace.jsonl) matches **6/6 observations**, exit0 ([result](late-conform.json)). [Baseline late trace](baseline-late.trace.jsonl) matches **6/6**, exit12 at line6, **NoLostEdit** ([result](baseline-late-conform.json)). A matched invariant violation is an unsafe model behavior, not a conformance mismatch. These selected projections infer capture/guard states from the known call path and pending bytes; temporary writes, editor saves and rename outcomes are directly recorded. They are not extraction of every source instruction. Recovery is a separate invocation and excluded from the one-call trace. No hidden steps are allowed.

## Reproduction and limits

From a checkout root with Node/npm (commands for readers; packaging did not rerun the already recorded checks):

```sh
audit=docs/evidence/fact-publication-ownership-2026-11-29
npx --yes everystate@0.4.1 -json "$audit/FactOwnership.tla"
# Expected exit12: restoring mixed-document ownership loses a late edit.
npx --yes everystate@0.4.1 -json -config "$audit/FactOwnershipMixed.cfg" "$audit/FactOwnership.tla"
npx --yes everystate@0.4.1 conform -json -trace "$audit/late.trace.jsonl" "$audit/FactOwnership.tla"
npx --yes everystate@0.4.1 conform -json -trace "$audit/baseline-late.trace.jsonl" -config "$audit/FactOwnershipMixed.cfg" "$audit/FactOwnership.tla"
# Original historical failure, unchanged:
npx --yes everystate@0.4.1 -json -config "$audit/FactGuardOriginal.cfg" "$audit/FactGuard.tla"
bun test tests/results-snapshot-concurrency.test.ts tests/published-facts.test.ts tests/three-benchmark-report.test.ts
```

The contract protects human documents because generation has no operation on their paths. Generated files are wholly owned and replaced by the generator; editor changes made directly to those files are not preserved. Put explanations in linked human documents. Arbitrary external writes to numeric/catalog inputs still have validation windows and byte-ABA possibilities. Cooperative root ownership and observed-input guards remain, but there is no multi-file transaction, rollback, power-loss durability, automatic stale-lock recovery or promise against hostile path manipulation. Same-filesystem atomic rename/open-exclusive and ordinary files are assumed. Check reserves a transient root marker. A crash can leave a partial set of generated files; stable regeneration recovers them.

The finite safety model does not prove TypeScript or all editor operations, and makes no liveness/fairness claim. Deletion is demonstrated by actual subprocess tests rather than this one-save model. Raw records contain historical local paths/PIDs as observations; workspace-bound replay/projection scripts, binaries and caches are excluded. The executable model/trace evidence is portable. No benchmark definition, corpus, scoring formula, historical measurement or full campaign timing changed or ran in this task.

## Fixture portability follow-up

The original **31-test** result above uses the original driver/source witness from Trident `925f583`. A later [macOS path-alias fixture repair](macos-alias/README.md) adds deterministic alias replays: **six failures before the test-driver repair**, then **37 affected tests/291 assertions pass**. Publication production code and `NoLostEdit` are unchanged. The manifest preserves the original witness/history and separately records current test source hashes; the newer driver is not retroactively attributed to the older run.
