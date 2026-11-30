# State-machine continuation evidence

Companion to [the audit report](../../implicit-state-machine-audit-2026-11-29.md). After the user requested “Continue”, the four originally open findings were revisited against Trident `71fe438882b4c0ff9609486b24ca14117f79f50f`: **three repaired, one mitigated and still open**. EveryState 0.4.1 produced these previously recorded results. Packaging did not run new models, probes, tests or benchmarks. The [initial audit bundle](../state-machine-audit-2026-11-29/README.md) remains historical evidence, unchanged.

## Contracts and actual observations

- **Snapshot ownership, repaired:** [writeSnapshot](../../../unified/results-snapshot.ts) owns the canonical root before capture, through rendering/publication/final checking. A simultaneous cooperative writer or checker fails before capture, including a symlink alias or different TMPDIR. Known result/catalog and fact-document byte/existence changes abort. [Owner completion](regeneration/write.repro.json), [check exclusion](regeneration/check.repro.json), [alias](regeneration/alias.repro.json), [different TMPDIR](regeneration/temp.repro.json), [changed input](regeneration/input.repro.json), [old mixed-generation schedule](regeneration/mixed.repro.json). The model's successful boundary excludes partial failed generations, and assumes atomic open-exclusive and same-filesystem rename. This is not rollback or a whole-filesystem transaction.
- **Arbitrary prose edits, mitigated/open:** [atomicWrite](../../../unified/result-storage.ts) runs a guard after preparing temporary bytes, before rename. An observed [edit](regeneration/edit.repro.json) or [deletion](regeneration/delete.repro.json) aborts and survives retry. **The actual [late-editor run](regeneration/late.repro.json) still loses an edit after guard completion and before rename, and returns successfully.** Comparison and rename are separate steps. `FactGuardOriginal.cfg` retains **NoLostEdit**, which fails; the passing narrower `ObservedEditsPreserved` property does not replace it. ABA edits, changes after final validation and arbitrary uncooperative input producers remain outside the mitigation.
- **Extra-source acquisition, repaired:** [source preparation](../../../unified/community-extra-source.ts) acquires a source-path lock before reading even a cached receipt and holds it through checkout/build/admission/sealing. [Four actual observations](cache/acquisition-real.jsonl) cover initial unowned, first child owns (PID confirmed), competing alias rejected, completion/releases. Independent source paths proceed. [Repair summary](cache/repair-summary.json). The original finding was a spurious Git-init collision, not established wrong-byte admission. Global toolchain/dependency caches are not all locked.
- **Busy parser cleanup, repaired under the stated lifecycle contract:** [bridge client](../../../unified/mermaid-fidelity/bridge-client.mjs) gives an independent [supervisor](../../../unified/mermaid-fidelity/bridge-supervisor.mjs) a lifetime IPC channel and actual parser ChildProcess. Owner death closes IPC; the supervisor kills the parser group, reaps the parser and exits. [Actual process observation](runtime/observation.json) and [four partial snapshots](runtime/owner-trace.jsonl) show the parser absent. Normal close/deadline paths reap both processes. This is **eventual cleanup under a healthy reaper and fairness**, not a proof of the historical instantaneous `NoOrphan` invariant. Under a non-reaping container PID1 a nonexecuting supervisor zombie may remain after abrupt owner death; the parser is reaped. Supervisor SIGKILL, host death, uninterruptible waits and daemonized descendants are excluded. Demonstrated on Linux/POSIX, not Windows.

Both filesystem locks fail closed after SIGKILL and require owner inspection; no automatic stale-lock recovery or liveness is promised. `--check` reserves the transient root marker and therefore requires permission to create/remove it, while leaving generated/document content unchanged. Errors or crashes can leave partially published outputs; a fresh stable generation repairs them. Ordinary files, atomic open-exclusive/same-filesystem rename and no operator removal of live ownership are assumed. No fsync/power-loss-durability claim is made.

## Exact finite models and mutations

**Four specifications, eleven configurations: four pass, six invariant failures, one liveness failure.** The original failed prose property is included among the six, not counted as a mutation. Counts are distinct/generated states; failing searches stop at their counterexample. Status `ok` means exit0, `invariant` exit12, `liveness` exit13. Each passing claim has a deliberately failing guard-removal mutation. [Machine-readable index](results-index.json).

