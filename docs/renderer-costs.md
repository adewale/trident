# Measured render time by renderer

These historical seconds answer how much time Trident spent inside timed calls across three complete DaveBench rounds. They exclude setup and untimed work. **The frozen files do not establish per-renderer wall time for the full suite.** There are no measurements here for newly added renderers or for upgrades that have yet to run. See [the release selections](renderer-updates.md).

## Trident 0.5.0 · 29 November 2026

Every populated cell sums the three recorded rounds over 1,342 attempted documentation examples each, including failures and the four reference rejections. The league credits only 1,338 accepted inputs. The 51 lanes account for 153 rounds and 205,326 timed attempts. Totals sum unrounded values across available formats. A dash means no measurement.

| Project | Measured version | SVG s | PNG s | Terminal s | Total s |
|---|---|---:|---:|---:|---:|
| 1jehuang/mermaid-rs-renderer | 0.3.1 | 33.226 CLI | 94.853 CLI own | — | 128.079 |
| adewale/agentic-mermaid | 0.5.6 | 15.177 | 38.024 | 15.956 | 69.157 |
| AlexanderGrooff/mermaid-ascii | 1.6.2 | — | — | 31.174 CLI | 31.174 |
| anomalyco/opencode | 2.4.1 | — | — | 1.864 | 1.864 |
| crabtalk/bezel | 0.2.32 | 0.832 | 21.659 | — | 22.490 |
| crafter-station/mermaid | 0.0.3 | 0.957 | 12.580 | 0.465 | 14.002 |
| dfadler/zombie-mermaid | 5.18.0 | 5.081 | 26.726 | 6.431 | 38.238 |
| Dicklesworthstone/frankenmermaid | 0.7.0 | 3.080 | 44.892 | 7.167 CLI | 55.139 |
| emtyty/merslim | 0.2.3 | 64.955 | 74.798 own | 1.676 | 141.429 |
| evangwt/xmermaid | 0.4.2 | 1.376 | 10.019 | — | 11.395 |
| fasouto/termaid | 0.14.1 | — | — | 1.539 | 1.539 |
| kais-radwan/ascii-mermaid | 0.1.0 | — | — | 0.457 | 0.457 |
| kitlangton/merman | 0.2.1 | — | — | 0.340 | 0.340 |
| KlangHaus/vitepress-plugin-diagram | 0.3.2 | 0.255 | 5.275 | — | 5.530 |
| Latias94/merman | 0.11.0 | 5.639 | 37.394 | 17.403 CLI | 60.436 |
| lukilabs/beautiful-mermaid | 1.1.3 | 2.974 | 8.941 | 0.559 | 12.474 |
| mermaid-js/mermaid | 12.3.0 | 100.261 | 160.062 | — | 260.322 |
| Mootikins/figurehead-rs | v0.4.3 | — | — | 86.720 CLI | 86.720 |
| obsidianmd/pele | 1.13.0 | 1.423 | 20.873 | — | 22.296 |
| orestesgaolin/mermaid | 0.5.0 | 2.437 | 20.291 | — | 22.728 |
| pub:mermaid_flutter | 0.5.0 | — | 65.325 own | — | 65.325 |
| sandyyst/dsh-plugin-mermaid-gb-svg | 0.1.5 | 0.488 | 14.945 | — | 15.433 |
| spacedock-dev/mermaidtext | git-a6b0c7657b94 | — | — | 6.601 CLI | 6.601 |
| tariqshams/mermaidtui | 0.0.6 | — | — | 0.133 | 0.133 |
| wevm/ondine | 0.0.3 | 0.698 | 20.471 | 593.355 CLI | 614.524 |
| xai-org/grok-build | git-2bdd1d6a6369 | — | — | 5.010 CLI | 5.010 |
| Yassimba/loom | 0.10.1 | — | — | 1.061 | 1.061 |
| **All** | | 238.858 | 677.127 | 777.910 | **1693.895** |

## Basalt · 21 December 2026

This is the separate [Basalt](../results/basalt/README.md) A0 panel, including Mermaid 13 and the Agentic Mermaid 0.6.0 source candidate. Do not add its costs to November or treat the candidate as an npm release. Node and browser SVG use different hosts.

| Project | Measured version | Node SVG s | Browser SVG s | PNG s | Terminal s | Total s |
|---|---|---:|---:|---:|---:|---:|
| adewale/agentic-mermaid | 0.6.0 | 22.198 | 18.749 | 62.552 | 20.928 | 124.427 |
| dfadler/zombie-mermaid | 5.18.0 | 10.843 | 9.296 | 43.102 | 9.745 | 72.986 |
| lukilabs/beautiful-mermaid | 1.1.3 | 5.794 | 5.246 | 14.214 | 0.825 | 26.079 |
| mermaid-js/mermaid | 12.3.0 | — | 161.872 | 281.820 | — | 443.692 |
| mermaid-js/mermaid@13 | 13.0.0 | 8.741 | 6.930 | 72.823 | 9.873 | 98.366 |
| obsidianmd/pele | 1.13.0 | 2.236 | 2.959 | 39.716 | — | 44.911 |
| **All** | | 49.812 | 205.051 | 514.227 | 41.372 | **810.462** |

## Reading and verifying the figures

- **CLI** includes a fresh process per call. Other cells measure a persistent API with initialization excluded. **own** marks the renderer’s own PNG interface. Other PNG cells include Trident’s Chromium conversion of the SVG. The converted PNG measurement includes rendering again.
- Timing omits 30 warm-ups per round, post-call admission, package acquisition, builds, harness orchestration, evidence writing, Drawing Correctness, Mermaid Fidelity and profiling. Warm-ups do not demonstrate cache hits. A quick rejection can lower a total, and projects differ in the number of supported formats. Use these sums to budget timed calls, not to rank quality or speed.
- For each project, version and format in the [release report](../results/release/report.json), sum `runs[].totalMs` for rounds 1–3 and divide by 1,000. The median of those three raw fields matches `rankings[format][].medianTotalMs` for every lane. The [image](../results/release/images.json) and [terminal](../results/release/terminal.json) runs match the report. The three [Flutter](../results/release/native-png.json) runs are already in the image file.
- Apply the same check independently to Basalt [Node](../results/basalt/node-a0.json.gz), [browser](../results/basalt/browser-a0.json.gz) and [terminal](../results/basalt/terminal-a0.json.gz). Each column covers the A0 cohort only. Other experiments, alternate candidates, control repeats and diagnostics are excluded.
- To estimate a complete run, measure elapsed time per project and phase from preparation through publication, retain the outcome even if blocked, and report cold installation and prepared reruns separately. Subtracting timestamps of a shared or assembled campaign cannot recover those project timings.
