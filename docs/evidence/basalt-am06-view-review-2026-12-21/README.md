# Original AM 0.6.0 model review — blocked on a false absence claim

Current decision: [exact original0.6 partial-view admission](admission/README.md). This supersedes the registry-trust block only; original blocked execution/captures remain historical evidence.

Follow-up: [actual 0.6 selector replay and second absence counterexample](qualification-follow-up.md). The href adapter repair is retained separately; Architecture iconText now independently blocks complete admission. Historical captures below are unchanged.

This checkpoint **does not admit** the archive to reviewed Fidelity views and
**does not reclassify** any original Fidelity result. It establishes an exact
native-model comparison and a repairable adapter blocker. The registry, SDK,
original raw Vitest/API audits and all frozen collection inputs are unchanged.

| Identity | Value |
|---|---|
| Original source | `9dd3e47360a3a96c0c10aabb943b342bb650a5bb` |
| Package version | `0.6.0` |
| Verified npm archive SHA-256 | `465da08702279d5f5812cbd74cf5edf32abc67f9437cecedd450638d4ea377e1` |
| Installed closure SHA-256 | `700ad8f622464690a140aadabcdd265ee3334d0bc4311a16b9dd37d699eb08ac` |
| Reader base | Trident `4eeabd8343897b05e4f3d2b5b360c9fb883db3e4` |
| Previously reviewed comparator | AM `0.5.7`, source `9069a4a54702e2a6e22d24f622bd7fc567eccaf2`, archive `69334b2ab5c432658546a161d81e0a5e4017812b7c49439c49cac7b5710a5985` |

The comparator is the retained, hash-checked [previous exact native capture](../parser-gap-closure-2026-11-29/version-review/README.md), not a newly rebuilt package with the same version label. The new captures use the prepared original archive, verified through `verifyProvidedCommunityArtifact` and an independent tarball hash. This is native correctness/schema review, not a timing campaign or a new Fidelity callback collection.

## Concrete admission blocker

The exact archive's public `parseRegisteredMermaid`, and separately Trident's
production `runtime.probeNative`, return a successful typed FlowchartBody for:

```mermaid
flowchart TB
A[Alpha]
click A "https://example.test"
```

Both retain `graph.nodes.get('A').href === 'https://example.test'`. The existing
schema view's `getVertices().get('A').link` instead throws:

```text
UNSUPPORTED: agentic-mermaid's graph keeps no click links
```

That absence claim in `views/misc.mjs` → `beautifulGraph` is contradicted by
the actual public native model. It is a Trident adapter issue, not a parser
failure, a missing SDK feature or permission to recover a URL from source.
The exact native value is already available; no source parser is needed.
Source comparison shows the href setter/type predates this revision; the
review does not claim the defect was introduced by 0.6.0. The prior review's
53 public cases did not exercise this counterexample.

[absence-observations.json](absence-observations.json) retains the full public
result, production carrier and existing getter outcomes. Its controls keep
these distinctions:

| Probe | Production carrier | Existing view |
|---|---|---|
| Safe declared URL | node.href is the URL | link incorrectly unsupported; linkTarget is a gap; tooltip unsupported |
| No URL | node.href absent | link unsupported; no URL or default target is invented |
| URL with tooltip/target | native semantic support unavailable | no successful carrier claimed |
| Callback | native semantic support unavailable | no callback capability invented |
| Unsafe URL | native semantic support unavailable | no rejected URL recovered from source |

No retained original-AM audit record contains this particular unsupported
reason. This checkpoint therefore makes **no claim about the number of
original callback rows affected** by the defect. It invalidates blanket view
admission; it does not turn native Vitest counts into a score.

## Bounded model comparison

The existing exact-successor workflow was reused, including its native-container
snapshot controls, 1,087 corpus entries / 1,084 distinct sources, 53 public
review probes, five strict source-parser fixtures and production carrier/getter
probe. No new Mermaid grammar reader or SDK API was introduced.

