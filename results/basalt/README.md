# Basalt baseline — rendering collections

**Partial baseline.** This is the original pipeline before Basalt implementation,
not a Basalt speedup or a replacement for the current release leagues.
Historical Fidelity observations are retained with unreviewed-view gaps. A
[separate fresh original-AM panel](fidelity-am06-reviewed.md) follows exact
view review and retains its failures, unsupported operations and gaps; cold start,
payload, heap and edit measurements remain unqualified for this candidate. Drawing label observations are retained with their limits;
structure and layout observations are retained below with explicit unassessed
geometry and observer-profile limits. Node SVG, Chromium SVG/converted PNG
and public terminal output are retained as separate boundaries. G5–G8 and
family cutover readiness are not established.

Node collector: clean detached Trident
`630a958c034e3cbb71bb5cb50387f4d48c1d4644`. Chromium collector/reader:
`180b0f0bda6b6057704a990e13dc353882e7befc`. Node A/A reader: `bd32729`
(reader-only repair; the raw timings were not recollected).
Original Agentic Mermaid source: `9dd3e47360a3a96c0c10aabb943b342bb650a5bb`,
built with `bun run build` and packed with `npm pack --ignore-scripts` from a
clean tracked checkout. Candidate package version is `0.6.0`; source revision
and archive bytes identify it, not that unreleased version alone.
Tarball SHA-256:
`465da08702279d5f5812cbd74cf5edf32abc67f9437cecedd450638d4ea377e1`.

The Node five-peer collection ran on 21 December 2026, 11:04:09–11:05:30 UTC;
the independent AM preparation/collection ran 11:06:13–11:06:43 UTC.
No writer, build or test ran alongside the collections. All 18 runs completed
without worker timeouts or blocked lanes. Actual renderer runtime: Node
24.19.0 on Linux x64, four-CPU cgroup quota; controller Bun 1.4.4. Full
runtime, artifact/invocation identities, per-input API times, failure positions
and source plan are retained in the compressed raw files.

## Node population and completion

Every run attempts all 1,342 documentation occurrences from Mermaid source
`370c4af57f43cb0bda05f4a9fe2d99c912ba16dd` (49 files). The pinned Mermaid
12.3.0 syntax oracle rejects four, leaving 1,338 accepted occurrences.
Admission is the same mechanical SVG admission as the browser collector and
runs after the API clock. Completion does not establish a correct drawing.
Counts below were identical in all three repeats.

| Project | Measured artifact | Raw completed / 1342 | Accepted completed / 1338 |
|---|---|---:|---:|
| Agentic Mermaid | original `9dd3e4736`, package 0.6.0 | 1334 | 1334 |
| Mermaid 13 | 13.0.0 | 1338 | 1338 |
| Pele | 1.13.0 | 1306 | 1306 |
| Beautiful Mermaid | 1.1.3 | 513 | 511 |
| Zombie Mermaid | 5.18.0 | 1120 | 1118 |

Mermaid 12 is the syntax oracle and has no Node SVG row. This is a separate
boundary from the historical Chromium league; neither completion nor timing
numbers should be silently equated with that collection.

## Equal-work times and calibration

- [Five-peer family panel](node-five-peers.md): 509 common-success inputs across
  all three runs of all five projects; none is oracle-rejected. This panel has
  inputs for class, ER, flowchart, sequence, state and XY chart only. Zero-count
  cells marked `—` mean **n/a**, not zero time or a speedup.
- [AM / Mermaid 13 supplementary panel](am-mermaid13-common.md): a distinct
  compared set, 1,334 common-success inputs spanning all 33 families; `other`
  is n/a. Its median-of-input-medians ratios have geometric mean 1.5209 across
  families (AM / Mermaid 13). This number is descriptive of this collection,
  not a demonstrated stable performance difference.
- [A/A calibration](node-aa.md): two separately invoked preparations/captures of
  the same original AM archive, using the same verified immutable installed
  cache. A0 contained all five projects with AM first; A1 contained AM only.
  Each starts a new Node worker per round, awaits the same first 30 warmups and
  every public call, and closes the worker before advancing. No other project's
  worker is open during AM. Both selected worker runtime identities match.

