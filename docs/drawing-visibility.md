# Visible relationships in retained SVGs

Use this replay to investigate a drawing whose labels are correct but whose
arrows appear missing, clipped or covered. It reads a completed Drawing
Correctness capture. It writes only `visibility.json` to a fresh directory.
The existing label verdict, structure results and rankings remain unchanged.

```sh
bun commands.ts drawing:visibility --run RETAINED_DRAWING_RUN --out FRESH_DIRECTORY
```

Filter with `--projects owner/repo,other/repo` or `--case ID_FRAGMENT`.
Set `--svg-timeout-ms N` for the owner and pixel stages independently.
The default is 8,000 ms per stage plus a separate mount deadline. Qualification
uses fixed controls for an intact chain, a covered arrow, a clipped arrow and
a reversed path. A failed control stops the replay.

## Reading a row

The input is bound to the current reviewed source contracts and each retained
SVG to its source and output hashes. Mismatched or missing evidence stops the
run. Each selected SVG row keeps its original `producerStatus` beside a
separate diagnostic.

| Diagnostic | Meaning |
| --- | --- |
| `observed` | Structural checks passed and every isolated part changed pixels. |
| `missing-content` | A required label, connection or head was absent on a qualified check, or hiding an isolated part changed zero pixels above the threshold. |
| `topology-conflict` | The existing structural observer detected a contradiction such as reversed direction. |
| `unassessed` | The drawing, geometry or association fell outside the supported profile, or the producer was never run. |
| `no-drawing` | The original producer failed or returned inadmissible output. |
| `observation-error` | The page, measurement or raster readback failed. Timeouts include their stage, budget and elapsed time. |

Inspect `failed`, `topology` and individual `ink.checks` for simultaneous
findings. An observer error keeps any completed structural verdict. A missing
part takes precedence over an additional topology conflict. A zero difference
can also result from identical overlapping copies or white ink on white.
Inspect the original before attributing a cause.

## What the observer can establish

The [structural observer](drawing-structure.md) binds endpoints to painted
owners in flowchart, class, state, ER and sequence drawings. The supplemental
observer looks up a unique stroke using both measured screen endpoints within
0.25 CSS pixels. It follows a local marker reference or an unambiguous inline
head at that endpoint in a small text-free edge group. It never identifies a
source node by the producer's element ID.

Chromium renders an isolated copy against white at twice its displayed size.
For each stroke or head it counts pixels with a change greater than 16 in
any RGB channel after suppressing only that part. For explicit clip paths on
a single-use head, `restoredByUnclipping` counts pixels changed by removing
those clips. A positive count merits inspection even when part of the head is
visible. This probe cannot localize clipping by parent elements or shared
definitions.

`overlaps` names unrelated leaf boxes containing sampled stroke points or
changed marker pixels more than two CSS pixels inside the box. Stroke samples
are spaced about one CSS pixel apart up to 1,024 intervals. These are warnings.
A diamond may leave its box corners empty and a sampled segment can miss a
short intersection. Neither the overlap count nor the measured pixel count
changes any score.

The replay blocks scripts and external requests. It limits static SVGs to
64 measured connections, 4 million raster pixels and 8,192 pixels per side.
Embedded images, foreign objects, animation and transformed root elements are
outside this profile. It measures the retained SVG in isolation. Host page
styles, other backgrounds and application interactions may change visibility.

Run `bun test tests/drawing-visibility.test.ts` for the browser controls,
including an overlap, removal of a route and a deadline classification.
