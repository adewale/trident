# Exact 0.6 selector replay and second absence counterexample

This is a **blocked compatibility verdict**, not a registry admission. The exact
0.6.0/source9dd3e47360a3a96c0c10aabb943b342bb650a5bb/archive465da08702279d5f5812cbd74cf5edf32abc67f9437cecedd450638d4ea377e1 tuple remains unreviewed by the production registry. Original raw Fidelity records, SDK/package bytes and historical review scripts/captures remain unchanged.

## Actual version selector

The current [runtime replay](runtime-probe.mjs) is the existing production/native
probe with its hook selector read from the actual job's target.version. It rejects
a selector other than 0.6.0. The historical 0.5.7 probe remains untouched. The
current [launcher](reproduce.mjs) calls this sibling replay. It verifies the exact
prepared package/archive/closure before and after the public/native reads.

Actual command (completed, exit 0):

```sh
bun docs/evidence/basalt-am06-view-review-2026-12-21/reproduce.mjs \
  --trident /workspace/basalt-lanes/view-review \
  --prepared /workspace/basalt-tools/reference-A0/community-prepared.json \
  --reference /workspace/basalt-tools/mermaid-oracle \
  --out /workspace/basalt-tools/am06-native-review-actual-selector
```

[New runtime capture](actual-selector/original9dd-runtime.json.gz) explicitly
records selectorVersion 0.6.0: 1,145 attempts, 1,115 native carriers, 30
refusals/errors, 86 selected views. All 1,365 paired public root/core comparisons
agree. The public capture is JSON-identical to the historical original9dd public
capture, and every raw production carrier is unchanged. Four selected Flowchart
views differ from the earlier capture: the repaired exact-0.6 href binding now
retains an own `link: undefined` for an unwritten URL. Complete selected values are
in [selector-differences.json](actual-selector/selector-differences.json). These
are actual worker view changes, including enumeration shape, not a registry-only
reader change. Against base9069 the new summary consequently lists 28 changed
carrier/getter records rather than the historical 24.

## Review of the 16 public / original 24 carrier changes

Full captured values were inspected rather than relying on the summary's first
difference. The cases retain these distinctions:

| Change | Consumed encoding / absence conclusion |
|---|---|
| One Flowchart graph dispatches as Swimlane | Kind is a real native change; graph Maps/arrays remain the same. `typedFlowchart` is false for Swimlane, so the omitted-step and cleared-membership proofs are not extended by inference. Safe native href exists in both dispatches; callback input remains opaque/refused. |
| Five Flowchart strings and one State record trim whitespace around line breaks | Same string encoding, changed native values. Upstream functional assertions must decide correctness. No adapter normalization was added. |
| Zero-valued Pie slice becomes typed instead of opaque | Native finite zero is now retained; the source PieSlice contract changes positive to >=0. Slices/title/accessibility fields retain their encodings. No invented slice or success verdict. |
| Six Venn records add defaultSize:true; one quoted title loses quotes | Sets, numeric size and optional label remain native. The new boolean is omitted-size provenance, not a newly inferred DB field. Existing projection spreads it; original DB subset records do not expose it as a meaning to synthesize. The body still lacks indentMode and the unsupported getter remains explicit. No expectation fitting. |
| ParseError.col removal / Railroad source-map edits | Column remains; col was undefined in the changed error and is not consumed by the current view. Railroad normalized expressions/rule ordering and selected native observation/getter shape remain unchanged; source-map edit alone does not justify reconstructing lost grammar distinctions. |
| Two Eventmodeling and eight Agentflow public-layout getters change coordinates | Existing lazy binding calls actual public layout; native numeric encodings remain numbers. Their missing renderer/state fields stay unknown. No geometry-to-syntax inference. |

Read-only source comparison included the exact family body/types/parser paths.
Class, Sequence and ER public strict models/review probes preserve their consumed
encodings. Class parser changes are comments; Sequence's added try variant belongs
to ZenUML, not the Mermaid sequence parser; ER opaque-to-opaque-block affects an
unconsumed statement tag. Added Flowchart imageFrame fields are not license to
bind media props: such input takes the current opaque editing path and production
native semantic reads refuse it. Render/config/positioned fields are not native
parser meaning. These observations support the bounded comparison; they are
**not** an exhaustive absence certification.

