// The native versions each project's reviewed schema views have been checked against.
//
// A view reads a project's own model field by field, so it is tied to the model shape
// of the versions it was reviewed against. When a candidate's frozen version is not
// listed here, every one of its qualified callbacks is unassessed (a Trident gap, "view
// not reviewed for <project> <version>"), whatever the run observed: a renamed or
// re-encoded field would otherwise surface as a candidate failure or a pass.
//
// Add a version only after checking that the model fields the project's views read are
// unchanged in it (or after updating the views), and say what was checked. Projects
// with no entry have no reviewed view and are read by the generic field-name projection.
//
// An entry is either a note (the registry distribution of that version is reviewed) or
// { note, revisions: { <source revision>: note } }, for a project whose artifact records a
// source revision and can be rebuilt under the same version (a source distribution). A
// candidate whose artifact revision is not listed for such an entry is unreviewed.
// An optional archives map also requires an exact verified npm tarball SHA-256:
// a caller's declared source revision cannot authenticate different packed bytes.
// An entry with registry: true also covers the published version when no local
// archive or source revision is supplied.
// Explicit candidate archives never inherit a registry-only or revision-only review.
//
// Versions of the 0.3.0 release (results/release/mermaid-fidelity.json) are the ones the
// views were written and audited against. Later versions record their review below.
export const REVIEWED_VIEW_VERSIONS = {
  'adewale/siren': {
    '0.0.2': {
      note: 'The npm dist/index.js matches the reviewed 0.0.1 module byte for byte. See docs/evidence/siren-0.0.2-model-review.md.',
      registry: true,
      archives: {
        '4813925a36b22cef262ff63c32f38d9a0cf877bf138a8376874d16f8e563bf3c': {
          revision: '61bc521d5ad98e8b41655c0e8ac27764ebf0ba9d',
          note: 'Verified the npm pack archive against the installed registry module.',
        },
      },
    },
    '0.0.1': {
      note: 'Siren prerelease reviewed against Pele 1.13.0. See docs/evidence/siren-0.0.1-model-review.md.',
      archives: {
        'a7de325e2723d9371183b36c0b649f9b97acdf7a24f8bfc08480e76feda5f3c6': {
          revision: 'dabb458e8f9ea4f94098627c8e195bc2a58246ba',
          note: 'Verified the packed module. All 7,915 parser outcomes matched across 33 families in tests/models.mjs, including ordered Map and Set entries, shared references, Dates, undefined and structured errors.',
        },
      },
    },
    '0.1.0-dev.0': {
      note: 'Siren shares the published 1.13.0 model grammar. Reviews apply to exact verified archives only.',
      archives: {
        'ad3ac55594df2f34fb828465f27a8a461e5c170aa1832e9d7fbbd6e460f3485d': {
          revision: '0711abfa2145df35a96c5cb02c936ec080789085',
          note: 'Verified the archived index.js against the tested module. Siren tests/models.mjs matched all 33 families against Pele 1.13.0 on 7,915 public parser outcomes, including fields, Map and Set order, shared references, Dates and parse errors.',
        },
        'e23be98c5f0e2c051a3c30d5ab095e56c75402ec451bc9de23a61be1fef1614b': {
          revision: '9134a70d9b19d9623b2e4f630064312d4d40022c',
          note: 'All 33 families checked with Siren tests/models.mjs. Structural field comparison includes Maps, Sets, dates and undefined across 5,790 inputs and checks matching parser rejections.',
        },
      },
    },
  },
  'Dicklesworthstone/frankenmermaid': {
    "0.7.0": {"note": "2026-11-29: All 1,084 successful IRs compared with reviewed 0.5.0: 813 identical, no removed paths or field type changes. New native kanban_meta.cards indexed by node provides ticket/priority/assigned; sequence edges.extras.sequence_central_connection provides to/from/both. Both are now bound without source reconstruction. Remaining changes are source spans, diagnostics, style provenance, host configuration and a gantt duration variant the view does not consume. Evidence: docs/evidence/parser-version-review-2026-11-29/review.json.", "revisions": {"8008746f7164fb5aa79a0eb259bfc488915d5b40": "the exact source artifact reviewed above"}},
    '0.4.0': 'views written against the 0.4.0 IR',
    '0.5.0': {
      note: 'IR of 1,080 corpus sources (corpus/community-corpus.json) captured from 0.4.0 (pkg/ at d5ade10) and 0.5.0: 1,014 identical. New keys only in gantt (task end UntilTasks, edges, weekend_start, {Weekday} excludes) and xychart meta; the gantt view reads neither tasks[].end nor edges and reports an unknown excludes entry as a gap; no xychart view. One encoding the state view reads changed: a start/end inside a later concurrency region is its own node `__state_start__state_<c>___region_<n>`; the view now declares its Mermaid id absent instead of inventing one. Timeline node ids changed, but no view reads timeline. Gap reasons identical to the 0.3.0 run. 2026-11-14 model-concept review (docs/evidence/fidelity-model-concept-review-2026-11-14.json): a subgraph cluster lists its classes (clusters[].classes), now read by the flowchart view',
      revisions: {
        bf4fd10861bcc274a4558174c5228f1c3063bd2a: 'the build captured in the 0.5.0 review above',
        a5be33d9097af8b7c90fef7dd4a0c20a0bf55752: 'rebuild of the source distribution: every pkg/ file (frankenmermaid_bg.wasm, frankenmermaid.js, both .d.ts, package.json) has the same SHA-256 as at bf4fd108, and the IR of all 1,080 corpus sources is identical',
      },
    },
  },
  'Latias94/merman': {
    "0.11.0": "2026-11-29: All 1,076 successful parse --meta models are identical to reviewed 0.10.0; the same eight sources fail. Native CLI is bound to its v0.11.0 release archive and SHA-256; reviewed fields and native enum encodings are unchanged. Evidence: docs/evidence/parser-version-review-2026-11-29/review.json.",
    '0.9.3': 'views written against the 0.9.3 CLI parse --meta output',
    '0.10.0': '2026-11-14: block (blocks, blocksFlat columns and children, edges, classes) and timeline (tasks) records checked against parse --meta of written, unwritten and `auto` columns and of periods with and without sections and events, for the block getBlocks/getColumns/getEdges/getClasses and timeline getters. merman-cli 0.9.3 and 0.10.0 built from crates.io source (--features all-diagrams) and run with `parse --meta` on 1,084 corpus sources (corpus/community-corpus.json). Removed paths: model.diagramId (4 sources) and themeVariables.nodeTextColor in host config; no view reads either. Added: host-config keys (flowchart/c4 stepNumbers and stepDuration, mindmap colorBy), which views treat as host configuration; nodes[].centerLabel, which views strip as a renderer field; edges[].thickness and pattern (12 sources) and an ER Group entity (1), passed through as native data. With config removed, 997 of 1,075 models are identical; the 78 that differ keep their shape (37 reorder state keys, the rest change values in edges, mindmap root, tasks, nodes or packet fields). One kanban source now fails to parse and one sequence par/and source now parses.',
  },
  'crabtalk/bezel': {
    "0.2.32": {"note": "2026-11-29: All 1,074 successful native parser models are identical to reviewed 0.2.26; the same ten sources fail. Reviewed fields and native enum encodings are unchanged. Evidence: docs/evidence/parser-version-review-2026-11-29/review.json.", "revisions": {"2119f5211303e4d586ad4a77c037492fd04e98e5": "the exact source artifact reviewed above"}},
    '0.2.24': 'views written against bezel-mermaid 0.2.24',
    '0.2.25': 'bezel-mermaid 0.2.25 crate source is byte-identical to 0.2.24 except the version in Cargo.toml and Cargo.lock; every per-file count and gap reason identical',
    '0.2.26': {
      note: '2026-11-14: block (root, byId, blocks, edges, classes) and timeline (periods {text, events, section}, sections) models checked against parses of written, unwritten and `auto` columns and of periods with and without sections and events, for the block getBlocks/getColumns/getEdges/getClasses and timeline getters. bezel-mermaid 0.2.26 crate (.cargo_vcs_info 79a1913) differs from 0.2.25 only in the version and in three renderer files (c4/layout.rs, quadrant/render.rs, xychart/render.rs: loop rewrites over the same data); no parser or model file changed',
      revisions: { '79a1913fdc479ad5628f32c7f233675992347c21': 'the published crate reviewed above' },
    },
  },
  'dfadler/zombie-mermaid': {
    "5.18.0": "2026-11-29: 795 successful models in both versions; 791 identical to reviewed 5.17.0. Four gitgraph outputs only add config.useMaxWidth, which the views treat as renderer configuration. No removed paths or changed consumed field types. Evidence: docs/evidence/parser-version-review-2026-11-29/review.json.",
    '5.14.4': 'views written against the 5.14 MermaidGraph, class, sequence and ER types',
    '5.16.0': 'shared/index.d.ts of @zombie-mermaid/core and mermaid-parser 5.14.4 and 5.16.0 compared, and 1,080 corpus sources captured from both: no field removed. Changes the views read: a left-of state note is joined note -> state (the state view no longer reads that edge as a transition), messages and notes record a written wrap (now translated), a dotted lollipop records dashed (still declared absent: conservative). 5.16.0 also exports gantt, gitgraph, journey, kanban, mindmap, packet, radar, requirement, sankey and timeline parsers with no reviewed binding: the bridge reports those families as Trident gaps',
    '5.17.0': '2026-11-14: MermaidEdge.id (written `A e1@--> B`) and .animate (written `e1@{ animate: true }`), declared in core dist/shared/index.d.ts since 5.16.0, are now read by the flowchart view (they were declared absent); checked against parses with and without both. shared/index.d.ts of @zombie-mermaid/core and mermaid-parser 5.16.0 and 5.17.0 compared: no field removed; a participant now records a written wrap:/nowrap: (and drops the prefix from its label), which the sequence view now translates; gantt gains config sizes and git graph gains positioned look fields, which no view reads. 1,080 corpus sources captured from both: 1,072 identical, the other 8 differ only in state note node ids, which no view reads (Mermaid note ids are declared absent). 2026-11-14 model-concept review (docs/evidence/fidelity-model-concept-review-2026-11-14.json): the sequence title, class link / dashed-link / association types and dashed relations, an ER entity alias (label differing from its id), subgraph class assignments and the state note side (note edge direction, also in 5.16.0) are now read; they had been declared absent. 2026-11-15: the text parsers parseGitGraph, parseRadar, parsePacket, parseKanban, parseMindmap, parseTimeline, parseJourney, parseGantt and parseRequirementDiagram are bound (from 5.17.0 on; parseSankey stays unbound) and read by new views, each checked against the mermaid-parser dist/shared/index.d.ts types and the output of the installed 5.17.0 parser for the sources in docs/evidence/fidelity-zombie-text-parsers-probe-2026-11-15.json: git commits (generated ids, merge customType / customId by omission, CHERRY_PICK), branch drawing order, heads derived from commit branch and seq; radar axes, curves and title; packet rows (words) and title; kanban columns and cards; mindmap text, shape, level, icon and className; timeline periods, sections and direction; journey tasks, sections and actors; gantt tasks (UTC wall-clock start / end read as local Dates), weekday and excludes; requirement nodes, relationships, classDefs, nodeClasses, styleLayers and direction. Declared absent, each shown by a probe in that file: the checked-out branch and head, the fork point of a branch without commits, the creation order of branches, the git statement list, written radar labels equal to their name, written curve entries and options, written packet blocks and row bit counts, kanban column metadata and icons, the id written before a delimited mindmap label, timeline task id and score, and accessibility text in every one of these families',
  },
  'anomalyco/opencode': {
    "2.4.1": {"note": "2026-11-29: All 203 successful native parser models are identical to reviewed 2.3.0; the same 881 sources refuse. Source comparison of packages/merman shows tightened flowchart edge-operator lookarounds and text/layout changes; consumed model fields and encodings are unchanged. Evidence: docs/evidence/parser-version-review-2026-11-29/review.json.", "revisions": {"d1d46b906865e626e0371c26d9d9d0917a65c847": "the exact source artifact reviewed above"}},
    '2.2.5': 'views written against merman at 78e066c9 (opencode 2.2.5)',
    '2.3.0': 'packages/merman at source pin 83960f8a is identical to 78e066c9 except the package.json version; every per-file count and gap reason identical',
  },
  'wevm/ondine': { '0.0.3': '0.3.0 release' },
  'orestesgaolin/mermaid': {
    "0.5.0": "2026-11-29: 689 successful models in both versions; 358 differ from reviewed mermaid_core 0.3.2. Labels now use public LabelText.text (semantic plain text, with markup already removed by the parser). The generated bridge tags that concrete class and the view unwraps only tagged LabelText objects. Ordinary text-bearing model records remain records; old string labels remain supported for mermaid_flutter 0.3.2. Other differences are parser value changes; no removed model paths. Evidence: docs/evidence/parser-version-review-2026-11-29/review.json.", '0.3.2': '0.3.0 release (mermaid_core 0.3.2). 2026-11-14 model-concept review (docs/evidence/fidelity-model-concept-review-2026-11-14.json): an ER entity label that differs from its id is its alias, now read' },
  'pub:mermaid_flutter': { '0.5.0': '2026-11-29: native app lock resolves mermaid_flutter and mermaid_core 0.5.0. Flutter MermaidParser calls the same public core parser unchanged; the Dart 0.5.0 LabelText review applies. Native Linux release and drawing bundles rebuilt, sealed and smoke-tested at this lock.', '0.3.2': '0.3.0 release (calls mermaid_core 0.3.2 unchanged). 2026-11-14 model-concept review: as Mermaid Dart' },
  'adewale/agentic-mermaid': {
    '0.6.0': {
  "note": "2026-12-21: Exact original9dd source/archive reviewed against retained reviewed9069 captures: 1365 public root/core pairs agree, 53 probes and five strict fixtures retain consumed encodings, 16 public native-value/provenance records differ. Actual0.6 job selector used for 1145 production native attempts (1115 carriers,30 refusals/errors),86 selected views; actual native href and optional Architecture iconText now bound with unknown-version/malformed guards. Existing source/parser/observation/layout consumers and declared absences reviewed. Eventmodeling frame Langium/reference/raw-inline encodings and Agentflow authored style/interpolate remain explicit adapter GAPs; no values reconstructed. Native parser/string/layout value changes remain observations for fresh unchanged upstream assertions. Partial reviewed-view admission only, not complete family coverage or original blocked-result promotion. Exact evidence: docs/evidence/basalt-am06-view-review-2026-12-21/; source behavior checkpoint478f88d31f1a4b52517afb74128faeb074fd8461 independently replayed from clean source.",
  "revisions": {
    "9dd3e47360a3a96c0c10aabb943b342bb650a5bb": "exact original0.6.0 native public/parser source reviewed above; no other source revision inherits this review"
  },
  "archives": {
    "465da08702279d5f5812cbd74cf5edf32abc67f9437cecedd450638d4ea377e1": {
      "revision": "9dd3e47360a3a96c0c10aabb943b342bb650a5bb",
      "note": "verified original npm-packed archive; installed closure700ad8f622464690a140aadabcdd265ee3334d0bc4311a16b9dd37d699eb08ac; current consumed field encodings/absence classifications reviewed with known adapter GAPs"
    }
  }
},

    "0.5.7": {"note": "2026-11-29: Only the listed archive/revision pairs are reviewed. The e78e68a documentation compatibility build changes Gantt weekdays admission, finite Journey scores and inert themeCSS paint; all 53 public native review captures match the original HEAD artifact. Compare 1,084 corpus sources: 937 native models at released 0.5.6 versus 1,058 at HEAD. Existing class, sequence, ER, usecase and agentflow public source-parser fixture models checked against HEAD; first four unchanged, agentflow adds node labelContent not consumed by views. HEAD editingModel sequence notes and activations are typed and ordered; now bound directly by kind, actorIds/actorId, text, position and activate. Raw source lines are never interpreted. Real typed-sequence capture and regression test retained. Public root withParserObservation was subsequently reviewed on both exact archives: parser-native normalized Treeview indentation, pre-normalization Railroad ASTs, ordered class/Radar/Treemap mutations and successful strict-sequence ignored-statement classifications are now consumed with model-correspondence guards. Gantt calendar and partial State document observations run through the public renderMermaidASCII parse boundary; no output text or geometry supplies these fields. Ambiguous duplicate occurrences stay unassessed. Public-root and lean-entry results match across all 1,087 corpus entries and 278 strict family calls per artifact. Root editing observations are selected only for Treeview, Railroad, Radar and Treemap; Eventmodeling keeps its original agent/core parse and layout pairing because layoutMermaid and graph custody belong to that bundle. Radar native base fields do not depend on observation-derived entries/options, and valid empty native drafts retain their zero-sized populations. Other reviewed fields keep their encodings; richer class/ER editing models do not replace the bound public source-parser models. Evidence: docs/evidence/native-parser-observation-2026-11-29/README.md and docs/evidence/parser-version-review-2026-11-29/review.json. 2026-11-30: unmodified upstream 9069a4a archive independently verified against its installed closure; 1,087 public registered-parser models, 278 existing strict-family calls and retained probes match frozen927. Evidence: docs/evidence/parser-gap-closure-2026-11-29/version-review/README.md. Closed PR #634 is a historical experiment and is not an admitted artifact.", "revisions": {"927b907d79325d8db5b6b892f51fd7b3fd7c94d6": "the exact source artifact reviewed above", "e78e68a7448b13ff54668578e9b29ca8b59f4b6c": "documentation compatibility build; the same 53 native review probes are unchanged", "9069a4a54702e2a6e22d24f622bd7fc567eccaf2": "verified upstream successor; native parser-model/schema review against frozen927 (version-review evidence)"}, "archives": {"98a0cc422976e479c25010ac3ebfe8b1c08a70ac26470050c6a6f92f8ce984bb": {"revision": "927b907d79325d8db5b6b892f51fd7b3fd7c94d6", "note": "verified npm-packed artifact captured in agentic-head-build.json"}, "3931cbb2e33af62364028ce06ac6e1e68301f53918e4b4a3952f3059df651d54": {"revision": "e78e68a7448b13ff54668578e9b29ca8b59f4b6c", "note": "verified documentation compatibility artifact; 53 native public-model probes match the original HEAD review"}, "69334b2ab5c432658546a161d81e0a5e4017812b7c49439c49cac7b5710a5985": {"revision": "9069a4a54702e2a6e22d24f622bd7fc567eccaf2", "note": "verified npm-packed successor; exact public native-model and production-runtime schema review"}}}, '0.5.6': '0.3.0 release. 2026-11-14 model-concept review (docs/evidence/fidelity-model-concept-review-2026-11-14.json): meta.accessibility descr (flowchart, ER, gantt, class, radar), class style objects, a written edge animate and subgraph class assignments are now read' },
  '1jehuang/mermaid-rs-renderer': { '0.3.1': '0.3.0 release' },
  'AlexanderGrooff/mermaid-ascii': {
    "1.6.2": {"note": "2026-11-29: 253 successful native parser models in both versions; 252 identical to reviewed 1.6.1. One flowchart value changes; no removed, added or type-changed fields. Source parser changes stadium/circle/quoted fanout handling without changing consumed structs. Evidence: docs/evidence/parser-version-review-2026-11-29/review.json.", "revisions": {"e7a2d2f81cdb71e7db47db63f8317dd2aba86284": "the exact source artifact reviewed above"}}, '1.6.1': '0.3.0 release' },
  'crafter-station/mermaid': { '0.0.3': '0.3.0 release. 2026-11-14 model-concept review (docs/evidence/fidelity-model-concept-review-2026-11-14.json): subgraph class assignments are now read' },
  'emtyty/merslim': { '0.2.3': '0.3.0 release' },
  'evangwt/xmermaid': { '0.4.2': '0.3.0 release' },
  'fasouto/termaid': {
    "0.14.1": "2026-11-29: 898 successful native parser models in both versions; 190 differ from reviewed 0.12.0. Sequence adds autonumber_start/step (defaults 1), but not directive position; view absence reason corrected. Newline normalization and flowchart/state parser corrections change values, not consumed event shapes. Anonymous block IDs are unstable native values. See captured models and dedicated autonumber probe. Evidence: docs/evidence/parser-version-review-2026-11-29/review.json.", '0.12.0': '0.3.0 release' },
  'kitlangton/merman': { '0.2.1': '0.3.0 release' },
  'KlangHaus/vitepress-plugin-diagram': { '0.3.2': '0.3.0 release' },
  'lukilabs/beautiful-mermaid': { '1.1.3': '0.3.0 release. 2026-11-14 model-concept review (docs/evidence/fidelity-model-concept-review-2026-11-14.json): subgraph class assignments are now read' },
  'Mootikins/figurehead-rs': { 'v0.4.3': '0.3.0 release' },
  'obsidianmd/pele': { '1.13.0': '0.3.0 release. 2026-11-14: block (root, byId, blocks, edges, classes Map) and timeline (periods {text, events, section}, sections) models checked against parses of written, unwritten and `auto` columns and of periods with and without sections and events, for the block getBlocks/getColumns/getEdges/getClasses and timeline getters' },
  'sandyyst/dsh-plugin-mermaid-gb-svg': { '0.1.5': '0.3.0 release' },
  'xai-org/grok-build': { 'git-2bdd1d6a6369': '0.3.0 release' },
  'Yassimba/loom': { '0.10.0': '0.3.0 release' },
  'kais-radwan/ascii-mermaid': { '0.1.0': '0.3.0 release. 2026-11-14 model-concept review (docs/evidence/fidelity-model-concept-review-2026-11-14.json): subgraph class assignments are now read' },
  'spacedock-dev/mermaidtext': { 'git-a6b0c7657b94': '0.3.0 release' },
}

