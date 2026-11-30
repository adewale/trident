# Exact Agentic successor model review

These are native model/schema qualification probes, not benchmark scores. The two new packages retain the unreleased `0.5.7` label. Each review is restricted to its verified npm archive **and** source revision; it cannot authorize another package with that label. [The registry](../../../../unified/mermaid-fidelity/views/reviewed-versions.mjs) retains all older reviewed pairs and rejects unknown or swapped pairs.

| Artifact | Exact source revision | npm archive SHA-256 |
|---|---|---|
| Previously reviewed frozen HEAD | `927b907d79325d8db5b6b892f51fd7b3fd7c94d6` | `98a0cc422976e479c25010ac3ebfe8b1c08a70ac26470050c6a6f92f8ce984bb` |
| Updated upstream base | `9069a4a54702e2a6e22d24f622bd7fc567eccaf2` | `69334b2ab5c432658546a161d81e0a5e4017812b7c49439c49cac7b5710a5985` |
| Parser candidate | `a651db1b977fa48e5053cdb392d5f824c0f19eef` | `efd4e57c8f6f21c87f6597203f07eba5572eff2fd58c4bea0acc2223edb62fbf` |

Every installed closure passed `verifyProvidedCommunityArtifact`; the tarball was independently hashed. [summary.json](summary.json) records closure hashes, public entry points and shipped declaration hashes.

## Native model and view compatibility

For each exact artifact, public root and `agent/core` entries independently parsed all **1,087 corpus entries / 1,084 distinct sources**, covering 33 family labels. All **1,087 registered-parser calls** and **278 previously bound strict-family calls** agree between those entries. The candidate additionally exports `parseRailroad` on both entries; all **14** corpus calls agree. Snapshot controls distinguish Maps, Sets, Dates, undefined, sparse arrays and nonfinite numbers. Errors retain their native fields except incidental stacks.

Across revisions, every common public model is identical, including rejection values returned by the editing API. The existing **53 public review probes** and **five strict source-model fixtures** also match, including native observation streams where requested. This is a measured absence of model changes in these populations, not an assumption based on a shared version number.

The production `runtime.probeNative` path was separately invoked in a fresh process per artifact on the corpus, 53 review inputs and five fixtures: **1,145 attempts, 1,114 native models and 31 native refusals each**. We attempted the existing no-argument reviewed getters and nested fields on **86 selected examples**: the review cases/fixtures and first admitted corpus example per family. An unavailable schema, getter or field remains explicitly absent/gapped in the capture. These attempts do not establish a complete reviewed view for every family. Only selected getters can invoke their existing lazy public parser-observation/layout reader; no output text or geometry was reverse-engineered.

| Comparison | Observed difference | Binding consequence |
|---|---|---|
| frozen927 → base9069 | No public model, production carrier or selected getter change | Existing consumed fields/encodings remain compatible. Class/sequence layout changes in upstream source did not change the native parser models exercised here. |
| base9069 → candidatea651 | **23** successful Railroad carriers select the newly public strict parser | Native model values retain the reviewed `RailroadBody` shape; parser/observation provenance changes. Existing strict-source binding is selected by public capability, with no editing retry after rejection. |
| base9069 → candidatea651 | **16** Radar carriers add decoded `consumeCurveEntry` observations | New native typed events retain curve, entry index, positional/keyed mode, decoded number and keyed axis before normalization. Existing model values and selected getter results are unchanged. |
| base9069 → candidatea651 | Four headless Railroad refusals become `MermaidSyntaxError` | These are native refusals from the public strict API, not successful models or silent fallback. The default strict call still requires a header; the new explicit-notation fragment contract is separate. |

The selected view comparison retains the same ambiguity gap for `docs:railroad:0` in all three artifacts. No model-field rename, removed consumed field or incompatible value encoding was found. Broader parser scoring and callback qualification still require the fresh unchanged upstream tests; this review does not claim new passes or close any absence assessment by itself.

Source inspection supports these bounded observations: [base changes since frozen927](https://github.com/adewale/agentic-mermaid/compare/927b907d79325d8db5b6b892f51fd7b3fd7c94d6...9069a4a54702e2a6e22d24f622bd7fc567eccaf2) include class/sequence layout and shared rendering/configuration work, with no changes to the bound class/sequence/ER source-parser types or implementations. [Candidate source changes](https://github.com/adewale/agentic-mermaid/compare/9069a4a54702e2a6e22d24f622bd7fc567eccaf2...a651db1b977fa48e5053cdb392d5f824c0f19eef) add root/core public Railroad exports, optional explicit notation in the native grammar, and the typed Radar mutation. Their returned body types retain the consumed field encodings. Native action/callback concept reviews are recorded separately; this schema review does not infer their absence from a render-model field.

## Retained evidence and replay

- Public model captures: [frozen927](frozen927.json.gz), [base9069](base9069.json.gz), [candidatea651](candidatea651.json.gz).
- Production runtime carriers and selected getter attempts: [frozen927](frozen927-runtime.json.gz), [base9069](base9069-runtime.json.gz), [candidatea651](candidatea651-runtime.json.gz). Captures contain actual native models and explicit failures, not inferred source fields.
- [Native replay log](native-review.log), [red registry test](red.log), [green registry test](green.log), [typecheck](typecheck.log), [lint](lint.log). Before adding the pairs: **12 pass / one fail**, failing on the correctly blocked base revision. After exact metadata additions: **13 pass / zero fail, 51 assertions**, retaining old-pair/mismatch protections.
- [SHA256SUMS](SHA256SUMS) binds the packaged evidence. Gzip headers use deterministic zero timestamps. No SDK/cache payload, prepared artifact with absolute executable paths, full benchmark run or timing result is added by this review.

From a matching Trident checkout with its Bun/runtime dependencies and `../mermaid-reference` available:

```sh
bun docs/evidence/parser-gap-closure-2026-11-29/version-review/reproduce.mjs \
  --trident "$PWD" \
  --frozen-prepared /path/to/frozen927/community-prepared.json \
  --base-prepared /path/to/base9069/community-prepared.json \
  --candidate-prepared /path/to/candidatea651/community-prepared.json \
  --out /path/to/new-directory
bun test tests/fidelity-views-version-review.test.ts
```

The [replay](reproduce.mjs) verifies all three exact installed artifacts before invoking their public APIs, then launches the [production-runtime probe](runtime-probe.mjs) in separate processes. Historical failure messages may contain local observation paths; they are not replay dependencies. A future artifact, corpus, changed view or runtime must be re-reviewed rather than inheriting these results.
