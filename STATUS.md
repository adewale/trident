# Basalt baseline lane

Worktree `/workspace/basalt-lanes/baseline`, branch `basalt/baseline`, Trident base `781662e`. Owner contract: AM `docs/project/basalt-backend-plan.md` §5.1. Only this lane edits Trident.

- 2026-12-21T10:42Z — checkpoint pending: Mermaid 13 has a separate npm release-line identity, major-constrained version resolution, unchanged oracle admission, and public ASCII binding. Passed: `bun test tests/benchmark-versions.test.ts` (15); targeted Biome lint; direct Node `mermaid@13.0.0` render `{format:'ascii'}` returned text and dimensions. Full TypeScript typecheck passed. Six affected terminal-worker tests pass outside sandbox (sandbox Bun.spawn loses child stdout, reproduced with node -e). Baseline G5/G7 not run. Next: per-input timing/common-success summary, persistent Node SVG and A/A; then a quiet-machine campaign. Runtime: prepend `/workspace/basalt-tools/node_modules/@oven/bun-linux-x64/bin` to PATH. Dependencies installed from lockfile into this worktree.

- 2026-12-21T10:44Z — pushed `9b62b22`: separate Mermaid 13 release-line checkpoint; checks above passed, G5/G7 not run; next per-input equal-work report.
- 2026-12-21T10:48Z — checkpoint pending: each measured call retains API milliseconds (null for missing worker duration) in plan order. Equal-work family tables require every compared project to succeed on each included input in all three runs; legacy/missing repeats cannot produce times. Corpus rankings unchanged. Passed: affected admission/reporting tests 22, one existing oracle test skipped because reference install absent; TypeScript and targeted lint. G5/G7 not run. Next persistent Node SVG collector and A/A comparisons.
- 2026-12-21T10:50Z — Node checkpoint pending: persistent Node SVG collector implemented with explicit Node worker and unchanged SVG admission; 14 focused worker/report/CI-policy tests pass, TypeScript and lint pass. Mermaid 12 excluded. Pinned oracle 12.3.0 installed at `/workspace/basalt-tools/mermaid-oracle`; frozen six-project versions saved `/workspace/basalt-tools/baseline-versions` (M13 13.0.0, Pele1.13.0, AM0.5.6, BM1.1.3, ZM5.18.0), artifact preparation in progress for smoke only. No shared-machine timings published. Next validate real prepared peers and push, add A/A reader, then quiet baseline once all writers stop.
- 2026-12-21T10:52Z — real prepared Node API smoke: AM0.5.6, ZM5.18.0, Pele1.13.0, M13 13.0.0 completed flowchart; BM1.1.3 rejected semicolon-on-header syntax and completed its supported multiline header source. Mermaid13 terminal completed via public ASCII render. All six browser artifacts prepared. These are API checks, not timing or correctness claims. Next push Node checkpoint, implement A/A report, acquire pinned documentation checkout and clean current AM candidate before quiet campaign.
- 2026-12-21T10:55Z — pushed `0abbfda` Node SVG checkpoint. A/A reader now compares two independently prepared/captured frozen artifacts, reports both replicas and common-input observed ranges, and refuses changed bytes/invocation/corpus/runtime or legacy timings. Four new common/A/A tests pass, TypeScript pending. Pinned docs materialized at `/workspace/basalt-tools/mermaid-docs` commit370c4af; original AM9dd3e4736 build in progress `/workspace/basalt-lanes/reference`. No quiet campaign started. Next finish all affected checks, push A/A, pack/prep exact AM candidate twice, request quiet window.
- 2026-12-21T10:57Z — A/A checkpoint validation: 52 affected tests across nine files pass with pinned oracle installed; full TypeScript and targeted lint pass. One admission test's optional docs-mapping probe did not run at its default sibling path (the actual pinned corpus lives `/workspace/basalt-tools/mermaid-docs`). A/A and Node collectors now retain verified artifact/invocation identities. Baseline G5/G7 not run. Original AM build still finishing declarations; no campaign started.
- 2026-12-21T11:01Z — pushed `8572409` all four code prerequisites; independent review found controller runtime alone insufficient for A/A. Repair tags terminal identities by project and requires one equal actual child-runtime identity per collection; focused tests+lint pass, prior full typecheck pass. Original AM `9dd3e47360a3a96c0c10aabb943b342bb650a5bb` built and packed from clean tracked tree; tarball `/workspace/basalt-tools/reference-pack/agentic-mermaid-0.6.0.tgz`, SHA256 `465da08702279d5f5812cbd74cf5edf32abc67f9437cecedd450638d4ea377e1`. Independent preparation snapshots `reference-A0` (six peers) and `reference-A1` (AM only) ready. All six real browser API SVG smokes passed. No timing campaign started; next freeze reviewed collector and request quiet Node window.
- 2026-12-21T11:03Z — reviewer found noncommuting family medians: A/A had taken the median across per-run family medians, differing from the equal-work median of per-input three-run medians. Fixed A/A central values/ratios to consume the same common-success estimator; retained labelled per-run values/ranges. Five focused common/A/A tests pass including ratio-direction regression; lint passes. Runtime fix committed `a331c17`; estimator fix pending commit. No collection yet.

