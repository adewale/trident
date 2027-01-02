# Renderer study · 2 January 2027

Trident resolved 62 components in 47 catalog selections, including two Mermaid lines. The survey added [19 projects](renderer-discovery.md) and refreshed [28 incumbents](renderer-updates.md). The [21 additional Pele adapters](../ports/README.md) run separately because the build, runtime and transport differ. [Siren 0.0.1](evidence/siren-0.0.1-model-review.md) was measured separately from its GitHub preview archive. The catalog now includes [Siren 0.0.2 from npm](evidence/siren-0.0.2-model-review.md). A selection can represent an engine version, a port or a binding. Summing those counts would overstate the number of independent engines.

[Local evidence and wall times](evidence/2027-01-renderers/README.md) include all 3,302 admission attempts across 26 new interfaces, individual label assessments and repeat profiles. See [the port sweep](../ports/VERIFICATION.md) for the separate fixed-time, 522-input Pele comparison. Timings in these reports are diagnostic. Several processes shared this host.

## Results that changed the comparison

* **Exact Pele compatibility.** [21 Linux ports and four reference implementations](../ports/WIDE.md) ran twice over 5,790 cases. Nineteen ports drew all 522 documentation cases, and nine reproduced every SVG there. Only eleven agreed with every Pele admission in the wider set. MoonBit, Rune and tnorbye's Kotlin port also reproduced all 5,634 accepted SVGs. Use these three as opt-in parity controls with a fixed clock. Their adapters and build requirements keep them separate from the regular browser and terminal selections.
* **Repeat behavior.** The wider set contained 4,585 unique sources. Although DaveBench supplied 1,342 occurrences, it added only 142 new strings after the earlier two suites. [Zebra](../ports/CACHE.md) recorded 659 render hits despite 1,205 repeats. Changing font size preserved 522 parse hits but eliminated every render hit. Restoring the old size restored every hit. Use an edit, configuration change and restoration in addition to the immediate-repeat probe.
* **Which gaps to fix.** On Agentic Mermaid's distinct cases, start with tree view, swimlane and Venn before prioritizing by raw failure frequency. Repetition boosted use case and Wardley in the raw counts. On Siren, 80 of 101 distinct SVG differences were flowchart, Gantt, architecture or Sankey. For Pele, keep a separate ZenUML count and review failures on large and non-Latin drawings independently of observer timeouts.
* **Verification costs.** See [full prepared runs](evidence/2027-01-renderers/campaign-costs.md) for the three primary projects, [new interface checks](evidence/2027-01-renderers/README.md) for the 19 additions and [one-pass process costs](../ports/WIDE.md) for each Linux port. Only the first table sums all applicable stages of the standard three benchmarks.

## What runs by default

The public CLI uses reviewed results from [Trident 0.5.0](../RESULTS.md) and the separate [Basalt panel](../results/basalt/README.md). Scores below belong to those tested versions. Upgrading a package does not confer a win on its new build. Revisit this shortlist after a complete comparison of the expanded field. New entries need the same qualification and common-input tests as incumbents.

| Question | Regular representative | Basis |
|---|---|---|
| Does Mermaid accept the source? | Mermaid 12.3.0 | Fixed control, 1,338 accepted documentation occurrences |
| Which Node SVG and terminal APIs cover the corpus? | Mermaid 13 | All 1,338 accepted in both Basalt panels |
| Which browser renderer covers both formats? | Latias94/merman | 1,338 SVG and PNG completions with no strict SVG XML errors |
| Which fast SVG renderer retains broad coverage? | Ondine | 0.237 s median in the release panel, fastest above the 97% completion threshold |
| Are labels visible? | Pele and Bezel | Tied at 125 verified drawings of 127 |
| Which peer passes the most parser checks? | Bezel | 3,141 of 3,327 callbacks, with unknowns retained |
| Which native terminal CLI covers the most? | Frankenmermaid | 1,334 accepted completions |
| Does terminal output preserve labels? | Agentic Mermaid | 124 verified drawings of 127 |
| How does a native PNG interface behave? | Mermaid Flutter | Sole native PNG drawing control, 59 verified, 64 unknown. OCR limits the claim. |

Run `bun commands.ts categories`. The terminal timing subset uses Mermaid 13, Frankenmermaid and Agentic Mermaid. This avoids spending roughly 593 timed seconds per historical three-round sweep starting Ondine's CLI. Node SVG uses Mermaid 13, Ondine, Pele and Agentic Mermaid. The image collector excludes Flutter, which needs its own bundle. Use explicit `--projects` to investigate an individual. Use `--all-projects` at each selection step in the [full recipe](../README.md#run-a-full-campaign). These flags do not implicitly install candidate archives or port toolchains. When collecting a regular subset, omit `--all-projects` consistently. Never publish the subset as a full league.

## Reproduce the measurements

For prepared Node artifacts, use the application's public call, with three independent workers and a different starting point in each. The first synthetic drawing measures startup separately from an edit and revert. Each distinct source is rendered once and then immediately again. First-seen calls can reuse fonts, compiled code and other state. Repeats can benefit from JIT and allocator warmup. Neither guarantees a specific cache outcome.

