# Fresh original-AM Fidelity panel

This is a separate functional control/original-AM panel after exact native-view
review, not a Basalt candidate, timing comparison or replacement for the
[historical six-row run](README.md#fidelity-retained-execution-incomplete-semantic-coverage).
The SDK archive is unchanged. Historical blocked results remain intact.

The clean immutable collector was Trident
`dbf2015f0523686928b0a1823314511774083748`. The original AM source is
`9dd3e47360a3a96c0c10aabb943b342bb650a5bb`, package 0.6.0, archive SHA-256
`465da08702279d5f5812cbd74cf5edf32abc67f9437cecedd450638d4ea377e1`.
Its installed closure is
`700ad8f622464690a140aadabcdd265ee3334d0bc4311a16b9dd37d699eb08ac`.
The [admission decision](../../docs/evidence/basalt-am06-view-review-2026-12-21/admission/README.md)
records the native href/icon-text repairs and explicit remaining adapter gaps.

Both targets selected all 352 pinned original test files and retain 7,364
callback rows, including 18 upstream skips. All 352 environments per target
were observed as jsdom; none were unobserved. Two file workers were used.
Implementation renderers/tests/builds were paused; source edits and commits
continued outside the frozen inputs. No comparative timing is inferred.

| Scored callback outcomes | Passed | Failed | Unsupported | Trident blocked |
|---|---:|---:|---:|---:|
| Mermaid 12.3 control | 4,844 | 0 | 0 | 0 |
| Original AM 0.6 archive | 3,024 | 137 | 597 | 1,086 |

These are the retained Fidelity reductions, not native Vitest pass counts.
The additional 2,502 reference-qualified rows are inventory-qualified rather
than scored. Whole callback counts are retained in the raw result. The 137
failures concern the original SDK, before Basalt implementation; they are not
new failures of the branch's rendering work. Unsupported and blocked rows
are not passes. Complete semantic coverage and B0/G5 qualification are not
established by this partial panel.

AM retains exactly the same 20 native import-gap/empty-suite file records as
the historical run, with their original reasons. They are recorded as blocked,
not silently dropped or treated as successful execution. The control has no
missing-file records. Neither target has a runner-error file. Final input,
artifact and control-module identity audits pass at control identity
`3e95692f680f4a489d105f1d04bcf3b4bee508ca72c8aa8f987429812045ce5b`.

The run was observed active at 14:56 UTC and complete at 15:07 UTC on
21 December 2026. Its first CLI startup stopped before collection because
the global oracle directory was unset. The active command used the existing
`MERMAID_REFERENCE_DIR=/workspace/basalt-tools/mermaid-oracle`, the same verified
directory passed through `--reference`; validation gates were unchanged.
The first read-only final audit hit the known sandbox Node child-stdout EOF;
the identical audit passed with scoped escalation. Both initial failures are
retained. No reader rescore or historical-control relabelling was performed.

- [Full result](fidelity-am06-reviewed.json.gz), standard gzip JSON.
- [Raw captures](fidelity-am06-reviewed-captures.tar.gz): all jobs, Vitest/API/
  environment records, control receipt, collector/startup logs, preflight and
  audit files. All 19 members were read back and checked against their inputs.
- [Retention manifest](fidelity-am06-reviewed-retention.json), with individual
  raw member sizes and hashes; [artifact hashes](fidelity-am06-reviewed-SHA256SUMS).
- [Final audit](fidelity-am06-reviewed-final-audit.jsonl).

The new two-row control identity stays separate from the historical peer panel.
The known adapter gaps remain explicit; this result does not admit other AM
source revisions or archives and does not establish a family cutover or speedup.
