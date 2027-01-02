# Prepared campaign cost for Pele, Siren and Agentic Mermaid

These are **observed elapsed minutes and seconds** on shared Linux x86-64. Each row sums separate commands, even when other work overlapped. A row estimates the cost of issuing its stages sequentially under this load. Use these to budget a repeat, never to rank performance. [Recorded counts, durations and source-result digests](campaign-costs.json).

| Release | Browser SVG + PNG | Terminal | Drawing | Fidelity | Total |
|---|---:|---:|---:|---:|---:|
| obsidianmd/pele 1.13.0 | 9:26 | — | 4:40 | 56:49 | 70:54 |
| adewale/siren 0.0.1 | 8:07 | — | 4:15 | 13:05 | 25:27 |
| adewale/agentic-mermaid 0.5.6 | 16:22 | 5:04 | 7:34 | 9:05 | 38:06 |

The Pele command ran the shared Mermaid reference first. Totals use unrounded durations. The interval from writing its control job to writing the Vitest result was **32:46**. That is part of the Fidelity time. The next two commands used `--reuse-reference` with the same verified identity. The reference had 7,329 qualified callbacks, 17 unqualified and 18 skipped. Subtracting the control interval from the Pele total gives a rough incremental cost of **38:09**. Other shared setup remains included.

* Each standard DaveBench format attempts 1,342 documentation occurrences three times, following 30 warmups per round. Browser PNG uses the project-specific path recorded by Trident. Every round yielded 1,306 admitted outputs for Pele and Siren in both image formats, 1,066 for Agentic Mermaid in both image formats and 1,068 for its terminal API. Only Agentic Mermaid exposes terminal output among these prepared packages.
* Drawing covers 127 inputs per available drawing format, with SVG and terminal together for Agentic Mermaid. [Observation details](README.md#drawing-observations) include failures and unknowns.
* Fidelity covers all 352 selected test files, two workers. Completion does not mean every check is applicable or observable. See the fixed parser-model slice below. No row is a replacement for the published league.
* Excludes package acquisition, builds, Chromium installation, optional Node and repeat profiles, structure/layout replay and report publication. The [separate wider sweep](../../../ports/WIDE.md) measures one process over a different corpus.

## How much of the parser-model slice could Trident assess?

| Project | Passed | Failed | Unsupported | Unassessed | Assessed |
|---|---:|---:|---:|---:|---:|
| obsidianmd/pele | 3006 | 76 | 161 | 262 | 87.93% |
| adewale/siren | 3006 | 76 | 161 | 262 | 87.93% |
| adewale/agentic-mermaid | 2131 | 89 | 1061 | 224 | 63.34% |

The denominator is the source-path slice from `fidelity:coverage`, which differs from the release ranking population. Treat every unsupported or unassessed operation as unresolved when interpreting this table. Observer gaps can hide differences between implementations.