```sh
bun commands.ts profile:svg --prepared ARTIFACTS/community-prepared.json --project obsidianmd/pele --out pele-profile --wall-log wall.jsonl
for mode in off on; do
  bun commands.ts profile:svg --prepared ARTIFACTS/community-prepared.json --project LinkeTh/zonks --cache "$mode" --out "zonks-$mode" --wall-log wall.jsonl
done
```

Prepare Zonks explicitly or use the full catalog. Both controlled runs use one long-lived Zonks Renderer per round and the same packaged fonts. The two budgets are zero and 16 MiB. Workers report peak observed cache bytes outside the clock. The default free function uses a fresh session and answers a different question. Compare per-input hashes across modes before attributing gains to reuse. Neither budget controls the OS file cache.

`--limit N` selects a functional sample. Without a limit the profile covers 662 distinct strings from 1,342 documentation occurrences. The standard DaveBench still uses every occurrence, 30 warmups and three rounds. The repeat profile retains compressed per-input timings, failures, hashes and paired totals. A failure on either side removes both calls from the timing pair. Check coverage, changed admission, unstable bytes and the A/B/A labels alongside speed. Generated IDs may change bytes without changing the drawing.

For a [prepared port](../ports/README.md), use a fresh directory per command.

```sh
bun commands.ts davebench:port --port BUILD_DIR --out port-docs --wall-log wall.jsonl
bun commands.ts drawing:correctness --port BUILD_DIR --out port-drawings --wall-log wall.jsonl
bun commands.ts profile:svg --port BUILD_DIR --out port-profile --wall-log wall.jsonl
```

The worker verifies pinned inputs and build files. The timer includes the port adapter's native round trip. This is separate from direct Node and browser timing. A transport failure can leave an incomplete run. The drawing observer mounts returned SVG with scripts disabled and network requests blocked. Keep the SVG for structure and layout replay. An SVG interface alone cannot establish parser fidelity.

## Cost and audit trail

[Historical time by project and format](renderer-costs.md) covers 153 timed rounds in the release panel, 28 min 14 s in render calls alone. Import, startup, warmups, observer work, failures without a timer and the parser suite can dominate wall time. A campaign timestamp spanning several machines or days cannot recover per-project time.

Append `--wall-log wall.jsonl` to collection commands to record process duration, selection, exit status and signal. Keep the log outside fresh result directories. Image, Node, terminal, drawing and Fidelity results now include `projectWallMs` for sequential project loops, including local setup and teardown. Shared work stays with the enclosing command. A reused reference consumes no new reference loop. Sum only applicable completed stages and check blocked lanes, missing files, and coverage. A spent second on a blocked attempt is still a cost. Never add a nested renderer timer to its outer wall time.

## Improvements worth making

* **Pele**. Keep matched cold and repeat distributions per family. Try a bounded last-result cache for immutable renderings, keyed by source, options, measurement functions and font epoch. Bypass it for time-dependent diagrams or mutable callbacks. Recheck invalid input, configuration changes and edit/revert sequences. Attribute costs to parsing, layout, measurement and SVG serialization before choosing an optimization.
* **Siren**. Public models matched Pele on 7,915 outcomes over 33 families. Test the embedded and external WASM builds separately. Expose opt-out and cache counters, measure first visit, adjacent repeat, return after intervening edits, eviction and memory growth. Preserve the successful-model and error comparisons across Bun and Node. Compare text bounds and edges separately from byte parity.
* **Agentic Mermaid**. Protect terminal label preservation while varying width, wrapping, Unicode and ANSI handling. Separate parse, layout, export and terminal formatting. Compare on common successes by family and inspect tail cases. Check missing edges, direction and label ownership even when all words are present. Measure memory outside timed samples and verify repeated calls release old diagrams.

The [upstream survey](renderer-methods.md), [new project notes](renderer-discovery.md) and [port evidence](../ports/RESEARCH.md) give concrete examples. In particular, borrow stage timing from Frankenmermaid, invalidation tests from Kitlangton's Merman, common-success diagnostics from Agentic Mermaid, first-load probes from Ondine and silent-drop checks from xmermaid.

## What remains uncertain

* A syntactically admissible SVG may draw the wrong graph. Visible words alone do not certify edges, arrowheads, order, accessibility, contrast or routing. Keep unknown observer results distinct from rendering failures.
* The documentation mix weights duplicates and common diagram families heavily. Also publish deduplicated and family-balanced summaries, p95, peak memory and scaling on large or adversarial graphs.
* A native PNG path, browser canvas conversion and OCR answer different questions. Compare like interfaces with pinned fonts. A fresh-process CLI can spend more time launching than rendering.
* A stable byte hash is a useful regression check. It cannot tell whether the original was right. Raw byte disagreement can come from whitespace, generated IDs, font metrics, dates or intentional changes.
* A single host with concurrent builds cannot establish a speed ranking. Repeat on quiet hardware, stagger order, repeat the same build as a noise control, and publish blocked lanes. A narrow regular panel needs periodic full sweeps to discover changes in leadership.
