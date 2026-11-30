# How the Mermaid implementations evolved — 14 to 29 November 2026

**Latest comparison (30 November):** [The parser-API follow-up](parser-gap-closure-2026-11-30.md) isolates the newer upstream base from the SDK candidate: 12 additional passing Fidelity callbacks, no lost base passes, and 29 comparisons left unconfirmed by fresh review. Its Class metadata binding improves measurement on unchanged older artifacts. The dated comparisons below remain historical.

Agentic HEAD and Zombie Mermaid show the largest gains in documentation coverage. Latias Merman expands its terminal renderer substantially; sampled Gantt admission losses expose a Trident detector limitation. Termaid improves label correctness on the drawing corpus while refusing unsupported types that previously produced generic flowchart output; its lower completion count is not demonstrated loss of correctly implemented diagrams. Several other release updates preserve the parser behavior measured here.

**Dated baseline:** this article compares the published 14 November campaign with the frozen 29 November campaign, including Agentic `927b907d79325d8db5b6b892f51fd7b3fd7c94d6` (package 0.5.7). Follow-up binding corrections, compatibility fixes and their completed fresh campaign are reported separately. See the [follow-up report](agentic-mermaid-follow-up-2026-11-29.md) for its distinct artifacts, corrections and measurement status. In particular, the 180 unassessed callbacks below describe this frozen baseline; they are not a report on completion of the follow-up work.

**Earlier compatibility campaign (`71fe438`):** the separately measured local Agentic compatibility commit `e78e68a` completes **1,338/1,338** accepted documentation occurrences in SVG, PNG and terminal. On the final shared Fidelity scope, published 0.5.6 has **2,309** passes and frozen upstream HEAD `927b907` has **2,917**, a gain of **608** with no lost release passes; local compatibility retains that Fidelity result. Under the same corrected terminal observer, fresh Latias 0.10.0 completes **798/1,338** and 0.11.0 **1,118/1,338**: 320 per-input gains with none lost. The same-version 0.11.0 recollection gains 130 admissions (30 Gantt, 68 Gitgraph and 32 ZenUML); the older release also gains 68 Gitgraph admissions under the corrected observer. These figures do not follow by adding back only the 30 historical Gantt losses. See the [final follow-up measurements](agentic-mermaid-follow-up-2026-11-29.md). The dated tables below are preserved as the earlier campaign's evidence.

Documentation completion counts use the same **1,338 reference-accepted occurrences**, including repeated examples. Drawing counts are correct cases out of **127 per output format**. Fidelity counts passing callbacks out of **3,327 scored callbacks**. Completion means an output passed mechanical admission; Drawing primarily checks labels; neither certifies every edge, route or geometric property.

## Releases that advanced

