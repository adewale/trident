# Actual pinned callback qualification

## Later regression guard: latest targeted qualification

The initial 39-target diagnostic below passed but did not establish preservation of all previous passes. The subsequent source 0db full run exposed 45 lost scored passes: 44 Radar empty/header/title variants and one Eventmodeling layout-custody case. That pipeline was stopped and retained as diagnostics; its scores were not promoted to final metrics.

After the lazy Radar and matching-entry Eventmodeling repairs, the extended diagnostic passes **84/84 distinct feature/regression targets on each artifact:168/168 total**. It also preserves **all 298 prior scored passes and all 299 prior raw passes** in the selected files for each artifact, with zero losses. The 84 targets are the initial 39 plus those 45 specific regressions; this is **not the original 84 binding-gap population**.

The latest run selects 12 whole original files, with a fresh source control passing 440/440. Shared control identity: `9d0d8a2fbbf4c0943a7a3cd1c40f660984247741e40d52b983ec13ecfe08aac2`. Each candidate's complete raw selected-file counts are 338 passed, 8 failed, 42 unsupported and 52 Trident-blocked; these broader nonpasses remain visible and are not a published scored-population total.

- [extended-verification.json](extended-verification.json): all 84 exact source keys/fullnames/statuses per artifact, archive/root-entry metadata and prior-pass guard outcomes.
- [extended-selection.json](extended-selection.json): exact 12-file/84-target selection. Radar AST was already selected; the added Eventmodeling file and adjacent Radar DB file bring the guard to 12 files.
- [prior-pass-baseline.json.gz](prior-pass-baseline.json.gz): exact prior scored/raw pass keys, using the previous full 24-cohort fixed scope, not a newly narrowed denominator.
- [superseded-early-pass-guard.json](superseded-early-pass-guard.json): the 45 original loss observations, explicitly superseded by the repaired diagnostic.
- [extended-runner-logs.txt](extended-runner-logs.txt): actual control/candidate summaries.

For the latest guard, use the same path variables below with [reproduce-extended.sh](reproduce-extended.sh), which calls [verify-extended.py](verify-extended.py). It requires all 84 targets and every prior scored pass to remain passed, while also reporting broader raw-pass losses. Full-cohort recollection remains separate. All wrappers/evidence were packaged without launching new work during packaging.

## Initial 39-target diagnostic (retained)

All **39 targeted callbacks pass on both exact artifacts: 78/78**. The fresh pinned source control passes 410/410 selected callbacks. This is an original-file Fidelity diagnostic, not a replacement for the full cohort.

| Group | frozen927 | locale78 |
| --- | ---: | ---: |
| Treeview box/indent | 4/4 | 4/4 |
| Railroad IR AST | 4/4 | 4/4 |
| Class definition order | 2/2 | 2/2 |
| Radar | 9/9 | 9/9 |
| Treemap | 2/2 | 2/2 |
| Gantt calendar | 8/8 | 8/8 |
| Sequence hash comments | 3/3 | 3/3 |
| State documents | 7/7 | 7/7 |

Original Mermaid source pin: `2086904e76c692331e34a45d7cc3bc30860d040e`. Shared fresh control identity: `1add030cee8b4394c2cb91b4e3d1dd8e9c8433256cc84b4afad669db1229825f`. The frozen927 call collected that control; locale78 reused only that same completed, source-bound control. The recorded checkout head is contextual; the control identity binds the executed closure, including the frozen working-tree changes.

Actual Vitest job targets point at each verified package's declared `./dist/index.js` root export. Successful observation-dependent callbacks establish that the root import worked in the pinned runner, beyond preliminary Node or fixture probes. There were no suite-load failures.

## Scope and limits

Ten complete original files were selected with the existing comma-separated path filter. No callback definitions were rewritten. [selection.json](selection.json) retains all exact file/expanded-ordinal/fullname keys; duplicate Radar titles remain separate. [verification.json](verification.json) contains all 39 names and statuses per artifact, positive native-operation counts, exact archive/revision identities and public-root entry metadata.

Each artifact has **278 passed, 7 failed, 40 unsupported and 85 Trident-blocked** raw selected-file callbacks. The 39 targets are within those 278 passes. The other nonpasses were retained in the ordinary raw results and were not erased by this scoped verification. Raw selected-file counts include protocol/host surfaces; they are not the published parse-and-read scored population or an overall implementation score. The four remaining headerless Railroad fragments are outside these 39 targets and have no invented native exception.

[target-audits.json.gz](target-audits.json.gz) retains 39 source-control audit records once and 39 per actual candidate, with native calls, gaps, faults and provenance. [source-control-receipt.json](source-control-receipt.json) retains the original complete-control receipt; its hashes refer to the full raw files, not the packaged audit subset. [runner-logs.txt](runner-logs.txt) contains presentation-normalized preliminary Node import and controller summaries. The archive identities and source control are the collection authority; no new release or timing campaign was substituted.

## Portable rerun

Use the exact retained reviewed archives and prepared receipts. A rebuild with different bytes is a new candidate. After freezing worker sources, set the paths for the repository, pinned source/reference/runtime, frozen catalog and two prepared candidate lists:

```sh
export TRIDENT_ROOT=/path/to/trident
export UPSTREAM_ROOT=/path/to/pinned-mermaid
export REFERENCE_ROOT=/path/to/mermaid-reference
export RUNTIME_ROOT=/path/to/fidelity-runtime
export CATALOG_FILE="$TRIDENT_ROOT/docs/evidence/benchmark-campaign-2026-11-29/catalog.json"
export FROZEN_PREPARED=/path/to/frozen927-prepared.json
export E78_PREPARED=/path/to/locale78-prepared.json
export OBSERVATION_OUT=/path/to/fresh-targeted-output
bash "$TRIDENT_ROOT/docs/evidence/native-parser-observation-2026-11-29/targeted-callbacks/reproduce-targeted.sh"
```

The script runs one fresh control+frozen927 call, then locale78 with `--reuse-reference`, two file workers and the same ten-file selection. [verify-targets.py](verify-targets.py) checks 39 exact keys/names per artifact, shared control identity, archive/revision identity and actual public-root target metadata. It writes diagnostic verification before returning a nonzero status for targeted nonpasses. The portable wrappers were packaged without rerunning any probe, test or collection.

`SHA256SUMS` hashes the actual packaged bytes in this directory, excluding the checksum file itself. The source-bound full-cohort collection is separate evidence.
