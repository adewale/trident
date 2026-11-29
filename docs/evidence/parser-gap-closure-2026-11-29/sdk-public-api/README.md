# Installed SDK public APIs and unchanged output

SDK [PR #634](https://github.com/adewale/agentic-mermaid/pull/634) adds ordered Radar consumption observations and strict public Railroad parsing. The exact reviewed candidate is `a651db1b977fa48e5053cdb392d5f824c0f19eef`; its upstream base is `9069a4a54702e2a6e22d24f622bd7fc567eccaf2`. Both packed packages report version 0.5.7; the candidate is a source candidate, not a published release.

| Package | Archive SHA-256 |
|---|---|
| Base 9069 | `69334b2ab5c432658546a161d81e0a5e4017812b7c49439c49cac7b5710a5985` |
| Candidate a651 | `efd4e57c8f6f21c87f6597203f07eba5572eff2fd58c4bea0acc2223edb62fbf` |

## Public contract checks

[installed-public-api.json](installed-public-api.json) records the verified installed candidate's public root/core boundaries. Core `parseRailroad` agrees with all **24 actual root captures: 12 successes and 12 native refusals**, across IR, EBNF, ABNF and PEG. [packed-root.json.gz](packed-root.json.gz) retains those unchanged root replies/observations; only its machine-specific entry path is normalized to the public export.

Three root Radar controls preserve decoded duplicate/permuted/positional entries in authored order while the final keyed model stays first-value-wins. Root/core model equality is checked separately. Four misleading-header controls put another dialect's header inside YAML and a comment; both installed entries select the real native header. Core exposes no observer: every recorded root observation wraps a root parser from the same bundle.

The isolated [typed consumer](typed-consumer.ts.txt) passes TypeScript 5.9.3 against bare installed root/core package imports, including notation/body/entry types and two negative type controls. [validation.json](validation.json) records its command, exit status and scoped source-review disposition. The two reproduced review defects—the Trident Radar reader's shadowed variable and SDK auto-header selection inside hidden YAML—were repaired before the frozen candidate checks.

## No observed model or output change

One untimed pass over the **1,338 frozen reference-accepted documentation occurrences** produces the following exact base/candidate comparison, independently for SVG and plain ASCII:

| Format | Identical successful bytes | Identical refusal outcomes | Changed bytes/refusals or success losses |
|---|---:|---:|---:|
| SVG | 1,332 | 6 | 0 |
| Plain ASCII | 1,332 | 6 | 0 |

Each input is invoked once per format per package, for 5,352 calls total. The four previously reference-rejected occurrences remain excluded using the retained accepted population; no oracle or benchmark definition is changed. The six native refusals per format remain refusals, not successful outputs. No error-name-only change occurred.

[documentation-summary.json](documentation-summary.json) records package closure/root identities, population identity and options. The compressed [input identities](documentation-inputs.json.gz), [SVG outcomes](documentation-svg.json.gz) and [ASCII outcomes](documentation-ascii.json.gz) retain each exact occurrence/source hash and paired output/refusal hashes. No rendered corpus output is retained or scored by Trident here.

Ten additional representative controls cover duplicate/permuted/positional/multiple/empty/option Radar charts and all four headed Railroad grammars. All **30 paired model/SVG/ASCII comparisons** match; [representative-parity.json.gz](representative-parity.json.gz) retains sources and hashes. Native Maps/Sets/undefined are represented explicitly when hashing models.

These are public API/data and exact byte-parity checks. They are **not** a new Drawing Correctness collection, raster/PNG assessment, speed comparison, full test suite or final CI readiness claim. Exact bytes strongly constrain visible output for these inputs; they do not prove every possible source or host behaves identically. SDK PR CI status is tracked separately.

## Reproduce

Use Bun, prepared receipts for the exact archives above, and a Mermaid checkout containing documentation commit `370c4af57f43cb0bda05f4a9fe2d99c912ba16dd`. Each output directory must be fresh. The wrappers verify provided-artifact/installed-closure identity before public imports and reject a different candidate.

```sh
bun docs/evidence/parser-gap-closure-2026-11-29/sdk-public-api/probe-public-api.mjs \
  --candidate /path/to/candidate-prepared.json --out /path/to/new-api-output

bun docs/evidence/parser-gap-closure-2026-11-29/sdk-public-api/probe-controls.mjs \
  --base /path/to/base-prepared.json --candidate /path/to/candidate-prepared.json \
  --out /path/to/new-control-output

bun docs/evidence/parser-gap-closure-2026-11-29/sdk-public-api/probe-documentation.mjs \
  --base /path/to/base-prepared.json --candidate /path/to/candidate-prepared.json \
  --upstream /path/to/mermaid --out /path/to/new-documentation-output
```

The documentation wrapper reconstructs exact source bytes from the pinned Git tree and validates every retained source hash, rather than accepting edited documentation or recollecting a reference verdict. The portable `.mjs` wrappers preserve the exercised probe logic with configurable paths and frozen identity guards; packaging/`--help` checks did not rerun renderers.

For the type-only consumer, copy `typed-consumer.ts.txt` to a fresh consumer directory as `consumer.ts`, provide a `node_modules/agentic-mermaid` link/install pointing at the verified candidate, set `package.json` to `{"type":"module"}`, then run TypeScript with `--noEmit --module NodeNext --moduleResolution NodeNext --target ES2022 --lib ES2022,DOM --types node`. Do not execute the consumer: its intentional invalid-notation call is a negative compile control.

`SHA256SUMS` identifies these packaged bytes, excluding itself. Deterministic gzip uses `mtime=0`. No source SDK checkout or private package module is imported by the portable probes.
