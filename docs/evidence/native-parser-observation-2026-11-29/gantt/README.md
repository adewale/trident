# Gantt parser-observation binding

Twenty actual public SDK cases pass across the same verified frozen927 and locale78 archives as the sibling [parity proof](../public-root-parity/README.md). Each package covers all seven weekdays, exclusions, native defaults, later weekday writes and multiple exclusion directives.

The candidate's public root `withParserObservation` publishes typed parser mutations during `renderMermaidASCII(sameSource)`. The lazy operation must complete successfully before Trident reads those mutations. Terminal output and geometry are not used. Existing Gantt task/accessibility bindings remain intact; only weekday/excludes getters are added.

- [CONTRACT.md](CONTRACT.md) records ownership, validation and limits.
- [native-results.json](native-results.json) retains actual values, one-call laziness and archive/revision identities for all 20 cases.
- [probe.ts](probe.ts) contains the source cases and portable reproduction.

```sh
bun docs/evidence/native-parser-observation-2026-11-29/gantt/probe.ts \
  --frozen-prepared /path/to/frozen927-community-prepared.json \
  --candidate-prepared /path/to/locale78-community-prepared.json \
  --out /path/to/new-gantt-output
```

Use the exact retained archive hashes and revisions listed in the parity proof. Prepared receipts supply installed package/archive locations; the output directory must be fresh. No product source checkout or internal package module is imported. Failed native operations publish no usable partial trace and remain native faults; malformed trace/model agreement remains a Trident gap.