- 2026-12-21T11:03:22+00:00 — pushed `630a958` (also `a331c17`); independent reviewer rechecked both repairs with no remaining finding in assigned hypotheses. Full TypeScript and focused tests/lint passed. Clean detached measurement checkout `/workspace/basalt-lanes/measurement` at full revision630a958c034e3cbb71bb5cb50387f4d48c1d4644. Awaiting orchestrator quiet-window signal; Node five-peer A0 + original-AM A1 + offline A/A reader first. Baseline G5/G7 not run.

- 2026-12-21T11:09:26+00:00 — quiet Node collection at clean630a958 completed: A0 five peers 11:04:09–11:05:30UTC; A1 original AM 11:06:13–11:06:43UTC. All18runs full, zero timeouts/blocked. Raw1342 docs, accepted1338; allfive common509 excludes all4reference-rejected. AM/M13 pair common1334 covers33families; other n/a. Raw `/workspace/basalt-tools/collections/node-A{0,1}/results.json`; A/A `/workspace/basalt-tools/collections/node-AA`. Reader repair now envelopes the same family estimator from per-input minima/maxima; actual data exposed prior diagnostic-band mismatch. Six focused tests, lint and full TypeScript pass; independent reviewer confirms monotone-envelope math. No rerecollection. Browser/terminal/drawing/fidelity baseline still not run.

- 2026-12-21T11:16:00+00:00 — pushed `b08b516` partial Node campaign retention (`results/basalt/README.md` plus compressed raw captures/frozen versions/panels). Code reader pin `bd327291fc4a35b7e0f6c88527a9b515b3829c55`; full TS/lint pass, six focused common/A/A tests pass; independent review accepted math and no project-worker overlap. Original Fidelity prerequisite prepared successfully: clean Mermaid12.3 source `/workspace/basalt-tools/mermaid-fidelity-source` at2086904e, qualified realCanvas runtime `/workspace/basalt-tools/mermaid-fidelity-runtime/preparation.json`. No browser/terminal/Drawing/Fidelity collection yet. Next orchestrator-signalled quiet browser A0 six-project SVG+PNG then AM A1; raw outputs planned `/workspace/basalt-tools/collections/browser-A{0,1}`. Keep existing Node timings; no recollection to chase noise.

- 2026-12-21T11:18:57+00:00 — compatibility repair: new Node-schema admission had accidentally extended plan requirements to historical v1 captures. Restricted guard to existing image/terminal/nativePNGv2 plus Nodev1; legacy v1 reading preserved. Frozen630a958 reproduced the rejection; repaired existing admission test and six A/A/common contracts pass (seven tests in targeted run), full TypeScript/lint pass. No timing behavior changed or collection repeated. Next quiet browser window remains pending.

- 2026-12-21T11:19:36+00:00 — pushed `180b0f0bda6b6057704a990e13dc353882e7befc`; independent read-only review confirmed legacy admission scope, no finding, no timing path altered. This head includes durable partial Node evidence and all reader repairs. Awaiting orchestrator browser quiet-window GO; all baseline prep npm/build processes idle.

