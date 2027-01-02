# Local verification · Linux x86-64, Node 24.22.3

A shared four-core host was also building ports and running tests. Durations below describe the cost of these runs on this host. They are unsuitable for speed rankings. The [method and commands](../../renderer-study.md) and [historical render-only costs](../../renderer-costs.md) distinguish wall time from API time.

## 19 new catalog projects

One pass over all 127 Drawing Correctness sources per interface, including setup of a worker or a fresh process for each CLI call, delivery, format admission and teardown. Package acquisition and verification, label observation, browser conversion and Fidelity are outside these seconds. Each entry gives admitted outputs out of 127 followed by elapsed seconds. A dash means the sweep did not invoke that interface. The 26 interfaces made 3,302 attempts. [Machine-readable summary and failed IDs](admission.json).

| Project | Version | SVG | Terminal | Native PNG | Sweep wall seconds |
|---|---|---:|---:|---:|---:|
| benediktziegler/naiad | 0.2.2 | 127 · 7.67s | 93 · 4.94s | — | 12.61 |
| dskripchenko/diagrams | 1.5.1 | 111 · 26.52s | — | — | 26.52 |
| fengwk/html-view-skill | 0.5.4 | 126 · 32.47s | — | — | 32.47 |
| jaemk/sirene | 0.16.0 | 127 · 7.55s | 126 · 2.11s | 126 · 77.74s | 87.40 |
| keonik/eel | 0.8.1 | 127 · 5.95s | — | 126 · 40.85s | 46.81 |
| kevinswiber/mmdflux | 2.6.1 | 90 · 5.64s | 90 · 6.45s | — | 12.09 |
| Leosdc/termaid | 0.3.0 | — | 95 · 1.74s | — | 1.74 |
| LinkeTh/zonks | 0.4.0 | 127 · 21.60s | — | — | 21.60 |
| mizchi/moomaid | 0.1.0 | 121 · 2.96s | 120 · 4.04s | — | 7.00 |
| p10node/office-engine | 0.24.0 | 107 · 10.49s | — | — | 10.49 |
| platformatic/mermaid-blood | 0.2.0 | 94 · 0.79s | — | — | 0.79 |
| rickthegreatest/boxmaid | 0.2.0 | — | 124 · 6.23s | — | 6.23 |
| s00d/on-codemerge | 2.9.0 | 106 · 14.22s | — | — | 14.22 |
| sebastian-software/ferrigura | 0.18.0 | 111 · 6.28s | — | — | 6.28 |
| szostak.slawomir/seeduml | 0.1.8 | 126 · 21.39s | — | — | 21.39 |
| vietgs03/layra | 0.5.0 | 101 · 2.26s | — | — | 2.26 |
| william1010121/mermaid-to-ascii | 0.2.1 | — | 66 · 75.67s | — | 75.67 |
| yjun1806/ursula-diagram | 0.2.5 | 121 · 44.43s | 121 · 32.29s | — | 76.72 |
| yungSNAT/ApollinaireASCII | 0.18.0 | — | 106 · 3.63s | — | 3.63 |

Zonks, Eel, Sirene and Naiad each produced admissible SVG for all 127 cases. This is a reason to collect label, relationship and layout evidence next. It gives none of them automatic credit for those properties. The initial mermaid-to-ascii worker timed out after 68 attempts. The table uses the complete rerun with worker restarts, including two 15-second timeouts.

To reproduce, prepare the 19 [surveyed projects](../../renderer-discovery.md) and run `bun scripts/check-renderers.ts CATALOG PREPARED FRESH_DIR` with the prepared Node/CLI manifest. This diagnostic uses the standard SVG, PNG and terminal admission checks on the drawing corpus, including empty drawings.

## Drawing observations

The following are full 127-case label assessments in Chromium or the terminal observer. Wall seconds include launching the browser, observer qualification, rendering, retaining the outputs and assessing labels. A multi-format project was measured in one invocation.

