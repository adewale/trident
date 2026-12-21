# Basalt baseline lane

Worktree `/workspace/basalt-lanes/baseline`, branch `basalt/baseline`, Trident base `781662e`. Owner contract: AM `docs/project/basalt-backend-plan.md` §5.1. Only this lane edits Trident.

- 2026-12-21T10:42Z — checkpoint pending: Mermaid 13 has a separate npm release-line identity, major-constrained version resolution, unchanged oracle admission, and public ASCII binding. Passed: `bun test tests/benchmark-versions.test.ts` (15); targeted Biome lint; direct Node `mermaid@13.0.0` render `{format:'ascii'}` returned text and dimensions. Full TypeScript typecheck passed. Six affected terminal-worker tests pass outside sandbox (sandbox Bun.spawn loses child stdout, reproduced with node -e). Baseline G5/G7 not run. Next: per-input timing/common-success summary, persistent Node SVG and A/A; then a quiet-machine campaign. Runtime: prepend `/workspace/basalt-tools/node_modules/@oven/bun-linux-x64/bin` to PATH. Dependencies installed from lockfile into this worktree.