| Model | Configuration / role | Status | States | Depth | Exact result/property |
|---|---|---|---:|---:|---|
| [PreparationLock.tla](cache/PreparationLock.tla) | [PreparationLock.cfg](cache/PreparationLock.cfg) — repair | ok | 29/43 | 7 | [pass](cache/model-pass.json) |
| [PreparationLock.tla](cache/PreparationLock.tla) | [PreparationLockBroken.cfg](cache/PreparationLockBroken.cfg) — mutation | invariant | 6/8 | 3 | [AtMostOnePreparer](cache/model-mutation.json) |
| [SupervisedOwner.tla](runtime/SupervisedOwner.tla) | [SupervisedOwner.cfg](runtime/SupervisedOwner.cfg) — repair | ok | 22/33 | 9 | [pass](runtime/SupervisedOwner.json) |
| [SupervisedOwner.tla](runtime/SupervisedOwner.tla) | [SupervisedOwnerNoWatch.cfg](runtime/SupervisedOwnerNoWatch.cfg) — mutation | liveness | 22/31 | 9 | [OwnerEventuallyClean](runtime/SupervisedOwnerNoWatch.json) |
| [SupervisedOwner.tla](runtime/SupervisedOwner.tla) | [SupervisedOwnerNoReap.cfg](runtime/SupervisedOwnerNoReap.cfg) — mutation | invariant | 16/21 | 6 | [ReapedBeforeExit](runtime/SupervisedOwnerNoReap.json) |
| [SupervisedOwner.tla](runtime/SupervisedOwner.tla) | [SupervisedOwnerReuse.cfg](runtime/SupervisedOwnerReuse.cfg) — mutation | invariant | 21/28 | 8 | [NoReusedPidSignal](runtime/SupervisedOwnerReuse.json) |
| [SnapshotOwner.tla](regeneration/SnapshotOwner.tla) | [SnapshotOwner.cfg](regeneration/SnapshotOwner.cfg) — repair | ok | 213/289 | 18 | [pass](regeneration/SnapshotOwner.result.json) |
| [SnapshotOwner.tla](regeneration/SnapshotOwner.tla) | [SnapshotOwnerBroken.cfg](regeneration/SnapshotOwnerBroken.cfg) — mutation | invariant | 492/919 | 16 | [SuccessfulBoundaryCoherent](regeneration/SnapshotOwnerBroken.result.json) |
| [FactGuard.tla](regeneration/FactGuard.tla) | [FactGuard.cfg](regeneration/FactGuard.cfg) — mitigation only | ok | 16/17 | 6 | [pass](regeneration/FactGuard.result.json) |
| [FactGuard.tla](regeneration/FactGuard.tla) | [FactGuardBroken.cfg](regeneration/FactGuardBroken.cfg) — mutation | invariant | 14/15 | 6 | [ObservedEditsPreserved](regeneration/FactGuardBroken.result.json) |
| [FactGuard.tla](regeneration/FactGuard.tla) | [FactGuardOriginal.cfg](regeneration/FactGuardOriginal.cfg) — original promise still fails | invariant | 14/15 | 6 | [NoLostEdit](regeneration/FactGuardOriginal.result.json) |

Bounds: `PreparationLock` has two workers/one source lock, finite acquire/reject/retry/release/crash/explicit inspected-death recovery. `SnapshotOwner` has two workers, two outputs and one input-generation change; capture, validation, write and release are separate. `FactGuard` has one document, generator and editor, one edit; temporary preparation, validation and rename are separate. `SupervisedOwner` has one owner, supervisor and parser generation; startup, EOF, kill, reap, exit and PID reuse are separate. Only `SupervisedOwner` asserts liveness, with weak fairness for startup/EOF/kill/reap/exit. This does not prove OS scheduling or signal delivery.

## Recorded conformance

**Eight checks: seven exit0 matches and one matched invariant violation (exit12).** Repeated checks of one trace under different properties are not independent implementation runs. A matched invariant violation is evidence of an allowed unsafe behavior, not a trace mismatch.

| Recorded result | Matched observations | Status | Hidden-step limit | Candidate behaviors |
|---|---:|---|---:|---:|
| [cache/model-conformance.json](cache/model-conformance.json) | 4/4 | conforms | 0 | 1 |
| [runtime/owner-conformance.json](runtime/owner-conformance.json) | 4/4 | conforms | 4 | 2 |
| [regeneration/early-edit-FactGuard-conform.json](regeneration/early-edit-FactGuard-conform.json) | 5/5 | conforms | 0 | 1 |
| [regeneration/early-edit-FactGuardOriginal-conform.json](regeneration/early-edit-FactGuardOriginal-conform.json) | 5/5 | conforms | 0 | 1 |
| [regeneration/late-edit-FactGuard-conform.json](regeneration/late-edit-FactGuard-conform.json) | 6/6 | conforms | 0 | 1 |
| [regeneration/late-edit-FactGuardOriginal-conform.json](regeneration/late-edit-FactGuardOriginal-conform.json) | 6/6 | invariant | 0 | 1 |
| [regeneration/mixed-abort-SnapshotOwner-conform.json](regeneration/mixed-abort-SnapshotOwner-conform.json) | 9/9 | conforms | 0 | 1 |
| [regeneration/owned-write-SnapshotOwner-conform.json](regeneration/owned-write-SnapshotOwner-conform.json) | 10/10 | conforms | 0 | 1 |

