# Latias Merman native Gantt output — 29 November 2026

Two historical Gantt admission losses were checked directly with the frozen 0.10.0 and 0.11.0 native release CLIs, bypassing Trident's adapter. Each command used stdin and exactly the arguments recorded in both campaign catalogs:

```sh
merman-cli render - --format unicode --ascii-color plain --ascii-max-width 120 --output - < input-1.mmd
```

No timing was recorded. Both versions returned exit code 0 with empty stderr for both inputs. Sources come from the original documentation commit `370c4af57f43cb0bda05f4a9fe2d99c912ba16dd`.

| Documentation occurrence | Native 0.10.0 | Native 0.11.0 |
|---|---|---|
| `docs/config/accessibility.md:222` | 884-character task/date records | 3,876-character timeline with bars and records |
| `docs/syntax/gantt.md:25` | 760-character task/date records | 3,792-character timeline with bars and records |

The newer release draws an actual Unicode Gantt timeline. Its records appendix includes lines beginning `gantt links`, `gantt clickEvents` and `gantt details`. Applying the pre-fix Trident admission functions to the exact native stdout yields `fallback render: source header shown: gantt`. The same outputs restricted diagnostically to their chart prefix before `Gantt records` pass admission. The rejection therefore demonstrates a detector false positive on these two chart-plus-records outputs, not a native refusal or proof of lost Gantt rendering.

The campaign's 30 Gantt admission losses remain historical observations; these two probes do not independently diagnose all 30, prove their geometry correct, or revise any campaign count. A generic terminal observer correction now checks complete header lines/framed cells; native-output regressions and existing fallback controls pass. Common-method recollection is reported separately; this dated evidence does not revise historical counts. The older admitted records also do not establish a previously correct geometric chart.

[comparison.json](comparison.json) records exact args, release revisions, binary/archive hashes, input sources, complete native stdout/stderr and exit codes. Four `outputFile` values name the retained terminal outputs. [admission-diagnostics.json](admission-diagnostics.json) retains the exact current Trident admission reasons and chart-prefix diagnostic. [inputs.json](inputs.json) and the two `.mmd` files retain source bytes and SHA-256 identities.

| Version | Source revision | Native binary SHA-256 | Published archive SHA-256 |
|---|---|---|---|
| 0.10.0 | `e0e75bcab2fa8e39dd7a09465b7f2e035eda82ef` | `81fd2d67c8d4a43bff71384435f31852a7d696b9ddb2c2641095e3a59cd6a751` | `f0273090f6c0973793139365bbe496035d1e89cd5bd514663ceaffb3d4f00926` |
| 0.11.0 | `2ce0fa4589f13c6c80c4e0be9d3292eedfbc4471` | `f81c7c144c9280772509b9d49d8af913807db8322ee226224b5df22531e7b2e1` | `cb51eae6818fb1e6f14ef469ea0b2a67b560c345bf3065513d24f640fa3334b2` |
