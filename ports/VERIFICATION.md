# Port verification on Linux

The [522-case documentation sweep](README.md#what-is-measured) reached **10 of 23** new adapter targets on 2 January 2027. The other targets have adapters and pinned inputs but no completed run. All 522 reference inputs rendered successfully in Pele 1.13.0. [Raw counts, worker hashes and wall times](verification.json) are available for review.

This was one pass on a shared, heavily loaded four-CPU Linux x86-64 host with Node 24.22.3. Each worker started fresh and stayed alive for the pass. Wall time includes Node launch, receipt checks, native startup where applicable, transport and rendering. Compilation and the subsequent XML and exact-output checks are excluded. Concurrent builds and other tests affected latency. Use the times for rough scheduling only. These are separate from Trident's full workloads, cache tests and ranking runs.

| Project | Pin | Well-formed SVG / 522 | Exact Pele SVG / 522 | Wall seconds |
| --- | --- | ---: | ---: | ---: |
| Broderick-Westrope/pele-go | v0.2.0 | 522 | 492 | 5.578 |
| tkinnis/pele_dart | v1.13.0 | 522 | 522 | 2.509 |
| elvis972602/pele-go | v0.3.0 | 522 | 522 | 3.153 |
| imuxin/pele-go | 9265974e | 522 | 0 | 5.687 |
| firede/limu | v0.6.0 | 522 | 0 | 3.370 |
| Omochice/pele.mbt | v0.2.0 | 522 | 522 | 7.909 |
| pietroppeter/nimaki | v0.4.0 | 522 | 522 | 20.385 |
| lazy-mutex/pelago | 12676af4 | 521 | 521 | 4.394 |
| autistic-computer/pele-rs | 2be4e4a5 | 248 | 0 | 1.614 |
| tnorbye/pele | kotlin-v1.13.0.1 | 522 | 522 | 33.677 |

A nonempty response must carry an SVG root and pass strict XML parsing. Exact means the complete SVG string equals Pele's output at a fixed time. Different themes, identifiers, CSS or geometry can all produce a mismatch. No pixel comparison, layout score or diagnostic equivalence follows from this check. The fastest incomplete row illustrates why raw totals can reward early refusals.

## Unverified targets

These have no assigned completion count or timing.

| Project | Pin | Reason |
| --- | --- | --- |
| hougaard/AL-Mermaid | 5477ed76 | Requires a Business Central deployment. |
| tenyi/fermaid | v0.5.2 | Build and execution unverified in the available run window. |
| hexuria/pele-rs | 9af923e4 | Build and execution unverified in the available run window. |
| firede/limu-rs | v0.2.2 | Build and execution unverified in the available run window. |
| nexmoe/pele-rs | 06674734 | Build and execution unverified in the available run window. |
| farhnkrnapratma/pelers | v0.1.0-alpha.20270102.1 | Build and execution unverified in the available run window. |
| Reaziii/pele_kotlin | ed0b6d25 | Build and execution unverified in the available run window. |
| osmelmora/rune-pele | v0.4.0 | Build and execution unverified in the available run window. |
| Graphite-Note/MermaidDiagrams | 0.8.1 | Requires Apple frameworks and macOS 26. |
| vini-fda/pele_typst | e9da75f7 | Build and execution unverified in the available run window. |
| vijayksingh/pele-rs | v0.2.0 | Build and execution unverified in the available run window. |
| entropysniper-app/zebra-mermaid | v0.1.0 | Build and execution unverified in the available run window. |
| DivyanshGolyan/pele-zig | adf1f2b9 | Build and execution unverified in the available run window. |
