# Changelog

## 0.5.0 — 2 January 2027

### Candidate comparisons and drawing checks

- Compare local Siren packages using a verified archive and source revision.
  Only reviewed pairs qualify for Fidelity scoring. Siren remains outside the
  public rankings.
- Replay retained SVGs to check whether paths, markers and labels are visible.
  The replay records observer timeouts separately and leaves ranked results
  intact. Matching foreground and outline layers on Sankey labels count as
  one caption.
- Add a separate Mermaid 13 comparison and retain the pre-Basalt Agentic
  Mermaid 0.6.0 baseline. Compare timings on inputs that all selected projects
  complete, keeping Node, browser and terminal measurements separate.
- Correct Agentic hyperlink and Architecture icon observations, preserve
  explicit sequence fragment wrapping and report invalid statement positions.
  The 0.6.0 model review applies only to the recorded candidate. The public
  baseline still uses Agentic Mermaid 0.5.6.

### Current public-artifact collection

- Publish the completed 29–30 November campaign as the current release baseline:
  27 implementations, 153 serial timed runs, 4,445 Drawing observations and all
  352 selected Fidelity files. The 174 timed runs in the broader investigation
  also included historical source candidates and an older Latias control;
  those experimental runs are not added to the release rankings.
- Keep the corpus, admission rules and scoring definitions unchanged from 0.4.0.
  Earlier numeric files remain available in Git history. Collection dates and
  executing identities stay with their actual runs; publication is not recollection.
- Replay source-obligation diagnostics from all 4,445 retained drawings without
  invoking producers or changing ranked label verdicts. Keep the earlier 95
  manual reviews bound to their original result snapshot; they are not inherited
  by newer artifacts.
- Use published Agentic Mermaid 0.5.6 in every current league: its Fidelity result
  is 2,336 passes, 110 assertion/native failures, 708 verified refusals, 166 confirmed
  absences and seven unassessed callbacks out of 3,327. It has 64 more passes than
  the previously published harness measured on that same release; these are
  adapter/observation corrections, not newly shipped product features.
- Retain unmodified upstream `9069a4a5` as a separate source comparison: 2,957
  passes, 137 failures, 116 verified refusals, 81 confirmed absences and 36
  unassessed callbacks. The original 180-key set is 139 pass, five fail, six
  confirmed absences and 30 unassessed; all original 84 binding cases are assessed
  (80 pass, four fail). The scored population and original assertions stay frozen.
- Close Agentic SDK PR #634 without merging. Remove its proposed strict Railroad
  and ordered Radar-entry adapter paths and active candidate admission. Local
  compatibility and SDK experiments remain explicitly historical; their scores,
  output-completion gains and timing results never replace released artifacts.

### Versions and native bindings

- Review Bezel 0.2.32, Frankenmermaid 0.7.0, Latias Merman 0.11.0,
  Mermaid ASCII 1.6.2, Mermaid Dart 0.5.0, OpenCode Merman 2.4.1,
  Termaid 0.14.1 and Zombie Mermaid 5.18.0. Update verified public release hashes
  and keep old/current native-model witnesses. Rebuild the sealed native
  Mermaid Flutter/core 0.5.0 runner at its enforced package lock.
- Bind existing Agentic public native data: additional diagram families,
  guarded public layouts, ordered sequence lifecycle records, Treeview virtual
  indentation, pre-normalization Railroad ASTs, class/Treemap mutation order,
  Radar options and positional values, Gantt calendars and State documents.
  Preserve native layout failures, public-entry layout ownership and independent
  reads of valid empty Radar drafts.
- Read existing Class action metadata only for callback declaration presence:
  Mermaid sets `haveCallback` independently of executable security gating.
  Do not infer execution, styling or callable payloads. Released class-style
  observations expose one genuine membership failure instead of repairing it.
- Correct Dart LabelText projection, Frankenmermaid kanban metadata and sequence
  connections, and Termaid autonumber absence wording. Report Flutter parser
  ancestry separately from grouping identical measured parser versions.
- Scope evidence to exact artifacts and retract overbroad absence claims under
  the same standard for older reviewed source artifacts. The 26 Agentflow
  diagnostic/lifecycle and three implicit Sequence-wrap reads remain unconfirmed;
  missing public access remains a gap, not a requirement that upstream add APIs.
- Triage all 137 source-HEAD failures without changing their scores: 70 diagnostic
  format differences, 48 documented/native-contract differences, ten contract
  mismatches, eight unresolved choices and one confirmed ER SVG defect.

### Observation, integrity and regeneration repairs

- Correct terminal fallback admission: headers must occupy a whole visible line
  or framed cell. Metadata family names no longer reject complete drawings;
  actual source echoes remain rejected. Latias 0.11.0 gains 130 admitted
  occurrences, from 988 to 1,118; other unchanged-version terminal counts stay
  unchanged. Admission does not certify drawing correctness.
- Verify source builds by revision, archive digest and installed closure. Isolate
  Rust outputs by revision, reject unsafe legacy receipts, validate candidate
  provenance and allow native public package imports from external caches.
- Repair snapshot-generation and extra-source preparation ownership, and clean
  up busy parser processes after foreground-owner death. Retain the bounded
  state-machine audit, original properties and falsifying counterexamples.
- Close the late prose-save race by removing overlapping ownership: regeneration
  writes wholly generated reports and a standalone current-facts page and never
  reads, rewrites or deletes human prose. Separate-process edits and deletions
  survive the formerly losing schedules, including native macOS path aliases.
- Remove obsolete managed pages during regeneration; `--check` rejects them.
  Store the current frozen catalog beside the numeric release inputs, and create
  generated-output parent directories explicitly rather than depending on the
  historical catalog path to have created `docs/`.

## 0.4.0 — 14 November 2026

This release recollects all three benchmarks against a 14 November product
freeze and changes how each benchmark admits, scores and reports results, after
an outside review of the repository found results that measured Trident's own
observers or adapters rather than the implementations. Results from 0.3.0 and
0.4.0 are not directly comparable: DaveBench admission, Drawing's label and
clipping rules, and Mermaid Fidelity's scored population all changed, and each
change's effect is listed below.

### Collection

- Recollect DaveBench, Drawing Correctness and Mermaid Fidelity against the
  latest public releases on 14 November: Bezel 0.2.26, Zombie Mermaid 5.17.0,
  Frankenmermaid 0.5.0 (library and CLI), Latias Merman 0.10.0 (library and
  CLI) and OpenCode's Merman component 2.3.0 are new since 0.3.0; the other
  projects are unchanged. The Frankenmermaid 0.5.0 and Merman 0.10.0 release
  CLIs are bound to their reviewed archives, whose SHA-256 values match the
  checksums each project published.

### DaveBench

- Admit SVG the way a browser displays it. Strict XML first; if that fails, the
  SVG is parsed as a browser parses SVG embedded in HTML. Strict-XML failures
  are counted per run and shown in the SVG table, and do not affect completion.
  Strict XML had cost Mermaid 34 completions of outputs browsers display (raw
  `&` in click tooltips, `&nbsp;` and unbound xlink prefixes), which ranked
  Mermaid sixth at its own documentation.
- Apply one empty-output rule to SVG and terminal text: output that draws
  nothing is admitted only for examples whose reviewed source draws nothing.
  Frankenmermaid loses 4 SVG and 4 terminal completions (blank SVGs and blank
  braille canvases), VitePress Plugin Diagram loses 2 SVG, and six terminal
  renderers gain 2 for the two Gantt examples that draw nothing.