| Implementation | Measured transition | What changed in the benchmarks |
|---|---|---|
| **Agentic Mermaid** | 0.5.6 → frozen HEAD 0.5.7 | SVG/PNG completions **1,066 → 1,332**; terminal **1,068 → 1,332**; no previous completions lost. Drawing SVG **122 → 126**, terminal **124 → 126**. A fresh release-versus-HEAD comparison under the same updated harness confirms these gains and **2,272 → 2,791 Fidelity passes**, with every previous pass retained. |
| **Zombie Mermaid** | 5.17.0 → 5.18.0 | SVG, PNG and terminal completions **906 → 1,118**, with no losses. The 212 newly completed occurrences cover usecase (46), block (64), Wardley (46), eventmodeling (30), treemap (20) and Ishikawa (6). Drawing SVG **116 → 120**, terminal **115 → 120**. |
| **Latias Merman** | 0.10.0 → 0.11.0 | SVG/PNG stay at **1,338**. Terminal **730 → 988**, combining **288 gains and 30 admission losses**. Gains include block, usecase, flowchart, requirement, architecture and agentflow. The 30 Gantt outputs now fail fallback-render admission; direct native probes of two reveal a real timeline plus records, falsely rejected because the appendix contains the word `gantt`. They do not establish a loss of correctly rendered Gantt diagrams. Drawing terminal **101 → 121**, with renderer failures **21 → 2**. Fidelity passes **2,992 → 3,018**. |
| **Frankenmermaid** | 0.5.0 → 0.7.0 | SVG **1,177 → 1,179**. PNG **1,177 → 1,175**: two class gains and four Gantt failures in **Trident's PNG conversion**. Terminal stays **1,334**, hiding two class gains and two Gitgraph losses to empty output. Drawing terminal **107 → 110**. Fidelity passes **1,344 → 1,771**, with attribution limited by new bindings and the external-package loader fix. |
| **Termaid** | 0.12.0 → 0.14.1 | Terminal **1,240 → 904**: **336 previously admitted outputs** now fail admission as empty; no new completions. Three direct native probes confirm stricter unsupported-type refusal replacing generic flowchart fallback, not an obsolete Trident render call. These are admission losses, not 336 demonstrated losses of correct diagrams. Drawing improves **108 → 117** correct and **19 → 6** incorrect, alongside **0 → 4** invalid outputs. Fidelity passes **1,074 → 1,304**, but 746 callbacks newly encounter a Trident parser-dispatch gap, so this score cannot establish overall compatibility progress. |
| **Mermaid Dart / Flutter** | mermaid_core and mermaid_flutter 0.3.2 → 0.5.0 | Dart SVG/PNG and Flutter native PNG completion stay **1,114**. Dart Drawing SVG **116 → 117**. Flutter OCR-presence passes **55 → 59**, unknowns **68 → 64**; unknown-to-pass shifts are weaker evidence than a verified visual repair. Both retain **1,970 Fidelity passes** after Trident adapts to native `LabelText` objects. Flutter's final run uses rebuilt 0.5.0 native bundles and the same core parser as Dart. |
| **Alexander's Mermaid ASCII** | 1.6.1 → 1.6.2 | Terminal completion stays **399**; Drawing **77 → 78** correct, **7 → 6** incorrect. Fidelity stays **717 passes**. Of 253 successful native corpus models, 252 are identical and one flowchart value changes; field shapes stay stable. |
| **OpenCode Merman** | 2.3.0 → 2.4.1 | Terminal **252 → 254**, gaining two flowchart examples without losses. Drawing stays **81** correct and Fidelity **127** passes. All 203 successful native corpus models are identical. Reviewed source changes affect edge recognition and text/layout without changing the consumed model encodings. |
| **Bezel** | 0.2.26 → 0.2.32 | SVG/PNG stay **1,306** completed, Drawing **125** correct and Fidelity **3,141** passes. All 1,074 successful native corpus models are identical, with the same ten refusals. This newer release provides no measured gain or loss on these tests. |
| **Loom** | 0.10.0 → 0.10.1 | Terminal stays **743** completed and Drawing **103** correct. Fidelity remains inapplicable because the component exposes no public parser interface. The release number alone establishes no capability change. |

### Why Termaid’s completion count falls

Direct calls to the public `termaid.render(source)` API, with the identical defaults used by Trident, reproduced three historical nonempty-to-empty transitions: usecase, agentflow and C4. The 0.14.1 public `type_problem(source)` diagnostic explicitly identifies unknown or unsupported types. Its shipped source explains the policy: unknown types previously became flowchart boxes of raw syntax and are now not drawn. The retained 0.12.0 outputs show that fallback, including boxes labelled `actor Customer`, `shape: input` and C4 macro arguments. Mechanical admission had counted those outputs without establishing correct diagram semantics. The probes establish native behavior for those three examples; they do not independently diagnose every one of the 336 lost completions. [Direct API evidence, outputs and artifact identities](evidence/termaid-render-behavior-2026-11-29/README.md).

### Why two Latias Gantt charts fail admission

The exact old and new native CLI commands reproduce the recorded admission transitions on two Gantt examples. Version 0.10.0 emits textual task/date records. Version 0.11.0 adds a Unicode timeline with bars and an appendix of records. Trident rejects the newer output with `source header shown: gantt` because the appendix contains `gantt links`, `gantt clickEvents` and `gantt details`; its chart prefix alone passes admission. This is a demonstrated false positive in the detector for these two outputs, not a native refusal. Those 30 admission losses belong to the frozen baseline; the completed follow-up above recollects after correcting the detector. The direct probes do not certify every chart or diagnose every lost occurrence. [Native CLI outputs and exact admission diagnostics](evidence/latias-gantt-render-behavior-2026-11-29/README.md).

## What changed most in Agentic

The strongest controlled comparison is Agentic's separately remeasured release versus frozen HEAD, using the same updated Trident harness and fresh Fidelity control. HEAD adds rendering coverage for usecase, agentflow, Venn, treeview, Wardley, Cynefin, railroad and swimlane, plus smaller flowchart/Gantt fixes. Successful native corpus parses rise **937 → 1,058**. Typed sequence notes and activations retain ordered data that Trident can bind directly.

All **2,272** previous Fidelity passes remain passes. HEAD fixes **45** old assertion failures, while **71** previously unsupported callbacks newly exercise assertions and fail. Consequently, assertion failures rise **107 → 133** without losing any previous pass. The frozen HEAD still leaves **180 unassessed callbacks**: **84** binding gaps, **92** unconfirmed capability assessments and **4** unverified refusals.

