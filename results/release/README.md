# Current benchmark collection

All three benchmarks were recollected for Trident 0.4.0 against the
[14 November product freeze](../../docs/evidence/benchmark-campaign-2026-11-14/catalog.json)
and Mermaid 12.3.0, on the harness that includes the review fixes and the later DaveBench, Drawing
and Fidelity changes listed in [CHANGELOG.md](../../CHANGELOG.md). The
[release collection receipt](../../docs/evidence/release-0.4.0/collection.json)
records the code commit, collection windows, populations, the assessing machine's
font list and numeric-file hashes. DaveBench admission, Drawing's label and
clipping rules and Mermaid Fidelity's scored population changed in this release,
so these results are not directly comparable with 0.3.0. The
[0.3.0 collection](https://github.com/adewale/trident/tree/v0.3.0/results/release)
remains at its tag.

| Measurement | Numeric evidence | Completed |
|---|---|---|
| DaveBench, [documentation occurrences](../../docs/current-benchmark-facts.md#fact-davebench-inputs) per format | [Images](images.json), [terminal](terminal.json), [native PNG provenance](native-png.json), [report](report.json), [tables](report.md) | [Collection date](../../docs/current-benchmark-facts.md#fact-davebench-collected) |
| Drawing Correctness, [cases](../../docs/current-benchmark-facts.md#fact-drawing-cases) per project/format | [Results](drawing-correctness.json) | [Collection date](../../docs/current-benchmark-facts.md#fact-drawing-collected) |
| Mermaid Fidelity, [original test files](../../docs/current-benchmark-facts.md#fact-fidelity-files) | [Results](mermaid-fidelity.json) | [Collection date](../../docs/current-benchmark-facts.md#fact-fidelity-collected) |

Timing collectors ran serially on one Linux x64 host with 4 CPUs, with no other
benchmark, build or test job running. Drawing Correctness (with the native PNG
lane), its source obligations and Mermaid Fidelity were then recollected on the
same host after the last harness changes, and Mermaid Fidelity once more on
15 November after the runtime began recording which Mermaid surfaces each test
touches (scoring v3), and a last time that day after the gap work bound Zombie
Mermaid's text parsers, radar views and setup-time database members (598 of 176,736
callback outcomes changed status; the rest matched).
DaveBench's files are unchanged, because no DaveBench code changed after its
collection. Every format has three complete repeats;
153 runs account for 205,326 measured calls, with no blocked lanes or missing API
durations. Timings apply to the recorded machine, resource limits and API/CLI
boundaries. Timing collectors discard rendered outputs; Drawing retains every
returned SVG, terminal and native PNG output in the archive below.

## Native Flutter PNG

The pinned Flutter 3.47.8 / Dart 3.13.7 GTK release bundle was built on the
measurement host with `native-flutter/build.sh` and passed all nine production
PNG admission controls there. The unchanged package lock selects `mermaid_flutter` and `mermaid_core`
0.3.2. The collector verified every bundle file and its source/SDK/smoke receipts
before measuring three complete runs of 1,342 inputs, with 30 warm-ups per run.

Native PNG has **1,114/1,342 admissible completions** (the minimum across
three runs). Its median API total is **23.725 seconds**. The
[raw native file](native-png.json) retains build, library, runtime and rendering
provenance alongside every run. Its timing boundary is the release app's
`renderToPng(source,pixelRatio:1)` call; startup, warm-ups, IPC and admission are
excluded. The Native Flutter verification workflow builds and smoke-tests the
same sources in CI; scores come from the measurement host.

## Qualification and remaining coverage

Fidelity scores [diagram and parser callbacks](../../docs/current-benchmark-facts.md#fact-fidelity-population)
that the [Mermaid reference](../../docs/current-benchmark-facts.md#fact-mermaid-reference) control
qualifies and that exercise a parser's public contract. Callbacks testing
[Mermaid internals](../../docs/current-benchmark-facts.md#fact-fidelity-internals) are inventory.
Native refusals are failures where Mermaid recognises the refused source as a diagram
(its parse accepts it, or its detector classifies it)
([verification](../../docs/evidence/fidelity-refusal-verification-2026-11-15.json)),
and capability assessments where a recorded review confirmed them; the
[unassessed list](../../docs/fidelity-unassessed.md) names who can close each remaining one. Generated facts also count
[reference-unqualified](../../docs/current-benchmark-facts.md#fact-fidelity-unqualified) and
[skipped](../../docs/current-benchmark-facts.md#fact-fidelity-skipped) callbacks.
The control executes pinned production source with its original compiler plugins
and locked dependencies. The collector now requires sealed runtime admission,
including actual Canvas/JSDOM pixel readback, before creating an output directory.
A stale preparation missing a required locked operand was rejected. Candidate
adapter gaps remain visible in results and score ranges.

All 23 applicable candidates have fresh paired JSDOM/Node executions of all 352
files under the current worker. Grok's renderer component, MermaidText and Loom's
renderer component are not applicable: their parsers are reachable only through
private code. Per-file startup receipts attest the actual environment before
imports. The comparison checks callback identities, outcomes, normalized failures
and semantic audit dispositions. 321 files qualify for Node in common, with
candidate-specific additions recorded separately; original JSDOM directives and
observed differences retain JSDOM. A full automatic Merslim run used 321 actual
Node environments and 31 actual JSDOM environments and reproduced all 7,099 of
its JSDOM callback dispositions, reasons, operation counts, recorded surfaces and refused sources. Changed executing
source, installed bytes, runtime or candidate artifacts still invalidate reuse.

Drawing reports its [unassessed](../../docs/current-benchmark-facts.md#fact-drawing-unassessed)
and [total](../../docs/current-benchmark-facts.md#fact-drawing-rows) observation counts in generated facts. Path/image
glyphs, unsupported effects and other representations outside the qualified SVG
profiles receive no correctness credit. Each remaining case and its reason are
in the retained raw run. Mermaid Flutter, whose public interface draws only PNG,
is assessed in a native PNG lane under the weaker OCR profile
`png-ocr-presence-only-v1` (see
[benchmark methods](../../docs/benchmark-results-details.md)): a label the OCR
reader does not read is unassessed, not failed, so 68 of its 127 rows are
unassessed and its Drawing component is a wide range. The
[earlier SVG inventory](../../docs/evidence/benchmark-completion-2026-11-07/svg-label-review.json)
describes the preceding collection; its output hashes are historical.

## Reproduction

Prepare the frozen products and the pinned Mermaid package/test runtime first;
see [installation](../../README.md#quick-start),
[benchmark methods](../../docs/benchmark-results-details.md) and
[native bundle instructions](../../native-flutter/README.md).
Keep the pinned source/documentation checkout at `../mermaid` for the native
collector. `CATALOG`, `UPSTREAM`, `ORACLE` and `RUNTIME` below refer to the freeze,
that checkout, the admitted reference package and the original test runtime.
Use the same executable, installed dependencies, locale and time zone for both
Fidelity profiles. Every output directory must be fresh.

```sh
bun commands.ts prepare --catalog CATALOG --out artifacts
# With other benchmark and check jobs stopped, collect timings serially.
bun commands.ts davebench:native-png --host-display --bundle VERIFIED_BUNDLE --out native-png
bun commands.ts davebench --catalog CATALOG --upstream UPSTREAM --prepared artifacts/community-browser-prepared.json --out images
bun commands.ts davebench:terminal --catalog CATALOG --upstream UPSTREAM --prepared artifacts/community-prepared.json --out terminal
# After all timings finish, collect drawing and parser evidence.
native-flutter/build-drawing.sh
bun commands.ts drawing:correctness --catalog CATALOG --prepared artifacts/community-browser-prepared.json --terminal-prepared artifacts/community-prepared.json --native-png-bundle native-flutter/app/build/drawing-bundle --out drawing
bun commands.ts drawing:structure --run drawing --out structure
TRIDENT_FIDELITY_ENVIRONMENT=jsdom bun commands.ts mermaid:fidelity --upstream UPSTREAM --reference ORACLE --runtime RUNTIME --prepared artifacts/community-prepared.json --catalog CATALOG --workers 2 --out fidelity-jsdom
TRIDENT_FIDELITY_ENVIRONMENT=node bun commands.ts mermaid:fidelity --upstream UPSTREAM --reference ORACLE --runtime RUNTIME --prepared artifacts/community-prepared.json --catalog CATALOG --reuse-reference fidelity-jsdom --workers 2 --out fidelity-node
bun scripts/qualify-dom-free.ts fidelity-jsdom fidelity-node 2086904e76c692331e34a45d7cc3bc30860d040e dom-free-qualified.json
cp dom-free-qualified.json unified/mermaid-fidelity/dom-free-files.json
bun commands.ts mermaid:fidelity --upstream UPSTREAM --reference ORACLE --runtime RUNTIME --prepared artifacts/community-prepared.json --catalog CATALOG --reuse-reference fidelity-jsdom --projects emtyty/merslim --workers 2 --out fidelity-auto
bun scripts/merge-drawing-results.ts --run drawing --out drawing-correctness.json --obligations structure/obligations.json --reviews docs/evidence/drawing-reviews-2026-11-14
bun scripts/verify-fidelity-refusals.ts --out refusal-verification.json fidelity-jsdom
bun scripts/merge-fidelity-runs.ts --catalog CATALOG --refusal-verification refusal-verification.json --assessment-reviews docs/evidence/fidelity-capability-review-2026-11-14.json,docs/evidence/fidelity-model-concept-review-2026-11-14.json,docs/evidence/fidelity-model-concept-review-2026-11-15.json --out mermaid-fidelity.json fidelity-jsdom
bun commands.ts campaign:results --images images/results.json --terminal terminal/results.json --native-png native-png/results.json --out report
# Publish the fresh numeric files, then regenerate tables and quoted facts.
bun commands.ts results:snapshot
```

## Retained Drawing capture

The current [capture archive](captures/drawing-capture-2026-11-14.tar.gz?raw=true) is
5,183,493 bytes, with SHA-256 `bc86ecf0c9d6df9eee25f91b01db7b99eb032542a0360c69dd952331e6087716`.
It contains the complete raw run and all 3,826 returned SVG, terminal and PNG
outputs, stored as 3,577 compressed objects. Of the other 619 calls, 618 returned
renderer failures and one returned PNG bytes that failed admission, which are not
retained. The PNG rows were then reassessed from the retained outputs, because the
glued-syntax control now also admits unknown (its bracket syntax reads near the
OCR confidence threshold on some machines); every verdict and OCR reading was
reproduced. The capture was assessed with label policy `drawing-reviewed-labels-v3`
and SVG profile `svg-label-paint-v8`, so reassessing it with the current observer
reproduces every verdict.

Reassessment needs no producer binaries or prepared artifact directories:

```sh
mkdir -p .cache/drawing-replay
tar -xzf results/release/captures/drawing-capture-2026-11-14.tar.gz -C .cache/drawing-replay
bun scripts/reassess-drawing-results.ts .cache/drawing-replay/drawing-retained .cache/drawing-replay/fresh-assessment svg
# PNG rows: the same command with png (needs python3 with numpy and Pillow, and tesseract-ocr)
```

Glyph proofs compare actual pixels, so they depend on the assessing machine's
fonts. The raw run records the assessing machine's fontconfig family list and its
SHA-256 (`assessmentEnvironments`). When every clipped label's declared font is
missing from that list, clipping is unavailable rather than failed; a replay on a
machine with different fonts can change those verdicts.

The committed archive and numeric results are checked together: every returned
output has a unique owning project/case/format, source and content checksums,
and a matching published disposition. Collection time and reassessment time
remain separate. Earlier archives remain in Git history.
