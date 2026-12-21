# Basalt baseline — Node and Chromium collections

**Partial baseline.** This is the original pipeline before Basalt implementation,
not a Basalt speedup or a replacement for the current release leagues.
Terminal, Drawing Correctness, Fidelity, cold start, payload, heap and edit
measurements remain uncollected for this candidate. Node SVG and Chromium
SVG/converted PNG are retained as separate boundaries. G5–G8 and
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