- 2026-12-21T11:23:41+00:00 — prepared terminal API smoke passed for originalAM0.6, M13 13.0.0, BM1.1.3 and ZM5.18.0 on one supported multiline flowchart. No timing campaign/claim. Clean measurement checkout now180b0f0; original Node raw capture remains630a958. Awaiting browser quiet-window GO.

- 2026-12-21T11:48:35+00:00 — quiet Chromium A0 finished all36runs 11:27:40–11:44:16UTC; independent AM A1 all6runs 11:44:34–11:46:54. Zero timeouts/blocked. Collector clean180b0f0. Offline A/A passed byte/source/runtime/method checks; broad SVG noise remains explicit. Allsix common509 per SVG/PNG, pair AM/M13common1334 per format. Retained browser raw gzip/calibration/family panels staged under results/basalt, readback/population/envelope checks passed. No source/timing changes or recollection. Terminal A0 four applicable projects plus AM A1 ready for next orchestrator-signalled quiet window; Drawing/Fidelity/cold/payload/edit not collected.

- 2026-12-21T11:49:17+00:00 — pushed browser evidence `55c2e9100d2c25cdb69c1b1dc325de8c69b8b23c`. Code pin remains180b0f0. Terminal A0 four declared projects (AM/M13/BM/ZM), then AM A1 + offline A/A, prepared and awaiting orchestrator GO. Measurement checkout clean180b0f0; no active prep/build/collection on this lane.

- 2026-12-21T11:55:04+00:00 — quiet terminal A0 12runs (11:50:09–11:51:26UTC), AM A1 3runs (11:51:38–11:52:20UTC) completed with zero timeouts/blocked. Clean180b0f0 collector/reader. Offline A/A byte/input/method/actual-child-runtime checks passed; flowchart ratio0.9173 envelope0.6052–1.3512. Four-entry common505, pairAM/M13common1334. Retained raw/calibration/panels readback passed, publication staged. Functional Drawing now running127 reviewed cases; Fidelity original control352files started using qualified runtime. These may run beside resumed writers by orchestrator instruction, with resource-related failures unqualified; no further timing collection authorized while writers active.

- 2026-12-21T12:01:58+00:00 — Drawing original180b0f0 collection complete1270rows with one introduced harness blocker: M13 terminal ASCII result object reached retained-text storage (127unrun). Shared post-clock carrier decoder repaired in terminal-renderer/DaveBench/Drawing consumers; invoke and timed API boundary unchanged. Cross-consumer regression red1 then green9 affected tests; full TypeScript/lint passed; independent review no finding. Timing captures remain valid, no performance recollection. Original AM Drawing: SVG125correct/1unknown(label overlap proof unavailable)/1rendererfailure(bare subgraph); terminal126correct/1same rendererfailure. All raw failures retained. Next push repair, clean frozen helper revision, recollect only127 missing M13 terminal functional cases, then structure/layout replay. Fidelity original control continuing.

- 2026-12-21T12:11:39+00:00 — repaired M13 terminal functional subset127cases complete:121correct/2incorrect/4unknown, no blocks. Existing checked merge replaced only its127unrun rows; all other raw Drawing observations preserved. Initial Drawing180b0f0 finished11:58:37 before Fidelity checkout incident; repair001425d captured12:03:02–12:03:06 separately. Drawing label archive/summaries readback passed. Incident details persisted with explicit conditional qualification (not immutable180): HEAD switched12:02:09–12:02:29, actual Fidelity execution graphs33/2/1 modules identical; final normal identity/audit checks pending. Structure/layout replay in progress; sandbox startup failures were environmental and retried outside sandbox without renderer calls.

- 2026-12-21T12:14:35+00:00 — pushed data-only Drawing/incident evidence `7ed55e169b03a331e35766273732d68ed4a0df25`; active Fidelity measurement180b0f0 and Drawing-repair001425d checkouts remain untouched. Fidelity control completed352files/7364tests (7346passed,0failed,18skipped), receipt present; AM target running. Preserve conditional incident qualification until final execution identity/target/audit checks pass. Structure replay reached400/1270 rows; layout275/432; repaired M13 terminal structure subset complete. No timing collection running.