**The collection shows substantial timing variability.** For example, the
flowchart A1/A0 central family ratio is 1.6315 with an observed envelope of
0.1369–6.0641. The envelope is over the same median-of-input-medians estimator;
per-input and per-run values remain available. It is not a confidence interval.
These data cannot establish small speed improvements. No recollection was
performed to seek faster numbers. Post-collection cgroup counters contain
cumulative throttling, but no window deltas were recorded, so its cause cannot
be attributed to the host or CPU throttling from those counters.

## Reproduce or inspect

Freeze the six-project catalog with `versions`; prepare the original AM archive
as an explicit candidate twice into distinct preparation directories, with
`--candidate-source-revision` above. Use the retained frozen versions, not a
fresh latest-version lookup, when reproducing this collection. The pinned
Mermaid oracle is still required for documentation admission.

From the collector revision, run each preparation with:

```sh
bun commands.ts davebench:node --catalog FROZEN_CATALOG \
  --prepared A0/community-prepared.json --upstream PINNED_MERMAID_CHECKOUT \
  --projects mermaid-js/mermaid@13,obsidianmd/pele,adewale/agentic-mermaid,lukilabs/beautiful-mermaid,dfadler/zombie-mermaid \
  --out FRESH_A0_DIRECTORY
bun commands.ts davebench:node --catalog FROZEN_CATALOG \
  --prepared A1/community-prepared.json --upstream PINNED_MERMAID_CHECKOUT \
  --projects adewale/agentic-mermaid --out FRESH_A1_DIRECTORY
```

The retained `.json.gz` files decode directly with standard gzip. Decompress
`node-a0.json.gz` and `node-a1.json.gz`, then use `davebench:aa` at the reader
revision to reproduce the calibration without invoking any renderer. The
supplementary pair panel uses `davebenchCommonSuccess` over just AM and Mermaid
13 runs from the same A0 raw file; the five-peer panel uses all five.

No PR, release publication, issue or deployment was created for this work.


## Chromium SVG and PNG

The six-entry A0 collection ran 11:27:40–11:44:16 UTC on 21 December 2026;
the independent original-AM A1 ran 11:44:34–11:46:54 UTC. All 42 runs finished,
with zero timeouts and no blocked lanes. Every project uses public browser SVG
and the same Trident canvas conversion for PNG, in separate rows. Render/API
initialization, first 30 warmups per run, controller IPC, admission and reporting
stay outside the API clock; converted PNG timing includes conversion.

Each row below had identical counts in all three repeats of **each** format:

| Entry | Artifact | Raw SVG completed / 1342 | Raw PNG completed / 1342 | Accepted SVG / PNG completed / 1338 |
|---|---|---:|---:|---:|
| Original Agentic Mermaid | `9dd3e4736`, package 0.6.0 | 1334 | 1334 | 1334 / 1334 |
| Mermaid 12 oracle | 12.3.0 | 1338 | 1338 | 1338 / 1338 |
| Mermaid 13 | 13.0.0 | 1338 | 1338 | 1338 / 1338 |
| Pele | 1.13.0 | 1306 | 1306 | 1306 / 1306 |
| Beautiful Mermaid | 1.1.3 | 513 | 513 | 511 / 511 |
| Zombie Mermaid | 5.18.0 | 1120 | 1120 | 1118 / 1118 |

These are six catalog entries: Mermaid 12 and 13 are versions of one engine.
Completion is mechanical admission, not a Drawing Correctness verdict.

- [Six-entry family panels](browser-six-entries.md): 509 common-success inputs
  in SVG and, separately, 509 in converted PNG. None is oracle-rejected.
- [AM / Mermaid 13 supplementary panels](browser-am-mermaid13-common.md): a
  separate compared set, 1,334 common-success inputs for each output boundary,
  spanning 33 families. Zero-count `other` is n/a.
- [Browser A/A calibration](browser-aa.md): the same original-AM archive,
  two separately invoked preparations and collections, same verified installed
  cache and Chromium runtime. The selected SVG/PNG boundaries, source plan,
  artifact bytes, public invocation and environment match.

