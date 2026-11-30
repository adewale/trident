# Frozen HEAD: 137 failing scored callbacks

This is a read-only investigation of the retained frozen campaign, not a new benchmark run. It annotates **all 137 exact failed scored callback keys**. **No score or result files were changed.** No SDK or Trident production code was changed for this triage.

| Classification | Callbacks |
| --- | ---: |
| compatibility-only diagnostics | 70 |
| unresolved policy choice | 8 |
| documented/native-contract difference | 48 |
| confirmed SDK cross-surface bug | 1 |
| Trident/parser contract mismatch | 10 |

The categories are mutually exclusive. “Compatibility-only diagnostics” means that these witnesses rejected correctly and differ in exception wording/format; it does not certify all diagnostics. “Documented/native-contract difference” requires the cited policy or explicit bounded native contract. Eight other choices remain unresolved despite having concrete native evidence. The ten GitGraph grammar/semantic contract mismatches remain failed in the published scores: this report does not reclassify them.

## Confirmed SDK defect

**Empty ER entity reaches invalid SVG ownership.** The exact callback is `packages/mermaid/src/diagrams/er/parser/erDiagram.spec.js`, ordinal **1** (the full exact key is in the ledger). Input:

```mermaid
erDiagram
 ""
```

On both archives, the public `parseErDiagram` accepts an entity whose `id` and `label` are empty. `parseRegisteredMermaid` preserves an opaque body. Public ASCII rendering succeeds, but public SVG rendering throws `SceneValidationError: …owner.id: must not be empty`. Public verification returns `RENDER_FAILED`. This is an independent cross-surface defect; its correctness does not depend on copying the upstream toThrow assertion. Suggested repair boundary: reject unrepresentable empty identity explicitly or keep empty authored label with a valid internal identity. Never silently invent an authored entity name. Blast radius proven here is one callback/two frozen archives; broader ER empty-identity inputs were not surveyed.

## Root-cause groups

Each group in [triage137.json](triage137.json) contains expected behavior, actual native behavior, source references, confidence, next action and **every exact member key**. Each callback also includes the original callback assertion source, failure reason, call operation, source hash and native rejection/error fields.

| Group | Count | Classification |
| --- | ---: | --- |
| `diagnostic-class-note` | 50 | compatibility-only diagnostics |
| `diagnostic-agentflow` | 7 | compatibility-only diagnostics |
| `diagnostic-git` | 11 | compatibility-only diagnostics |
| `diagnostic-mindmap` | 2 | compatibility-only diagnostics |
| `class-inert-actions` | 5 | documented/native-contract difference |
| `class-url-spelling` | 1 | documented/native-contract difference |
| `class-note-whitespace` | 2 | documented/native-contract difference |
| `agentflow-comments-in-label` | 3 | unresolved policy choice |
| `agentflow-declared-containment` | 1 | documented/native-contract difference |
| `flow-generated-group-id` | 1 | documented/native-contract difference |
| `flow-member-order` | 7 | documented/native-contract difference |
| `flow-display-normalization` | 6 | documented/native-contract difference |
| `flow-generous-ids` | 4 | documented/native-contract difference |
| `flow-generous-label-delimiters` | 5 | documented/native-contract difference |
| `flow-comma-id` | 3 | documented/native-contract difference |
| `css-whitespace` | 2 | documented/native-contract difference |
| `er-empty-owner` | 1 | confirmed SDK cross-surface bug |
| `er-generous-quoted-names` | 3 | documented/native-contract difference |
| `er-generous-attributes` | 1 | documented/native-contract difference |
| `git-ast-vs-semantic` | 7 | Trident/parser contract mismatch |
| `git-unknown-attributes` | 2 | Trident/parser contract mismatch |
| `git-same-line-commands` | 1 | Trident/parser contract mismatch |
| `state-pending-classes` | 1 | documented/native-contract difference |
| `state-note-normalization` | 2 | documented/native-contract difference |
| `sequence-inactive-deactivation` | 1 | documented/native-contract difference |
| `sequence-break-normalization` | 1 | documented/native-contract difference |
| `sequence-unspaced-alias` | 1 | documented/native-contract difference |
| `cynefin-self-loop` | 2 | unresolved policy choice |
| `radar-bounded-ticks` | 1 | documented/native-contract difference |
| `timeline-trailing-whitespace` | 2 | unresolved policy choice |
| `journey-empty-actor` | 1 | unresolved policy choice |

## What remains unresolved

The eight exact keys are the members of these ledger groups:

- `agentflow-comments-in-label` (3): source has a mid-label `%%` substring. Native parsing, writer, SVG and ASCII retain the text; the original assertions remove it. Generous literal reading is plausible, but no exact family policy was found declaring this upstream difference intentional.
- `cynefin-self-loop` (2): native parse/body, SVG geometry and serializer retain real self-transitions; upstream DB intentionally drops them. Serialized syntax is accepted by pinned 12.2, while its DB still drops those edges. The native drawing is coherent; external semantic portability is a policy decision.
- `timeline-trailing-whitespace` (2): all events survive; spaces immediately before colon separators are trimmed. No source-specific product requirement establishes whether those spaces matter.
- `journey-empty-actor` (1): `Task:5:` produces no people; upstream DB has one empty-string person. The desirable empty-actor semantics need an explicit policy if exact DB equality matters.

