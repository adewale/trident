# Partial StateDoc observation contract

## Observable promise and producer

A composite's `.doc` exposes only an ordered document that the candidate's published parser observations establish. Explicit declarations retain their native identity and known description; transitions remain single document entries rather than expanding their implicitly created endpoint nodes into extra declarations. Branch nesting and native inline endpoint classes remain attached to the statement that produced them. Missing occurrence identity or ambiguous fields remain gaps.

The actual producers are the identified package root's `parseRegisteredMermaid` body and its successful public `renderMermaidASCII` operation under `withParserObservation('state', ...)`. The former is a correspondence witness; it is not used to recover an occurrence its arrays coalesced. The latter publishes native consumption boundaries and structured mutation values. No candidate private parser import, source WeakMap, terminal text or layout geometry is read.

The runtime owns the same-source closure, completion before publication and native-fault audit. The view owns document projection and validation. `raw.readNativeParserObservation()` is lazy and returns the carrier only after the entire native public operation succeeds. A native throw escapes through the existing runtime fault boundary; an upstream `toThrow` cannot turn that failure into usable partial data.

## Consumers and state transitions

[`views/state.mjs`](../../../../unified/mermaid-fidelity/views/state.mjs) installs a lazy composite `doc` getter. Ordinary State ids/getters retain their existing bindings and do not start a render. On the first document read, [`state-observation.mjs`](../../../../unified/mermaid-fidelity/state-observation.mjs) validates the carrier, consumes the native stream and caches the resulting document map for that parsed source.

The helper walks native header/statement boundaries and structured values through these states:

1. Root scope, with the public typed body indexed by unique identities and parent/transition scopes.
2. `open-group`: enter the matching unique composite; validate its parent, label and authored declaration boundary witness.
3. Declaration or `add-edge` statement: append one attributable document record. Native `add-node`/`add-member` events accompanying an edge describe its endpoints, not additional declaration statements. Inline `assign-class` values stay with the corresponding endpoint in that same observed statement.
4. `close-group`: require balanced identity/parent, native member/child coverage and complete transition correspondence; publish the branch and attach it to its parent document.
5. Known post-parse ownership resolution: validate final group/member ownership against the returned body. No further statements are accepted after this phase.

Admission requires the State family, exact observation protocol, `renderMermaidASCII` operation, normalized ordered statement positions, supported mutation shapes, unique state/group identities and complete branch/transition coverage. Structured node labels, endpoint identities, transition labels and class values must agree with their public body witnesses. State/pseudostate ids are read or translated under the documented target protocol; no source substring is recognized as a declaration or endpoint.

## Distinctions preserved

- Explicit declaration versus an endpoint node created while parsing a transition.
- Root versus nested document ownership and statement interleaving.
- Native class assignment on a particular transition endpoint versus classes accumulated globally on a state.
- Known identity/list position versus unknown description presence.
- Candidate operation failure versus incomplete or unreviewed observer data.

The helper never reads arbitrary `statement.text`. Its tests replace text properties with throwing getters while retaining successful known-field projection.

## Refusal and limits

A consumed statement with no attributable structured value—including a duplicate bare declaration—cannot supply an exact document. Reopened/ambiguous groups, repeated-label updates, unknown mutations, unsupported regions/notes or malformed, incomplete and mismatched carriers remain binding gaps. The native editing parser's opaque result is never promoted by a successful rendering operation.

Equal-id display labels do not prove bare versus same-text alias intent. Their description stays an enumerable throwing getter, so known ids are usable while whole-record reads cannot silently treat the unknown field as absent. Missing transition-description presence is likewise not converted into an invented authored value. No universal StateDoc or duplicate-declaration recovery is claimed.

The duplicate A/B counterexample in [duplicate-limit.json](duplicate-limit.json) is retained as a limit after the earlier blanket absence reason was retracted for the seven demonstrated reads. It is a real information loss in the published structured data, not a reason to discard the positive fields that are available.

## Verification scope

Seven original assertion paths passed on each of the two actual SDK captures through the audit-only prototype. Production tests then demonstrated red→green at the owning view boundary: seven regressions failed before the binding; 44 focused tests passed afterward, including nesting, interleaving, laziness, actual ambiguity controls, malformed/model-mismatched observations and native operation failure. Full local typecheck and configured lint plus Node syntax checks passed before source freeze.

This evidence covers the recorded artifacts and declared fields. It is not final-head CI, whole-program formal verification or a published benchmark outcome. The benchmark coordinator owns combined source freeze and actual callback recollection.
