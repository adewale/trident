# Trident 0.5.0

[Released 2 January 2027](https://github.com/adewale/trident/releases/tag/v0.5.0) · [Tagged source](https://github.com/adewale/trident/tree/v0.5.0)

Trident now supports local Siren archives and a separate Mermaid 13 comparison.
The [visibility replay](drawing-visibility.md) checks retained SVGs for covered
or missing ink without changing the original scores. The [Basalt baseline](../results/basalt/README.md)
and [Agentic 0.6.0 review](evidence/basalt-am06-view-review-2026-12-21/admission/README.md)
document candidate behavior separately from the public rankings.

The rankings use the completed 29–30 November 2026 campaign.

The [changelog](../CHANGELOG.md#050--2-january-2027) describes all work since 0.4.0.
[Current tables](../RESULTS.md), [generated facts](current-benchmark-facts.md),
[collection notes](../results/release/README.md) and the
[receipt](../results/release/collection.json) share the same public-artifact baseline.
The benchmark definitions remain frozen.

- Eight newer parser releases and locked Flutter/core 0.5.0 are qualified.
- Current leagues use published Agentic 0.5.6 in every benchmark. Unmodified
  upstream HEAD is a separate source comparison. Local compatibility and closed
  #634 experiments remain historical and cannot improve a release score.
- The full 153-run timing baseline and 4,445 Drawing observations retain their
  original measurement dates. Source obligations are replayed from those actual
  drawings without producer renders or label-score changes. Historical manual
  reviews keep their original artifact/capture scope. Fidelity uses its complete
  source-bound control.
- Managed-output cleanup, process/cache ownership and prose-publication races
  are repaired. The generator creates output directories explicitly and takes
  its catalog from the same fixed root as its current numeric inputs.

## Remaining limits

Unassessed callbacks and drawings stay explicit, including seven released-Agentic
Fidelity callbacks and the 36 separately reported upstream comparisons. The
137 source-HEAD failures keep their original scores; diagnostic wording and
contract differences are not silently excluded. Native PNG's OCR proof remains
weaker than SVG proof. Missing private parser access stays n/a. See the current
[unassessed list](fidelity-unassessed.md) and [methods](benchmark-results-details.md).

## Reproduce the report

Run `bun install --frozen-lockfile` followed by `bun commands.ts results:snapshot --check`
from the tagged checkout. This checks the retained results without running a new campaign.
The [Drawing archive](../results/release/captures/drawing-capture-2026-11-29.tar.gz)
and [obligation evidence](../results/release/evidence/drawing-obligations.json.gz)
are covered by the collection receipt.