- Credit completion only over the inputs the Mermaid reference accepts. Mermaid
  rejects 4 of the 1,342 documentation inputs with its own parser or detection
  error; rendering one earns no completion credit, so league tables, ranks and
  the synthesis count completions of 1,338 accepted inputs. Collections record
  the pinned oracle's verdicts (`corpus.referenceRejected`).
  `docs/davebench-completion.md` lists the rejected inputs and splits each
  project's failures into execution, output admission and PNG conversion.
- Serve a fixed 1x1 transparent PNG for external image requests during browser
  renders; other external requests are still refused. Aborted image requests
  had failed Mermaid's `flowchart.md:1129` for reasons unrelated to Mermaid,
  which now completes all 1,338 accepted inputs.
- Reject terminal output that prints the source's body lines in separate,
  unconnected boxes, reading text box by box so lines wrapped inside a box stay
  whole. Termaid loses 46 terminal completions (ZenUML, requirement, event
  modeling and use-case examples drawn as boxed source lines); no other project
  changes.
- Spot-check 55 accepted renders by eye across the top projects
  (`docs/evidence/davebench-spot-checks-2026-11-14/`): 39 draw the source, 10
  partly, 6 draw something else. The spot-checks found the two harness defects
  above.
- Keep every run's failed inputs with their reasons, and record each example's
  diagram family. `results:snapshot` writes `docs/davebench-families.md`:
  completion per diagram family for every implementation and format.
- Rows with equal completions and the same timing boundary share a rank when
  their three-run time ranges overlap.
- Label each PNG row's source: the project's own PNG interface or Trident's
  Chromium conversion of its SVG. The synthesis leaves converted PNG out,
  because it repeats the SVG measurement.

### Drawing Correctness

- Label policy `drawing-reviewed-labels-v3`: a terminal label whose words are
  drawn whole, in reading order, on successive rows outside a walled box (on an
  edge, in a diamond or a round node) is unknown rather than missing. Five of
  Ondine's terminal failures, and wrapped labels from Frankenmermaid, Zombie
  Mermaid and Kitlangton Merman, were drawn labels the observer could not find.
- SVG profile `svg-label-paint-v8`: when every clipped label's declared font is
  not installed on the assessing machine, clipping is unavailable rather than
  failed. Each run records the machine's fontconfig family list and SHA-256.
  24 of Latias Merman's SVG failures and 6 others become unknown.
- Both rules have admission controls that run with every collection. Together
  they move 39 rows from incorrect to unknown and none to correct.
- Report source obligations beyond labels (`drawing-source-obligations-v1`):
  relationships, geometry (containment, chart values, regression geometry) and
  explicitly required layout, judged by qualified structure, layout and paint
  observers and otherwise unassessed. Shown beside each format's league table,
  alphabetically, not ranked; no label verdict or rank changes.
- Publish 95 bounded manual reviews of retained drawings, selected by a
  recorded rule, including every Ondine label-unknown, label-incorrect and
  obligation-failure row: 49 confirmed failures, 40 drawn correctly, 6
  undecidable. Seven reviews contradict a mechanical verdict and are listed as
  candidate observer defects; verdicts are unchanged.
- Add a native PNG lane for projects whose own interface draws only PNG (in the
  frozen catalog, Mermaid Flutter). A sealed release target,
  `native-flutter/app/drawing/drawing_worker.dart` (`build-drawing.sh`), runs the
  DaveBench boundary `renderToPng(source, pixelRatio: 1)` with the same admission
  and returns the PNG. A label-blind OCR reader and the profile
  `png-ocr-presence-only-v1` judge the reviewed label plan: a label read whole and
  confidently passes, raw syntax read, a blank raster or ink on an empty diagram
  fails, and every unread label is unknown. 14 Chromium-rendered controls run with
  every collection. The synthesis gives such a project a Drawing component from
  its PNG lane; an SVG or terminal project's own PNG still adds none. Mermaid
  Flutter: 55 correct, 3 renderer failures, 1 inadmissible PNG and 68 unknown of
  127, so its Drawing component is 43.31–96.85 and its possible overall rank
  2–19 (it had no Drawing component before). Every case it passes, Mermaid Dart
  passes too. A Drawing run that includes PNG without `--native-png-bundle` is
  refused rather than recording the lane as blocked, and the native Flutter CI
  workflow builds, seals and smoke-tests the drawing target beside the DaveBench
  one.
  The glued-syntax control admits unknown as well as incorrect: its bracket
  syntax reads at OCR confidence 79–91 depending on the machine's fonts and
  Chromium build, so it failed on CI while leak detection is the source-header
  control's job. The retained PNG outputs were reassessed under the changed
  profile (`reassess-drawing-results.ts` now reads PNG) with every verdict and
  OCR reading unchanged.
- Measure the glyph ink of plain, single-line HTML labels, separating unused
  font-box overflow from cropped letters, with positive and clipped admission
  controls, and record each unavailable SVG criterion and the glyph witness's
  stage (#98).

### Mermaid Fidelity

- Score only callbacks from Mermaid's diagram and parser tests
  (`packages/mermaid/src/diagrams/`, `packages/parser/`): 4,844 of the 7,346
  reference-qualified callbacks. The other 2,502 (rendering utilities, Mermaid's
  website and top-level modules) are inventory; 2,492 of them have no pass from
  any implementation.
- Count "unsupported" as unassessed for every candidate unless evidence
  verifies it (below). A review of one candidate's unsupported verdicts found
  most were Trident binding gaps, and no other candidate had that review.
- Score the public parse contract, source text in and parsed model out
  (`fidelity-scored-population-v3`). Trident ran Mermaid's tests by emulating
  Mermaid's internal modules for every candidate, so tests of those internals
  became unassessed for everyone, and Trident bindings for some. The runtime now
  records, per test and for any candidate, the Mermaid surfaces the test reaches
  besides parse-and-read: database methods called, spied on or inspected
  directly (256 callbacks), the parser → database protocol (117), helper and
  module exports (732), host configuration outside the source (68), renderer
  output (64); and scoring leaves out files no candidate can load because they
  import an internal at setup (314) and callbacks that exercised no candidate
  operation (60). Those 1,517 of the 4,844 diagram and parser callbacks join the
  inventory, leaving 3,327 scored (categories overlap). All 176,736 callback
  outcomes of Mermaid and the 23 candidates match the previous collection; only
  the scope changed. Pele loses 258 passes (database methods 105, parser →
  database protocol 74, helper exports 70, renderer output 9) and Bezel 142
  (helpers 69, database methods 49, protocol 15, renderer 9), so Bezel (3,137)
  and Pele (3,130) now overlap at 2nd–3rd.
- Verify native refusals against the pinned Mermaid oracle: the runtime keeps
  each source a candidate's own code refused, including refusals of the
  header-only diagram behind an empty database and refusals during a file's
  module setup, and `verify-fidelity-refusals.ts` gives it to Mermaid's public
  `parse` and `detectType`. A refusal is a known nonpass when Mermaid recognises
  every refused source as a diagram: 2,939 of 3,179 refused sources are valid
  Mermaid, and Mermaid's detector classifies 229 of the 240 it rejects (a test
  that expects Mermaid to reject a diagram's content cannot be passed by a
  candidate that does not recognise the diagram). 10,234 refusals across all
  candidates are known nonpasses (Kitlangton Merman's detector rejects
  `graph TD;`, MermaidTUI parses only flowcharts). The 11 sources neither
  accepted nor classified (test fragments) leave their refusals unassessed.
