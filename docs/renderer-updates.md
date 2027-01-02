# Incumbent renderer releases checked 2027-01-02 UTC

Trident resolved 38 components for the 28 benchmark projects eligible in v0.5.0. Twelve project selections changed. The v0.5.0 column identifies prior working catalog pins. The [historical timing table](renderer-costs.md) identifies versions actually measured, which can differ after live preparation. A registry check establishes what to install. Recheck builds, coverage and rankings before publication. See the [upstream method survey](renderer-methods.md) for testing ideas.

| Catalog project | v0.5.0 catalog | Selected | Source |
|---|---|---|---|
| 1jehuang/mermaid-rs-renderer | 0.3.1 | 0.3.1 | [git-tag](https://github.com/1jehuang/mermaid-rs-renderer/tree/2f993bd79a55235eb59a34d807852276ba25bea7) |
| adewale/agentic-mermaid | 0.5.6 | 0.5.6 | [npm](https://registry.npmjs.org/agentic-mermaid/0.5.6) |
| AlexanderGrooff/mermaid-ascii | 1.6.2 | 1.6.2 | [git-tag](https://github.com/AlexanderGrooff/mermaid-ascii/tree/e7a2d2f81cdb71e7db47db63f8317dd2aba86284) |
| anomalyco/opencode | d1d46b906865 | **2.7.0** | [git-tag](https://github.com/anomalyco/opencode/tree/0bca64a044e2313bc4120aabb9b7eef995dcee1c) |
| crabtalk/bezel | 0.2.32 | **0.3.6** | [crates](https://crates.io/api/v1/crates/bezel-mermaid) |
| crafter-station/mermaid | 0.0.3 + 0.0.4 | 0.0.3 + 0.0.4 | [npm](https://registry.npmjs.org/%40crafter%2Fmermaid-layout/0.0.4) |
| dfadler/zombie-mermaid | 5.18.0 | 5.18.0 | [npm](https://registry.npmjs.org/zombie-mermaid/5.18.0) |
| Dicklesworthstone/frankenmermaid | 0.7.0 | 0.7.0 | [git-tag](https://github.com/Dicklesworthstone/frankenmermaid/tree/8008746f7164fb5aa79a0eb259bfc488915d5b40) |
| emtyty/merslim | 0.2.3 | 0.2.3 | [npm](https://registry.npmjs.org/merslim/0.2.3) |
| evangwt/xmermaid | 0.4.2 | **1.1.1** | [npm](https://registry.npmjs.org/%40evangwt%2Fxmermaid/1.1.1) |
| fasouto/termaid | 0.14.1 | **0.16.0** | [pypi](https://pypi.org/pypi/termaid/json) |
| kais-radwan/ascii-mermaid | a91a0c7baec6 | a91a0c7baec6 | [source-head](https://github.com/kais-radwan/ascii-mermaid/tree/a91a0c7baec6392212c59221bc67389bb617feb7) |
| kitlangton/merman | 0.2.1 | 0.2.1 | [npm](https://registry.npmjs.org/%40kitlangton%2Fmerman/0.2.1) |
| KlangHaus/vitepress-plugin-diagram | 0.3.2 | **0.5.1** | [npm](https://registry.npmjs.org/static-mermaid/0.5.1) |
| Latias94/merman | 0.11.0 | **0.14.0** | [npm](https://registry.npmjs.org/%40mermanjs%2Fweb/0.14.0) |
| lukilabs/beautiful-mermaid | 1.1.3 | 1.1.3 | [npm](https://registry.npmjs.org/beautiful-mermaid/1.1.3) |
| mermaid-js/mermaid | 12.2.0 | **12.3.0** | [oracle-pin](https://registry.npmjs.org/mermaid) |
| mermaid-js/mermaid@13 | 13.0.0 | 13.0.0 | [npm](https://registry.npmjs.org/mermaid/13.0.0) |
| Mootikins/figurehead-rs | 0.4.3 | **0.6.0** | [git-tag](https://github.com/Mootikins/figurehead-rs/tree/e08e6a4bc25fef03ec691b906e2128bca215c8ad) |
| obsidianmd/pele | 1.13.0 | 1.13.0 | [npm](https://registry.npmjs.org/pele/1.13.0) |
| orestesgaolin/mermaid | 0.5.0 | **0.8.0** | [pub](https://pub.dev/api/packages/mermaid_core) |
| pub:mermaid_flutter | 0.5.0 | **0.8.0** | [pub](https://pub.dev/api/packages/mermaid_flutter) |
| sandyyst/dsh-plugin-mermaid-gb-svg | 0.1.5 | 0.1.5 | [npm](https://registry.npmjs.org/dsh-plugin-mermaid-gb-svg/0.1.5) |
| spacedock-dev/mermaidtext | a6b0c7657b94 | **0.1.1** | [git-tag](https://github.com/spacedock-dev/mermaidtext/tree/964f4efd9b98940c2be6685dffde6a92bffcc5ae) |
| tariqshams/mermaidtui | 0.0.6 | 0.0.6 | [npm](https://registry.npmjs.org/mermaidtui/0.0.6) |
| wevm/ondine | 0.0.3 | 0.0.3 | [npm](https://registry.npmjs.org/ondine/0.0.3) |
| xai-org/grok-build | 2bdd1d6a6369 | 2bdd1d6a6369 | [source-head](https://github.com/xai-org/grok-build/tree/2bdd1d6a6369de0e8c68132ea4539e9abd9e14a8) |
| Yassimba/loom | 0.10.0 | **0.12.1** | [npm](https://registry.npmjs.org/%40yassimba%2Fpi-loom-mermaid/0.12.1) |

## How the pins were chosen

- Mermaid 13 is the current major. The syntax oracle stays at 12.3.0. The oracle row corrects catalog metadata that still said 12.2.0. Historical campaigns retain their own versions.
- OpenCode and MermaidText now use stable host tags, even if a development commit is newer. The two source-only projects without stable tags use exact default-branch revisions. FrankenMermaid's native and JS/Wasm packages use one tagged revision. Matching version strings on different commits do not guarantee matching code.
- The [deprecated VitePress package](https://registry.npmjs.org/vitepress-plugin-mermaid-diagram/latest) points to static-mermaid. The project ID stays stable for history. The new package rendered a sample flowchart through Trident’s Node adapter.
- Crafter's renderer is 0.0.3. CLI, parser, layout and themes are 0.0.4. Latias94's [Web](https://registry.npmjs.org/%40mermanjs%2Fweb/0.14.0), [Node](https://registry.npmjs.org/%40mermanjs%2Fnode/0.14.0) and [native CLI](https://github.com/Latias94/merman/releases/tag/v0.14.0) all resolve to 0.14.0. The Linux x64 CLI passed a Unicode flowchart smoke test after SHA-256 verification.
- Bezel’s crate identifies commit `ff58234de3f76f2a3922db835878f25228266ad1`. The Flutter worker and lockfile use matching core and Flutter packages and elk 0.5.0. Verify on the target toolchain before collecting publishable results.
- [Siren v0.0.1](https://github.com/adewale/siren/releases/tag/v0.0.1) is a prerelease distributed as a GitHub tarball. It is outside this stable-release count.

Run `bun unified/benchmark-versions.ts --out fresh-versions --since catalog/mermaid-community.json` to check for drift in the current catalog. The command creates a fresh catalog and per-component version report. Registry latest and default branches can move after the check.