- 2026-12-21T12:18:42+00:00 — layout replay complete432retained rows, no renderer invoked. Most six-entry common geometry sets empty because M13 unassessed; label-overlap48 and label/group-border45 common cases count0 for all. Full per-row limits retained, no universal G6 quality claim. Structure800/1270 and Fidelity AM263environment records still progressing. No timing collection active; collection checkouts immutable after recorded incident.

- 2026-12-21T12:22:29+00:00 — structure replay complete1270rows + repaired M13 terminal127. Same corpus/profile/observer sources matched; combined view unique1270identities, existing aggregateStructure used. Full original replays/source obligations/controls and bounded counts archived; no rendering/timing rerun. Fidelity control receipt exists; AM target raw Vitest finished352files, Zombie target now running. Final semantic Fidelity classification and executed-input identity/audit check still pending; checkout incident remains explicit/conditional.

## Fidelity ownership handoff — 2026-12-21T12:33Z

Root takes over monitoring/publication of the existing job; do not restart, stop, move, checkout, install, build or edit anything under its executing inputs. No further timing collection is authorized while writers are active. Full B0, G1–G8 and cutover remain unqualified.

Executing Trident worktree: `/workspace/basalt-lanes/measurement`, detached `180b0f0bda6b6057704a990e13dc353882e7befc`. It is immutable **after** the separately retained 12:02:09–12:02:29 UTC checkout incident; never call the whole run an immutable-180 execution. `results/basalt/fidelity-checkout-incident.json` records temporary `001425d0997f9e42541daa2ecfb239da807732b2`, restoration, unchanged 33/2/1-module actual dependency maps and the conditional review. Final normal identity/audit acceptance remains required. Drawing replay checkout `/workspace/basalt-lanes/drawing-repair` at001425d is separate and idle; leave it untouched too.

Other immutable inputs: Mermaid source `/workspace/basalt-tools/mermaid-fidelity-source` at `2086904e76c692331e34a45d7cc3bc30860d040e`; pinned oracle `/workspace/basalt-tools/mermaid-oracle` (Mermaid12.3.0/parser2.0.1/jsdom26.1.0); qualified Vitest/realCanvas runtime `/workspace/basalt-tools/mermaid-fidelity-runtime` (`preparation.json`); prepared peers `/workspace/basalt-tools/reference-A0/community-prepared.json`; frozen catalog `/workspace/basalt-tools/baseline-versions/catalog.json`. Original AM source9dd3e47360a3a96c0c10aabb943b342bb650a5bb, tarball `/workspace/basalt-tools/reference-pack/agentic-mermaid-0.6.0.tgz` SHA256 `465da08702279d5f5812cbd74cf5edf32abc67f9437cecedd450638d4ea377e1`.

Live unified exec session **70923**; shell PID15814, dispatcher PID15817, collector PID15825. Current Vitest runner PID70135 started12:27:18UTC for Beautiful Mermaid; worker PIDs change per file. Do not signal any of them. Session may be agent-local: if root cannot poll70923, process liveness + logs/final `results.json` are sufficient; do not reattach by restarting. Log `/workspace/basalt-tools/fidelity.log`; raw output `/workspace/basalt-tools/collections/fidelity`. Target order is control Mermaid12.3 → original AM0.6 candidate → Zombie5.18 → Beautiful1.1.3 → Pele1.13 → Mermaid13.0.0. One worker,20-minute bound **per target**, no timing/speed claims from this concurrent functional run.

Exact launch, already running from measurement (do not rerun):

```sh
MERMAID_REFERENCE_DIR=/workspace/basalt-tools/mermaid-oracle PATH=/workspace/basalt-tools/node_modules/@oven/bun-linux-x64/bin:$PATH bun commands.ts mermaid:fidelity --upstream /workspace/basalt-tools/mermaid-fidelity-source --reference /workspace/basalt-tools/mermaid-oracle --runtime /workspace/basalt-tools/mermaid-fidelity-runtime --prepared /workspace/basalt-tools/reference-A0/community-prepared.json --catalog /workspace/basalt-tools/baseline-versions/catalog.json --projects mermaid-js/mermaid,mermaid-js/mermaid@13,obsidianmd/pele,adewale/agentic-mermaid,lukilabs/beautiful-mermaid,dfadler/zombie-mermaid --workers 1 --timeout-minutes 20 --out /workspace/basalt-tools/collections/fidelity > /workspace/basalt-tools/fidelity.log 2>&1
```