- Count confirmed capability assessments as known nonpasses: a model concept by
  its reason in the model-concept review (compared with numbers as N, as the
  review records them), any other basis (family table, public library, Ondine's
  missing model) by basis and project in the capability review, and only for a
  verdict that is exactly "confirmed". A second model-concept review
  (`docs/evidence/fidelity-model-concept-review-2026-11-15.json`) probed the 28
  callbacks whose 8 concepts the first had not reached and confirmed all of them.
  21,866 assessments are confirmed; unprobed and disproved ones stay unassessed. Ondine's Fidelity
  is now 9.11–9.26 rather than 6.6–98.3: its public interface exposes no parsed
  model, so only acceptance and rejection tests can pass.
- Close the remaining Fidelity gaps that Trident owned:
  - Bind Zombie Mermaid's exported text parsers (gitgraph, radar, requirement,
    kanban, mindmap, gantt, packet, timeline, journey) with reviewed views, after
    probing each against 5.17.0
    (`docs/evidence/fidelity-zombie-text-parsers-probe-2026-11-15.json`): 176 of
    its callbacks pass, 139 become its own refusals or assessments and 29 fail.
  - Radar database views for Pele, Bezel, Latias Merman, Agentic Mermaid,
    Frankenmermaid (fm-core's documented defaults for absent fields), XMermaid
    and Mermaid RS Renderer: 51 radar callbacks pass.
  - A database member a test file destructures at module setup is bound by name
    and resolved when a test calls it, so 72 setup load failures become tests
    that run.
  - Flowchart edge steps and layout data's dropped subgraph members follow
    Mermaid's `getData`: Latias Merman records them when written, the other
    reviewed models declare them absent, and an unreviewed model gets a gap
    rather than an invented "nothing dropped" (Pele and Bezel each move 5
    callbacks from passed to unsupported).
  - Fix the remaining Trident errors (KlangHaus subgraph node ids, Frankenmermaid
    gantt tags, an unmapped layout schema that threw).
  - `docs/fidelity-unassessed.md`, generated with RESULTS.md, lists every
    unassessed callback by who can close it (a Trident binding or view, a file
    that did not load, a Trident defect, an unreviewed assessment, or a refusal
    of a source Mermaid does not recognise either). Its per-candidate breakdown
    must sum to each score's unassessed count.
  598 of 176,736 callback outcomes changed status; the automatic Merslim run
  reproduced all 7,099 of its callbacks.
- Effect on the Fidelity and overall ranges: Bezel 67.7–98.3 → 94.4–95.0 and
  Pele 69.9–98.0 → 94.2–94.7 (overall 2nd–3rd, from 2nd–8th); Latias Merman
  89.9–91.0; Agentic Mermaid 46.8–97.8 → 68.3–69.6 (overall 5th, from
  2nd–12th); Zombie Mermaid 36.6–40.7, from 9th–11th to 9th–10th in Fidelity.
  Unassessed scored callbacks summed over all candidates: 66,894 of the v2
  population (4,844 per candidate), 514 of the v3 population (3,327): 276 await
  a Trident binding or view, 189 an assessment review and 49 are refusals of
  sources Mermaid does not recognise either. None is unassessed for every
  candidate.
- Remove the renderer binding and error-location translation that only Agentic
  Mermaid had. Agentic loses 2 passes.
- Apply Fidelity only through public parse interfaces. Grok's renderer
  component, MermaidText and Loom's renderer component are reached only through
  private code and are now not applicable. The Mermaid Dart bridge calls only
  the 16 parsers `mermaid_core` exports; its 12 private parsers are unassessed,
  and Mermaid Dart and Mermaid Flutter fall from 2,127 to 1,968 passes.
- Views are reviewed per native version and, where a project publishes one,
  source revision (`views/reviewed-versions.mjs`); an unreviewed version gets
  every callback as a Trident gap. Frankenmermaid 0.5.0, Bezel 0.2.26, Zombie
  Mermaid 5.17.0, OpenCode 2.3.0 and Latias Merman 0.10.0 were reviewed by
  comparing native model output or source; Latias Merman's 0.9.3 and 0.10.0
  CLIs were built from crates.io source to compare model shapes.
- The Mermaid Flutter row reads `mermaid_core`'s version from its lockfile and
  says it shares Mermaid Dart's parser. The Flutter bridge binds the
  `mermaid_core` its native app resolved, byte-identical to Mermaid Dart's.
- Record how each qualified callback ended: passed, native failure, native
  unsupported (the candidate's own code refused or returned another diagram
  kind), capability assessment (Trident's judgement, each with its basis) or
  adapter limitation. RESULTS.md shows this per project as Binding coverage.
  Scoring is unchanged: only passes and native failures are known outcomes.
- A capability review (`docs/evidence/fidelity-capability-review-2026-11-14.json`,
  33 entries with file:line or probe evidence) withdrew disproved "capability
  absent" assessments:
  - Pele's parser builds its model through its own database classes, which use
    Mermaid's method names. The calls it makes are delivered to the test's
    `yy` database or spy, so those tests now measure Pele. The mechanism
    applies to any candidate built that way.
  - MermaidTUI has one parser for every source, which refuses some sources
    itself; the bridge calls it for every family, so 2,788 assessments become
    MermaidTUI's own refusals.
  - Timeline tests supply Mermaid's own database module, which Trident already
    binds to each candidate; they are now measured for every candidate.
  - Bezel's public crate implements most of Mermaid's database methods; the
    stateful bridge below binds them.
  - Zombie Mermaid's edges carry ids and animation.
  A family parse reported against a shared test's non-family request is
  Trident's mismatch, not a native refusal.
- Bezel's bridge keeps a test's database. Tests that call Mermaid's database
  methods directly now run Bezel's own public methods on Bezel's own model
  (`bridges/bezel/src/database.rs`), and a spy on one of those members sees the
  test's direct calls, the same way Pele's database classes are bound. Any
  bridge can declare such a database (`bridges.ts` protocol). Adapter
  limitations that name a native capability fall from 288 to 160; the rest are
  listed with their reasons in `native-capabilities.mjs`: arguments Bezel's
  methods take in another shape, methods that take parsed statements, and
  parsers that drive a concrete database type, so a test's spy or `yy`
  database cannot observe their calls. treeview `addNode` was wrongly listed
  as public: Bezel's tree view database is in a private module, so those 12
  tests are capability assessments.
- Bridged models arrive as JSON, which prints a native map as an object. The
  generic projection now returns the native keys and records as a Map wherever
  Mermaid's getter returns a Map: flowchart `getClasses`, er `getClasses`,
  state `getStates` and `getClasses`, requirement `getRequirements`,
  `getElements` and `getClasses`, and class `getNotes` and `getNamespaces`.
  Bezel's flowchart class tests no longer fail on `classes.get is not a
  function`. Pele's outcomes are unchanged.
- Latias Merman's flowchart view reads its classDefs' style lists as Mermaid's
  class records, so its 12 flow-style and chaining failures pass.
- Probe every `model-concept` capability assessment (657 distinct reasons over
  21 candidates) against the installed artifacts
  (`docs/evidence/fidelity-model-concept-review-2026-11-14.json`): 631
  confirmed, 26 disproved in 12 concepts. The views now read what the native
  models carry: Agentic Mermaid's accessibility descriptions (flowchart, ER,
  gantt, class, radar), class style statements and written `animate: true`;
  subgraph class assignments (Frankenmermaid, Agentic Mermaid, Crafter, Zombie
  Mermaid, Beautiful Mermaid, ASCII Mermaid); Zombie Mermaid's sequence title,
  `link` / `dashed-link` / dashed class relations, ER aliases and state note
  sides; `mermaid_core`'s ER aliases. Bezel's agentflow `emitWarning` and
  `emitError`, which its crate has, are bound by the database bridge above.
  Views receive the measured version.
- MMDR and Termaid answer the families they draw as flowcharts with their own
  public parse (`mmdr detected this source as Flowchart, not railroad`,
  `termaid parsed this source as flowchart, not c4`, or MMDR's own
  missing-header refusal) instead of Trident's family table: 608 MMDR and 930
  Termaid callbacks (605 and 927 scored) move from capability assessment to
  native unsupported.
- One namespace rule for every class model that records namespaces by their
  written name: the views build Mermaid's hierarchy from the qualified name with
  Mermaid's own algorithm (a shared helper, formerly Agentic Mermaid's alone)
  for Agentic Mermaid, Mermaid Dart and Flutter, Zombie Mermaid, Beautiful
  Mermaid, ASCII Mermaid, VitePress Plugin Diagram, XMermaid and
  Frankenmermaid's dotted keys; a brace-nested namespace recorded under its
  bare name gets no guessed parent. 11 class callbacks pass that had been a
  view-made native failure or a flat-list assessment.
- Effect of the capability review, bindings and views on scored passes: Pele
  3,253 → 3,388, Bezel 3,173 → 3,279 (native failures 90 → 82), Latias Merman
  2,962 → 3,019, Agentic Mermaid 2,239 → 2,265, Mermaid Dart and Mermaid
  Flutter 1,968 → 1,984, Zombie Mermaid 983 → 1,059, XMermaid 894 → 910,
  Ondine 305 → 320, OpenCode Merman 126 → 129; the namespace rule adds 2 each
  to ASCII Mermaid and Beautiful Mermaid and 1 to Frankenmermaid. Flowchart step
  data that Mermaid's layout records do not carry is no longer read as
  undefined, which removes false passes and failures: Frankenmermaid, Mermaid RS
  Renderer, Mermaid ASCII and Termaid each lose 3 passes.
- Earlier in this cycle, on the 0.3.0 product versions: recollect under one
  frozen worker with paired JSDOM and Node profiles (unused imports defer until
  used; missing exports, database members and worker failures are adapter gaps,
  not parser failures), and reap persistent parser bridges when they stop.

### Reporting and documentation

- League tables show strict-XML invalidity, PNG source, SVG pass bounds,
  Fidelity assertion nonpasses separately from unsupported operations, timing
  boundaries, and projects whose per-case outcomes match in every lane.
- The README's Fidelity facts come from the scored population.
- Add "Dispute a result" to CONTRIBUTING.md. Record in SCOPE.md that benchmark
  definitions change only at a release boundary. Describe the optional
  diagnostics (`drawing:structure`, `layout:observe`, `fidelity:coverage`) as
  diagnostics; none changes a score.
- Remove Agentic Mermaid repair and candidate receipts from `docs/evidence`,
  which published scores for an unreleased Agentic Mermaid version.
- Add optional diagnostics: retained structure checks for qualified graph
  families and quadrant clearance (#94), and a flowchart SVG layout observer
  for crossings and clearance (#96).
- Remove redundant copies and repeated work from the harness (#101); output is
  unchanged, and Mermaid edge-id generation is no longer exponential in the
  number of authored edge ids.
- Update `actions/setup-python` to 7.1.0 and `actions/upload-artifact` to 7.0.2
  (#100).

## 0.3.0 — 9 November 2026

The reference moves to Mermaid 12.3.0. This release updates all three benchmarks,
adds native Flutter PNG measurements and retains Drawing outputs for reassessment.
The results distinguish demonstrated failures from observations Trident cannot assess.

- Run the complete DaveBench, Drawing Correctness and Mermaid Fidelity workloads
  against the frozen 7 November project versions. DaveBench records three full
  repeats of every documentation input for each supported format, including the
  pinned Flutter/GTK native PNG API. Earlier collections remain in Git history.
- Execute Mermaid's pinned production source with its original compiler plugins
  and locked dependencies. Collection rejects an unsealed or outdated runtime
  before reserving its output directory. The control qualifies 7,346 active
  callbacks across 352 files; its 18 original skips/todos stay outside the scored population.
  Candidate faults, unsupported operations and Trident adapter gaps remain distinct.
- Retain compressed SVG and terminal Drawing outputs with source and ownership
  checks. Reassessment runs without producer renderers, preserves collection time
  and records the assessment policy per lane. Storage errors block collection
  instead of counting as renderer failures. Unsupported SVG profiles remain unknown.
- Keep Node qualification across release-label and description edits while binding
  actual dependency bytes, worker imports, census metadata and candidate runtimes.
  All 26 candidates have verified paired evidence; 349 files qualify for Node in
  common, with candidate-specific additions kept separate. Assertion values and
  unfamiliar error context survive diagnostic stack normalization.
- Verify the native Flutter SDK, compiled inputs, bundle bytes and all nine PNG
  admission controls. Verification-script comments no longer reject unchanged
  bundles. Terminal glyph dictionaries require public-render controls and matching
  installed runtime bytes. Legacy source-runtime receipts can be upgraded without
  reinstalling, and generated relative links survive moving the prepared pair.
- Strengthen SVG/XML and PNG admission, visibility and source-leak checks, terminal
  search bounds, process deadlines and artifact-byte verification. Latin-1 glyph
  controls extend assessed SVG coverage; unsupported paint and glyph evidence
  receive no correctness credit. Update js-yaml to 4.3.2.
- Generate quoted results and collection dates from the numeric files. Campaign
  reports add native PNG automatically, rebuild summaries and rankings from all
  runs, and preserve complete case accounting. Partial-run merges compare frozen
  versions and artifact bytes. Version selection follows public release tags;
  the Mermaid control stays at its pin.

## 0.2.1 — 6 November 2026

A documentation and usability release for people building or choosing Mermaid
implementations. No benchmark result changes: the published results are still the 0.2.0
collection.

- The README opens with what Trident is and who it is for, explains each benchmark by the
  question it answers and what it leaves open, and lists the current leader in each
  benchmark. DaveBench is credited to Dave Kiss's posts, with links.
- A quick start reproduces Ondine's DaveBench row from a fresh clone in about two minutes.
  The install and campaign instructions name the Mermaid checkout each benchmark needs,
  define every placeholder, and state that merging the Mermaid Flutter runs into the
  image results is a manual step.
- The limitations are collected in one section, including the maintainer's Agentic
  Mermaid conflict of interest. Maintainer working notes moved to `CONTRIBUTING.md`, and
  the README states the MIT license and where to report problems.
- The leaders, the SVG completion range and the campaign's collection dates are
  generated facts, so `results:snapshot --check` fails when they drift from the result
  files. A lead that unassessed cases could still overturn is marked "not yet settled".
- DaveBench, its terminal collector and the native PNG counter now name the missing
  Mermaid checkout or commit, instead of failing with `posix_spawn 'git'`.

## 0.2.0 — 5 November 2026

The first published Trident release. It benchmarks Mermaid implementations with three
benchmarks and publishes one consistent collection of them.

- **DaveBench**: completions and time for the 1,342 Mermaid documentation examples, in
  SVG, PNG and terminal text. A completion needs usable output, and fallback renders drawn
  from the source text are rejected.
- **Drawing Correctness**: whether 127 reviewed cases draw their labels without raw
  syntax, in SVG and terminal text.
- **Mermaid Fidelity**: Mermaid's own test suite, run against each candidate's parser
  through reviewed views. It is scored over the 3,618 tests the pinned Mermaid passes.
- **Results**: the [release campaign](results/release/README.md) covers 27 projects on
  one machine at the versions frozen on 2 November. Every number in the docs is generated
  from it, and CI checks that the result files reconcile with each other.
- **Commands**: `prepare`, `davebench`, `davebench:terminal`, `davebench:native-png`,
  `drawing:correctness`, `mermaid:fidelity`, `campaign:results`, `results:snapshot`,
  `versions`, `upstream:prepare` and `mermaid:install`. Earlier designs' commands and
  pipelines are removed (see below).

Known limits:

- Trident cannot assess 94 Fidelity tests, in 10 projects.
- Results use the versions frozen on 2 November, collected on one machine; absolute times
  compare only within the campaign.
- Benchmarks never run in CI.
- Fidelity needs a pinned Mermaid checkout and a locked Vitest runtime (`upstream:prepare`).

The `v0.1.0` tag (an unpublished draft of an earlier design) is unchanged.

### Detailed changes

- **Release campaign (5 November).** All three benchmarks were collected on one machine against the frozen 2 November catalog, and the results live at fixed paths in `results/release/`. File names no longer carry a hand-chosen date (a file named 2026-11-04 had held data from 5 November); published dates come from each file's own timestamps. Every number quoted in the docs is generated from these files, and `results:snapshot --check` fails when the docs drift from them.
- **DaveBench rejects fallback renders.** Output that shows the source's header line verbatim, or at least three and at least half of its syntax-bearing statements, was drawn from the source text, not from an understood diagram. It no longer counts as a completion. Calibration: Mermaid 0 rejections, Agentic Mermaid 0. Rejections by project:
  - DSH GB SVG, 956 (it draws every diagram as a flowchart): 1,340 → 384 SVG/PNG completions.
  - Frankenmermaid, 157 (block, swimlane, agentflow and railroad headers drawn as nodes): 1,342 → 1,185 SVG/PNG.
  - Latias Merman, 68 (its terminal CLI prints a debug dump of git-graph models).
  - Termaid, 26.
  - Grok and MermaidText, 6 each.
  - A few each for Mermaid RS Renderer, Crafter and XMermaid.

  Each run records which inputs were rejected and why.
- **Mermaid Fidelity: Trident gaps fall from 843 to 94**, and 16 of the 26 candidates have none.
  - **New views:** Mermaid Dart's railroad, wardley, venn, cynefin and ishikawa; more Frankenmermaid families; the ports' class members, namespaces, Treemap and Radar ASTs; XMermaid sequence, cynefin, wardley and ishikawa.
  - **Defects fixed where Trident, not the project, decided a result:**
    - Values a failed assertion prints in its message no longer turn the failure into an unsupported verdict.
    - The control no longer counts setup (`setGen('gen-2')`) as an operation.
    - Reading `setGen` before a parse no longer marks a whole test unsupported for parsers that reject a header-only flowchart (Grok, MermaidText, Loom).
    - A test file that fails on the candidate's own unsupported operation counts as unsupported, not as a gap.
    - C4 records keep their identity across getters, as Mermaid's do.
  - **Scored population:** 3,599 → 3,618 tests Mermaid passes.
  - **Passes:** Pele 3,100 → 3,135, Bezel 2,980 → 3,033, Latias Merman 2,815 → 2,851, Agentic Mermaid 2,196 → 2,202, Mermaid Dart and Flutter 2,023 → 2,101, Frankenmermaid 1,251 → 1,313, Loom 711 → 747, Grok and MermaidText 614 → 638.
- **Fidelity speed.**
  - The census records each test's identifiers, so workers no longer load TypeScript.
  - 291 candidate test files that never touch the DOM run without jsdom.
  - Native Bun parsers are called through one persistent process (Merslim 120 → 77 s, Kitlangton Merman 158 → 103 s).
  - Running test files in VM contexts (vmForks) was measured and rejected: it was no faster with two or more workers and changed outcomes.
- **Drawing Correctness.**
  - A dead worker pipe no longer records a case as unrun: the worker restarts and the case is called again.
  - Case ids are `drawing:` instead of `terminal:`.
  - Runs record when they started and finished, and a merge takes its date from the run.
- **CI and tooling.**
  - CI runs every test file except a reviewed skip list, each entry with a reason; it previously ran a hand-maintained list that left 61 files out.
  - New `scripts/rescore-fidelity.ts` applies the current outcome rules to a recorded Fidelity run.
- Remove the machinery of earlier benchmark designs, keeping only DaveBench, Drawing Correctness, Mermaid Fidelity, their synthesis and league tables. Removed commands: `bench`, `support`, `support:verify`, `community:update`, `run`/`build`/`portable`, `export`, `fidelity:report`, `rankings`, `measurements`, `measurements:replay`, `verify:measurements*`, `verify:harness`, `timing:*`, `mermaid:behaviour`, `mermaid:public-tests*`, `results:publish`, `results:compare`, `results:campaign`, `corpus:freeze`, `release:check`. Removed with them: the B0 baseline and legacy results snapshot (`results/latest.json`, `results/tables/`), the portable kit, `qualification/`, `davebench-png/`, the standalone native Flutter campaign and its prepared-artifact launcher, the old community suite runner (`runCommunitySuite`, its CLI, worker and external-worker rounds, its browser suite and the invocation journal and checkpoint modules only it used), superseded campaign pages and their evidence; all remain in the repository history. `results:snapshot` now only regenerates `RESULTS.md` and the generated numbers. A new `prepare` command installs the frozen versions with the shared community preparation that `bench --prepare` and `community:update` used. CI fails on any tracked file over 2 MB not listed in `tests/large-files.json`.
- Mermaid Fidelity (5 November, second full re-run): Trident gaps across the 26 candidates fall from 9,108 to 843; every Fidelity rank is decided except exact ties. Reviewed views now cover every family each project parses (sequence, state, git graph, C4, kanban, gantt, architecture, mindmap, requirement, pie, packet, block, journey, the ports' agentflow, usecase, railroad, wardley, venn, cynefin, ishikawa and treeView, and the Langium ASTs), in per-area modules under `unified/mermaid-fidelity/views/`; `scripts/fidelity-probe.ts` prints the native model a view receives. Runtime: an unparsed database is the candidate's own parse of a header-only diagram (unsupported when the candidate does not parse the family); a getter read but never used is not an observation; requirement constants are supplied to every candidate; Mermaid's public `parse()` and `Diagram.fromText` use the candidate's own parser and the file's own database. Several false failures were Trident's: Agentic Mermaid's authored shape names, Pele and Bezel C4 records read untranslated, whole-record comparisons against a model that keeps no wrap flag. The control no longer counts `clear()` as an operation, so three tests that exercise nothing leave the scored population (3,602 → 3,599).
- Drawing Correctness: labels are compared as visible text; the escape-sequence case, which only a renderer echoing raw control characters could pass, was re-rendered for every project (21 rows incorrect → correct).
- DaveBench: failed calls are counted by their first error line (diagnostic, not ranked); every recorded failure in the audited runs is the renderer's own. A renderer process past 2 GB resident memory is stopped and the call fails with `memory limit` (Figurehead grew to 11 GB on 16 inputs), which also shortens the terminal run from 33 to about 12 minutes.

- Mermaid Fidelity (5 November, all 26 candidates re-run on one code version): Trident gaps fall from 17,688 to 9,108 while the Mermaid control is unchanged (3,602). Three policies: Mermaid database calls, spies and `getConfig` are unsupported; Mermaid enum constants are supplied where a project's values are already in Mermaid's vocabulary; host configuration is reset per test as in the control. New reviewed views: flowcharts for XMermaid, Frankenmermaid, Zombie, Beautiful and ASCII Mermaid; class views for Agentic, VitePress and Merslim; Merslim ER; C4 for mermaid-rs-renderer, Zombie, Agentic, Merslim and mermaid_core; sequence message lists for Termaid and mermaid_core and participants for Grok, MermaidText, Loom, mermaid-rs-renderer and mermaid-ascii; kanban and treeView for the three Mermaid ports; flowchart layout data and Langium AST views. A getter imported by name from a database module (`getAccDescription` from commonDb) now reads the parsed diagram when called, and fields Mermaid leaves undefined read as undefined. Passes rise for every project with new views (Pele 2,378 → 2,685, Agentic 1,257 → 1,579, XMermaid 388 → 781); most newly assessed tests are failures or unsupported operations that had been hidden as gaps. `scripts/fidelity-gaps.ts` lists the remaining gaps per project and cause.
- Drawing Correctness: a case with no labels is judged only on raw-syntax leakage; SVG and terminal were recollected and the 20 unknown rows are correct. DaveBench terminal takes `--projects`.
- Drawing Correctness checks labels instead of measured geometry: every label named by the reviewed source facts must appear, with no raw Mermaid syntax. Unassessed results fall from 2,805 to 20; the check agrees with every result the geometry checkers had confirmed correct. PNG is dropped from Drawing Correctness because OCR cannot read diagram labels reliably; it stays in DaveBench. The synthesis treats Drawing as not applicable to PNG-only renderers.
- Discard the 1 November raw-output archive instead of publishing it. Results are verified by re-running frozen versions against pinned inputs; references to a downloadable archive are removed and the evidence rule is documented.
- DaveBench: a completion now needs an output that passes mechanical admission after the clock stops (sized SVG, valid PNG, terminal text that is not empty, an error message or the source printed back). Two terminal CLIs printed unsupported input back inside a box and exited 0, which had counted as 861 completed renders each. Time now separates equal completion counts only between rows with the same boundary kind (fresh process or persistent API).
- Mermaid Fidelity: score the callbacks the pinned Mermaid control passes. Callbacks the control cannot pass were everyone's unknowns and capped Mermaid at 54.6% of its own tests. Every bindable candidate now attempts all selected files against one shared control run; ten had previously been run on 42 of 316 files. Add `--reuse-reference`, a configurable per-target timeout and a merge script.
- Mermaid Fidelity: parser bridges for Zombie Mermaid, XMermaid (its WASM parse_dsl), VitePress Plugin Diagram, DSH Mermaid GB SVG, OpenCode Merman, MermaidTUI and Beautiful Mermaid, each calling the project's own per-family parsers; families outside a project's own detector are unsupported. Reviewed views for Zombie, Beautiful, XMermaid and Frankenmermaid ER and class models. Unassessed callbacks for the six JavaScript projects fall from 2,200–2,660 to 96–1,290.
- Mermaid Fidelity speed: lazy TypeScript loading in per-file modules, `--workers N` parallel test files, persistent Node/Bun/Python bridges (`TRIDENT_BRIDGE_SERVE=1`, called synchronously from the runtime), indexed outcome matching, and `merge-fidelity-runs --base` for partial re-runs checked against a control-run digest. A project's full suite takes about 2 minutes instead of 9–19, with identical outcomes.
- Re-collect all three benchmarks on 4 November: every DaveBench completion count and rank and every Drawing Correctness row reproduce 3 November.
- Mermaid Fidelity reference adapter: bind the diagram families added to Mermaid since the adapter's example list (agentflow, railroad and its variants, usecase, treeView, cynefin, venn, wardley, swimlanes; eventmodeling's header), `addDiagrams`, `setLogLevel`, `Diagram.fromText`, diagram definition and Chevrotain parser modules, and test spies; stop a commented-out call from marking every test in its file; run from Mermaid's repository root on the `upstream:prepare` locked runtime. The scored population grows from 2,894 to 3,602 of 5,737 expanded callbacks and unloaded files fall from 23 to 15. The 2,034 callbacks still unqualified test Mermaid internals the public package does not expose and are accounted for outside the scored population.
- Mermaid Fidelity candidates: a family the candidate does not parse, Mermaid's mutable database API, the jison `yy` callback protocol and concepts a native model does not carry are unsupported operations (known nonpasses) that outrank Trident gaps. Reviewed per-project schema views map the bridged models for flowchart, class, ER and git graph diagrams and the radar and info ASTs; Ondine exposes no model. Unassessed callbacks for bridged projects fall to 250–1,000 each, and a false-failure path in the generic class projection (unmapped member fields read as candidate errors) is closed for bridged projects.
- CI: update the two legacy snapshot tests whose expected table rows predated the merged project/version column.
- Mermaid Fidelity: add parser bridges for the 13 projects whose parsers are not importable JavaScript (Rust, Go, Dart, Python, native CLIs and module-private TypeScript). Each bridge calls the project's own parser and verifies the prepared revision, checksum or version; no project is left without a Fidelity binding. All 26 candidates attempted all 316 selected files against one shared control run. Native enum spellings of Mermaid shape names now match case-insensitively, raising Frankenmermaid from 308 to 367 passes; no other existing row changed.
- Recollect DaveBench for all 27 projects with output admission (3 November). Grok renderer and MermaidText fall from 1,342 to 481 terminal completions; empty returns and zero-size SVGs cost 10–162 completions for eight more projects; every other count reproduces 2 November. Mermaid Flutter's native PNG counter is measured for the first time (1,114/1,342), built from the committed lockfile and run under host Xvfb (`davebench:native-png --host-display`).
- Drawing Correctness records empty, error, echoed or zero-size outputs as invalid-format nonpasses instead of observer gaps; all terminal cases were recollected (unresolved 730 → 681).
- Equal-weight synthesis: show each project's possible rank instead of ranking by verified minimum, which treated unmeasured work as zero. DaveBench contributes its absolute completion rate, not a participant-relative rank percentile. Drawing and Fidelity tables also show possible ranks beside verified ranks.

- Replace the results overview with separate compact benchmark rankings, explicit paired timing tables, unassessed states and illustrated retained PNG examples. Keep detailed diagnostics linked and explain what archive verification establishes.

- Publish the full 27-project campaign with separate SVG, PNG, terminal and behaviour tables, scoped timing and downloadable raw evidence; preserve B0.
- Import standard timing bundles through normal reporting, retaining each pair’s controls and withholding unqualified speed ranks.
- Fix terminal report serialization and SVG journal lookup; replay blocked stylesheet imports under the collection policy.
- Regrade selected formats without changing the others, retain prior completion receipts and avoid hashing an immutable SVG context for every case.

- Make DaveBench coverage one retained call per input and format, without warmups; reserve repetition for qualified timing.
- Remove unused reverse PNG-to-SVG scoring machinery; keep historical evidence intact.
- Consolidate benchmark descriptions and current PNG evidence links; distinguish core workloads from maintenance diagnostics.
- Cancel superseded CI runs.
- Seal shipped npm modules and installed dependencies for future captures; retain explicit limits on historical artifacts.
- Add 49 portable Mermaid behaviour cases with upstream provenance, native public adapters and saved-output replay, separate from exact API compatibility.
- Independently validate SVG, PNG and terminal observations; fix requirement direction, packet-span checks, overpaint and equivalent document/state styles.
- Publish disjoint drawing outcomes, observer coverage and correctness bounds; keep the original B0 baseline immutable.

The first public 0.1 release has not been published. B0 freezes the bounded
benchmark results and their observation limits; release publication remains a
separate step.

### Benchmarks and measurement

- Freeze B0 with exact corpora, contract epochs, owned
  outcomes and raw evidence. Generate current tables through the ordinary
  reducers, and verify B0 input/output hashes alongside the rolling results.
- Extend SVG graph, sequence, grammar and chart observers with independent
  wrong-output controls. Correct two PNG false positives and terminal failures
  based on unqualified marker spellings. Regrade saved outputs instead of
  repeating renderer campaigns; preserve prior verdicts and actual call dates.

- Retain every authored prelude and main return before grading. Replay completed
  workflows without new calls, preserve interrupted attempts, and keep shared-session
  claims unknown across separate CLI processes. Verify recovery after a grading crash.
- Add cold terminal-CLI and complete PNG-export timing through the shared collector
  and offline qualifier. Keep their workloads, startup boundaries and intervals
  separate from first-use browser SVG timing. Sealed timing targets need no extra
  Mermaid oracle installation.
- Correct quadrant canvas dimensions and unrequested axis-side assumptions; admit
  only qualified C4 connector endpoint contact and reject foreign overpaint. Prune
  disjoint contour layers before route matching. Extend Git cover checks to images,
  instances and primitive strokes, and verify source-defined radar curve controls.

- Make the 100 AM/Trident-authored feature/edit cases unscored harness/observer
  regressions. Keep sources, raw evidence and historical reports; remove their
  renderer ranks, charts and overview score. Ordinary collection defaults to
  DaveBench; regressions require explicit `--suites fidelity`. Pinned public API
  tests and terminal results retain their separate populations, and timing stays
  in qualified scoped tables.

- Publish the minimum-cohort qualification results
  and restorable source/output evidence. Tables rank named verified counts and
  retain unresolved facts. Re-review source-frozen PNG holds from actual pixels,
  with admitted decisions, required-fact gaps and native no-image outcomes kept
  separate in the owning report. Historical restoration checks retain their
  exact revisions and original review populations.

- Freeze all 548 DaveBench syntax-documentation occurrences, including 546
  whitespace-trimmed sources (547 exact bodies), with exact source hashes and structured expectations. The
  source census records drawing contracts,
  configuration-only inputs, unresolved interpretations and review scope. Source
  coverage supplies no output pass.
- Require every declared drawing fact, actual output hash and observer identity
  for correctness. Missing projections remain unknown instead of shrinking the
  criterion denominator. Independent source audits fixed grammar, geometry,
  containment, activation and source-order transcription defects.
- Bind reviewed PNG evidence to exact canonical RGBA16 samples and display
  metadata. Strict SVG-to-PNG preservation additionally requires the actual
  rasterized SVG, frozen rasterizer/fonts and an independently reviewed reference
  image. A native PNG without complete content evidence remains unknown.
- Qualify 154 unchanged Mermaid public callbacks from 37 declarations against
  original-source and installed-reference controls. Keep the 4,060-declaration
  census and historical 41-callback scope separate; this is public API evidence.
- Use the versioned active terminal corpus in ordinary benchmark collection:
  115 original drawings, one reviewed adaptation and four invalid controls.
  Preserve all 120 original sources and the ambiguous original state example
  in the 121-entry research inventory. Historical runs keep their original IDs.
- Separate visible drawing facts from native metadata, including raw Git
  operation history and layout identifiers. Keep one ambiguous documentation
  example unknown without removing it from the 546-drawing denominator.
- Allow each renderer's default skin. Require explicit paint overrides and named
  palette tokens without imposing Mermaid's unrequested opacity, border widths
  or brightness. Keep visible-owner checks and monochrome relationships required.
- Inspect all 997 returned images in the two-project PNG qualification cohort.
  Bind each accepted judgment to its current source contract and actual pixels;
  unresolved facts remain unknown. Review files can be authored without Codex.
- Embed frozen image resources during browser PNG conversion. The targeted
  favicon example now retains its image; the former blank export was a Trident
  conversion defect, with the same Mermaid artifact before and after.
- Prevent hidden node bodies, covered connectors and erased arrowheads from
  earning a complete SVG certificate. Measure dash paint using actual path
  lengths and cap scaling; omitted marker orientation is fixed zero degrees.
- Dispose of timed-out documentation pages before later calls, and bind frozen
  capture inputs to calls that actually entered after the capture began.
- Verify 16 public execution paths across six complementary project artifacts,
  using 56 output calls and separate model operations. Bound harness collection
  to five minutes after preparation; invocation coverage is not a quality score.
- Add first-use browser SVG collection from sealed artifact pairs, with fresh
  contexts, actual fontconfig inputs, retained returns and a declared RPC/public
  call boundary. Offline timing qualification checks every captured output and
  A/A controls. Fresh grading reuses unchanged raw outputs and clocks, including
  returns omitted by a crashed observer. Historical return-only clocks remain
  unqualified.

- Retain first-round DaveBench SVG witnesses and bind reviewed content checks to
  exact source bytes. Missing expectations remain unknown; successful SVG return
  cannot supply a correctness pass. Separate full inventory and reviewed-subset tables.
- Fix the shared paint observer for bounded SourceGraphic-preserving drop shadows
  and group-container ownership. Check explicitly hidden source content, including
  collapsed-group members, with positive and broken-output regression controls.
- Retire Assertion Replay and the nonblank-only PNG exporter from new comparative
  runs. Performance, optional models and reference tests require explicit selection.
- Retain the earlier terminal flowchart prototype and its original results;
  expanded terminal contracts do not rewrite that evidence.

- Complete a targeted six-round Mermaid 12.2.0 DaveBench rerun: 547/548 SVG
  returns in every round, with the original image-decoding failure retained.
  Rolling coverage preserves comparable peer scores, dates and row evidence
  when importing a one-project rerun; changed input bytes cannot join the cohort.
- Publish the 30 October 39-project campaign, ranked tables and a checksummed raw
  download. The rolling overview uses the current 27-project selection and links
  the archive for projects excluded later. Large reports have linked detail pages.
- Keep interrupted DaveBench rounds unranked, distinguish partial observations
  from unexecuted inputs, retain CLI variant ownership, and resolve owning reports
  relative to an extracted evidence archive.
- Historical results retain the seven original suite identities. Current
  comparisons use documentation SVG/PNG, pinned public API tests and terminal
  rendering. Authored feature/edit cases are unscored diagnostics; optional
  public-model contracts and qualified timing tracks retain separate scopes.
- Portable SVG process protocol v7 separates output admission, public-model facts,
  painted evidence and timing calibration. Its bounded route/marker checks inspect
  actual ink; unavailable projections and failed qualification remain visible.
- Qualification observer `portable-owned-topology-v3-agentic-class-er` reads the
  actual public Class/ER model and independently checks owned SVG routes, directed
  Class arrows, and simple ER cardinality/identifying ink. Marker overrides cannot
  hide behind SVG attributes. Unsupported profiles remain unmeasured; historical
  qualifications keep their original observer and timing identities.
- Shared public-output verification v2 runs six positive inputs and two separately
  counted invalid controls. API rejection, accepted output, transport failure and
  unavailable observation retain different outcomes. Raster decoding earns no SVG
  label, topology or editable-model credit.
- Balanced project ordering, frozen input provenance, independent invalid controls
  and explicit artifact/runtime identities support comparisons on matched work.
  Timings, resource domains and correctness measures retain separate units and scopes.
- Published artifacts and explicit source/npm candidates use recorded byte and
  dependency identities. Workspace dependencies, prepared-worker arguments and
  native launch manifests are sealed; candidates never replace release scores.

### Projects and public interfaces

- The catalog contains 89 identities: 27 renderers are normally scheduled and
  62 entries remain excluded. Twelve former participants are catalogue-only;
  validator, parser, formatter and conversion-only entries are outside renderer scope. Distinct branding, source lineage, application exclusions
  and skips remain explicit. Beautiful Mermaid is a derivative, rather than a Git fork.
- Mermaid Dart SVG and Mermaid Flutter native PNG have separate branded identities.
  Their shared parser/layout core remains documented. Native Flutter preparation
  selects the regular catalog entry without an override; saved bindings select
  and verify the actual release bundle and runtime facts.
- Additional bindings exercise terminal output, native PNG and Excalidraw conversion
  through public APIs or release CLIs. Image fallbacks earn no editable-model credit.
  Public factories retain their receivers and dispose instances; companion artifacts
  join the measured dependency identity.
- Rusty Mermaid 0.42.0 remains skipped because its published package omits the
  runtime. A separately identified source candidate cannot stand in for that release.
  Whole-editor workflows and Agentic-only product/release checks stay outside core.

### Results, checks and release preparation

- Lineage artwork records its Agentic Mermaid version and uses the public PNG API
  with verified bundled fonts; style and palette controls are available separately.

- RESULTS.md and its machine-readable source provide dated, per-benchmark tables
  and charts. Comparable results are stack-ranked by the named metric, with tied
  ranks and explicit unmeasured, blocked, failed and withheld cells. Historical
  measurements and candidate tables keep their original identities and dates.
- Real native Flutter checks passed six positive PNG inputs and two rejection
  controls, including saved-binding replay and a blocked conflicting executable
  override. Dated receipts retain the actual bundle, outputs and producer sources.
- GitHub CI runs static checks, result-snapshot consistency and offline fixture
  tests. Artifact acquisition, renderer execution and benchmark measurements remain
  local. Shared launcher and CI policy remove duplicated command decisions.
- Campaign preparation now creates one hashed manifest for artifact/dependency
  identities, input inventories, applicability and retained compiled files/locks.
  Collection and resume use that entry point instead of session-specific scripts.
  Browser snapshots are bound to the selected primary artifact; missing browser
  support cannot remove the primary artifact's seal. Source-only CLI pins and
  observed catalog entries remain valid without inventing a published release.
- Portable v7 uses six independent rounds and five fresh processes per replica;
  invalid controls run once, and failed/blocked admission withholds repeated clocks.
  The 54-case workload remains. The current ten-project Node SVG selection plans
  45,900 cold launches; the preceding eleven-project selection planned 50,490.
  Sampling is unchanged. Historical qualification remains versioned; noise and correctness gates still withhold unsupported claims.
- One deadline covers external examples and the seven-suite campaign. Checkpoints
  retain portable jobs and completed DaveBench project-rounds; resumed allowances
  and runtime identities are recorded without silently restarting the budget.
  Forced resumes reuse their own completed records across cache-history changes.
  Completed calls can publish after the deadline, and pilot collection costs add
  active windows while excluding idle pauses. Failed admission retains any returned SVG.
- Campaign imports generate ranked tables and charts from owning observations.
  Pilot headlines are reduced from owning reports; the original preparation
  summary incorrectly said zero cases completed semantic checks. Pele completed
  them for its one flowchart case. The corrected reduction preserves original data.
  Fresh DaveBench rows retain their overview ranks and literal percentages;
  candidate attempts and fully blocked rows cannot replace release scores with
  a new rank or a fabricated zero. Extracted pilot reports use relative paths.
- `release:check` builds once and verifies source collection/reporting and the
  extracted shipped archive, producing one receipt alongside checksums. Separate
  manually coordinated smoke checks are no longer the documented release path.
  Its `package-parity-verified` receipt requires source/extracted-kit workflow
  parity against the same frozen artifact and rechecked SVG admission. It
  preserves witnessed renderer findings and rejects unclassified host failures;
  it does not establish full source-harness or benchmark correctness. Temporary
  build staging preserves clean-source provenance when the chosen output directory
  is inside the checkout.
- Peer admission uses each artifact's recorded version while retaining reference
  and tool pins. OpenCode seals its actual renderer runtime dependencies. Public
  release CLIs accept reviewed dot-prefixed archive members; versionless executables
  explicitly bind their version to a matching release tag and archive checksum.
  CLI resource passes preserve output-specific arguments and file/stdin bindings
  when GNU time wraps the command.
- BASELINE.md defines B0 as immutable evidence for the declared benchmark scopes,
  with frozen artifacts, inputs, observers, raw witnesses and limits. It separates
  six-project transport verification from correctness, matched timing and
  packaging. B0 retains every unknown in its declared populations. Later releases reuse unchanged evidence and
  recheck only affected claims; an ecosystem campaign is not an automatic gate.

The original 0.1 invocation receipt exercised 37 of 42 selected entries. Later
bindings and brand-specific verification are separate dated evidence in
SUPPORT-QUALITY.md. Those checks establish invocation for
bounded inputs, not complete family support, full painted meaning or timing
qualification. Public development inputs are not a validated holdout. Optional
model observers and interface coverage vary; Trident claims no overall winner or
complete neutrality.

## 0.1.0 source tag — unpublished release

The existing tag records preparation snapshot
[`f255b6845da0d327ecc071cc86ef53a6fb809736`](https://github.com/adewale/trident/tree/f255b6845da0d327ecc071cc86ef53a6fb809736),
which introduced standalone public-artifact benchmarking, the portable Node kit,
seven documented suites, lineage selection and the original support receipt.
The changes above are not present in that tag. Preserve it when publishing newer
code under an unused version. The GitHub release is still a draft without assets.
