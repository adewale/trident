# Trident 0.5.0 release preparation

Status: **prepared for review, not tagged or published**. This preparation uses
the completed November campaign and its final adapter/evidence corrections;
it does not claim to measure releases available on the preparation date.

The [changelog](../CHANGELOG.md#unreleased) describes all work since 0.4.0.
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

Historical source candidates are not release blockers and supply no missing
public artifact. Release preparation does not publish a new Agentic version,
claim new renderer behavior, or rerun already qualified timings.

## Cutting the release

After the preparation PR is reviewed and all required checks pass:

1. Merge the preparation and verify the final commit on `main`.
2. Date the 0.5.0 changelog section and mark this preparation and its receipt
   published for that exact commit.
3. Tag the verified commit `v0.5.0` and publish GitHub release notes from the
   changelog, linking the current numeric evidence and retained Drawing archive.

Those publication steps remain the release action; this preparation creates no
public tag or release. The package manifest sets `private: true`; there is no npm publishing step. No new benchmark or runtime download is needed to regenerate
the report from its retained numeric inputs.
