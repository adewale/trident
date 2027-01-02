# Trident

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/brand/trident-dark.svg">
    <img src="assets/brand/trident.svg" alt="Trident" width="280">
  </picture>
</p>

Trident is a tool for benchmarking Mermaid implementations. It is for people
building a Mermaid renderer or parser and for people choosing one.

Mermaid has been reimplemented in Rust, Go, Dart, Python and TypeScript, and the
implementations are far apart. The [current benchmark facts](docs/current-benchmark-facts.md)
show how many implementations were collected and how widely their completion
counts differ. Trident runs frozen versions through three benchmarks and records
every case each one passes or fails, so a builder can see what to fix and a chooser
can see which diagrams will fail.

The [Trident 0.5.0 release notes](docs/release-0.5.0.md) describe the current public-artifact baseline and remaining gaps. The separate [unmodified upstream comparison](docs/parser-gap-closure-2026-11-30.md) retains the Agentic HEAD measurement and historical experiments.

## The three benchmarks

Each benchmark answers a question the previous one leaves open.

**[DaveBench](docs/davebench-definition.md): does it render?** DaveBench is
derived from Dave Kiss's posts
([first](https://x.com/davekiss/status/2111512440106078554),
[second](https://x.com/davekiss/status/2111513199119941999)). Trident takes every
Mermaid example block in Mermaid's documentation at a pinned commit; the
[current corpus size](docs/current-benchmark-facts.md#fact-davebench-inputs) counts
every occurrence, including repeated sources.
Documentation generation repeats many examples, and each occurrence counts, so a
diagram family's weight follows how many examples its documentation shows.
Trident renders each occurrence three times per format. It counts the renders that produce a
usable output: an SVG that a browser displays, with a size; a valid PNG; or
terminal text that is not empty, an error or the source printed back. It ranks
by that count, then by median time between implementations with the same timing
boundary whose three-run times do not overlap. DaveBench never looks at the
drawing, so an implementation can complete an example and still draw it wrong.

**[Drawing Correctness](docs/benchmark-portfolio.md#drawing-correctness-real-rendering-failures-across-formats):
is the drawing right?** Its [cases](docs/current-benchmark-facts.md#fact-drawing-cases)
come from shared examples and bugs reported against real implementations. Each case lists the labels its diagram must show. Trident checks
that every label appears in the SVG or terminal output, with no error message or
raw Mermaid syntax. Edges, arrows and layout are not checked, so a drawing can
show every label and still connect them wrongly. "Correct" means correct by
Trident's label definition, not "matches Mermaid", so Mermaid itself does not
pass every case: its renderer fails on an unnamed `subgraph` taken from Pele's
parser tests, its SVG for a label containing a raw ESC control character (from a
Termaid issue) is not admissible output, and a few of its outputs are unassessed.
These are expected outcomes, not harness errors.

**[Mermaid Fidelity](docs/benchmark-portfolio.md#mermaid-fidelity-execute-pinned-upstream-tests):
does its parser produce Mermaid's model?** Mermaid Fidelity measures parser-model
fidelity: whether an implementation's parser, given a test's source, produces the
model that Mermaid's own tests read from Mermaid's parser. Trident runs Mermaid's
[selected core test files](docs/current-benchmark-facts.md#fact-fidelity-files) unchanged against each
implementation's parser, translating its model into the shape the tests read
(`flow-edges.spec.js`, for example, checks the arrow types the flowchart parser
records). An implementation whose parser the tests cannot import as a JavaScript
module, such as a Rust, Go, Dart or Python parser, is reached through a
[parser bridge](docs/benchmark-results-details.md#why-coverage-is-incomplete): a
small program that calls the project's own public parser and prints its model.
The bridges are registered in `unified/mermaid-fidelity/bridge-registry.ts`.
Comparison goes through public interfaces only, so Mermaid Fidelity does not
apply to a project whose parser can be reached only through private code (Grok's
renderer component, MermaidText and Loom's renderer component). The catalog
declares their Fidelity not applicable (`benchmark.notApplicable.fidelity`): they
are not run, the tables show them as n/a, and they are left out of the Fidelity
ranking and out of the synthesis's Fidelity component.
Fidelity measures each implementation's public parse contract: source text in,
parsed model out. Only tests that the pinned [Mermaid reference](docs/current-benchmark-facts.md#fact-mermaid-reference) source control passes,
whose file is under `packages/mermaid/src/diagrams/` or `packages/parser/`, and that
exercise that contract enter the [scored population](docs/current-benchmark-facts.md#fact-fidelity-population).
The control's other passing tests are executed and listed as
[inventory](docs/current-benchmark-facts.md#fact-fidelity-inventory), without a score.
They cover rendering utilities, Mermaid's website and its top-level modules, plus
[diagram and parser callbacks](docs/current-benchmark-facts.md#fact-fidelity-internals) that test Mermaid's
internals rather than its parse contract: they call, spy on or inspect Mermaid's
database methods directly, rely on its parser → database call protocol, use its
helper or module exports, set host configuration outside the source, read a
renderer or styles, or ask for Mermaid's own detection pipeline. The runtime records
which of these a test reaches, whichever implementation runs it, and a test that
reaches one for any implementation is inventory for all.

A refusal by the implementation's own code counts as a failure when Mermaid
recognises the source it refused as a diagram: the pinned Mermaid oracle accepts it, or
Mermaid's own detector classifies it before rejecting its content, so the
implementation did not recognise what Mermaid recognises. Trident's judgement
that a capability is absent also counts as a failure when a recorded review
confirmed it. Any other unsupported verdict, missing Trident binding or missing
model translation stays unassessed. Current totals for
[verified refusals](docs/current-benchmark-facts.md#fact-fidelity-verified-refusals),
[confirmed absences](docs/current-benchmark-facts.md#fact-fidelity-confirmed-absences)
and [assessment gaps](docs/current-benchmark-facts.md#fact-fidelity-gaps) are generated from the results.
Result files scored this way declare
`scoring.protocol: 'fidelity-scored-population-v3'`; an earlier result file is read
under the rules it was published with.

Drawing Correctness and Mermaid Fidelity tables show each project's verified rank
and the range of ranks still possible once its unassessed cases are resolved.

## Current results

[Collection dates](docs/current-benchmark-facts.md#fact-campaign-collected) and
current leaders are generated from the retained results:

- **DaveBench**, examples completed: [SVG](docs/current-benchmark-facts.md#fact-davebench-svg-leader),
  [PNG](docs/current-benchmark-facts.md#fact-davebench-png-leader) and
  [terminal text](docs/current-benchmark-facts.md#fact-davebench-terminal-leader).
- **Drawing Correctness**, cases correct: [SVG](docs/current-benchmark-facts.md#fact-drawing-svg-leader)
  and [terminal text](docs/current-benchmark-facts.md#fact-drawing-terminal-leader).
- **Mermaid Fidelity**, [candidate tests passed](docs/current-benchmark-facts.md#fact-fidelity-leader).

Mermaid is ranked alongside the other implementations in DaveBench and Drawing
Correctness. In Mermaid Fidelity it is the reference, so it passes every counted
test by definition and is left out of the leader above.

[Full league tables, with timings](RESULTS.md) ·
[DaveBench completion by diagram family](docs/davebench-families.md) ·
[How each count is made](docs/benchmark-results-details.md) ·
[How the collection was run](results/release/README.md) ·
[Dispute a result](CONTRIBUTING.md#dispute-a-result)

The diagram-family page gives each implementation's DaveBench completion
percentage per diagram family and format. `results:snapshot` writes it from
collections that record each case's family (the type its first statement
declares); collections made before that record have no family page.

## Diagnostics

These commands are optional diagnostics, not benchmarks. They read results that
have already been collected, run no renderer, and never change a benchmark score,
a rank or the overall synthesis.

- [`drawing:structure`](docs/drawing-structure.md) replays retained Drawing
  outputs and checks qualified flowchart, class, state, ER and sequence topology,
  SVG quadrant box clearance and explicit graph layout constraints, with its own
  coverage and verdicts.
- [`drawing:visibility`](docs/drawing-visibility.md) checks whether removing an
  owned route or marker changes the final SVG pixels. It records overlap warnings,
  missing content and observer failures separately.
- [`layout:observe`](docs/layout-observer.md) measures edge crossings and overlaps
  in retained flowchart SVG outputs, with explicit coverage and per-case evidence.
  It does not establish layout quality for unassessed cases.
- [`fidelity:coverage`](docs/fidelity-coverage.md) splits a Mermaid Fidelity run's
  reference-qualified population by upstream source path and shows score bounds,
  assessed coverage and the remaining per-file gaps.

Each command takes `--help`.

## Quick start

This reproduces one row of the DaveBench tables: Ondine's SVG and PNG counts.
Ondine installs from npm and renders the whole corpus in under a minute, which
makes it a quick row to check. It needs Bun 1.4+, Node 24+, git and Chromium (`bunx playwright install chromium`
if you have none). On a Linux container it took about two minutes, downloads
included.

```sh
git clone https://github.com/adewale/trident
git clone https://github.com/mermaid-js/mermaid   # DaveBench reads Mermaid's docs from here
cd trident
bun install --frozen-lockfile
node commands.ts mermaid:install                  # pinned Mermaid reference, in ../mermaid-reference
bun commands.ts versions --projects wevm/ondine --out ../quickstart/versions
bun commands.ts prepare --catalog ../quickstart/versions/catalog.json --projects wevm/ondine --out ../quickstart/artifacts
bun commands.ts davebench --catalog ../quickstart/versions/catalog.json --prepared ../quickstart/artifacts/community-browser-prepared.json --projects wevm/ondine --out ../quickstart/davebench
```

DaveBench renders every example three times per format and prints progress:

```text
wevm/ondine svg run 1/3
  100/1342: 96 completed, 4 failed, 0.05 s
  ...
  done: 1306/1342, 0.352 s
...
wevm/ondine png run 3/3
  done: 1306/1342, 7.803 s
```

It writes `../quickstart/davebench/rankings.md` and `results.json`. The completed
counts should match Ondine's rows in [RESULTS.md](RESULTS.md); the times depend
on your machine and compare only with rows collected on the same machine.

## Install

A full campaign needs more than the quick start:

- Bun 1.4+, Node 24+, npm, git and Python 3.12.
- Chromium for browser renderers. Trident uses `TRIDENT_CHROMIUM_EXECUTABLE` when it
  is set, then `/usr/bin/chromium`, then Playwright's Chromium.
- Tesseract and the Python packages in `fidelity/drawing/requirements.txt`, for
  Drawing Correctness.
- The toolchains that compiled projects declare in the catalog.
- A Mermaid checkout at `../mermaid`, checked out at the tag of the pinned Mermaid
  reference (see the [current reference version](docs/current-benchmark-facts.md#fact-mermaid-reference)).
  DaveBench reads its pinned docs commit from the history, and Mermaid Fidelity
  runs the tag's tests.

```sh
bun install --frozen-lockfile
node commands.ts mermaid:install
bunx playwright install chromium
python -m pip install -r fidelity/drawing/requirements.txt
git -C ../mermaid checkout mermaid@12.3.0
bun commands.ts upstream:prepare --runtime ../fidelity-runtime
node commands.ts --version
```

`upstream:prepare` builds the test runtime for Mermaid Fidelity from the clean
tag checkout ([runtime notes](docs/upstream-original-runtime.md)). The native
Mermaid Flutter PNG counter is built separately ([build guide](native-flutter/README.md)).
Campaigns have been collected on Linux x64; CI tests Trident itself on Linux and
macOS.

## Regular runs

The public CLI defaults to [nine category representatives](docs/renderer-study.md).
Run `bun commands.ts categories` for the membership and evidence. Omit
`--all-projects` throughout the full recipe for a regular subset, or choose
`--projects IDS`. Keep the same selection through version resolution,
preparation and measurement. The Node and terminal commands narrow the
default further to their respective panels. Use `--formats svg,terminal`
for drawings without the Flutter bundle. Node timings stay separate from
the browser and native tables. A subset cannot replace the release snapshot.

[New renderers](docs/renderer-discovery.md), [Pele port measurements](ports/WIDE.md),
[release pins](docs/renderer-updates.md), [upstream testing ideas](docs/renderer-methods.md),
[time by renderer](docs/renderer-costs.md) and [cache experiments](ports/CACHE.md) are maintained separately from
published rankings. See [the study](docs/renderer-study.md) for profiling
first visits, repeats and controlled cache settings.

## Run a full campaign

```sh
bun commands.ts versions --all-projects --out FRESH_VERSIONS
bun commands.ts prepare --all-projects --catalog FRESH_VERSIONS/catalog.json --out FRESH_ARTIFACTS
bun commands.ts davebench --all-projects --catalog FRESH_VERSIONS/catalog.json --prepared FRESH_ARTIFACTS/community-browser-prepared.json --out FRESH_IMAGES
bun commands.ts davebench:node --all-projects --catalog FRESH_VERSIONS/catalog.json --prepared FRESH_ARTIFACTS/community-prepared.json --out FRESH_NODE
bun commands.ts davebench:terminal --all-projects --catalog FRESH_VERSIONS/catalog.json --prepared FRESH_ARTIFACTS/community-prepared.json --out FRESH_TERMINAL
bun commands.ts davebench:native-png --host-display --bundle native-flutter/app/build/linux/x64/release/bundle --out FRESH_FLUTTER
bun commands.ts drawing:correctness --all-projects --native-png-bundle native-flutter/app/build/drawing-bundle --prepared FRESH_ARTIFACTS/community-browser-prepared.json --terminal-prepared FRESH_ARTIFACTS/community-prepared.json --catalog FRESH_VERSIONS/catalog.json --out FRESH_DRAWINGS
bun commands.ts mermaid:fidelity --all-projects --upstream PINNED_MERMAID --reference MERMAID_REFERENCE --runtime VITEST_RUNTIME --prepared FRESH_ARTIFACTS/community-prepared.json --catalog FRESH_VERSIONS/catalog.json --out FRESH_FIDELITY
bun commands.ts campaign:results --images FRESH_IMAGES/results.json --terminal FRESH_TERMINAL/results.json --native-png FRESH_FLUTTER/results.json --out FRESH_REPORT
```

| Placeholder | Meaning |
|---|---|
| `FRESH_*` | A directory that does not exist yet |
| `PINNED_MERMAID` | The Mermaid checkout at the pinned reference's tag (`../mermaid`) |
| `MERMAID_REFERENCE` | The reference installed by `mermaid:install` (`../mermaid-reference`) |
| `VITEST_RUNTIME` | The `--runtime` directory built by `upstream:prepare` |

`versions` freezes the latest public release of every project and `prepare`
installs them, so nothing is installed while a benchmark is being timed. With
`--since` and a published campaign's catalog, `versions` lists the projects that
have released since, which shows whether a new collection is worth running.
`prepare` writes two lists, one of browser-ready image artifacts and one of every
artifact. Pass them unchanged, because each collector takes only the projects
that declare its output format. Mermaid Flutter has no prepared artifact, so
`davebench:native-png` measures its release bundle instead, and
`campaign:results --native-png` adds those runs to the image results. It writes
the merged `images.json` beside the DaveBench rankings, which it builds from
existing numbers without launching a renderer. Every command takes
`--help`.

To compare an unreleased Agentic Mermaid build, check out a full source revision
in its own directory, run its normal `bun install --frozen-lockfile` and
`bun run build`, then run `npm pack --ignore-scripts --pack-destination PACK_DIR`.
Prepare that archive through the same package interface used for releases:

```sh
bun commands.ts prepare --catalog FRESH_VERSIONS/catalog.json --projects adewale/agentic-mermaid --candidate-tarball PACK_DIR/agentic-mermaid-0.5.7.tgz --candidate-source-revision 9069a4a54702e2a6e22d24f622bd7fc567eccaf2 --out HEAD_ARTIFACTS
```

The source revision and archive digest travel with the prepared artifact. The
candidate flag selects exactly one project; a different package version is
permitted only for this explicitly supplied archive. Run each collector with
that prepared list and `--projects adewale/agentic-mermaid`; retain a separate
released-version run against the same pinned inputs and Fidelity control.
Fidelity's reviewed-version gate checks the exact archive/revision pair. A newly
packed archive needs its own verified receipt; a later commit needs its own
schema review even if it still calls itself 0.5.7. The [29 November review](docs/evidence/parser-version-review-2026-11-29/review.json)
records the native model comparisons behind the new release bindings.

The [unmodified upstream comparison](docs/parser-gap-closure-2026-11-30.md)
records the exact frozen source artifact and remaining gaps. The earlier
[29 November release/HEAD comparison](docs/agentic-mermaid-head-2026-11-29.md)
retains its distinct historical artifacts and per-family transitions.

The [equal-weight overall synthesis](docs/overall-scoring.md) shows each
project's score range and possible rank. Exact overall scores wait for complete
coverage, because missing work is never counted as zero.
[Reading the results](REPORTING.md) explains the tables.

## Supported projects

The frozen Trident 0.5.0 comparison selected 27 renderers, 16 with SVG output, ten terminal-only
implementations and the native Mermaid Flutter PNG renderer. The table names the
outputs a project's public interface has produced; it does not certify every
diagram family.

| SVG-rendering project | Outputs exercised successfully |
|---|---|
| [Agentic Mermaid](https://github.com/adewale/agentic-mermaid) | SVG, terminal, PNG, parser |
| [Beautiful Mermaid](https://github.com/lukilabs/beautiful-mermaid) | SVG, terminal |
| [Bezel](https://github.com/crabtalk/bezel) | SVG |
| [Crafter Mermaid](https://github.com/crafter-station/mermaid) | Browser DOM SVG, parser; raw Node SVG has a retained XML failure |
| [DSH Mermaid GB SVG](https://github.com/sandyyst/dsh-plugin-mermaid-gb-svg) | SVG (flowcharts only) |
| [Frankenmermaid](https://github.com/Dicklesworthstone/frankenmermaid) | SVG, parser, diagnostics |
| [Latias Merman](https://github.com/Latias94/merman) | SVG |
| [Mermaid Dart](https://github.com/orestesgaolin/mermaid) | SVG |
| [Mermaid.js](https://github.com/mermaid-js/mermaid) | Browser SVG, parser |
| [Mermaid RS Renderer](https://github.com/1jehuang/mermaid-rs-renderer) | SVG, PNG |
| [Merslim](https://github.com/emtyty/merslim) | SVG, terminal, parser, browser PNG |
| [Ondine](https://github.com/wevm/ondine) | SVG, public CLI terminal output |
| [Pele](https://github.com/obsidianmd/pele) | SVG |
| [VitePress Plugin Diagram](https://github.com/KlangHaus/vitepress-plugin-diagram) | SVG |
| [XMermaid](https://github.com/evangwt/xmermaid) | Browser SVG |
| [Zombie Mermaid](https://github.com/dfadler/zombie-mermaid) | SVG, terminal |

Terminal-only interfaces are exercised for [ASCII Mermaid](https://github.com/kais-radwan/ascii-mermaid),
[Figurehead](https://github.com/Mootikins/figurehead-rs), [Grok's renderer component](https://github.com/xai-org/grok-build),
[Kitlangton Merman](https://github.com/kitlangton/merman), [Loom's renderer component](https://github.com/Yassimba/loom),
[Mermaid ASCII](https://github.com/AlexanderGrooff/mermaid-ascii),
[MermaidText](https://github.com/spacedock-dev/mermaidtext), [MermaidTUI](https://github.com/tariqshams/mermaidtui),
[OpenCode's Merman component](https://github.com/anomalyco/opencode)
and [Termaid](https://github.com/fasouto/termaid).
[Mermaid Flutter](https://pub.dev/packages/mermaid_flutter) has a separate native
PNG interface built on Mermaid Dart's parser and layout core.

The [catalog](CATALOG.md) lists all 89 projects considered in that comparison, with their ancestry
and the reason each of the other 62 is excluded; parser-only and validator-only
tools, for example, are not renderers.

[![Lineage of all 27 scheduled renderers with a legend: blue for SVG, green for terminal-only, purple for native PNG, solid arrows for project lineage and a dashed arrow for the ASCII component port.](docs/images/lineage.png)](docs/images/lineage.png)

Solid arrows are recorded forks, derivatives, ports and native-renderer
relationships; the dashed arrow is Beautiful Mermaid's ASCII component port.
Position in the figure is not a rank. The [full tree](LINEAGE.md) includes every
exclusion, and [the rendering notes](docs/lineage-rendering.md) explain how the
figure was made.

## Add an implementation

Declare the project and its public bindings in `catalog/mermaid-community.json`. An npm SVG renderer can use the generic adapter:

```json
{
  "id": "owner/tool",
  "roles": ["renderer"],
  "outputs": ["svg"],
  "benchmark": {
    "adapter": "declared",
    "package": "tool-package",
    "version": "1.2.3",
    "outputs": ["svg"],
    "api": { "svg": { "export": "render", "result": "svg" } }
  }
}
```

Bindings accept dotted public export paths, an optional JSON `options` argument and an optional returned field. Promises are awaited. Other outputs, source builds, WASM and native tools use their declared adapters. An installed Node CLI can additionally declare `benchmark.cli`: its npm `bin` name, arguments with `{format}`, and outputs. No project gets an implicit local native executable.

### Test Siren

[Siren](https://github.com/adewale/siren) is available from npm as
`@ade_oshineye/siren`. Use `adewale/siren` to select it in Trident. It also
runs with `--all-projects`. The nine regular selections are unchanged.
With the standard Mermaid checkout and Chromium setup, run the following
from Trident to freeze the published version and benchmark it.

```sh
RUN=$(mktemp -d)
bun commands.ts versions --projects adewale/siren --out "$RUN/versions"
bun commands.ts prepare --projects adewale/siren --catalog "$RUN/versions/catalog.json" --out "$RUN/artifacts"
bun commands.ts davebench:node --projects adewale/siren --catalog "$RUN/versions/catalog.json" --prepared "$RUN/artifacts/community-prepared.json" --upstream ../mermaid --out "$RUN/node"
bun commands.ts davebench --projects adewale/siren --catalog "$RUN/versions/catalog.json" --prepared "$RUN/artifacts/community-browser-prepared.json" --upstream ../mermaid --out "$RUN/browser"
```

The [0.0.2 model review](docs/evidence/siren-0.0.2-model-review.md) covers
the npm release and its exact archive. The local helper also accepts the
[0.0.1 preview](docs/evidence/siren-0.0.1-model-review.md) under the old
`@adewale/siren` name.

### Build Siren locally

[Siren](https://github.com/adewale/siren) is a Blood port of Pele. Its local candidate uses the declared SVG adapter to call `render(source).svg` in the packaged WebAssembly module. The following commands assume clean, adjacent Siren and Trident checkouts. Use the standard Trident setup for Mermaid and Chromium first.

```sh
RUN=$(mktemp -d)
REV=$(git -C ../siren rev-parse HEAD)
(cd ../siren && npm ci --ignore-scripts && npm run upstream && npm run build && npm run web && npm pack --ignore-scripts --pack-destination "$RUN")
bun scripts/prepare-siren.ts --tarball "$RUN"/*-siren-*.tgz --revision "$REV" --out "$RUN/selection"
bun commands.ts drawing:correctness --projects adewale/siren --formats svg --catalog "$RUN/selection/catalog.json" --prepared "$RUN/selection/artifacts/community-browser-prepared.json" --terminal-prepared "$RUN/selection/artifacts/community-prepared.json" --out "$RUN/draw"
bun commands.ts drawing:structure --run "$RUN/draw" --out "$RUN/structure"
bun commands.ts layout:observe --run "$RUN/draw" --out "$RUN/layout"
bun commands.ts davebench --projects adewale/siren --catalog "$RUN/selection/catalog.json" --prepared "$RUN/selection/artifacts/community-browser-prepared.json" --upstream ../mermaid --out "$RUN/results"
```

Preparation checks the archive name, installs a retained copy and verifies the browser bundle. The local version report records the tarball digest and the supplied source revision. The digest identifies the measured bytes. The revision is supplied by the builder. Pele appears only as a lineage parent. This procedure leaves the release catalog and published results unchanged. Drawing Correctness checks visible labels. Run the structure and layout diagnostics against those retained SVGs to examine relationships, arrowheads and crossings. DaveBench counts completed renders and measures time. Compare runs on an otherwise idle host. Use Siren’s differential tests for byte equality with Pele. For Mermaid Fidelity use the candidate's own public `parse()` and the same `--catalog` and `--projects` with `--prepared "$RUN/selection/artifacts/community-prepared.json"`. The JavaScript model layer shares Pele’s grammar, so this measures the public API, independently of the Blood SVG renderer. A candidate archive needs its own reviewed revision and digest before its callbacks can receive credit.

## Limitations

- The maintainer of Trident also maintains Agentic Mermaid, one of the
  implementations ranked here, and Trident began inside that project. Agentic
  Mermaid's own product tests live in
  [its repository](https://github.com/adewale/agentic-mermaid/tree/main/eval/benchmark),
  not here. The [frozen corpus](corpus/community-corpus.json) is public
  development material, not an independent holdout.
- The ranked Drawing Correctness score checks labels. The optional
  [structure diagnostics](docs/drawing-structure.md) check qualified graph-family
  connections, arrowheads, quadrant box clearance and explicit layout constraints;
  the separate [flowchart SVG layout observer](docs/layout-observer.md) measures
  crossings and clearance. Broader layout quality remains outside these profiles.
- DaveBench times compare only with rows from the same collection on the same
  machine.
- An implementation's author who thinks a row is wrong can
  [dispute it](CONTRIBUTING.md#dispute-a-result); retained Drawing outputs let
  anyone replay a Drawing verdict.
- Benchmarks run locally. CI tests Trident's code and refuses to run any
  benchmark.

## Development

`bun commands.ts test` runs the full local suite and needs the pinned reference.
CI runs `lint`, `typecheck`, `results:snapshot --check` and `test:ci` (every
`tests/*.test.ts` except the reviewed exclusions in `tests/ci-skip.json`) without
project artifacts or a reference, and runs `test:ci` again on macOS. CI also
rejects tracked files over 2 MB unless `tests/large-files.json` lists them with a
reason. Browser tests and benchmarks use `TRIDENT_CHROMIUM_EXECUTABLE` when it is
set, then `/usr/bin/chromium`, then Playwright's Chromium; CI sets it to Playwright's.

Current numbers live in [generated benchmark facts](docs/current-benchmark-facts.md).
`bun commands.ts results:snapshot` rewrites that whole page and the other generated
reports from the result files; CI fails when they drift. Handwritten documents
link to those facts and are never read or rewritten by snapshot generation. [CONTRIBUTING.md](CONTRIBUTING.md) describes how benchmark work is run and
recorded; [SCOPE.md](SCOPE.md) sets the development scope, and the
[release notes](CHANGELOG.md) list changes by version.

## License and support

MIT; see [LICENSE](LICENSE). Report problems and ask questions in
[GitHub issues](https://github.com/adewale/trident/issues).