/** The gap reason when a project's views have not been reviewed for its version (and,
 * where specified, its source revision and verified packed bytes), else undefined.
 * @param {string} project
 * @param {string} version
 * @param {string | undefined} [revision]
 * @param {Record<string, Record<string, string | { note: string, registry?: boolean, revisions?: Record<string, string>, archives?: Record<string, { revision: string, note: string }> }>>} [registry]
 * @param {string | undefined} [archiveSha256]
 * @returns {string | undefined} */
export function unreviewedViewGap(project, version, revision, registry = REVIEWED_VIEW_VERSIONS, archiveSha256) {
  const reviewed = registry[project]
  if (!reviewed) return archiveSha256 === undefined ? undefined : `view not reviewed for ${project} ${version} at archive ${archiveSha256}`
  if (!Object.hasOwn(reviewed, String(version))) return `view not reviewed for ${project} ${version}`
  const entry = reviewed[String(version)]
  if (archiveSha256 !== undefined && (typeof entry === 'string' || !entry.archives)) return `view not reviewed for ${project} ${version} at archive ${archiveSha256}`
  if (typeof entry === 'string') return undefined
  if (entry.registry && archiveSha256 === undefined && revision === undefined) return undefined
  if (entry.revisions && !Object.hasOwn(entry.revisions, String(revision))) return `view not reviewed for ${project} ${version} at revision ${revision ?? '(none recorded)'}`
  if (entry.archives && (!Object.hasOwn(entry.archives, String(archiveSha256)) || entry.archives[String(archiveSha256)].revision !== revision)) return `view not reviewed for ${project} ${version} at archive ${archiveSha256 ?? '(none recorded)'} and revision ${revision ?? '(none recorded)'}`
  return undefined
}
