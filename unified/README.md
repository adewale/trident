# Collectors and reports

Each `commands.ts` command runs one module here:

| Command | Module |
|---|---|
| `versions` | `benchmark-versions.ts`: resolves and freezes each project's benchmark version. |
| `prepare` | `prepare-artifacts.ts`: installs the frozen versions through the shared community preparation (`community.ts`, `community-browser.ts`, `community-artifact-prepare.ts`, `community-source-prepare.ts`). |
| `upstream:prepare` | `prepare-upstream.ts`: builds the pinned Mermaid test runtime for Mermaid Fidelity. |
| `davebench`, `davebench:terminal`, `davebench:native-png` | `davebench.ts`, `davebench-terminal.ts`, `davebench-native-png.ts`, with output admission in `davebench-validity.ts`. |
| `drawing:correctness` | `drawing-correctness.ts`, using the checks in `../fidelity/drawing/`. |
| `mermaid:fidelity` | `mermaid-fidelity.ts` and `mermaid-fidelity/` (runtime, parser bridges, reviewed views). |
| `campaign:results` | `three-benchmark-report.ts`: DaveBench rankings from collected results. |
| `results:snapshot` | `results-snapshot.ts`: regenerates `RESULTS.md` and the generated numbers in the docs (`published-facts.ts`, `overall-score.ts`). |

The `community*` modules hold the public-artifact adapters shared by all three
benchmarks: declared npm exports, release CLIs, source builds, WASM, Python and
native workers. Product source controllers live in the product repositories.

## Collection contracts

New DaveBench and Drawing collections record their planned projects, formats and
case identities. A complete collection accounts for every lane or records why it
was blocked. An all-blocked collection has no measured score. Functional subsets
remain labelled as subsets. Older published files remain readable.

Drawing label policy `drawing-reviewed-labels-v3` includes reviewed group labels and the full reviewed label inventory. A terminal label whose words are drawn in reading order on successive rows outside a walled box is unknown, not missing.
Its source/expectation digest is separate from the per-format observer digests.
Changed common expectations require a new campaign; changed SVG observation does
not invalidate terminal observation. A changed observer cannot be merged into
only some projects of an existing format. Historical scores remain at their original commits. Current published results
record the policy and observer profiles used for their collection.

SVG label profile `svg-label-paint-v10` checks for later text covering earlier
captions, including stroked captions. Missing labels alongside paths remain
unassessed unless the paths can all be attributed to simple connectors between
distinct labelled rectangles and attached triangular tips. A path class or ID
alone is insufficient.

The observer can qualify a flat opaque label against an
opaque static gradient with ordinary sRGB stops and sRGB/linearRGB interpolation
when a colour channel separates that label
from every stop's channel range. It retains canvas, clipping and occlusion checks.
When every clipped label's declared primary font is not installed on the assessing
machine, the clipping criterion is unavailable rather than failed, because the
glyphs were measured in a fallback font; each run records the assessing machine's
fontconfig family list and its SHA-256.
Possible colour matches, wider colour spaces, transparent or animated gradients, inherited gradients,
patterns, arbitrary filters and unmapped path/image glyphs require separate
evidence; a positive text bounding box does not qualify them.
For static SVGs made only from text and primitive geometry, label assessment
retains global paint checks and skips the unrelated visible-ink inventory.
Images, references, HTML labels and animated content keep the full observer path.
When those checks are unavailable, a bounded positive raster witness can prove
plain SVG or flat-background HTML text survives its actual backdrop and clipping.
It compares complete original glyph masks, positions, contours and contrast;
unsupported effects and path/image glyphs still require separate evidence.
For a single unwrapped HTML text run, matching browser font metrics and range
geometry can establish the glyph ink bounds. This distinguishes unused font-box
overflow from clipped letters. Unsupported typography, pseudo-content and HTML
transforms do not qualify. Admission includes independent positive and clipped
HTML controls. Raw results record each unavailable criterion and the witness's
stage, separating proof-profile rejection from an observer error.

Workers own one outstanding request, bounded JSON frames and private process
groups. API durations come from the worker/browser. A missing API duration leaves
the median time unavailable; controller elapsed time cannot break a ranking tie.
One local timing collector may run per user at a time. A lock left by SIGKILL must
be inspected before removal; its file records the owner.

Drawing checkpoints are atomically replaced at project/completion boundaries and
after 25 case checkpoint opportunities or five seconds, checked after each case.
A crash may lose progress since the preceding checkpoint. Reports load each
current numeric input once and share the pure DaveBench model without importing
collectors.

## Qualifying a cheaper Fidelity environment

Fidelity reduces each candidate before loading the next. Reference reuse requires
a matching control receipt binding source, selection, harness, installed bytes,
Node runtime and the result, callback-audit and environment evidence. Older controls without that receipt
must be recollected. Test files still use separate processes.

The harness digest follows the worker's transitive local imports. Candidate
bindings separately include the bridge helpers and executables they use.
The import rewriter's TypeScript package is a runtime dependency; its installed
implementation bytes contribute to the control identity.
Candidate bindings also hash the actual bridge executables, scripts and generated
WASM/glue. Python bindings include installed package sources and extensions;
Fidelity's Python worker bypasses mutable bytecode caches. Collection checks those
bindings again after execution and refuses changed inputs or harness files.

To qualify DOM-free files, collect the same frozen selection and artifacts once
with `TRIDENT_FIDELITY_ENVIRONMENT=jsdom` and once with
`TRIDENT_FIDELITY_ENVIRONMENT=node`. These are semantic qualification runs, not
timing benchmarks. Compare them with:

```sh
bun scripts/qualify-dom-free.ts JSDOM_RUN NODE_RUN PINNED_COMMIT FRESH_OUTPUT.json
```