**A/A variability remains substantial.** Flowchart SVG A1/A0 is 0.4167 with
observed same-estimator envelope 0.1818–8.0000; converted PNG is 1.0141 with
envelope 0.5728–1.5167. This is a calibration of noise, not an improvement from
Basalt. Do not combine browser and Node rows or infer a small performance
change from them. Per-input and per-run timings remain in the compressed raw
captures and calibration output; nothing was recollected to chase a speedup.

Run the Chromium captures at the collector revision with the same frozen
catalog, pinned documentation checkout and original candidate preparation:

```sh
bun commands.ts davebench --catalog FROZEN_CATALOG \
  --prepared A0/community-browser-prepared.json --upstream PINNED_MERMAID_CHECKOUT \
  --projects mermaid-js/mermaid,mermaid-js/mermaid@13,obsidianmd/pele,adewale/agentic-mermaid,lukilabs/beautiful-mermaid,dfadler/zombie-mermaid \
  --out FRESH_A0_DIRECTORY
bun commands.ts davebench --catalog FROZEN_CATALOG \
  --prepared A1/community-browser-prepared.json --upstream PINNED_MERMAID_CHECKOUT \
  --projects adewale/agentic-mermaid --out FRESH_A1_DIRECTORY
```

`browser-a0.json.gz`, `browser-a1.json.gz` and `browser-aa.json.gz` retain
this collection independently of the Node files. The equal-work panels are
recomputed with `davebenchCommonSuccess` over the respective compared project
set. `davebench:aa` replays calibration after decompression without invoking any
renderer. The current release league files remain unchanged.


## Public terminal output

The four-entry A0 collection ran 11:50:09–11:51:26 UTC on 21 December 2026;
the original-AM A1 ran 11:51:38–11:52:20 UTC. Collector and reader were clean
Trident `180b0f0`. All 15 runs completed without timeouts or blocked lanes.
The four public bindings use persistent Node 24.19.0 workers. Same 1,342 raw
documentation occurrences, first 30 warmups, three repeats and post-clock
terminal admission; 1,338 occurrences are accepted by the pinned source oracle.

Counts below were identical in all three repeats:

| Entry | Artifact | Raw completed / 1342 | Accepted completed / 1338 |
|---|---|---:|---:|
| Original Agentic Mermaid | `9dd3e4736`, package 0.6.0 | 1334 | 1334 |
| Mermaid 13 | 13.0.0 | 1338 | 1338 |
| Beautiful Mermaid | 1.1.3 | 513 | 511 |
| Zombie Mermaid | 5.18.0 | 1120 | 1118 |
| Mermaid 12 | 12.3.0 | n/a | n/a |
| Pele | 1.13.0 | n/a | n/a |

Mermaid 12 and Pele declare no public terminal binding for this collection;
they were not passed to the terminal collector. Missing bindings remain n/a.

- [Four-entry family panel](terminal-four-entries.md): 505 common-success
  inputs across all three runs of the four projects. The terminal common set
  is separate from either graphical common set, even where counts coincide.
- [AM / Mermaid 13 supplementary panel](terminal-am-mermaid13-common.md):
  1,334 common-success inputs, 33 families; `other` is n/a.
- [Terminal A/A calibration](terminal-aa.md): independent preparations and
  captures of the same original-AM bytes. Actual selected worker runtimes,
  source plan, public invocation and controller environment match.

Flowchart A1/A0 is 0.9173 with observed envelope 0.6052–1.3512. This is a
noise measurement over the same estimator, not a Basalt speedup or a confidence
interval. The per-input and per-run values are retained. No timing collection
was repeated to seek a better number.

```sh
bun commands.ts davebench:terminal --catalog FROZEN_CATALOG \
  --prepared A0/community-prepared.json --upstream PINNED_MERMAID_CHECKOUT \
  --projects adewale/agentic-mermaid,mermaid-js/mermaid@13,lukilabs/beautiful-mermaid,dfadler/zombie-mermaid \
  --out FRESH_A0_DIRECTORY
bun commands.ts davebench:terminal --catalog FROZEN_CATALOG \
  --prepared A1/community-prepared.json --upstream PINNED_MERMAID_CHECKOUT \
  --projects adewale/agentic-mermaid --out FRESH_A1_DIRECTORY
```

