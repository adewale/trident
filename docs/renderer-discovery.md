# Renderer discovery, 2027-01-02 UTC

The survey searched GitHub for Mermaid renderers, SVG projects created since 2026-10-25 and established repositories with 20+ stars. It cross-checked npm, crates.io, release archives and links from upstream comparisons. These are newly covered releases, some of which predate the survey. Search indexes, languages and supported platforms limit coverage.

Trident prepared all **19** new projects on Linux x64. The smoke input was `flowchart LR` followed by `A[Alpha] --> B[Beta]`. All 17 Node bindings, 7 bundled Chromium SVG bindings and 9 native CLI bindings produced output. Both labels appeared in every SVG and text result. Both native PNGs passed DaveBench's byte checks. A label can still be hidden, clipped or connected incorrectly. These checks establish invocation and basic output only. Full coverage, visual quality, repeatability and performance require separate runs.

## Tested public APIs

The links identify the actual package or CLI release. The [catalog](../catalog/mermaid-community.json) records exact API names, CLI arguments, tag commits, archive SHA-256 values and executable paths. Browser availability here refers specifically to the Trident bundle. The five CLI preparations currently cover Linux x64 only.

| Release | Trident host and outputs | What to check beyond the smoke test |
|---|---|---|
| [Mermaid Blood 0.2.0](https://www.npmjs.com/package/mermaid-blood/v/0.2.0) | Node SVG | Experimental native addon for [Blood Mermaid](https://github.com/anomalyco/blood/tree/dev/pkg/mermaid). Track its five documented families separately from Siren. |
| [Ferrigura 0.18.0](https://www.npmjs.com/package/@ferrigura/core/v/0.18.0) | Node SVG | Measure reuse of a Renderer alongside the standalone API. Pin font bytes before timing. |
| [Zonks 0.4.0](https://www.npmjs.com/package/@zonks/wasm/v/0.4.0) | Node SVG | Use a persistent Renderer to expose estimates of cached bytes. Free render calls have different state. |
| [CodeMerge Mermaid 2.9.0](https://www.npmjs.com/package/@codemerge/mermaid/v/2.9.0) | Node SVG + Chromium SVG | Compare Node and browser geometry on the same source. The released API returns a string. |
| [Diagrams 1.5.1](https://www.npmjs.com/package/@dskripchenko/diagrams/v/1.5.1) | Node SVG + Chromium SVG | Fix the text measurer before testing byte-stable redraws. |
| [Layra 0.5.0](https://www.npmjs.com/package/layra/v/0.5.0) | Node SVG | Lazy WASM startup can appear inside the first render call. |
| [KChart 0.5.4](https://www.npmjs.com/package/@fengwk/kchart/v/0.5.4) | Node SVG + Chromium SVG | Repeat geometry checks at 360 and 800 px. Check diagnostics even when an SVG is returned. |
| [P10 Mermaid 0.24.0](https://www.npmjs.com/package/@p10node/mermaid/v/0.24.0) | Node SVG + Chromium SVG | Distinguish its object result from a raw SVG. Assess browser-specific raster export separately. |
| [SeedUML 0.1.8](https://www.npmjs.com/package/seeduml/v/0.1.8) | Node SVG + Chromium SVG | Exercise language auto-detection on ambiguous input. Count Mermaid cases independently of PlantUML. |
| [Moomaid 0.1.0](https://www.npmjs.com/package/moomaid/v/0.1.0) | Node SVG, text + Chromium SVG | Compare MoonBit terminal and experimental SVG output for the same directed edges. |
| [Ursula 0.2.5](https://www.npmjs.com/package/ursula-diagram/v/0.2.5) | Node SVG, text + Chromium SVG | Check 120-column text for clipping. Preserve leading spaces, trailing spaces and empty lines. |
| [Mermaid to ASCII 0.2.1](https://www.npmjs.com/package/mermaid-to-ascii/v/0.2.1) | Node text | Test wide CJK labels in ASCII and Unicode line-drawing modes. |
| [Termaid (Leosdc) 0.3.0](https://www.npmjs.com/package/@leosdc/termaid/v/0.3.0) | Node text | Measure visible text in the plain theme. This is separate from fasouto/termaid. |
| [Eel 0.8.1](https://github.com/keonik/eel/releases/tag/v0.8.1) | CLI SVG, PNG | Compare parse, measurement, layout and SVG diagnostics on stderr with whole-process cost. |
| [Sirene 0.16.0](https://github.com/jaemk/sirene/releases/tag/v0.16.0) | CLI SVG, PNG, text | Run svg, png and text independently. This editor exposes headless CLI commands and is separate from adewale/siren. |
| [Apollinaire ASCII 0.18.0](https://github.com/yungSNAT/ApollinaireASCII/releases/tag/v0.18.0) | CLI text | Separate the diagram subcommand from its other media commands. The published comparison uses an older release. |
| [mmdflux 2.6.1](https://github.com/kevinswiber/mmdflux/releases/tag/mmdflux-v2.6.1) | CLI SVG, text | Use its structured snapshot diff as a diagnostic for changed labels, topology and geometry. |
| [Boxmaid 0.2.0](https://github.com/rickthegreatest/boxmaid/releases/tag/v0.2.0) | CLI text | Check cell width and role metadata against terminal text. Keep Go and Rust builds distinguishable. |
| [Naiad 0.2.2](https://www.npmjs.com/package/@naiad-rs/web/v/0.2.2) | Node SVG, text | Rust port of Mermaid 13. Verify reference version, deterministic metrics and feature limits before evaluating parity. |

The existing [Ondine 0.0.3](https://www.npmjs.com/package/ondine/v/0.0.3) binding now also uses its published `ondine/compiler` Node export. Its first call can load the compiler. Trident's native lanes include process startup. Chromium can rasterize browser SVGs, while an SVG-only native CLI such as mmdflux has no PNG lane.

## What upstream comparisons teach us

- [Naiad](https://github.com/benediktziegler/naiad/blob/main/docs/benchmarks.md) times language bindings separately, reports one-shot costs and scales generated cases from 10 to 2,000 elements with explicit limit changes. [Eel](https://github.com/keonik/eel/blob/v0.8.1/docs/benchmarks.md) includes ER diagrams derived from real Prisma schemas. **Pele** could profile a release build by stage on both real and generated scale sweeps, then report the first failure by family, its limit and peak memory.
- [Zonks](https://www.npmjs.com/package/@zonks/wasm/v/0.4.0) exposes a 16 MiB default cache budget, a zero-budget mode, a reset and estimated byte counts. With identical fonts and options, compare a new renderer, a reused renderer with zero budget, an adjacent repeat and a repeat after other sources. Include edits that change labels and edits that change topology. A shuffled corpus can still hit a cache. [Siren's recurring cache](https://github.com/adewale/siren/blob/main/verification/Recurring.md) makes this particularly important. **Siren** could expose hit counts per tier, a supported opt-out and invalidation tests for a changed font epoch, dimensions and host callbacks. The audited Siren, Pele and Agentic Mermaid public type declarations expose no equivalent cache switch.
- [Ferrigura](https://github.com/sebastian-software/ferrigura/blob/main/docs/comparisons/README.md) splits one-shot and reused addon measurements. Its default font download is a separate source of cold latency. Trident now verifies the pinned font payload during preparation, requires the same digest in the worker and enables offline operation before drawing. [KChart](https://github.com/fengwk/html-view-skill/tree/main/packages/kchart/tests/conformance) tests geometry at narrow and wide viewports. **Agentic Mermaid** could keep separate parser, model, geometry and painted-output verdicts, attach minimal failing edits, and report whether the same source remains legible at a phone width.
- [Ursula](https://github.com/yjun1806/ursula-diagram) reports 531 documentation examples across 35 types in both SVG and text. KChart reports 525 core examples accepted by Mermaid 12.3.0. Pin the same documents and reference, then publish all occurrences, unique sources, reference rejections and the common successful set. Comparing percentages alone would conceal different denominators.
- [MoonBit Mermaid](https://github.com/justjavac/moonbit-mermaid/blob/main/docs/BENCH.md) calibrates repetitions and interleaves engines over five rounds. Rotate engine order to limit drift. Keep all rounds and report dispersion alongside medians. [Apollinaire's comparison](https://github.com/yungSNAT/ApollinaireASCII#benchmark) cites version 0.6.0 on 25 synthetic inputs, so its figures cannot establish a ranking for 0.18.0.

## Scope and open gaps

No new project ID overlaps the [Pele port inventory](../ports/inventory.json). We found no claim of another Pele port in these releases. Sharing a host language, a name or a reference implementation does not establish lineage.

[Mermaidx 0.11.4](https://github.com/zerocost-dev/mermaidx/tree/v0.11.4) wraps four existing engines, Mermaid and Pele in QuickJS-ng or V8, plus Merman and mermaid-rs-renderer in Rust. Its gallery is a useful example of putting the same input beside each backend's actual output. Treat Python host overhead and bundled engine versions as a separate binding study. The npm Blood addon above already invokes the independent Blood engine.

This pass leaves source-only or unsupported-host candidates unmeasured. Examples include [Selkie](https://github.com/btucker/selkie), [Oxmaid](https://github.com/oxmark/oxmaid), [Flowmaid](https://github.com/go-routine-id/flowmaid), [MoonBit Mermaid](https://github.com/justjavac/moonbit-mermaid) and [.NET Mermaider](https://github.com/nullean/mermaider). Their inspected releases supplied no ready Linux x64 CLI archive matching the Trident release adapter. Mermaider's npm 0.0.1 placeholder cannot stand in for its .NET 0.20.2 release. They need separate build or host qualification. Browser-specific editor integrations, syntax highlighters, services and wrappers around an already covered package were outside this renderer comparison.

## Mermaid Fidelity eligibility

The [public parser rule](../SCOPE.md) applies across supported languages and public dependencies. A missing Trident bridge remains a gap even when the JavaScript entry point only renders.

Four projects have no public parser in the reviewed releases. The catalog records these reasons as `notApplicable.fidelity`.

- [P10 Mermaid](https://unpkg.com/@p10node/mermaid@0.24.0/dist/index.d.ts) exposes render, DOM insertion and PNG conversion. The drawing contains dimensions and SVG. There is no parser dependency.
- [SeedUML](https://unpkg.com/seeduml@0.1.8/dist/index.d.ts) exports detection, model types and drawing. Its [package exports](https://unpkg.com/seeduml@0.1.8/package.json) omit the parser modules.
- Boxmaid delegates through [Go internal packages](https://github.com/rickthegreatest/boxmaid/blob/v0.2.0/boxmaid.go) and [private Rust modules](https://github.com/rickthegreatest/boxmaid/blob/v0.2.0/rust/src/lib.rs). The CLI JSON result contains rendered text, dimensions and diagnostics.
- [Apollinaire ASCII](https://github.com/yungSNAT/ApollinaireASCII/blob/v0.18.0/src/diagram.rs) exposes terminal frames and warnings while keeping family parsers private. Its CLI JSON reports frame data.

CodeMerge, Diagrams, Moomaid, Ursula and Mermaid to ASCII expose `parse`. Leosdc Termaid exposes `parseMermaid`. KChart documents `parse` on its Node subpath. Public native APIs also warrant investigation for [Blood](https://github.com/anomalyco/blood/blob/dev/pkg/mermaid/mermaid.blood), [Ferrigura](https://github.com/sebastian-software/ferrigura/blob/v0.18.0/crates/ferrigura-syntax/src/lib.rs), [Layra](https://github.com/vietgs03/layra/blob/main/crates/layra-parser/src/lib.rs), [Eel](https://github.com/keonik/eel/blob/v0.8.1/src/lib.rs), [Sirene](https://github.com/jaemk/sirene/blob/v0.16.0/crates/sirene-core/src/flowchart/mod.rs), [mmdflux](https://github.com/kevinswiber/mmdflux/tree/mmdflux-v2.6.1) and [Naiad](https://github.com/benediktziegler/naiad/blob/v0.2.2/crates/naiad-flowchart/src/lib.rs). The native interfaces need release-specific review before scoring. [Zonks inspection](https://github.com/LinkeTh/zonks/blob/v0.4.0/crates/zonks/src/inspect.rs) can capture graphs during rendering. Its suitability for testing parser semantics remains uncertain. All fifteen stay unassessed until Trident has a reviewed bridge.