| Project | Format | Verified | Incorrect | Renderer failure | Unknown | Command wall seconds |
|---|---|---:|---:|---:|---:|---:|
| obsidianmd/pele | svg | 124 | 0 | 1 | 2 | 279.6 |
| adewale/siren | svg | 125 | 0 | 1 | 1 | 255.2 |
| adewale/agentic-mermaid | svg | 122 | 1 | 3 | 1 | 454.5 |
| adewale/agentic-mermaid | terminal | 124 | 0 | 3 | 0 | included above |
| wevm/ondine | svg | 124 | 0 | 1 | 2 | 581.7 |
| wevm/ondine | terminal | 116 | 5 | 1 | 5 | included above |

[Case IDs and reasons](drawings.json). Both Pele and Siren rejected the ZenUML checkout example. Both hit the observer deadline on the large flowchart. Pele had a separate unresolved glyph check on repeated self-loops. Agentic Mermaid rejected Hebrew state identifiers, a Japanese ER diagram and an unnamed subgraph in both formats. Its hand-drawn ELK case failed SVG label visibility and canvas checks. Unknowns are observer limitations. Do not use them to break a tie.

## First visits and repeats

Each profile makes 3,972 document calls, three fresh workers × 662 distinct sources × two visits, plus edit probes. The retained raw records contain hashes, durations and diagnostics. The Siren receipt omits a machine-local archive path. Times in the last column include process startup, artifact verification, document loading, admission, IPC and storage. Commands were run separately.

| Project | Paired in every round | Median first call, ms | Median repeat call, ms | Whole profile seconds |
|---|---:|---:|---:|---:|
| obsidianmd/pele | 644 | 0.827 | 0.637 | 62.6 |
| adewale/siren | 644 | 0.943 | 0.063 | 60.6 |
| adewale/agentic-mermaid | 524 | 86.091 | 43.665 | 647.7 |
| wevm/ondine | 644 | 0.242 | 0.197 | 105.4 |

Call medians use exactly the 508 sources successful on both visits in every round for all four projects. Each kept the same admission decision and identical SVG bytes across immediate pairs. All four rendered the edit and revert control labels. Siren showed the largest repeat benefit. A repeat can exploit several mechanisms, so the ratio cannot establish a cache hit rate.

Pele and Siren alone shared 644 successes. Eight SVGs differed in every round. A fixed-time replay found theme styling in Gantt, different paths in architecture and Sankey, rounding in Sankey, and different dimensions in tree view and mind map. Inspect those before asserting visual equivalence. Of 18 sources outside the paired set, 16 were ZenUML. For Agentic Mermaid, use case, Wardley, railroad and tree view accounted for 91 of 138 outside its own paired set.

From the repository root run the following to reproduce the comparison, or compare Pele and Siren alone for the larger matched set.

```sh
D=docs/evidence/2027-01-renderers
bun scripts/compare-profiles.ts "$D/pele" "$D/siren" "$D/agentic-mermaid" "$D/ondine"
```

## A broader check on one port

[Elvis Go v0.3.0](elvis-docs.json) matched all 522 Pele examples byte for byte. The full `davebench:port` command took 207.9 seconds here, including the Mermaid source control. In each of three rounds, 1,304 of 1,342 occurrences returned admissible SVG. All four oracle rejections were among its refusals. The other 34 misses were 32 ZenUML and two Gantt cases. The [port sweep](../../../ports/VERIFICATION.md) and the larger corpus answer different questions.

## Cache control experiment

Zonks 0.4.0 was run once with zero cache budget, then with the default 16 MiB budget. Each setting used three new persistent Renderer instances, the same fonts and the same rotations. Both admitted the same 658 of 662 inputs on both visits in every round. None of those SVG hashes differed between modes or immediate visits.

| Cache budget | Peak reported bytes | Median first call | Median repeat call | Profile wall |
|---|---:|---:|---:|---:|
| Zero | 0 | 12.952 ms | 10.568 ms | 182.4 s |
| 16 MiB | 9,885,881 | 10.561 ms | 7.893 ms | 186.6 s |

Even with **zero retained bytes**, immediate calls were faster. A repeated render alone cannot quantify a cache benefit. Lower call medians with caching also coexisted with a slightly longer command wall time. The host was contended and mode order was fixed. Alternate the order across independent process pairs and collect same-mode controls before claiming an effect size.

```sh
D=docs/evidence/2027-01-renderers
bun scripts/compare-profiles.ts "$D/zonks-off" "$D/zonks-on"
```
