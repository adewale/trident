# Portable state-machine evidence

Companion to [the audit report](../../implicit-state-machine-audit-2026-11-29.md). The baseline is Trident `d0a49c94fdec19cb3ce4850973d9960f1306bfde` and Agentic Mermaid `927b907d79325d8db5b6b892f51fd7b3fd7c94d6`. EveryState 0.4.1 produced the retained results. Files were copied from the three agents' completed audit evidence; assembling this directory did not rerun checks or probes.

`.tla` and `.cfg` files are executable finite models. Their comments and configuration names remain verbatim: a baseline comment describing a guard as proposed is historical; the audit report identifies the subsequently implemented/verified repair. `model-results.json` indexes the exact recorded checker JSON below. TypeOK-only regeneration configurations exist only for trace-conformance comparison, not as safety proofs.

## Recorded model results

Counts are distinct/generated states. `ok` corresponds to checker exit0; `invariant` to exit12. Failure depth is reported in the linked JSON. Passing a configuration establishes only that finite model, not correctness of the source implementation.

| Model | Configuration / role | Status | States | Exact result |
|---|---|---|---:|---|
| [SharedCargoTarget.tla](artifacts/SharedCargoTarget.tla) | [SharedCargoTargetIsolated.cfg](artifacts/SharedCargoTargetIsolated.cfg) (repair) | ok | 9/13 | [JSON](artifacts/cargo-isolated.json) |
| [SharedCargoTarget.tla](artifacts/SharedCargoTarget.tla) | [SharedCargoTarget.cfg](artifacts/SharedCargoTarget.cfg) (baseline/mutation) | invariant | 9/9 | [JSON](artifacts/cargo-failure.json) |
| [FrozenCandidate.tla](artifacts/FrozenCandidate.tla) | [FrozenCandidateGuarded.cfg](artifacts/FrozenCandidateGuarded.cfg) (repair) | ok | 3/3 | [JSON](artifacts/frozen-guarded.json) |
| [FrozenCandidate.tla](artifacts/FrozenCandidate.tla) | [FrozenCandidate.cfg](artifacts/FrozenCandidate.cfg) (baseline/mutation) | invariant | 3/3 | [JSON](artifacts/frozen-failure.json) |
| [ArchiveReview.tla](artifacts/ArchiveReview.tla) | [ArchiveReview.cfg](artifacts/ArchiveReview.cfg) (repair) | ok | 3/3 | [JSON](artifacts/archive-review-pass.json) |
| [ArchiveReview.tla](artifacts/ArchiveReview.tla) | [ArchiveReviewBroken.cfg](artifacts/ArchiveReviewBroken.cfg) (mutation) | invariant | 3/3 | [JSON](artifacts/archive-review-mutation.json) |
| [PreparationLock.tla](artifacts/PreparationLock.tla) | [PreparationLock.cfg](artifacts/PreparationLock.cfg) (guarded) | ok | 29/43 | [JSON](artifacts/lock-pass.json) |
| [PreparationLock.tla](artifacts/PreparationLock.tla) | [PreparationLockBroken.cfg](artifacts/PreparationLockBroken.cfg) (mutation) | invariant | 6/8 | [JSON](artifacts/lock-mutation.json) |
| [ControlReuse.tla](artifacts/ControlReuse.tla) | [ControlReuse.cfg](artifacts/ControlReuse.cfg) (guarded) | ok | 32/49 | [JSON](artifacts/control-pass.json) |
| [ControlReuse.tla](artifacts/ControlReuse.tla) | [ControlReuseBroken.cfg](artifacts/ControlReuseBroken.cfg) (mutation) | invariant | 10/10 | [JSON](artifacts/control-mutation.json) |
| [Bridge.tla](runtime/Bridge.tla) | [Bridge.cfg](runtime/Bridge.cfg) (guarded) | ok | 16/21 | [JSON](runtime/Bridge.json) |
| [Bridge.tla](runtime/Bridge.tla) | [BridgeBroken.cfg](runtime/BridgeBroken.cfg) (mutation) | invariant | 8/8 | [JSON](runtime/BridgeBroken.json) |
| [Callback.tla](runtime/Callback.tla) | [Callback.cfg](runtime/Callback.cfg) (guarded) | ok | 10/14 | [JSON](runtime/Callback.json) |
| [Callback.tla](runtime/Callback.tla) | [CallbackBroken.cfg](runtime/CallbackBroken.cfg) (mutation) | invariant | 6/6 | [JSON](runtime/CallbackBroken.json) |
| [Cancellation.tla](runtime/Cancellation.tla) | [Cancellation.cfg](runtime/Cancellation.cfg) (guarded) | ok | 4/5 | [JSON](runtime/Cancellation.json) |
| [Cancellation.tla](runtime/Cancellation.tla) | [CancellationBroken.cfg](runtime/CancellationBroken.cfg) (mutation) | invariant | 5/5 | [JSON](runtime/CancellationBroken.json) |
| [GraphCustody.tla](runtime/GraphCustody.tla) | [GraphCustody.cfg](runtime/GraphCustody.cfg) (guarded) | ok | 18/18 | [JSON](runtime/GraphCustody.json) |
| [GraphCustody.tla](runtime/GraphCustody.tla) | [GraphCustodyAlias.cfg](runtime/GraphCustodyAlias.cfg) (mutation) | invariant | 18/18 | [JSON](runtime/GraphCustodyAlias.json) |
| [GraphCustody.tla](runtime/GraphCustody.tla) | [GraphCustodySource.cfg](runtime/GraphCustodySource.cfg) (mutation) | invariant | 11/11 | [JSON](runtime/GraphCustodySource.json) |
| [OwnerDeath.tla](runtime/OwnerDeath.tla) | [OwnerDeath.cfg](runtime/OwnerDeath.cfg) (open finding) | invariant | 4/4 | [JSON](runtime/OwnerDeath.json) |
| [ManagedOutput.tla](regeneration/ManagedOutput.tla) | [ManagedOutput.cfg](regeneration/ManagedOutput.cfg) (guarded) | ok | 2/2 | [JSON](regeneration/ManagedOutput.result.json) |
| [ManagedOutput.tla](regeneration/ManagedOutput.tla) | [ManagedOutputBaseline.cfg](regeneration/ManagedOutputBaseline.cfg) (mutation) | invariant | 2/2 | [JSON](regeneration/ManagedOutputBaseline.result.json) |
| [AtomicFile.tla](regeneration/AtomicFile.tla) | [AtomicFile.cfg](regeneration/AtomicFile.cfg) (guarded) | ok | 7/7 | [JSON](regeneration/AtomicFile.result.json) |
| [AtomicFile.tla](regeneration/AtomicFile.tla) | [AtomicFileInPlace.cfg](regeneration/AtomicFileInPlace.cfg) (mutation) | invariant | 2/2 | [JSON](regeneration/AtomicFileInPlace.result.json) |
| [FactUpdate.tla](regeneration/FactUpdate.tla) | [FactUpdate.cfg](regeneration/FactUpdate.cfg) (open finding) | invariant | 7/7 | [JSON](regeneration/FactUpdate.result.json) |
| [Publication.tla](regeneration/Publication.tla) | [Publication.cfg](regeneration/Publication.cfg) (open finding) | invariant | 13/15 | [JSON](regeneration/Publication.result.json) |

