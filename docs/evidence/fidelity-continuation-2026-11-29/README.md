# Fidelity continuation results

These are fresh Fidelity results from worker commit
`ca2942b4ac987af0042f0b2de283e6751b595c17`, control
`b744748826487f2063fa68163c9d61e4c6d3ef3ea5e51f2f8c7d0ae676dd793f`,
and pinned Mermaid source `2086904e76c692331e34a45d7cc3bc30860d040e`.
All three variants use exactly the same **3,327 scored callback keys** as the
previous completed campaign. File plus expanded ordinal identifies a callback;
duplicate titles are never joined. The ordered key digest is
`74aa5d6f1373635c053228b184245004444c55b5193fd6a5b8317deca28b0f8d`.

| Agentic artifact | Pass | Fail | Verified refusal | Confirmed absence | Unassessed |
|---|---:|---:|---:|---:|---:|
| Frozen upstream `927b907` | 2,956 | 137 | 116 | 111 | 7 |
| Local compatibility `e78e68a` | 2,956 | 137 | 116 | 111 | 7 |
| Released 0.5.6 | 2,335 | 109 | 708 | 166 | 9 |

Compared with the completed `71fe438` campaign under its original reviews,
frozen HEAD and compatibility each gain **39 passes**, and stable gains **26**.
No previously passing callback is lost in any of these same-artifact comparisons.
Under the current observer, stable to HEAD gains **621 passes with no lost
stable passes**. HEAD and compatibility have identical callback classifications.
These gains reflect corrected observation/binding coverage on unchanged artifacts.

Of the original 180 unassessed HEAD callbacks, **138 pass, five fail, 33 have
confirmed absences, and four remain unassessed**. The original 84 binding gaps
are **80 passes and four failures**. Complete per-key transitions, previous-data
reassessment under the current reviews, and every pass-loss list are retained in
`fidelity-analysis.json.gz` and `original-180.json.gz`.

HEAD's seven unknowns are three Radar keyed-entry cases and four headerless
Railroad fragments. Native Radar events distinguish keyed syntax but omit
duplicate keyed occurrences; the narrower reason remains unconfirmed. The
fragments return preserved bodies and lack a verified diagram classification;
no exception is fabricated to satisfy their expected rejection. Stable adds
two class-style unknowns: its direct Class parser export is unavailable, while
its public renderer trace disproves the old blanket missing-order claim. This
parse binding still lacks the complete required style projection. All unknown
callback keys and reasons appear in `remaining-unassessed.json.gz`.

## Coverage and provenance

The main collection contains **24 applicable projects including Mermaid's
reference**, plus three explicitly not-applicable projects whose parsers are
private: Grok, Loom and MermaidText. Two additional Agentic artifact runs give
**26 vector rows** covering the same 27-project catalogue. All execution blockers
are empty. Raw counts that include unscored callbacks are not presented as scores.

The full analysis verifies the reordered Agentic-first preparation file equals
the original preparation by project identity, with only list order changed. It
also checks the three actual Agentic job receipts against frozen version,
revision, module/closure digest and candidate archive or registry integrity.
Each recorded observation entry must be the package's declared public root
export and match the digest retained in its actual job. Execution summaries and
source/review/input digests are retained with the results.

Documentation timings and Drawing were **not recollected** in this continuation.
The retained **174 timed passes**, 1,338 accepted documentation inputs, and
4,445 Drawing observations (127 cases across 35 lanes) belong to the completed
`71fe438882b4c0ff9609486b24ca14117f79f50f` campaign. The full analysis labels that
provenance separately from the fresh Fidelity control.
The [retained rendering boundary proof](retained-rendering-boundaries.json)
records 12 byte-identical invocation, admission and Drawing source files, the
unchanged SDK artifacts, and the acquisition/publication changes outside clocks.

## Recounting the scores

`scored-callback-vectors.json.gz` contains one shared callback table and a vector
for every measured row. Each vector position retains raw status, independently
classified disposition, reason/unsupported-verdict references, provenance kind,
calls/rejections and refused-source digests. It includes the current oracle
verdicts needed for those digests, all seven review digests and compact actual
job-target identities. Explicit scope masks preserve denominators if scopes
ever differ; these final scopes are identical. Source text and full unscored
Vitest/native audit dumps are not duplicated here.

From the repository root, run:

```sh
python3 docs/evidence/fidelity-continuation-2026-11-29/recount.py docs/evidence/fidelity-continuation-2026-11-29
```

The standard-library script verifies compressed/uncompressed digests, source-key
hashes, the seven adjacent review files and retained oracle verdicts. It then
independently classifies every vector from raw provenance and reviews, including
scoped disproof precedence, and recounts all 86,502 positions across 26 rows.
The recorded independent result is `recount-result.json`. It launches no parser or
renderer. `offline-reducer.ts.gz` preserves the complete workspace reduction
program; its archived input paths identify this campaign's retained workspace.

`manifest.json` identifies every packaged file. Gzip timestamps are zeroed.
The [public native observation evidence](../native-parser-observation-2026-11-29/README.md)
contains the source-backed retractions and their remaining limits.