The comparison requires attested actual environments and identical expanded
callback identities, outcomes, normalized failures, gaps, faults and native-operation counts. It reads one candidate pair at a time. Only
files equal for the supplied cohort are listed. A reviewed receipt can replace
`mermaid-fidelity/dom-free-files.json`; automatic use additionally requires its
control identity and exact candidate binding to match. An older or mismatched
receipt keeps jsdom. Vitest projects select the environment; a startup guard checks
actual globals before imports. Original JSDOM directives retain JSDOM.

Execution identity excludes Trident's release version, target descriptions and
installation prefixes. It retains selected assertions, executing source/compiler
modules, installed dependency bytes and resolution edges, runtime bytes, locale
and timezone. Candidate bridge executables and scripts are bound separately, so
an unrelated bridge recipe does not invalidate the source control. Stack line
numbers are diagnostic; assertion values and programming-error origins remain
part of the comparison. The qualifier's own file hash records provenance.
Recompute qualification from retained paired observations after comparator changes;
changes to execution inputs require new paired runs. Common files are stored once,
with per-candidate additions in `additionalFiles`.

New Drawing runs retain content-addressed, compressed outputs in their run's
`outputs/` directory. To apply a changed observer without invoking renderers:

```sh
bun scripts/reassess-drawing-results.ts RAW_RUN FRESH_OUTPUT [svg,terminal,png]
bun scripts/reassess-drawing-results.ts RAW_RUN FRESH_OUTPUT svg --svg-timeout-ms 60000
```

The optional `--svg-timeout-ms` sets the retained SVG label observer budget
(default 8,000 ms). It does not change renderer invocation limits. Replayed
SVG rows keep the collected verdict under `originalAssessment`. A timeout on
the current row carries `timeout.stage`, `timeout.budgetMs` and
`timeout.elapsedMs`. Earlier captures with only a reason string retain that
reason. The run records the replay budget under `reassessment.svgTimeoutMs`
and includes it in the SVG assessment profile so a partial merge cannot mix
budgets within one format. The output directory must be new.

Reassessment verifies output bytes and the reviewed source contract. It preserves
collection times and records a separate assessment time. Historical runs without
outputs need recollection. Observer source bytes remain provenance on each lane;
assessment compatibility uses the label policy and supported representation
contract. Independent positive and negative controls run before assessment.
Partial reassessment records the current policy on the selected formats and
preserves the original policy on untouched formats. Publication retains those
policies per lane rather than assigning one policy to mixed assessments.
Those controls are regression checks, not proof of equivalence for every drawing;
reassess retained outputs when an observer change could alter their verdicts.
A freeze date alone cannot reject a merge; changed measured project/format
versions and reviewed expectations still do.

Terminal glyph dictionaries require independent public-API controls for each
capability. A package/version/hash allowlist no longer selects a dictionary:

```sh
bun scripts/qualify-terminal-encoding.ts OWNER.json FRESH_QUALIFICATION.json
```

Pass that qualification to `terminalKnownEncodingContext`. Admission observes
the current installed Python runtime and requires it to match the qualification,
along with the owning artifact and archives. It enables only families whose controls passed.
Unfamiliar or unqualified representations remain unknown. Installation logs and
preparation paths are provenance; original-runtime admission still checks locked
operands, installed bytes and actual native Canvas/JSDOM pixel readback.

New original-runtime preparation receipts include a portable `executionSha256`.
Run `upstream:prepare` against an existing legacy preparation before moving it.
It verifies the recorded installed bytes, current frozen operands and real
Canvas/JSDOM behaviour, then adds the portable digest without reinstalling.
Generated source/runtime links become relative; move the source and runtime
directories together, preserving their relationship. Different targets are never
overwritten, and changed operands or installed bytes still reject reuse. Neither
receipt format uses installation-log text as a readiness check.

The [8 November qualification receipt](../docs/evidence/behaviour-qualification-2026-11-08.json)
records the verified reuse of 26 unchanged paired executions, the fresh automatic
Merslim run, native smoke and terminal controls. A release-label-only change from
`0.2.1` to `0.3.0` preserves execution identity and Node eligibility. The
[PR audit follow-up](../docs/evidence/pr90-audit-fixes-2026-11-08.json) supersedes
its qualification binding: worker identity now follows transitive local imports
and includes all execution-relevant census fields. All 26 pairs were rechecked,
and a fresh automatic Merslim run reproduced all 7,364 callback dispositions.
The [10 November recollection](../docs/evidence/fidelity-recollection-2026-11-10/README.md)
supersedes that qualification for the current worker: 320 files qualify for Node
in common and automatic selection again reproduces every Merslim callback.

An unused, unbound production import is deferred so it cannot prevent unrelated
original callbacks from collecting. Actual use, construction or namespace
inspection records an adapter gap even if the test catches it. No such import
supplies a Mermaid implementation. A callback must reach a candidate operation
and pass its original assertions to earn credit; native faults remain nonpasses.
Persistent bridges are reaped when they stop, and a worker that cannot start or
accept a request reports an adapter gap rather than a parser result.


The [capture and runtime follow-up](../docs/evidence/retained-capture-and-runtime-refresh-2026-11-08.json)
closes the earlier data-retention and relocation limitations for the current
baseline: all 4,318 Drawing verdicts reproduce from a fresh full collection;
every returned output is archived, and full reassessment invokes no producer
renderers. A legacy receipt upgrade preserved installed bytes, and the relocated
pair passed all 7,346 source-control callbacks.


The [0.3.0 release collection](../docs/evidence/release-0.3.0/collection.json)
provides fresh paired executions for all 26 candidates under the fully sealed
portable runtime. It supersedes the earlier qualification bindings and preserves
qualification across the release-label change. The current Drawing archive and
all DaveBench scores were recollected in the same release campaign.