`terminal-a0.json.gz`, `terminal-a1.json.gz` and `terminal-aa.json.gz` decode
with standard gzip; replay A/A with `davebench:aa` without rendering. The
source/output obligations and drawing correspondence still require the separate
functional collections; these timings alone do not establish G2 or G5.


## Drawing label observations

The initial functional capture used Trident `180b0f0` on 21 December 2026,
11:53:03–11:58:37 UTC, over all **127 reviewed cases**. It retained 1,270 rows
and returned outputs. These functional calls ran alongside resumed implementation
work; none of their elapsed times is a performance measurement. No row records a
resource-related timeout or memory failure.

One introduced harness defect blocked Mermaid 13 terminal output: its public
ASCII API returns an object with `text`, and the Drawing worker passed that
object to text storage. DaveBench had already decoded the same carrier after
its API clock. The shared decoder repair at Trident
`001425d0997f9e42541daa2ecfb239da807732b2` preserved the public invocation and
clock boundary, with a red→green regression through both worker protocols and
independent review. Only those **127 previously unrun terminal cases** were
collected again, 12:03:02–12:03:06 UTC, from a separate clean repair checkout.
Existing Node/browser/terminal timing captures were not recollected.

The checked `publishDrawingRun` / `mergeDrawingResults` path replaced only that
Mermaid 13 terminal lane, verifying the same corpus, frozen artifact bytes and
observer profile. All other observations remain as originally captured:

| Entry | Output | Correct | Incorrect | Renderer failure | Invalid format | Unknown | Unrun |
|---|---|---:|---:|---:|---:|---:|---:|
| adewale/agentic-mermaid 0.6.0 | svg | 125 | 0 | 1 | 0 | 1 | 0 |
| adewale/agentic-mermaid 0.6.0 | terminal | 126 | 0 | 1 | 0 | 0 | 0 |
| dfadler/zombie-mermaid 5.18.0 | svg | 120 | 0 | 3 | 2 | 2 | 0 |
| dfadler/zombie-mermaid 5.18.0 | terminal | 120 | 2 | 3 | 1 | 1 | 0 |
| lukilabs/beautiful-mermaid 1.1.3 | svg | 92 | 4 | 29 | 2 | 0 | 0 |
| lukilabs/beautiful-mermaid 1.1.3 | terminal | 83 | 14 | 29 | 1 | 0 | 0 |
| mermaid-js/mermaid 12.3.0 | svg | 123 | 0 | 1 | 1 | 2 | 0 |
| mermaid-js/mermaid@13 13.0.0 | svg | 29 | 0 | 0 | 0 | 98 | 0 |
| obsidianmd/pele 1.13.0 | svg | 125 | 0 | 1 | 0 | 1 | 0 |
| mermaid-js/mermaid@13 13.0.0 | terminal | 121 | 2 | 0 | 0 | 4 | 0 |

The merged label summary has no blocked lanes. `unknown` remains unverified:
Mermaid 13's SVG results are mostly outside the glyph observer's paint/typography
profile, not established wrong drawings. The original AM SVG unknown case is
`drawing:2295dae5ca33addf` (overlapping label text boxes prevent glyph proof).
Its one renderer failure, also present in terminal, is
`regression:68230bdf498c2525` (a bare `subgraph` rejected by the original parser).
Those original-pipeline limits were not repaired as part of this performance work.

`drawing-labels.json.gz` is the merged label summary; the original summary is
`drawing-labels-original.json.gz`. `drawing-captures.tar.gz` retains both raw
capture directories, including every original failure, the initial harness block,
returned SVG/terminal bytes and authored source/expectation bindings. Extract it
into a fresh directory to replay observers without renderer calls. The repaired
lane's capture remains separate so its collector revision cannot be confused
with the original run. These label observations do not establish topology,
layout quality, certification soundness or full G5 qualification.


## Fidelity checkout incident — qualification pending

The ongoing Fidelity collection's Trident checkout was briefly switched from
`180b0f0bda6b6057704a990e13dc353882e7befc` to
`001425d0997f9e42541daa2ecfb239da807732b2` between 12:02:09 and 12:02:29 UTC
on 21 December 2026, then restored. That was an execution-discipline error;
the full Fidelity run must not be described as an immutable-180 checkout.
Both revisions and the exact Git-reflog window are preserved in
[fidelity-checkout-incident.json](fidelity-checkout-incident.json).