## Rechecking without the original workspace

Run from a Trident checkout root with npm/Node available. This pins the checker version; it is an example for a reader, not a command executed during packaging:

```sh
audit=docs/evidence/state-machine-audit-2026-11-29
npx --yes everystate@0.4.1 -json -config "$audit/artifacts/SharedCargoTargetIsolated.cfg" "$audit/artifacts/SharedCargoTarget.tla"
# Expected exit12: deliberately restore the shared target.
npx --yes everystate@0.4.1 -json -config "$audit/artifacts/SharedCargoTarget.cfg" "$audit/artifacts/SharedCargoTarget.tla"
npx --yes everystate@0.4.1 conform -json -trace "$audit/artifacts/cargo-repaired-real.jsonl" -config "$audit/artifacts/SharedCargoTargetIsolated.cfg" "$audit/artifacts/SharedCargoTarget.tla"
# Expected exit12: the observed owner-death run matches and violates NoOrphan.
npx --yes everystate@0.4.1 conform -json -trace "$audit/runtime/owner-trace.jsonl" "$audit/runtime/OwnerDeath.tla"
```

Use the same `-config FILE MODEL` pattern for the other configurations in the table. Conformance logs and their matching raw traces are retained under their original names:

| Model | Actual traces | Recorded conformance |
|---|---|---|
| SharedCargoTarget | [baseline](artifacts/cargo-real.jsonl), [repair](artifacts/cargo-repaired-real.jsonl) | [baseline violation](artifacts/cargo-conformance.json), [repaired match](artifacts/cargo-repaired-conformance.json) |
| FrozenCandidate | [baseline](artifacts/frozen-real.jsonl), [repair](artifacts/frozen-repaired-real.jsonl) | [baseline violation](artifacts/frozen-conformance.json), [repaired match](artifacts/frozen-repaired-conformance.json) |
| ArchiveReview | [archive-review-real.jsonl](artifacts/archive-review-real.jsonl) | [archive-review-conformance.json](artifacts/archive-review-conformance.json) |
| PreparationLock | [lock-real.jsonl](artifacts/lock-real.jsonl) | [lock-conformance.json](artifacts/lock-conformance.json) |
| ControlReuse | [valid](artifacts/control-real-valid.jsonl), [identity](artifacts/control-real-identity.jsonl), [results](artifacts/control-real-results.jsonl), [audit](artifacts/control-real-audit.jsonl), [environment](artifacts/control-real-environment.jsonl) | Corresponding `control-conformance-*.json`; each of the four changed inputs is rejected in its trace. |
| FactUpdate | [lost.trace.jsonl](regeneration/lost.trace.jsonl) | [TypeOK only](regeneration/FactUpdateBehavior-conform.result.json), [safety violation](regeneration/FactUpdate-conform.result.json) |
| Publication | [mixed.trace.jsonl](regeneration/mixed.trace.jsonl) | [TypeOK only](regeneration/PublicationBehavior-conform.result.json), [safety violation](regeneration/Publication-conform.result.json) |
| Cancellation | [cancel-trace.jsonl](runtime/cancel-trace.jsonl) | [Cancellation-conform.json](runtime/Cancellation-conform.json) |
| OwnerDeath | [owner-trace.jsonl](runtime/owner-trace.jsonl) | [OwnerDeath-conform.json](runtime/OwnerDeath-conform.json) |

