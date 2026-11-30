# Treeview and Railroad public observation contracts

The existing public package-root `withParserObservation` supplies data that the editing bodies alone discard. Both reviewed Agentic 0.5.7 archives were probed on unchanged inputs. The [targeted pinned-runner verification](../targeted-callbacks/extended-verification.json) passes all four Treeview box/indent callbacks and all four Railroad IR AST callbacks on both artifacts.

| Artifact | Source revision | Archive SHA256 |
| --- | --- | --- |
| frozen927 | `927b907d79325d8db5b6b892f51fd7b3fd7c94d6` | `98a0cc422976e479c25010ac3ebfe8b1c08a70ac26470050c6a6f92f8ce984bb` |
| locale78 | `e78e68a7448b13ff54668578e9b29ca8b59f4b6c` | `3931cbb2e33af62364028ce06ac6e1e68301f53918e4b4a3952f3059df651d54` |

## Native boundaries

Treeview emits a classified `statement/node` **after its own box-prefix preprocessing**, followed by an `add-node` snapshot. The emitted text is exactly the native `raw` value whose consumed indentation is `raw.length - raw.trimStart().length`. The binding decodes that scalar, after checking normalized units/lines, statement/mutation pairing, exact native node snapshots and complete ordered identity coverage. It does not parse authored source, recognize box glyph grammar or infer whitespace from depth. Malformed or incomplete streams remain gaps; missing observation support preserves the earlier guarded source-position fallback.

Producer: [Treeview parser at 927b907d](https://github.com/adewale/agentic-mermaid/blob/927b907d79325d8db5b6b892f51fd7b3fd7c94d6/src/treeview/parser.ts). Public observation contract: [parser-observation.ts](https://github.com/adewale/agentic-mermaid/blob/927b907d79325d8db5b6b892f51fd7b3fd7c94d6/src/shared/parser-observation.ts), exported by the package root. Node statement text retains normalized widths even though source maps retain physical box-prefix columns.

Railroad emits exact native grammar AST values through `append-rule`, before `toRules` collapses singleton sequences/choices into the common body. The binding matches classified statement ranges and append records, then checks ordered `add-rule` indices and exact correspondence to the returned native rules. It returns the native grammar snapshots directly, preserving singleton wrappers, quantifier types and special expressions. No grammar is reconstructed from normalized expressions. This projection is scoped to the reviewed IR AST; other notation ASTs are not silently interpreted as IR.

Producer: [Railroad common parser](https://github.com/adewale/agentic-mermaid/blob/927b907d79325d8db5b6b892f51fd7b3fd7c94d6/src/railroad/common.ts). Partial parses that emit a valid prefix but return an opaque body, mixed carriers and incomplete associations stay gaps.

## Retained evidence and reproduction

- [native-contract-summary.json](native-contract-summary.json): native identity/width proof, four box/indent pairs and headerless limits for both archives.
- [repository-references.json](repository-references.json): hashes of the already-retained helper, test and native fixture bytes. Fixtures are referenced, not duplicated here: [Treeview captures](../../../../tests/fixtures/agentic-head-treeview-observation.json), [Railroad captures](../../../../tests/fixtures/agentic-head-railroad-observation.json).
- [headerless-public-replies.json.gz](headerless-public-replies.json.gz): exact public replies on the four original headerless Railroad fragments. Both archives return preserved/unknown and emit zero Railroad events. No public strict family-specific parser or native syntax exception is established; these four remain unassessed.
- [reproduce-public-observation.ts](reproduce-public-observation.ts): verifies a prepared artifact, resolves only its declared public root export and calls the published observer/parser on an exact input file. From the repository root: `bun docs/evidence/native-parser-observation-2026-11-29/tree-railroad/reproduce-public-observation.ts "$FROZEN_PREPARED" treeview exact-input.mmd`. Use `railroad` for the IR or headerless probes. The exact inputs are retained in the referenced fixtures/captures; no header should be added or input rewritten.

The regression evidence is twelve Treeview groups and eight Railroad groups failing against the prior adapter, then passing with the guarded projections. Negative controls cover association corruption, missing units/identities, duplicated events, partial parse completion and inaccessible authored source. Actual original callback qualification, control context and broader nonpasses are recorded in the sibling targeted evidence. No SDK/product change or timing collection was made for these bindings. Reproduction scripts were packaged without rerunning probes or collections during evidence preparation.

`SHA256SUMS` hashes the packaged bytes in this directory, excluding the checksum file itself.