Its six remaining accepted documentation failures are repeated instances of three differences: Gantt `excludes weekdays`, Journey scores 6/7 and the default refusal of raw `themeCSS`. Drawing gains include a missing mindmap label and Hebrew state/Japanese ER identifiers. Editor settings, palettes and export workflows are outside this benchmark. See the [dated release-versus-HEAD report](agentic-mermaid-head-2026-11-29.md) and [per-case comparison](evidence/parser-version-review-2026-11-29/benchmark-comparison.json).

## The other sixteen implementations

Their measured versions or source revisions did not advance, and their documentation completions and applicable Fidelity aggregates remain unchanged. This describes the frozen selections, not every change in their repositories.

| Implementation | Frozen selection | Documentation completed: SVG / PNG / terminal |
|---|---|---|
| Mermaid reference | 12.3.0 | 1,338 / 1,338 / — |
| Mermaid RS Renderer | 0.3.1 | 1,304 / 1,306 / — |
| Ondine | 0.0.3 | 1,306 / 1,306 / 1,306 |
| Obsidian Pele | 1.13.0 | 1,306 / 1,306 / — |
| Merslim | 0.2.3 | 698 / 698 / 538 |
| XMermaid | 0.4.2 | 680 / 680 / — |
| Beautiful Mermaid | 1.1.3 | 511 / 511 / 507 |
| Crafter Station Mermaid | 0.0.3 | 508 / 508 / 534 |
| VitePress Diagram | 0.3.2 | 396 / 396 / — |
| DSH Mermaid GB SVG | 0.1.5 | 382 / 382 / — |
| Kais Radwan ASCII Mermaid | 0.1.0 | — / — / 555 |
| Grok Build | `2bdd1d6a6369` | — / — / 473 |
| Mermaidtext | `a6b0c7657b94` | — / — / 473 |
| Figurehead RS | v0.4.3 | — / — / 406 |
| Kit Langton Merman | 0.2.1 | — / — / 181 |
| MermaidTUI | 0.0.6 | — / — / 23 |

Drawing counts also stay unchanged for these selections except Merslim SVG: four incorrect observations become unknown, with correct cases still 76. That is less conclusive evidence, not a product gain. The frozen version receipt records Mermaid **12.4.0** as latest published, but Trident's comparison reference intentionally stays pinned to **12.3.0**; the 12.4.0 implementation delta is unmeasured here.

## Separating product evolution from measurement changes

Trident reviewed eight previously gated public parser releases and adapted to native representations: Dart's concrete `LabelText.text`, Franken's new metadata and Agentic's typed sequence data. It also repaired Fidelity loading of packages in an external cache. A recorded Franken pie job changes from **14 loader-blocked callbacks** to **11 passes and 3 ordinary failures** after that repair. Clearing a version gate or exposing retained native data improves assessment coverage; it does not establish a new product capability.

The native-model comparison adds useful boundaries: Latias's 1,076 successful **CLI** models are identical despite substantial terminal gains; Zombie's successful native models stay at 795 despite broader documentation rendering; Dart changes 358 of 689 successful models, partly through its new label representation. Termaid retains autonumber start/step but still loses directive position. Schema compatibility, render coverage and correctness are distinct observations. [Native review and archived captures](evidence/parser-version-review-2026-11-29/README.md) record these boundaries and their limits.

Historical Fidelity campaigns retain the same reference commit, callback and ordinal digests, and scored population, but use different control identities and adapter sources. Their score deltas cannot be attributed solely to implementation changes. Historical Drawing font inventories also differ; modest SVG or OCR shifts require care. This article presents no speed ratios across campaigns, whose environments, boundaries and amount of completed work differ.

The [14 November catalog](evidence/benchmark-campaign-2026-11-14/catalog.json), [29 November catalog](evidence/benchmark-campaign-2026-11-29/catalog.json), [frozen version receipt](evidence/benchmark-campaign-2026-11-29/versions.json), [native model comparison](evidence/parser-version-review-2026-11-29/model-comparison.json) and [field review](evidence/parser-version-review-2026-11-29/review.json) retain portable selection and parser evidence. Full 29 November collections, exact documentation/Drawing case deltas and a reproduction script remain retained as workspace artifacts; this article does not replace the historical published release results.

**Native-observation continuation:** existing public parser observations change what Trident can assess on the same published 0.5.6, frozen `927b907` and local `e78e68a` artifacts. The 39 named native-observation callbacks and 45 regression cases pass on both 0.5.7 artifacts (168/168 checks), but that is improved measurement access and repaired Trident behavior rather than newly shipped SDK behavior. Under the final shared scope of **3,327**, the released artifact has **2,335** passes, frozen HEAD **2,956**, and local compatibility **2,956**; the controlled release-to-HEAD comparison has **621** gains and **0** former passes lost. Review-only retractions and native observation changes are distinguished in the [continuation report](agentic-mermaid-follow-up-2026-11-29.md). The original dated baseline tables and retained `71fe438` rendering/timing campaign remain unchanged.