There is no conformance claim for Bridge, Callback, GraphCustody, AtomicFile or ManagedOutput; the main report distinguishes their actual-code tests/probes from conformance. Extra-source acquisition has a real reproduction but no separate TLA+ model.

## Production observations and repair evidence

- Native build: [before](artifacts/cargo-race-result.json) and [after](artifacts/cargo-race-repaired-result.json), with actual Cargo and controlled scheduling. The historical result key `wrongArtifactAdmitted: true` in the repaired JSON means its verification call returned successfully; after repair the verified A artifact actually prints REV-A and its hash differs from B. It does not record another misattribution.
- Candidate provenance: [baseline](artifacts/reproduction.log), [repair](artifacts/reproduction-repaired.log); alias consistency [before](artifacts/metadata-consistency.json)/[after](artifacts/metadata-consistency-repaired.json); [archive gate](artifacts/archive-review-result.json). Both reproduction logs also show the still-open concurrent Git initialization failure.
- Guard repairs: [red tests](artifacts/repair-tests-red.log), [green tests](artifacts/repair-tests-green.log), [archive-gate red test](artifacts/review-gate-red.log). A passing unit count is not a replacement for the native Cargo replay.
- Regeneration: [obsolete-page cleanup](regeneration/cleanup.repro.json); lost edit [baseline](regeneration/lost.repro.json)/[patched](regeneration/lost.patched.repro.json); mixed generation [baseline](regeneration/mixed.repro.json)/[patched](regeneration/mixed.patched.repro.json). Patches remove obsolete owned pages; they do not make document editing or all-file publication transactional.
- Runtime: [actual pinned-Vitest owner death](runtime/vitest-owner-probe.json), [normal cancellation](runtime/cancel-probe.json), [callback failures with both records retained](runtime/callback-probe.json), [Agentic custody/options probe](runtime/agentic-probe.json), [bridge tests](runtime/bridge-tests.log).

Historical process IDs, `/workspace` paths and temporary directories in raw records are observations, not portable dependencies or live links. Native binaries, caches, installed packages, disposable repositories and workspace-bound production-probe scripts are excluded. The models and trace checks are portable; reproducing complete production setups needs their original recipes/environments and is not claimed by this bundle. No new tests, probes, builds or timing ran during documentation packaging.