Progress snapshot12:31UTC: control352files/7364native tests (7346passed,0failed,16pending plus2other skipped); AM352files/6439native tests (3074passed,3290failed,73pending); Zombie352files/6360native tests (1246passed,5039failed,73pending). These native dispositions are **not** semantic Fidelity verdicts. Each completed target has352 consolidated environment records. Beautiful had203 environment fragments. Fragment disappearance after completion is normal: `combineAudit` concatenates into `environments.jsonl`/`audit.jsonl` and deletes parts. Next Pele and M13. Check at sensible intervals; no need to poll every second:

```sh
ps -p 15814,15817,15825 -o pid,ppid,etime,args
tail -n 12 /workspace/basalt-tools/fidelity.log
python3 - <<'PY'
import json,pathlib
for d in sorted(pathlib.Path('/workspace/basalt-tools/collections/fidelity').iterdir()):
 if not d.is_dir() or not (d/'job.json').exists(): continue
 j=json.loads((d/'job.json').read_text()); p=d/'vitest.json'
 v=json.loads(p.read_text()) if p.exists() else None
 e=d/'environments.jsonl'
 print(j['target']['project'], {k:v.get(k) for k in ['numTotalTests','numPassedTests','numFailedTests','numPendingTests']} if v else 'running', 'environment parts',len(list(d.glob('environments.jsonl.*'))), 'consolidated',sum(1 for _ in e.open()) if e.exists() else None)
PY
```

### Final acceptance (after collector exits, read-only)

A successful exit must leave top-level `results.json`; final source identity is recomputed by `unified/mermaid-fidelity.ts:341` before writing it. Each target also rechecks parser bridge recipe/Bun bytes/prepared artifact after its runner. Collector output errors, absent final output, `runner-error.txt`, `blocked`, missing/unobserved files, adapters/view gaps and unsupported assessments remain explicit. Timeout/resource failure is unqualified and never automatically a renderer defect. Do not rerun just to remove bad scores. If identity/audit fails, retain everything, identify the affected scope, request independent review and rerun only demonstrated affected work into a fresh directory.

Run the following from **measurement**, keeping the original locale/environment (no NODE_OPTIONS/TZ/LANG changes). It recomputes actual execution identity, validates control evidence byte digests, validates every target's observed environment and retained case population, rechecks actual prepared artifact bytes and prints bounded semantic/scored dispositions. Expected control identity `7e2392a9135e0a186bb523647e8c8f2b7f48344ec9af1f1877466f8a922ce4f1`. These checks do not convert adapter gaps into passes or erase the checkout incident.

```sh
/workspace/basalt-tools/node_modules/@oven/bun-linux-x64/bin/bun --eval '
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { fidelityControlIdentity, assertReusableControl } from "./unified/fidelity-control.ts";
import { environmentSummary } from "./unified/mermaid-fidelity/environments.ts";
import { verifyBenchmarkArtifact } from "./unified/benchmark-versions.ts";
import { runtimeIdentity } from "./portable/artifacts.ts";
const root="/workspace/basalt-tools/collections/fidelity";
const read=p=>JSON.parse(readFileSync(p,"utf8"));
const lines=p=>readFileSync(p,"utf8").trim().split("\n").filter(Boolean).map(JSON.parse);
const result=read(join(root,"results.json"));
const controlDir=join(root,encodeURIComponent("mermaid-js/mermaid"));
const controlJob=read(join(controlDir,"job.json"));
const actual=fidelityControlIdentity(controlJob.upstream,controlJob.reference,controlJob.runtime,controlJob.files,controlJob.pin,runtimeIdentity(process.env.NODE_BIN??"node"));
if(actual!==controlJob.controlIdentity||actual!==result.controlIdentity)throw Error("Final execution identity mismatch");
assertReusableControl(controlDir,actual);
if(result.selectedFiles!==352||result.results.length!==6)throw Error("Unexpected selected files/targets; inspect before qualification");
const population=result.results[0].cases.length;
for(const row of result.results){
 const dir=join(root,encodeURIComponent(row.project)); const job=read(join(dir,"job.json"));
 const env=environmentSummary(job.files,lines(job.environmentAudit),job.target.tool==="mermaid");
 if(env.unobserved||row.cases.length!==population)throw Error("Incomplete observed population: "+row.project);
 if(job.target.peer?.artifact)verifyBenchmarkArtifact(job.target.peer,job.target.peer.node);
 console.log(JSON.stringify({project:row.project,environments:env,missingFiles:row.missingFiles,counts:row.counts,scored:row.scored,runnerError:existsSync(join(dir,"runner-error.txt"))}));
}
console.log(JSON.stringify({controlIdentity:actual,blocked:result.blocked,notApplicable:result.notApplicable,population,selectedFiles:result.selectedFiles}));
'
```

