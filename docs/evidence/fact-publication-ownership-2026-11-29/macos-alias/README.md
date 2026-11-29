# Race-fixture path aliases on macOS

The publication implementation is unchanged. This follow-up fixes the deterministic test driver so its hooks work when a temporary root is a filesystem alias. The root CI report named macOS job `141537878644`: five editor schedules did not inject and the mixed-generation peer was absent. Direct log retrieval through `gh` reached a signed-blob redirect that returned Forbidden; this evidence does not claim a direct read of that log or a native macOS test run.

The writer calls `realpathSync(root)`, while the old driver compared its hooks against paths built from the caller's alias. On macOS, `/var/...` temporary paths can resolve under `/private/var/...`. A directory symlink reproduces that path mismatch on Linux. The existing five editor schedules and mixed-generation schedule now also run through a symlink input root. Before fixing the driver, those exact six replays fail while the eleven ordinary schedules pass: [red log](red.log), **11 pass/6 fail, 88 assertions**, exit1.

The [driver](../../../../tests/fixtures/results-snapshot-race-driver.mjs) now canonicalizes physical hook/action/observation paths but passes the **original input alias** into the real writer and checker, including retries. The [tests](../../../../tests/results-snapshot-concurrency.test.ts) retain `injected=true`, actual editor actions, zero generator accesses to prose, save/deletion preservation, retry and competing-owner assertions. No modes, assertions or platforms are skipped. The existing ownership-alias test remains. This fixes test placement without changing the publication ownership contract or original `NoLostEdit` invariant/model.

[Green log](green.log): **37 pass/0 fail, 291 assertions** across the concurrency, published-facts and league-report suites. [Typecheck](typecheck.log) and [lint](lint.log) pass. A new macOS CI run remains the direct platform confirmation. No benchmark, production source, model, score or definition changed.

The original 31-test green run did **not** use this revised driver. Its exact original manifest is retained as [original-publication-witness.json](original-publication-witness.json), and all six original source hashes match committed Trident `925f583eeee830565c1dc2310697f5a8f7a52233`. The parent [manifest](../manifest.json) keeps those original hashes under `historicalSourceWitnesses`, updates `sourceSha256` to the current test sources, and labels the current 37-test witness separately. Original logs/models/JSON/counterexamples in the parent directory are unchanged. Only presentation trailing whitespace was removed from copied text logs.

```sh
bun test tests/results-snapshot-concurrency.test.ts tests/published-facts.test.ts tests/three-benchmark-report.test.ts
bun commands.ts typecheck
bun commands.ts lint
```
