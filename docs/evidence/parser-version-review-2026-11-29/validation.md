# Validation notes

`bun commands.ts test:ci`: **1,296 passed, two skipped, zero failed**, across 159 files. The skipped scenarios are the optional pinned-Vitest integration checks. The new external-cache integration was also run separately against the actual runner and passed. Typecheck, lint and `git diff --check` pass.

Both Flutter 0.5.0 targets passed the production PNG admission controls and a public render smoke. The actual original Frankenmermaid pie file changes from 14 loader-blocked callbacks to 11 passes and three ordinary result failures after the cache-root fix.

The existing optional Vitest lifecycle scenario in `tests/fidelity-environments.test.ts` still fails its expectation that a caught `saveConfigFromInitialize` call records a host-configuration gap. The pre-change configuration reproduces the same failure. Its target has no package root, so the root-allow change does not affect it. Its audit records no candidate operation, which remains unassessed; no candidate benchmark callback receives pass credit without an operation audit.

CI output: [log](validation-ci.log). Existing optional failure: [baseline log](validation-preexisting-lifecycle.log). New cache regression: [passing log](validation-cache-loading.log).