## Second concrete false absence: Architecture icon text

The next absence trace found a counterexample that independently prevents blanket
admission. Both the exact public API and production `runtime.probeNative` retain
`services[0].iconText === 'API'` for the existing native grammar input:

```mermaid
architecture-beta
service api "API"[Application]
```

The current AM projection in `views/misc.mjs` → `ARCH_MODELS` omits this field and
`getServices()[0].iconText` throws:

```text
UNSUPPORTED: agentic-mermaid's architecture service keeps no icon text
```

The exact source `src/agent/types.ts` ArchitectureService and
`src/agent/architecture-body.ts` service builder explicitly retain optional
iconText. The existing pinned Architecture grammar consumes a STRING iconText;
no new source reader was invented. The property already predates 0.6.0; this is
not attributed to a new SDK regression. The native Architecture AST projection
in `views/gitgraph.mjs` already reads item.iconText, making the DB absence claim
inconsistent with another existing consumer.

[Observations](architecture-absence/observations.json) preserve full public and
production carriers, actual getter outcomes, exact archive/closure identity, and
three controls: written text; no text; named server icon. The latter two keep
iconText absent. The real icon is retained independently. Existing per-service
edges absence remains explicit; edges are not synthesized from the diagram list.

Reproduce into a fresh directory:

```sh
bun docs/evidence/basalt-am06-view-review-2026-12-21/architecture-absence-probe.mjs \
  /workspace/basalt-lanes/view-review \
  /workspace/basalt-tools/reference-A0/community-prepared.json \
  /workspace/basalt-tools/mermaid-oracle /path/to/fresh-architecture-review
```

The production probe completed exit 0. Node syntax checks pass for all three
current replay scripts. This evidence-only unit did not run a TypeScript compiler
or new callback campaign. No new adapter repair, registry row, score or B0/G5
qualification is claimed. The verdict is falsifiable: a genuine optional native
field is present, while the current production getter reports its capability
absent. Complete consumed/absence qualification remains blocked until this and
any remaining field review are resolved and independently reviewed.

## Proposed fresh functional collection after trust review — not executed

The href repair changes both successful getter values and own-property
enumeration. Original native-operations-v2 audits do not name all successful
getters and cannot prove an exact unaffected assertion subset. Absence of a
specific unsupported reason in those audits is not evidence of no impact.
Existing merge guards require matching selection/controlIdentity and reject
splicing a 22-file Flowchart subset into the historical 352-file population.
Neither those guards nor the old control identity should be weakened or relabelled.

After root independently accepts all view fixes and exact registry trust, freeze
that pushed reader revision in a clean immutable worktree, authenticate the same
original archive/closure, and run a **fresh full 352-file control + original-AM**
functional panel. A concrete proposed command is:

```sh
bun commands.ts mermaid:fidelity \
  --upstream /workspace/basalt-tools/mermaid-fidelity-source \
  --reference /workspace/basalt-tools/mermaid-oracle \
  --runtime /workspace/basalt-tools/mermaid-fidelity-runtime \
  --prepared /workspace/basalt-tools/reference-A0/community-prepared.json \
  --projects adewale/agentic-mermaid \
  --workers 2 --timeout-minutes 60 \
  --out /workspace/basalt-tools/collections/fidelity-am06-reviewed-FRESH
```

No --filter, --reuse-reference or forced environment: fresh full control and
candidate use the original source selection/environment policy, with functional
file concurrency only. Two workers is a proposed resource bound, not a timing
comparison; root must approve the collection and resource schedule. Keep this
fresh two-row panel and its actual new control identity separate from the
historical four-peer panel. Original control had 7,364 callbacks / 18 skipped;
those counts are a comparison check, not an expectation to force onto the fresh
run. Before publishing any fresh conclusion, require all352 files, complete raw
Vitest/API/environment records, unchanged source/runtime/artifact and current
control/target-helper identity audits; retain actual changed callback populations
and every failure/refusal. Existing refusal/absence qualification must still apply.
No native pass count substitutes for Fidelity coverage or a score. Do not run
rescore-fidelity.ts over the original directory: it writes results.json and cannot
reexecute the changed assertions. No original history is overwritten here.
