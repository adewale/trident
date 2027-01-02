# Native Architecture iconText adapter repair

The exact0.6 public/production counterexample and three controls in the preceding
blocked checkpoint are now read directly: service.iconText is the actual optional
native string, including own undefined when unwritten. The named icon, title,
parent and per-service edges absence are unchanged. Only hooks.version0.6.0 binds
this reviewed encoding. Other schemas remain unmapped/gapped, not falsely absent;
null/numeric/object encodings are gaps. No source text parser, SDK modification,
registry admission or callback score change.

Two new consumed-getter/guard tests fail before the change (35pass2fail) and
pass afterward: `bun test tests/fidelity-schema-views.test.ts tests/fidelity-views-version-review.test.ts`37pass214assertions. Production replay of the same three
real inputs completed (`observations.json`): exactly the three viewIconText
results changed; all public/native values and other getters are JSON-identical
(`before-after.json`). Run `architecture-absence-probe.mjs` as documented in the
parent qualification-follow-up.md, choosing a fresh output directory.

The complete current replay uses the job's actual0.6 selector:

```sh
bun docs/evidence/basalt-am06-view-review-2026-12-21/reproduce.mjs \
  --trident /workspace/basalt-lanes/view-review \
  --prepared /workspace/basalt-tools/reference-A0/community-prepared.json \
  --reference /workspace/basalt-tools/mermaid-oracle \
  --out /workspace/basalt-tools/am06-after-icontext-native-review
```

It completed:1365public root/core pairs agree;1145attempts1115nativecarriers,
30refusals/errors,86selectedviews. All raw carriers and public model values are
unchanged from the preceding exact-selector capture; only the selected
registry:architecture view changes (retained own iconText:undefined). Compared to
base9069,16public and29carrier/getter records differ, including the4href view
records and1iconText view record added by these demonstrated adapter repairs.
Historical capture files are untouched. These probes are not full Fidelity.

Canonical `node node_modules/typescript/bin/tsc --noEmit` exited0; slot released.
Node syntax check and targeted `biome lint` passed; `git diff --check` passed.
`biome check` additionally requested formatting of many inherited compact fixture
lines in the existing test file; this check is retained as failed in
format-check.log and no unrelated file-wide reformat was applied. The repository
excludes MJS from its lint configuration; no MJS-lint pass is claimed.

Exact source/archive review remains blocked/pending the remaining independently
reviewed field/absence decisions. Original Fidelity callbacks and enumerations
were executed with old behavior; they are not requalified by this source change.
No registry row, functional campaign, score, B0 or G5 qualification was run.
