# Agentic Mermaid release versus HEAD — 29 November 2026

All 27 implementations were recollected with updated Trident adapters and frozen current releases. Agentic Mermaid uses HEAD `927b907d79325d8db5b6b892f51fd7b3fd7c94d6` (package 0.5.7); released 0.5.6 was separately remeasured with the same harness and pinned inputs. Historical published results are unchanged.

## Agentic Mermaid: release versus HEAD

| Benchmark | 0.5.6 | HEAD |
| --- | ---: | ---: |
| DaveBench svg completed / 1,338 accepted | 1066 | 1332 |
| DaveBench png completed / 1,338 accepted | 1066 | 1332 |
| DaveBench terminal completed / 1,338 accepted | 1068 | 1332 |
| Drawing svg correct / 127 | 122 | 126 |
| Drawing terminal correct / 127 | 124 | 126 |
| Fidelity passes / 3327 scored | 2272 | 2791 |
| Fidelity assertion/candidate faults | 107 | 133 |
| Fidelity unassessed callbacks | 43 | 180 |

All 2272 previous Fidelity passes remain passes; HEAD adds 519. It fixes 45 old failures, while 71 callbacks previously stopped by unsupported behavior now reach assertions and fail. The higher failure count therefore does not represent lost previous passes.

HEAD still has 180 unassessed callbacks: 84 binding gaps, 92 unconfirmed capability assessments and 4 unverified refusals. New model coverage exposes more questions for Trident; these remain explicit rather than being counted as passes or failures.

The Drawing improvement includes the missing mindmap label and the Hebrew state/Japanese ER identifiers. The formerly unknown SVG quadrant case is now assessable and correct. Both formats retain one unnamed-subgraph refusal; there are no Drawing regressions. Drawing checks label correctness and supported structural obligations, not every aspect of diagram geometry.

DaveBench SVG completion changes by family (reference-accepted documentation occurrences):

| Family | Newly completed | Former completions lost |
| --- | ---: | ---: |
| flowchart | 2 | 0 |
| usecase | 56 | 0 |
| gantt | 2 | 0 |
| agentflow | 24 | 0 |
| venn | 20 | 0 |
| treeview | 36 | 0 |
| wardley | 46 | 0 |
| cynefin | 10 | 0 |
| railroad | 44 | 0 |
| swimlane | 26 | 0 |

All three formats retain their per-input gain/loss lists in the comparison JSON. The counts include repeated documentation examples under the unchanged DaveBench rule.

Six accepted documentation inputs still fail in every format: two occurrences of Gantt `excludes weekdays`, two Journey examples with scores 6/7 outside Agentic’s accepted 0–5 range, and two Gantt examples refused by Agentic’s default raw-themeCSS policy. These include repeated examples under the unchanged occurrence-counting rule. [Exact failure list](evidence/parser-version-review-2026-11-29/remaining-doc-failures.json).

Fidelity pass changes by family:

| Family | Newly passing | Former passes lost |
| --- | ---: | ---: |
| parser | 24 | 0 |
| agentflow | 131 | 0 |
| class | 39 | 0 |
| cynefin | 3 | 0 |
| flowchart | 37 | 0 |
| git | 2 | 0 |
| railroad | 58 | 0 |
| sequence | 35 | 0 |
| state | 15 | 0 |
| treeView | 31 | 0 |
| usecase | 31 | 0 |
| er | 113 | 0 |

The [per-callback comparison](evidence/parser-version-review-2026-11-29/benchmark-comparison.json) separates assertion failures, verified refusals, confirmed native absences and remaining Trident gaps. Release and HEAD use the same fresh control and cohort-based scored population. The adapter update is applied to both versions, so an improvement is not inferred from the previously unreviewed-version gate.

### Timing

| Format | Release median seconds | HEAD median seconds | Boundary |
| --- | ---: | ---: | --- |
| svg | 4.757 | 4.191 | Chromium public SVG API |
| png | 12.299 | 14.130 | Chromium SVG API + canvas PNG conversion |
| terminal | 5.247 | 4.034 | persistent Node public terminal API |

Each time is the median of three complete documentation passes. Completion changes alter the amount of successful work, so these totals are not a speed comparison on an equal successful subset. PNG for Agentic is Trident canvas conversion of its public SVG output. All timings ran serially after correctness, Fidelity and build jobs stopped.

The benchmarks cover diagram output and public parse contracts. HEAD’s editor palette/settings/export interactions are outside this benchmark scope.

## Trident changes and collection

Reviewed eight previously gated parser releases and the exact Agentic HEAD revision; fixed Vitest loading of a selected public package from an external artifact cache; normalized native Dart LabelText objects, bound new Frankenmermaid kanban/central-connection fields, and bound Agentic typed sequence notes/activations. Updated Mermaid Flutter/core to 0.5.0 and rebuilt/sealed both native Linux targets. No benchmark inputs, observers or scoring definitions changed. New individual native concepts can still require per-case bindings; gaps remain explicit.

DaveBench completed 153 timed full-cohort passes plus nine Agentic release-baseline passes over 1,342 documentation occurrences (1,338 reference-accepted). Drawing collected 4445 observations in 35 format/project lanes, with no blocked lanes. Fidelity ran all 352 files for 24 applicable implementations including the reference, qualifying 7346 callbacks; 3327 are scored. Three implementations have no public parser interface under the applicability rule.

[Comparison data](evidence/parser-version-review-2026-11-29/benchmark-comparison.json) · [Frozen versions](evidence/benchmark-campaign-2026-11-29/versions.json) · [Frozen catalog](evidence/benchmark-campaign-2026-11-29/catalog.json) · [Native model review](evidence/parser-version-review-2026-11-29/README.md) · [Validation](evidence/parser-version-review-2026-11-29/validation.md)

The raw full-cohort collections remain retained as workspace artifacts. This repository records the dated Agentic comparison and frozen inputs alongside the native schema review; historical published release results retain their original collection.
