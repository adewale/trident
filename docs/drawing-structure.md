# Retained drawing structure diagnostics

`drawing:structure` measures topology and explicit layout constraints on actual
retained SVG and terminal drawings. It invokes no renderer and collects no new
timings. The current profile, `drawing-structure-v3`, qualifies flowchart, class,
state, ER and sequence topology in SVG and terminal output, plus SVG quadrant
point/caption box clearance. Other families and unsupported representations remain unassessed.
`drawing:structure` is an optional diagnostic, not a benchmark. It never changes a
Drawing Correctness, DaveBench or Mermaid Fidelity score, a rank or the
equal-weight synthesis. The README lists it with the other
[diagnostics](../README.md#diagnostics).

```sh
bun commands.ts drawing:structure --run RETAINED_DRAWING_RUN --out FRESH_DIRECTORY
# Optional: --projects owner/project,owner/other --case ID_FRAGMENT --svg-timeout-ms 60000
```

The optional `--svg-timeout-ms` sets the retained observer budget in
milliseconds (default 8,000 per stage). The structure, regression geometry,
layout and quantitative checks use independent deadlines. A later timeout
leaves any existing structure verdict intact. Both JSON outputs record the
budget under `method.svgTimeoutMs` and timed-out rows include `timeouts`
with the stage, budget and elapsed milliseconds. `producerTimeout` records
a timeout from the input row when available. These diagnostics explain
unassessed observations and do not measure renderer speed. Replay writes to
a new directory, leaving the original results and capture untouched.

The input is a completed raw Drawing Correctness directory with `results.json`
and `outputs/`. The command verifies each selected source and returned output's
hash and the complete reviewed corpus contract. It writes `results.json` with
per-case checks, observer source identities and qualification receipts, plus
`report.md` with counts per project/version/format. Capture time and assessment
time remain separate. Each axis reports passed, failed, unassessed and not
applicable; unsupported observation does not earn a pass or become a failure.
Renderer failures and invalid outputs remain known nonpasses on applicable axes.
The report puts correct labels beside the assessed topology and layout counts.
Each axis separates failures on measured drawings from missing or inadmissible
drawings. Its paired table also shows the outcomes restricted to cases with
correct labels, including IDs of measured failures. The corresponding JSON
fields live under each result's `coverage` key.

## Topology

SVG evidence requires visible node ownership, connected endpoints, exact edge
multiplicity, declared arrow/circle/cross marker semantics and caption ownership.
An explicitly edgeless graph must still have an empty relationship inventory.
Route visibility is required only when the source expects a relationship.
Node and route ink must independently qualify as visible. Labels above a hidden
or occluded connector cannot establish a topology pass. Non-flowchart graph
families also require the planned family-specific structural facts, including
participant/message order and declared cardinalities where applicable.
Declared groups require painted containment. The observers read actual mounted
ink and independently authored expectations; renderer models and generated IDs
cannot establish a correct drawing. Terminal evidence uses closed containers,
traced routes and the source-owned relationship contract. Ambiguous junctions,
encoded drawings without qualified decoding, and unfamiliar glyph profiles stay
unassessed.

Production qualification uses independent pictures for a complete graph,
reversed edges, missing heads, hidden stems, duplicate edges and wrong source
order. Terminal controls include a complete graph, a reversed arrow and labels
without a drawing. The original Mermaid test bodies and the 127 Drawing source
cases are unchanged.
Each additional graph family has independent SVG and terminal positive and
damaged controls. Terminal bend-caption controls independently distinguish a
complete route, a broken stem and ambiguous wire contacts. The current
production qualification runs 33 controls. Quadrant controls separate a clear layout from a point marker
overlapping a section caption.

A closed wire loop containing only stroke glyphs is an ambiguity control, not
evidence of an invented labelled node. Extra-node negatives require independent
literal caption evidence; unresolved symbolic captions remain unassessed.
Conflicting direct group-membership lists in older SVG source contracts also
remain unassessed pending a reviewed ownership policy.
State identifiers referenced in multiple lexical scopes similarly require a
reviewed source-ownership policy. A class cardinality token outside the bounded
endpoint ownership radius stays unknown when it could satisfy the required
value; a uniquely owned wrong value or a required value absent from the whole
outside-node inventory remains a failure.

## Layout constraints

SVG checks cover visible labels, canvas containment, clipping, overlap of
uniquely owned leaf-node boxes, and explicitly required acyclic source order.
Node boxes may intersect by at most one CSS pixel on both axes. Declared
containers are excluded from leaf-node overlap. Cyclic or contradictory orders
remain unassessed; a direction hint alone does not impose a total node order.
Terminal layout currently checks only explicit source order.

Quadrant SVG clearance first requires independently visible labels and a complete
actual point inventory at the source coordinates. Each point/caption must then
own one distinct plain SVG text box. Point/caption text boxes and visible point
marker boxes may not intersect by more than one CSS pixel on both axes. This is
a named box-clearance constraint, not a claim of pixel occlusion. Ambiguous names,
HTML labels, unsupported paint effects and unqualified point positions remain
unassessed.

These are named geometric constraints, not an aesthetic ranking. Other charts,
edge/node clearance, arbitrary graph families and
terminal overlap still need qualified profiles. The report retains this missing
work instead of presenting a partial profile as complete visual correctness.

## Source obligations

The same run writes `obligations.json` (profile `drawing-source-obligations-v1`):
for every retained case row, the obligations its reviewed source contract
requires, grouped into three categories, each passed, failed or unassessed.

- **Relationships:** drawn edges, class and entity relations, transitions and
  ordered messages, judged by the topology checks above (SVG painted routes,
  markers and caption ownership; terminal relationship facts).
- **Geometry:** group containment, chart values drawn as position or size, and
  regression geometry. Admitted observers: SVG and terminal group containment,
  SVG quadrant points and pie slice weights, SVG node overlap and edge/node
  clearance from `layout:observe`, and the regression orthogonal-approach check.
- **Layout:** explicitly required source order.

Which obligations apply depends only on the case's source, so it is the same
for every project and format. A category passes only when every applicable
obligation in it passed, fails when any failed, and is otherwise unassessed. A
failed prerequisite such as node ownership leaves a relationship unassessed,
not failed. A renderer failure or inadmissible output fails every applicable
obligation and is reported separately as "no drawing". Pie slice weights, the
one observer admitted for this profile, has its own positive and negative
controls, which run with every replay alongside controls for the other
obligation observers.

Still without an admitted observer, so unassessed: SVG xy, packet, gantt,
journey and treemap geometry (gantt's duration check fails on Mermaid's own
output), block grid placement, relationships in C4, architecture, gitgraph,
mindmap and ZenUML, and all terminal chart geometry.

`scripts/merge-drawing-results.ts --obligations obligations.json` attaches the
per-lane summary to the published Drawing result, and `--reviews DIRECTORY`
attaches bounded manual reviews (see
[docs/evidence/drawing-reviews-2026-11-14](evidence/drawing-reviews-2026-11-14/)).
`RESULTS.md` then shows both beside each Drawing format's league table, as
alphabetical tables that are not rankings. Neither changes a label verdict, a
count, a rank or the synthesis.