The four changed code files were terminal decoders/terminal workers and their
regression test. Independent source tracing and the existing
`fidelityHarnessSources` traversal found byte-identical executed dependencies:
33 control modules, two native-target helpers and one bridge helper. No
Fidelity control, target, observer or upstream source file changed. Worker
records identify upstream files and public calls, but do not record Trident
HEAD or timestamps per callback, so they cannot prove checkout immutability.

Independent review supports preserving unaffected records **conditional on**
the collector's normal final `fidelityControlIdentity` / target checks and
observed-worker audit passing. Those checks are still pending while targets
run. Mixed or unrecorded execution identity stays unqualified; only a
demonstrated affected scope should be rerun. This incident does not overlap any
Node, browser or terminal timing window, nor the completed initial Drawing
capture. The repaired Drawing subset used its separate clean checkout.


## Layout observations from retained SVG

The observer replayed **432 rows: 72 flowchart cases × six entries**, without
invoking any renderer. [layout-observations.md](layout-observations.md) and
`layout-observations.json.gz` retain every row and its assessed/unassessed
geometry. The replay used the frozen `001425d` observer against the original
Drawing capture; it is not a new rendering or timing collection.

The six-entry common set is empty for crossings, shared/crowded paths, node
overlaps, edge/node or edge/label intersections, and most group/marker metrics:
Mermaid 13 geometry is unassessed in those profiles. Their counts are **n/a**,
not zero. Two profiles have common observations: label overlaps on 48 cases
and label/group-border intersections on 45 cases; each counts zero events for
all six entries. Those narrow observations do not establish overall quality,
complete topology or a universal comparison with Mermaid 13.

The first replay attempt was blocked before assessment by sandbox Chromium
socket restrictions (`setsockopt: Operation not permitted`, SIGTRAP). Replaying
the same retained bytes outside that sandbox completed; the launch failure is
an environment limitation rather than a renderer failure. No rendered input was
recollected and no performance number was rerun.


## Retained-output structure and source obligations

The `drawing-structure-v2` observer replayed all **1,270 original retained rows**,
then the **127 repaired M13 terminal rows**, without renderer calls or timing
collection. The combined view replaces only that formerly unrun lane after
checking identical corpus ids, authored contract, profile and observer sources;
all 1,270 project/format/case identities remain unique. Both original replays,
source-obligation observations and qualification controls remain in
`structure-replays.tar.gz`; `structure-observations.json.gz` is their combined
view through the existing `aggregateStructure` helper.

Counts below are **passed / failed / unassessed / not applicable** per 127 cases,
for the bounded topology and layout observer profiles. They are not an overall
quality score or a complete certification of every family:

| Entry | Output | Topology | Layout |
|---|---|---|---|
| adewale/agentic-mermaid 0.6.0 | svg | 41 / 1 / 73 / 12 | 90 / 1 / 35 / 1 |
| adewale/agentic-mermaid 0.6.0 | terminal | 66 / 2 / 47 / 12 | 29 / 1 / 96 / 1 |
| dfadler/zombie-mermaid 5.18.0 | svg | 56 / 10 / 49 / 12 | 88 / 5 / 33 / 1 |
| dfadler/zombie-mermaid 5.18.0 | terminal | 58 / 13 / 44 / 12 | 26 / 3 / 97 / 1 |
| lukilabs/beautiful-mermaid 1.1.3 | svg | 37 / 29 / 49 / 12 | 81 / 33 / 12 / 1 |
| lukilabs/beautiful-mermaid 1.1.3 | terminal | 41 / 36 / 38 / 12 | 21 / 31 / 74 / 1 |
| mermaid-js/mermaid 12.3.0 | svg | 70 / 3 / 42 / 12 | 88 / 3 / 35 / 1 |
| mermaid-js/mermaid@13 13.0.0 | svg | 0 / 1 / 114 / 12 | 84 / 1 / 41 / 1 |
| mermaid-js/mermaid@13 13.0.0 | terminal | 52 / 13 / 50 / 12 | 25 / 0 / 101 / 1 |
| obsidianmd/pele 1.13.0 | svg | 67 / 2 / 46 / 12 | 90 / 1 / 35 / 1 |

