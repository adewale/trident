# Native href projection repair — archive admission still blocked

This repairs the [observed adapter counterexample](../README.md#concrete-admission-blocker).
It does not admit any archive, reclassify original callbacks or change the SDK.
The first blocked review observations remain unchanged in the parent directory.

The actual AM 0.6 schema's optional `node.href` is now read directly as
`vertex.link`. A string remains that string; an unwritten field remains
undefined. A malformed native encoding is a Trident gap. This is field binding,
not source parsing or URL reconstruction. It does not synthesize a target,
tooltip, callback or DOM identity. The same shared helper's other projects keep
their existing behavior.

The confirmed 0.6 schema is explicitly selected by the existing job version.
Other AM schema versions leave `link` unmapped rather than asserting that their
graphs never keep click links. A new-schema capture does not prove an old or
future schema's optional-field semantics. Version metadata alone cannot admit
packed bytes: the unchanged reviewed-version registry still rejects the exact
original 0.6 archive, as [archive-guard.log](archive-guard.log) records.

## Evidence

Two focused new tests failed before the repair because the real href was
incorrectly unsupported and other versions repeated that false absence. After
repair, existing schema/version tests plus the new controls pass: **35 tests,
181 assertions**. [red.log](red.log) and [green.log](green.log) retain both outcomes.
The regression uses trimmed actual native fields from the retained exact
archive; malformed/other-version cases are explicit soundness controls.

The same production reproducer was run into a fresh output directory:

```sh
bun docs/evidence/basalt-am06-view-review-2026-12-21/absence-probe.mjs \
  "$PWD" /workspace/basalt-tools/reference-A0/community-prepared.json \
  /workspace/basalt-tools/mermaid-oracle /workspace/basalt-tools/am06-href-fix
```

[observations.json](observations.json) and [production-green.log](production-green.log)
show the safe URL returned and unwritten URL undefined. Target remains a gap,
tooltip remains unsupported, and callback/unsafe/tooltip-target sources still
produce no usable native semantic carrier. The [before/after comparison](production-comparison.json)
checks all five probes: only the two `viewLink` outcomes changed. Public/native
models, artifact identity and all negative-control observations are unchanged.

Targeted TypeScript-test lint, JSON lint and diff checks passed. Repository
Biome excludes `.mjs`; no script/source-MJS lint pass is claimed. Canonical
Trident TypeScript result is recorded in the lane STATUS after completion.
No timing collector, fresh Fidelity callback collection, score reduction,
registry admission or G5 qualification is part of this repair.

A changed view is not a registry-only trust repair. Qualification of the
original raw records still requires independent review of actual consumed
fields and affected assertions, including possible structural enumeration;
no affected callback count is inferred from this small probe population.