Also review raw `audit.jsonl` records and final cases: retained `gaps`, `faults`, unsupported provenance and no-call records are expected to remain classified, not hand-waved. Existing reducers in `unified/mermaid-fidelity.ts` and scoring.ts own those semantics; don't derive a score from native Vitest counts. Top-level `scoring`, inventory, outsideSelectedRunner and missingFiles delimit what the qualification covers. View review for newly separate Mermaid13 may leave it unassessed; preserve that fact.

### Publication without changing executing source

Only edit `/workspace/basalt-lanes/baseline`, branch `basalt/baseline`; do not checkout or edit measurement/runtime/source/reference paths. Confirm the process has exited and no raw files are changing before copying. Preserve all six target job/control/native/audit/environment/runner records, top-level results and launch log. Suggested deterministic archives from baseline:

```sh
python3 - <<'PY'
import gzip,pathlib
p=pathlib.Path('/workspace/basalt-tools/collections/fidelity/results.json')
pathlib.Path('results/basalt/fidelity.json.gz').write_bytes(gzip.compress(p.read_bytes(),mtime=0))
PY
tar --sort=name --mtime=@0 --owner=0 --group=0 --numeric-owner -czf results/basalt/fidelity-captures.tar.gz -C /workspace/basalt-tools/collections fidelity -C /workspace/basalt-tools fidelity.log
```

Verify gzip JSON readback, tar membership, all six unique project identities, equal retained control callback populations and environment/control checks above. Archive all raw failures; do not silently drop blocked/out-of-runner rows. Update `results/basalt/README.md` with exact source identity, raw/scored dispositions, admission/scope, failed/unverified/not-run gates and the incident's final conditional outcome. Update the incident JSON qualification only when supported by final checks, retaining original window/revisions/record limits. Add final command/result/UTC/next actions here, then coherent data-only commit and `git push origin basalt/baseline` (escalate network if needed). Data-only evidence commits do not change collector pin001425d or original capture source180b0f0. Do not create a PR or overwrite release league files. Parent AM integration progress log can link the final pushed SHA.

## Fidelity handoff completed — 2026-12-21T12:53:49+00:00

Root published `eb25f7f` to `origin/basalt/baseline`. Collector ended normally with final results at12:50:33UTC; no executing Fidelity processes remain. Final recomputed identity/control receipt/artifact/environment audit passed (`/workspace/basalt-evidence/fidelity-final-audit.ts`); all6targets observed352files/7364retained callback positions, zero runner errors or unobserved environments. Deterministic gzip/tar readback, membership and unchanged-source file checks passed; raw32files plus log retained. Incident final conditional checks passed with checkout immutability still explicitly disclaimed. AM0.6 exact archive view is not reviewed: all4844scored callbacks remain Trident-blocked, not0%correctness; no AM Fidelity/G5 qualification. M13 retains view/binding gaps too. No timing recollection. Retention under results/basalt/fidelity*; current release leagues untouched. Next baseline dependency: review exact-source AM view before affected semantic classification can qualify; cold/payload/heap/edit and fullB0 remain incomplete. No further collection running; measurement180b0f0 and repair001425d remain clean and frozen.
