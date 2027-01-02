# Current benchmark collection — Trident 0.5.0

The current tables use the completed **29–30 November 2026 campaign**, with
Mermaid 12.3.0 and the [frozen public-artifact catalog](catalog.json). The
[0.5.0 release](https://github.com/adewale/trident/releases/tag/v0.5.0) preserves the original collection dates.
[Collection and publication receipt](collection.json) binds the selected numeric
files, actual executing collection plans, artifact selection and retained capture.
The [current facts page](../../docs/current-benchmark-facts.md) is generated from
these inputs; [CHANGELOG.md](../../CHANGELOG.md) explains the corrections.

The previous 0.4.0 numeric files remain in the
[preparation base](https://github.com/adewale/trident/tree/781662ee2f70200e4e3670f0dfbd5a7d702a4ea1/results/release),
and the original release is available at its `v0.4.0` tag. Publication does not
claim that old observations were recollected on the preparation date.

## Public artifacts and separate experiments

All three current benchmarks use published Agentic Mermaid **0.5.6**. Its
independently collected rows replace only that project's local-candidate rows;
all other measured rows remain byte-for-byte equivalent to their actual source
records. Both executing plans are retained in aggregate-publication provenance.
The full cohort and replacement measurements share the input populations,
benchmark rules and measurement environment. The aggregate coverage plan binds
the original collection plans; it does not create a new execution identity.

The 27-project baseline contains **153 actual timed runs** (three per lane),
**4,445 Drawing observations** across 35 lanes, and **24 applicable Fidelity rows**
(the reference and 23 candidates). Three private-parser renderers remain n/a.
The wider investigation's 174 timed runs included separately identified source
candidates and an older Latias control; those runs do not enter these leagues.
The unmodified upstream Agentic source comparison and local experiments remain
in the [dated follow-up](../../docs/parser-gap-closure-2026-11-30.md), outside the
current release scores. SDK PR #634 is closed without merging and supplies no
current adapter or artifact.

| Measurement | Retained numeric evidence | Actual collection date |
|---|---|---|
| DaveBench | [Images](images.json), [terminal](terminal.json), [native PNG](native-png.json), [report](report.json), [tables](report.md) | [Generated date](../../docs/current-benchmark-facts.md#fact-davebench-collected) |
| Drawing Correctness | [Results](drawing-correctness.json) | [Generated date](../../docs/current-benchmark-facts.md#fact-drawing-collected) |
| Mermaid Fidelity | [Results](mermaid-fidelity.json) | [Generated date](../../docs/current-benchmark-facts.md#fact-fidelity-collected) |

Timing collectors ran serially on the same Linux measurement host; every lane
has three complete repeats after 30 warm-ups per run. No new timing collection
runs during release preparation. The 1,342 original documentation occurrences
include four the pinned reference rejects; completion credit uses the other
1,338. Admission is not a claim of drawing correctness. Timing boundaries and
all per-input failures remain in the numeric files.

## Fidelity qualification

The source-bound control selects 352 files and expands 7,364 callbacks. Its
unchanged scored population is **3,327 keys**; the remaining qualified callbacks
are inventory. Native refusals count as known nonpasses only with the pinned
Mermaid-oracle evidence; absence claims require recorded capability/model review.
The [receipt](collection.json) binds the exact reduction inputs. Missing public
access, unverified refusals and unconfirmed absences remain unassessed.

Published Agentic 0.5.6 has **2,336 passes, 110 failures, 708 verified refusals,
166 confirmed absences and seven unassessed callbacks**. The separately measured
unmodified upstream `9069a4a5` has 2,957 passes and 36 unassessed callbacks under
its fresh review. Differences in evidence qualification are not native product
regressions. No experimental candidate result is substituted for a release.

## Native Flutter PNG

The sealed Flutter 3.47.8 / Dart 3.13.7 Linux GTK release targets use the locked
`mermaid_flutter` and `mermaid_core` **0.5.0** packages. DaveBench measures the
public `renderToPng(source, pixelRatio: 1)` call; startup, IPC, warm-ups and
admission are excluded. The result retains its build, lockfile, SDK and actual
worker receipts. CI builds and smoke-tests these sources; scores and timings
come from the recorded measurement host.

Drawing uses the separate sealed output-returning target and the
`png-ocr-presence-only-v1` profile. Confident whole labels earn credit; unread
labels stay unassessed. That lane does not imply the stronger SVG visibility or
clipping proof. Matching Flutter/core parser versions share a Fidelity parser
group only when their actual results agree.

## Retained Drawing capture

The current [capture archive](captures/drawing-capture-2026-11-29.tar.gz?raw=true) is
**5,106,240 bytes**, SHA-256
`23d5cd0ba5179ffb9f48c478ee871245e70bde024a0d4f05d369db48706a91cf`. It contains all **4,445** original selected rows and
**3,856** returned SVG, terminal and native PNG outputs, with source/content hashes,
unique owners and original collection metadata. Renderer failures and refused
inadmissible PNGs have no returned bytes. Historical captures retain their own
identities and do not supply current scores.

```sh
mkdir -p .cache/drawing-replay
tar -xzf results/release/captures/drawing-capture-2026-11-29.tar.gz -C .cache/drawing-replay
bun scripts/reassess-drawing-results.ts .cache/drawing-replay/drawing-retained .cache/drawing-replay/fresh-assessment terminal
# Use svg for browser visibility/clipping replay, or png with the documented OCR dependencies.
```

Reassessment invokes no producer renderer. Actual glyph proofs depend on the
assessing machine's fonts; the retained run records that environment and its
qualified observer profiles. A machine with different fonts can produce a
different assessment. The capture test verifies ownership, source/content hashes,
all published dispositions and replay of terminal verdicts.

## Source obligations and historical reviews

The [current obligation evidence](evidence/drawing-obligations.json.gz) replays all
4,445 retained observations with the existing qualified source-obligation
observers. Its assessment date is recorded separately from the original label
collection date. No producer renderer ran and no label verdict, rank or overall
score changed. Qualified source relationships, geometry and explicit layout stay
separate from the ranked label assessment; unsupported representations remain
unassessed.

The 95 bounded manual reviews from the 0.4.0 campaign remain historical. Their
original published-result snapshot is retained beside that evidence so its
version/capture contracts continue to be checked. Those reviews are not attached
to newer artifacts, and current tables do not claim that the older manual-review
coverage was repeated.

## Regeneration and reproduction

Install the dependencies and pinned reference from the [quick start](../../README.md#quick-start).
Use the [catalog](catalog.json) and original inputs to recollect into fresh
output directories. The [methods](../../docs/benchmark-results-details.md) and
[native bundle instructions](../../native-flutter/README.md) describe the public
invocation boundaries. Historical workspace paths in the collection receipt
are provenance, not installed-tool dependencies.

The current public tables and generated facts can be rebuilt without invoking
any implementation:

```sh
bun commands.ts results:snapshot
bun commands.ts results:snapshot --check
```

Generation owns its complete reports and the standalone facts page. It never
reads, rewrites or deletes human prose. Independently maintained documents link
to facts; do not manually edit generated tables or copy historical experiments
into the public-artifact baseline.