The graph topology profiles cover flowchart, class, state, ER and sequence, with
additional bounded SVG quadrant layout observations. Other families and
unsupported representations remain unassessed. A missing/inadmissible drawing
is a known nonpass; a failed profile is not automatically a new renderer defect,
and an unassessed observation is never a pass. Per-case checks and reasons in
the retained raw files are the authority. No baseline runtime defect was
silently repaired to improve this table.

The initial sandbox launch attempts failed before assessment because Chromium
could not create its sockets; replay outside that sandbox completed. This is an
environmental invocation correction, with no renderer or timing recollection.
Full G2/G3/G5/G6 and family cutover readiness remain unestablished by these
bounded observer panels alone.


## Fidelity: retained execution, incomplete semantic coverage

The original Mermaid Vitest control and all five candidate executions finished
on 21 December 2026. The final collection was written at `2026-12-21T12:50:33.113Z`.
It uses the pinned Mermaid source `2086904e76c692331e34a45d7cc3bc30860d040e`,
the prepared original-AM archive above and the frozen six-entry catalog.
All six targets observed all 352 selected test-file environments (jsdom),
with no runner-error or unobserved environment. The control collected 7,364
callbacks: 7,346 passed and 18 skipped. Each retained target has the same
7,364 callback positions, including explicit missing-file and adapter-gap
records; equal retained population does not mean complete candidate coverage.

The recorded `fidelity-scored-population-v3` public-parse scope selects 4,844
reference-qualified callbacks. Another 2,502 reference-qualified callbacks
are inventory. The full source inventory has 408 files; 56 files outside the
selected core-package runner remain outside this collection. These are
parser/model obligations, not rendering or drawing-quality results.

| Entry | Passed | Failed | Unsupported (retained) | Trident-blocked |
|---|---:|---:|---:|---:|
| Mermaid 12 control | 4844 | 0 | 0 | 0 |
| Original AM 0.6.0 | 0 | 0 | 0 | 4844 |
| Zombie Mermaid 5.18.0 | 1233 | 1264 | 1281 | 1066 |
| Beautiful Mermaid 1.1.3 | 237 | 1656 | 1893 | 1058 |
| Pele 1.13.0 | 3392 | 94 | 243 | 1115 |
| Mermaid 13.0.0 | 0 | 0 | 244 | 4600 |

These are the file's retained scored dispositions, not a percentage ranking.
The recorded v3 definition and unsupported provenance govern which refusals
are known nonpasses or unassessed; native Vitest pass/fail totals cannot
substitute for that classification.

**AM's exact 0.6.0 archive has no reviewed Trident Fidelity view.** Its 4,844
scored callbacks are blocked with `view not reviewed for adewale/agentic-mermaid
0.6.0`; this is missing harness coverage, not zero parser correctness.
Mermaid 13 also retains substantial view/binding gaps. Missing-file reasons,
no-call records, unsupported assessments and faults remain in the raw files.
The baseline cannot establish AM's Fidelity count or G5 until the exact
archive's view is reviewed and affected classifications are qualified. No
collection was repeated to erase a nonpass.

The executing Trident checkout was restored to `180b0f0` after the separately
recorded 12:02:09–12:02:29 UTC switch to `001425d`. It was **not immutable for
the whole run**. All actual control/target/observer dependency bytes were
identical across that switch. Final recomputed control identity
`7e2392a9135e0a186bb523647e8c8f2b7f48344ec9af1f1877466f8a922ce4f1`,
control receipt digests, prepared artifact bytes, environment populations
and retained audit checks passed. Unaffected observations are preserved with
the incident and per-worker record limits explicit; semantic gaps remain.

`fidelity.json.gz` retains the final result. `fidelity-captures.tar.gz` retains
all six jobs, raw Vitest reports, API/environment audits, runner logs, control
receipt and launch log. Archives were read back and checked for six unique
projects, complete membership, unchanged raw files and equal retained callback
populations. `fidelity-final-audit.jsonl` records final identity/environment
checks; `fidelity-checkout-incident.json` retains the incident and final outcome.
No speed measurements or current release league files changed.
