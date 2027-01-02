# Wider port comparison

Of the 21 additional Linux workers, **19 drew every documentation input and nine matched every documentation SVG**. When coverage expanded, 11 agreed with all of Pele’s admission decisions and three matched every successful SVG. The two other adapters require macOS or Business Central and have no results here.

A perfect documentation run did not guarantee wider coverage. **Zig matched all 522 documentation SVGs but missed 2,517 inputs Pele drew in the wider test.** Of those misses, 2,463 were in the Mermaid 13 set, 40 in DaveBench and 14 in Drawing Correctness. This independently reproduces [Siren's result for the same revision](https://github.com/adewale/siren/blob/dabb458e8f9ea4f94098627c8e195bc2a58246ba/evaluation/ports/resources/zig/build.sh). Among Zig's misses, Pele classified 658 as flowcharts, 243 as sequences, 208 as state diagrams, 201 as requirements and 167 as Git graphs. Rune, MoonBit and tnorbye matched every successful SVG across all four sets and agreed on every rejection.

[Raw observations by suite](wide.json) · [Documentation sweep](VERIFICATION.md) · [Reproduction instructions](README.md#reproduce-the-wider-comparison) · [Upstream research](RESEARCH.md)

## Inputs and cache effects

The [Siren comparison](https://github.com/adewale/siren/blob/dabb458e8f9ea4f94098627c8e195bc2a58246ba/evaluation/ports.mjs) uses the original order and multiplicity. We verified the official Pele 1.13.0 documentation corpus and the [three additional input files](https://github.com/adewale/siren/blob/dabb458e8f9ea4f94098627c8e195bc2a58246ba/tests/corpora/lock.json) by hash. “New” counts distinct source strings unseen in any previous set.

| Input set in run order | Cases | Distinct within set | New | Drawn by Pele |
| --- | ---: | ---: | ---: | ---: |
| Pele documentation | 522 | 522 | 522 | 522 |
| Drawing Correctness | 127 | 127 | 126 | 126 |
| DaveBench | 1,342 | 662 | 142 | 1,306 |
| Mermaid 13 | 3,799 | 3,795 | 3,795 | 3,680 |
| **Combined** | **5,790** | | **4,585** | **5,634** |

Of the 5,790 calls, **1,205 repeat an earlier source**. DaveBench alone has 680 repeats within its 1,342 cases. Among its 662 distinct strings, 520 also appeared in the first two sets. These calls are cache opportunities. They do not establish cache hits, and this pass cannot estimate uncached rendering speed. The [Zebra cache experiment](CACHE.md) measured 659 actual render hits in the same sequence. Use isolated first visits, exact repeats, edited sources and explicit cache controls when available.

A separate replay counted only the first occurrence of each literal source when scoring drawings. It kept all calls in the original order so later calls could be checked for changes. Pele drew **4,447 of 4,585 distinct inputs**. Siren differed on 101 of the 4,447, or 2.27%. Counting every call yielded 112 of 5,634, or 1.99%. Repeats therefore make the apparent disagreement rate smaller. Among the 101 distinct differences, flowcharts accounted for 33, Gantt for 27, architecture for 10 and Sankey for 10. Review these families first. The remaining 21 differences span eight more families.

## Reading the counts

* **SVG** counts returned SVG-rooted strings. **Exact** counts well-formed XML strings identical to the reference, checked by SHA-256 without normalization. Namespace and style differences alone can erase exact matches. For example, Fermaid's root class is `fermaid` and Pele's is `pele`.
* **Misses** counts sources Pele drew that the candidate rejected. **Extras** counts sources only the candidate drew. Some extras may be valid extensions. **Faults** records unclassified exceptions and worker failures separately. A fault does not count as a rejection.
* **Seconds** covers one fresh process from launch to exit, including startup, request and response transport and rendering. Input loading, reference generation, XML checking and output comparison fall outside the clock. Core profile operands were checked before launch. Native build receipts were checked at worker startup.
* Measurements used Node 24.22.3 on shared Linux x86-64 with concurrent builds and tests. Use these times for rough scheduling. Different hosts, process overhead, early rejections and concurrent work prevent a fair speed ranking.

### Node reference and comparisons

| Project | Pin | SVG | Exact | Misses | Extras | Faults | Invalid XML | Seconds |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| obsidianmd/pele | 1.13.0 | 5,634 | 5,634 | 0 | 0 | 0 | 0 | 27.783 |
| adewale/siren | 0.0.1 | 5,634 | 5,522 | 0 | 0 | 0 | 0 | 16.185 |
| wevm/ondine | 0.0.3 | 5,634 | 0 | 0 | 0 | 0 | 0 | 15.279 |
| adewale/agentic-mermaid | 0.5.6 | 4,563 | 0 | 1,035 | 49 | 115 | 0 | 296.182 |

Pele, Siren and Ondine used the public render API at a fixed UTC clock. The reference drew 5,634 and rejected 156, comprising 122 unsupported diagrams, 33 syntax errors and one semantic error. Siren and Ondine agreed on admission. Siren produced 112 different SVGs. Its [reviewed differences](https://github.com/adewale/siren/blob/dabb458e8f9ea4f94098627c8e195bc2a58246ba/docs/verification.md) illustrate why byte comparison needs visual follow-up.

Agentic Mermaid uses Trident's public Node SVG adapter with default options and no injected clock. The initial 240-second limit expired. A fresh run with a 1,200-second limit completed in 296.182 seconds. All 4,563 SVGs parsed as XML, including 49 for sources Pele declined. Its exact matches measure literal interchangeability alone.

We counted a string diagnostic code outside Node's `ERR_` namespace as a refusal, including 20 layout certification failures. A refusal can indicate missing features or a renderer limitation even on a valid diagram. Of 1,227 absent SVGs, 948 reported `UNSUPPORTED_FAMILY` and 99 reported `UNKNOWN_HEADER`. The **115 faults** here are uncoded exceptions, comprising 62 generic errors and 53 named errors across syntax, Git graph, configuration and mind maps. None ended the process. Giving every diagnostic a stable code would let Trident distinguish unsupported input, parse failures and geometry errors consistently.

For Agentic Mermaid, de-duplication changes the order of missing families. Among the 795 distinct sources with a coded refusal that Pele drew, the leading families were tree view (121), swimlane (103), Venn (97), use case (94), Wardley (93), agent flow (89) and railroad (74). With repeats, use case is second and swimlane is fourth. These counts describe fixture frequency. Check which families actual users need before setting priorities.

### Additional ports

The table includes 21 executed ports from [the inventory](inventory.json). A missing result carries no score. The individual process times sum to 693.89 seconds for these ports and 355.43 seconds for the four Node comparisons. Some processes overlapped. These totals exclude builds, reference generation, postprocessing, earlier attempts and the separate repeat audit.

| Project | Pin | SVG | Exact | Misses | Extras | Faults | Invalid XML | Seconds |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Broderick-Westrope/pele-go | v0.2.0 | 5,634 | 5,276 | 0 | 0 | 0 | 0 | 29.437 |
| tkinnis/pele_dart | v1.13.0 | 5,626 | 5,622 | 6 | 0 | 2 | 0 | 32.057 |
| elvis972602/pele-go | v0.3.0 | 5,629 | 5,628 | 5 | 0 | 0 | 0 | 24.483 |
| tenyi/fermaid | v0.5.2 | 5,633 | 0 | 2 | 1 | 0 | 0 | 17.907 |
| hexuria/pele-rs | 9af923e4 | 5,631 | 5,564 | 3 | 0 | 0 | 0 | 23.240 |
| imuxin/pele-go | 9265974e | 5,601 | 0 | 40 | 7 | 0 | 0 | 44.103 |
| firede/limu | v0.6.0 | 5,634 | 0 | 0 | 0 | 0 | 0 | 19.012 |
| firede/limu-rs | v0.2.2 | 5,634 | 0 | 0 | 0 | 0 | 0 | 11.366 |
| Omochice/pele.mbt | v0.2.0 | 5,634 | 5,634 | 0 | 0 | 0 | 0 | 23.844 |
| nexmoe/pele-rs | 06674734 | 5,633 | 5,370 | 1 | 0 | 0 | 0 | 8.145 |
| pietroppeter/nimaki | v0.4.0 | 5,634 | 5,633 | 0 | 0 | 0 | 0 | 129.198 |
| lazy-mutex/pelago | 12676af4 | 5,258 | 5,255 | 376 | 0 | 0 | 0 | 16.970 |
| farhnkrnapratma/pelers | v0.1.0-alpha.20270102.1 | 5,634 | 0 | 0 | 0 | 0 | 0 | 7.761 |
| Reaziii/pele_kotlin | ed0b6d25 | 5,632 | 5,627 | 2 | 0 | 0 | 0 | 112.237 |
| osmelmora/rune-pele | v0.4.0 | 5,634 | 5,634 | 0 | 0 | 0 | 0 | 23.078 |
| autistic-computer/pele-rs | 2be4e4a5 | 2,731 | 0 | 2,905 | 2 | 0 | 0 | 7.022 |
| tnorbye/pele | kotlin-v1.13.0.1 | 5,634 | 5,634 | 0 | 0 | 0 | 0 | 82.771 |
| vini-fda/pele_typst | e9da75f7 | 5,634 | 0 | 0 | 0 | 0 | 0 | 55.515 |
| vijayksingh/pele-rs | v0.2.0 | 5,634 | 4,552 | 0 | 0 | 0 | 0 | 13.512 |
| entropysniper-app/zebra-mermaid | v0.1.0 | 5,634 | 5,620 | 0 | 0 | 0 | 0 | 9.402 |
| DivyanshGolyan/pele-zig | adf1f2b9 | 3,117 | 2,877 | 2,517 | 0 | 0 | 0 | 2.825 |

## Failure isolation

Dart exited twice on the Mermaid 13 inputs. Both faults reproduced with a fresh worker. Item 1715, `gantt/nightly-check/should-warn-when-a-milestone-is-declared-without-a-duration-issue-4121.mmd`, reached a non-finite integer conversion in Gantt axis tick calculation. Item 1786, `git/nightly-check/112-should-render-a-branch-order-too-large-for-a-number.mmd`, overflowed integer parsing on a 20-digit branch order. Indices are zero-based.

A dead worker initially made every remaining request fail. The wide runner now counts the failed request once and starts a fresh worker at the next source. The retained Dart pass includes those restarts. The runner stops after 16 restarts. It never substitutes an earlier SVG or discards an offending source.

These counts measure admission and SVG output only. The native bridge collapses library refusals into a zero-length response, so it cannot verify diagnostic codes, positions or suggested repairs. A green result here also says nothing about clipped labels, browser painting or accessibility.

## Repeat audit

We reran 25 workers with `--details`. Their suite totals agreed with their first completed pass. The `repeatAudit` fields in [wide.json](wide.json) record each separate replay and its first-occurrence counts. Each `missesByFamily` inside `repeatAudit` counts distinct sources. The project-level `missesByFamily` groups all misses, including repeats, by Pele diagram type. These extra wall times are excluded from the main table. Every repeated source reproduced the presence or absence of a drawing and, when present, the same SVG hash. We compare each repeat with its first result. Two absent drawings count as unchanged even if diagnostics differ. Determinism alone does not demonstrate caching.