GitGraph unknown attributes (two of the ten contract mismatches) also need a policy decision if their grammar-only compatibility is pursued. A native semantic error is real evidence; it is not proof that a grammar-only API exists. Bind a genuine public grammar API if available; do not fabricate an AST by lexing source.

## Evidence and limits

- Campaign worker: `ca2942b4ac987af0042f0b2de283e6751b595c17`; analysis/current base: `d711e6ac042bb3a4fbb2395dc9de2999bdb83ba4`; control identity: `b744748826487f2063fa68163c9d61e4c6d3ef3ea5e51f2f8c7d0ae676dd793f`; original corpus pin: `2086904e76c692331e34a45d7cc3bc30860d040e`.
- Frozen SDK revision `927b907d79325d8db5b6b892f51fd7b3fd7c94d6`, archive SHA256 `98a0cc422976e479c25010ac3ebfe8b1c08a70ac26470050c6a6f92f8ce984bb`; compatibility revision `e78e68a7448b13ff54668578e9b29ca8b59f4b6c`, archive SHA256 `3931cbb2e33af62364028ce06ac6e1e68301f53918e4b4a3952f3059df651d54`.
- 137 callback sources captured from the original registered test callbacks, including their original assertions; 149 calls include hooks and table-loop variants. Capture used diagnostic VM import proxies only to recover source construction, and is not a parser/assertion result. Every key has captured input.
- **149 primary public parser call records per archive**, plus87 companion public editing parses for the strict-source calls; normalized native results identical for all 137 callbacks. Strict root APIs are used for Class/ER/Sequence/Agentflow, and the public registered parser for other families, matching the reviewed source selection. Native errors retain their genuine properties. Candidate private imports, private WeakMaps and statement-text parsing were not used.
- **14 callbacks per archive** received targeted public SVG/ASCII/verify/serialize probes (24 sources per archive); successful retained SVGs were independently parsed as XML. This is not visual inspection or a geometry proof for all 137.
- Pinned real Mermaid 12.2 public acceptance probes cover original and serialized ER/Cynefin sources. ER `%`, backslash and empty names remain source-only/opaque; nonportable existing ER attributes are documented read-only extensions, with new typed attributes refused. This evidence does not claim all preserved exports are valid 12.2 rewrites.
- Radar nonempty probes prove 33 and64 ticks render; 65 and1,000,000 reject at the native64 bound. The imported32-clamp failure is not evidence of an unbounded loop.
- **Retraction:** an initial hypothesis blamed Agentflow error.line projection. The original blank-line test actually extracts a Jison sentence from `error.message`; genuine native error.line is6 and Trident rethrows that strict error. No projection repair is justified by this witness.
- No new adapter field loss or renderer-boundary fault attribution was established among the 137. This does not prove the absence of other adapter faults. No process lifecycle, concurrency or EverState claims were inferred from these parser callbacks. No new issues were created.

Historical native outputs are compressed JSON so the package remains small. [source-excerpts.json](source-excerpts.json) records source excerpts at both frozen revisions; line references in the ledger refer to compatibility revision e78 unless explicitly a Trident/original-corpus path. Full raw records preserve absolute historical stack paths only as evidence.

## Independent check and reproduction

```sh
python3 check-evidence.py
```

This verifies 137 unique exact keys against input captures and both native result sets, independent category/group totals,149 calls per archive, normalized result equality and manifest digests. It runs no parser or benchmark.

To repeat the bounded public native probes with local prepared archive manifests, decompress the snapshot inputs and set paths to manifests carrying the same pinned revisions/archive digests:

```sh
gzip -dc inputs137.json.gz > inputs137.json
export TRIDENT_FROZEN_PREPARED=/path/to/frozen-prepared.json
export TRIDENT_COMPAT_PREPARED=/path/to/compat-prepared.json
bun probe-native.ts
bun probe-surfaces.ts
```

Keep those two environment variables set for both commands. `TRIDENT_TRIAGE_DIR` may point to a scratch copy of this evidence directory. `probe-reference.ts` additionally uses `AGENTIC_SOURCE_ROOT` pointing to the compatibility checkout and its installed pinned12.2 devDependency. These are targeted diagnostic probes; they do not execute the Fidelity benchmark or alter production source. `capture-inputs.ts` re-extracts callbacks using Trident’s declared TypeScript dependency. Set `TRIDENT_UPSTREAM_ROOT` to a checkout of the historical corpus (default `/workspace/mermaid`), and decompress `exact137.json.gz` in `TRIDENT_TRIAGE_DIR` before running it. Use a scratch evidence directory to preserve the retained captures.
