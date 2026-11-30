# Released 0.5.6 class-style binding

The released SDK has no public strict `parseClassDiagram` export. Its original core editing body remains the primary model. A lazy call to the existing root `withParserObservation('class', observer, () => renderMermaidASCII(source))` supplies the renderer parser's own ordered snapshots only when assigned-definition styles are requested. Renderer text/geometry is not interpreted, and neither source grammar nor private imports supply fields.

The binding checks native class identities/population, generic identity, final membership, inline styles, definitions and statement/mutation correspondence. Missing or inconsistent observations remain gaps. A `cssClass` fast path omits assignment mutations, so final editing membership is usable only when native statement kinds prove all membership changes precede every definition. Ambiguous interleaving/repeated merged styles fail closed. Other class fields/plain styles do not invoke rendering, and renderer faults escape without publishing partial data. HEAD's strict-parser binding retains its full native-model checks.

## Actual original callbacks

Both formerly unassessed released callbacks are now assessed; one exposes a real difference from HEAD:

| Pinned file / expanded ordinal | Released native styles | Actual status |
|---|---|---|
| `packages/mermaid/src/diagrams/class/classDiagram-styles.spec.js`, **8** | `fill:#f9f`, `stroke:#333`, `stroke-width:6px` | passed |
| Same file, **9** | `stroke:#333`, `stroke-width:6px` | assertion failure: missing pink fill |

Version 0.5.6 replaces `pink` with `bold` before the definitions are read. The renderer and editing body agree on that native membership. Trident does not invent the obsolete pink assignment to pass the original assertion. HEAD's append behavior remains a genuine implementation difference.

The original full style file ran through the real runtime/lazy carrier: **reference 10 passed; released candidate 9 passed, one assertion failure, zero unsupported and zero binding gaps**. The control is `d6bbcec309497611a9283f74f1d3dc3d79c75bf908a6dc936b525a4a29061848`, at Mermaid source pin `2086904e76c692331e34a45d7cc3bc30860d040e`. This one-file qualification is not a full-cohort score.

## Evidence and reproduction

- [summary.json](summary.json): exact ordinal 8/9 records, artifact identity, check counts and digests.
- [Native public captures](native-captures.json.gz): nine paired core editing bodies/root renderer observation streams. [Unit fixture](../../../../tests/fixtures/agentic-stable-class-observation-models.json) and [owning tests](../../../../tests/fidelity-agentic-stable-class-observation.test.ts) retain the same behavior and negative controls.
- [Original pinned results](pinned-results.json.gz) and [collector log](pinned.log): immutable raw result; local paths in stack/environment records are historical observations, not dependencies.
- [Native lazy-call smoke](smoke.json): actual public SDK calls through the style view.
- [Red](red.log): five new boundary tests fail before implementation. [Green](green-final.log): **78 focused tests / 446 assertions pass** across seven files; [runtime-entry subset](green-runtime-entry.log): 17 pass. [Typecheck](typecheck-final.log) and [lint](lint-final.log) pass. No full suite or timing campaign was run.

[reproduce.sh](reproduce.sh) reruns only the one original pinned style file using externally supplied checkouts, matching runtime/reference and the retained released prepared artifact. [verify.py](verify.py) checks its exact control/artifact/callback outcomes; one native assertion failure is expected evidence, not a collector failure. Compressed files use `mtime=0`; [SHA256SUMS](SHA256SUMS) identifies the packaged bytes. A separate combined-candidate collection determines final league metrics.
