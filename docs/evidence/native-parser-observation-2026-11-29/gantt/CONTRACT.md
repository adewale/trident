# Agentic Gantt calendar parser observations

Scope: bind seven weekday callbacks and one excludes callback previously described as known absences. The editing body's opaque calendar lines remain opaque; Trident does not parse them.

## Native boundary

The candidate's public `parseRegisteredMermaid` produces the Gantt editing body. Its public root `withParserObservation('gantt', observer, () => root.renderMermaidASCII(sameSource))` publishes the parser's typed `initialize`, `set:weekStart` and `appendExcludes` mutations. The operation must complete successfully before its observation object is returned. Trident consumes no terminal text, rendering geometry or internal package imports. This binding therefore uses a public parser-observation publication during a public rendering operation, rather than claiming those fields exist on the editing body.

The runtime owns the same-source closure, whole-operation success and native-fault audit. The view's lazy reader deliberately ignores the editing parser's ordinary (empty) `nativeParserObservation`. A missing reader retains the older unsupported observation; malformed reader data is a binding gap. A thrown lazy operation escapes unchanged so upstream `toThrow` cannot erase the owning runtime's fault evidence.

## View projection

The added module overrides only `getWeekday` and `getExcludes`; the registry merges it with existing task/date/title/accessibility bindings. Both getters share one lazy, memoized observation read and return fresh exclusion arrays.

Admission checks require the exact observation protocol, Gantt family, `renderMermaidASCII` operation, one native header/initializer in order, normalized monotonically ordered statement positions, and statement/mutation position agreement. All event families/units are checked. Weekdays come from the seven published enum values, and exclusion tokens must match the published typed weekday/weekends/weekdays/date shapes. Initial values are read from actual initializer fields, never supplied as invented defaults. Later writes override weekdays, and exclusion mutations append native token occurrences in order. Date tokens retain native raw strings; no extra date parser or syntax fallback is used.

The trace must account for all editing-body tasks with matching native ids, labels, tags, literal start/end values and ordered add/attach events. Typed dependency references are validated as reference lists; the view does not reconstruct or parse the editing body's as-written dependency expressions merely to strengthen the cross-check. Calendar input/source identity cannot be proven from the opaque editing field alone; that ownership stays at the runtime's same-source public operation closure.

## Evidence and limits

[Native results](native-results.json) retain 20 successful actual SDK cases: ten each for frozen927 and locale78. Inputs cover all seven weekdays, exclusion tokens, initializer defaults, repeated weekday writes and multiple exclusion directives. Every getter pair causes exactly one lazy observation call; the existing task getter is also checked. Exact source/archive identities are retained per row and summarized in the sibling [public-root parity proof](../public-root-parity/README.md), which separately verifies the same installed package closures.

The original focused run had three failing regressions before repair and 31 affected tests passing afterward, including the captured fixture and protocol/family/day/token/task/failure controls. Canonical typecheck, lint and diff checks passed. These are scoped local checks, not final-head CI or a full benchmark claim. The shared baseline logs are not duplicated here; the maintained regression cases are [fidelity-agentic-gantt-observation.test.ts](../../../../tests/fidelity-agentic-gantt-observation.test.ts) and its [native fixture](../../../../tests/fixtures/agentic-head-gantt-observation.json).

The portable [probe.ts](probe.ts) retains the original public SDK invocation/projection and source cases, with configurable prepared-file/output locations and retained artifact identity guards. It now also invokes the same provided-artifact closure verification used by the parity proof. No new native probe was needed to package this evidence. No Agentic implementation change or rendering output is part of the binding.