- All **1,365 paired comparisons** of actual public root and `agent/core` calls agree.
- All **53** public review probes and **five** strict fixtures match the reviewed comparator.
- **16** public model records differ. Complete old/new values remain in the captures.
- Production native probe: **1,145 attempts**, **1,115 native carriers**, **30 probe refusals/errors**, **86 selected views**. The prior capture had 1,114 carriers / 31 refusals/errors. The inherited capture field is named nativeRefusals; its raw errors are not candidate failure verdicts.
- **24** production carrier or selected-getter records differ. These are native observations, not new callback verdicts.

[summary.json](summary.json) indexes every changed record. [original9dd.json.gz](original9dd.json.gz) retains public models/observations; [original9dd-runtime.json.gz](original9dd-runtime.json.gz) retains actual production carriers and selected reviewed getters. The existing runtime-probe helper's hook version is 0.5.7; the only view branch consulting that hook is Zombie state-note handling, not AM. The actual AM target/job version is 0.6.0. No view/version semantics were changed for this capture.

| Observed change | Source/model review and remaining boundary |
|---|---|
| Flowchart source using `swimlane` now has kind `swimlane` | The same graph fields remain. Existing view's `typedFlowchart` test is false for that kind, so omitted-step proof must not be promoted by inference. |
| Five Flowchart label records and one State record trim whitespace beside line breaks | Native string-value changes; unchanged callbacks own their semantic comparison. |
| A formerly opaque zero-slice Pie source now returns typed slices | Source `PieSlice.value` permits finite zero. The new native model is observed, not synthesized. |
| Venn subsets add `defaultSize:true` when the source omitted size; one quoted title is unwrapped | New flag is native provenance, not a new inferred size. Sets/size/label retain their types. Existing view spreads the flag; pinned Venn assertions use objectContaining. The body still does not retain DB indentMode. No view code was altered to fit an expectation. |
| Removed ParseError.col alias and changed Railroad source-map positions/keys | These are outside the consumed native fields in the unchanged strict fixtures/selected Railroad carrier. Treeview source-position observations stay unchanged in retained review probes. |
| Eventmodeling and Agentflow lazy layout getters change numeric coordinates | The existing binding calls the actual public layout API. Numeric values changed; no source syntax or absent field was reconstructed from layout. |

Class, sequence and ER parser/type comparison found no changed consumed field
encoding in the reviewed strict models. Broader source work also changes
rendering/configuration fields and body mutations; model equality is supporting
evidence, not a substitute for checking every consumed/declared-absent concept.
The review stopped at the concrete false click-link absence claim. **The
remaining complete consumed/absence review is not certified.**

## Reproduce and validation

From this Trident checkout, with existing dependencies and the prepared exact archive:

```sh
bun docs/evidence/basalt-am06-view-review-2026-12-21/reproduce.mjs \
  --trident "$PWD" \
  --prepared /workspace/basalt-tools/reference-A0/community-prepared.json \
  --reference /workspace/basalt-tools/mermaid-oracle \
  --out /path/to/fresh-native-review
bun docs/evidence/basalt-am06-view-review-2026-12-21/absence-probe.mjs \
  "$PWD" /workspace/basalt-tools/reference-A0/community-prepared.json \
  /workspace/basalt-tools/mermaid-oracle /path/to/fresh-absence-review
bun test tests/fidelity-views-version-review.test.ts tests/fidelity-schema-views.test.ts
```

Both actual capture commands completed. Existing schema/version tests:
**33 passed, zero failed, 160 assertions**. Logs are retained here. Node syntax checks passed for both replay scripts; repository Biome excludes `.mjs` (the attempted script lint processed no files), so no script-lint pass is claimed. No full
TypeScript compiler or timing collector was run for this evidence-only change.
No candidate score, registry admission, G5 or whole B0 qualification is claimed.

The original Fidelity execution remains at [results/basalt](../../../results/basalt/README.md#fidelity-retained-execution-incomplete-semantic-coverage), with its explicit checkout incident and final identity/audit review. `unreviewedViewGap` is applied after native Vitest/audit capture, so a later **registry-only**, independently reviewed trust repair can potentially reduce original records offline. A view-behavior repair may require rerunning only demonstrably affected functional callbacks. This checkpoint performs neither operation and preserves the original blocked result.