Regeneration traces: [early edit](regeneration/early-edit.trace.jsonl), [late edit](regeneration/late-edit.trace.jsonl), [owned write](regeneration/owned-write.trace.jsonl), [mixed abort](regeneration/mixed-abort.trace.jsonl). Capture/guard states are inferred from the known real call path and pending bytes; editor saves, rename and catch results are directly observed at dependency boundaries. This is selected-operation conformance, not source extraction. Recovery is a new invocation, excluded from each one-call trace. Runtime partial external snapshots allow four hidden steps and leave two candidate behaviors; internal kill/reap actions are not falsely presented as instrumented observations.

## Actual tests and reproduction

| Scope | Red evidence | Green evidence | Additional checks |
|---|---|---|---|
| Regeneration | [Eight baseline failures](regeneration/red.log) | [27 pass, 127 assertions](regeneration/green.log) across concurrency/facts/report | [typecheck](regeneration/typecheck.log), [lint](regeneration/lint.log) |
| Extra-source preparation | [Missing exclusion fails](cache/tests-red.log) | [7 pass, 44 assertions](cache/tests-green.log) | [typecheck](cache/typecheck.log), [lint](cache/lint.log) |
| Parser lifecycle | [Four baseline owner-death failures](runtime/red-owner-tests.log) | [17 pass, 58 assertions](runtime/final-tests.log); four real first/primed bridge/native owner-death cases | [typecheck](runtime/typecheck.log), [lint](runtime/lint.log), [harness closure](runtime/harness-closure.json) |

The broader optional runtime run recorded [20 pass/1 fail](runtime/focused-tests.log); the same unrelated teardown expectation fails on unchanged 71fe in [the baseline run](runtime/baseline-environments.log). These focused results are not a claim that the entire local suite passed.

From a Trident checkout root, the following portable commands reproduce model/trace checks with Node/npm; they were not rerun during packaging:

```sh
audit=docs/evidence/state-machine-continuation-2026-11-29
npx --yes everystate@0.4.1 -json -config "$audit/regeneration/SnapshotOwner.cfg" "$audit/regeneration/SnapshotOwner.tla"
# Expected exit12: original prose safety promise still fails.
npx --yes everystate@0.4.1 -json -config "$audit/regeneration/FactGuardOriginal.cfg" "$audit/regeneration/FactGuard.tla"
npx --yes everystate@0.4.1 conform -json -trace "$audit/regeneration/late-edit.trace.jsonl" -config "$audit/regeneration/FactGuardOriginal.cfg" "$audit/regeneration/FactGuard.tla"
npx --yes everystate@0.4.1 conform -json -hidden 4 -trace "$audit/runtime/owner-trace.jsonl" -config "$audit/runtime/SupervisedOwner.cfg" "$audit/runtime/SupervisedOwner.tla"
```

Use the same `-config FILE MODEL` pattern for every row above; all configurations and result JSON are retained. Actual implementation regression commands (with Trident's normal Bun dependencies; parser integration also needs its pinned Fidelity runtime) are:

```sh
bun test tests/results-snapshot-concurrency.test.ts tests/three-benchmark-report.test.ts tests/published-facts.test.ts
bun test tests/extra-source-concurrency.test.ts
TRIDENT_FIDELITY_TEST_RUNTIME=/path/to/fidelity-runtime bun test tests/fidelity-session.test.ts tests/fidelity-session-owner.test.ts tests/fidelity-control.test.ts
```

The [snapshot test](../../../tests/results-snapshot-concurrency.test.ts) and [standalone race driver](../../../tests/fixtures/results-snapshot-race-driver.mjs) retain deterministic separate-process scheduling at real filesystem boundaries. Historical PIDs/local paths in raw records are observations, not dependencies. Workspace-bound diagnostic scripts, caches, binaries and temporary fixture trees are excluded. The portable model/trace checks do not recreate all historical production setups or prove TypeScript/JavaScript semantics. These fixes change execution identity and require fresh campaign evidence under the combined frozen source; previous campaign contamination is not inferred.

Captured presentation logs have trailing whitespace removed; retained JSON results, native observations and model properties are unchanged. Manifest digests identify the packaged bytes.
