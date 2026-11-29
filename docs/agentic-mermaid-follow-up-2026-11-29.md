# Agentic Mermaid and Trident follow-up — 29 November 2026

The follow-up repairs Trident's missing native bindings and the ten review findings, adds local Agentic compatibility fixes, and distinguishes genuine native differences from observer mistakes. **Final Fidelity results and timing are pending.** Intermediate Fidelity reductions are diagnostic evidence: a late native Treeview source-map check disproved eight claimed absences, requiring corrected bindings and a fresh collection closure. No aggregate from those superseded runs is presented as final.

The [earlier release-versus-HEAD report](agentic-mermaid-head-2026-11-29.md) and [implementation evolution article](implementation-evolution-2026-11-29.md) retain the frozen baseline. Their 180 unassessed callbacks, including 84 missing bindings, describe the original measurement rather than the outcome of this follow-up.

## Three distinct Agentic artifacts

| Artifact | Identity | Status |
|---|---|---|
| Published release | `agentic-mermaid@0.5.6` | Released baseline; remeasure under the final harness/control. |
| Frozen upstream HEAD | `927b907d79325d8db5b6b892f51fd7b3fd7c94d6`, package 0.5.7; archive SHA-256 `98a0cc422976e479c25010ac3ebfe8b1c08a70ac26470050c6a6f92f8ce984bb` | The original HEAD comparison artifact. |
| Local compatibility branch | `e78e68a7448b13ff54668578e9b29ca8b59f4b6c`, package 0.5.7; archive SHA-256 `3931cbb2e33af62364028ce06ac6e1e68301f53918e4b4a3952f3059df651d54` | Local implementation, **not published upstream HEAD or a new release**. |

The local branch reads Gantt `excludes weekdays` using the configured weekend, preserves finite Journey scores such as 6/7 through parsing and rendering, and projects a restricted inert subset of `themeCSS` paint onto local SVG marks. It does not globally enable raw CSS. Security controls continue to reject unsupported selectors, active content and external references. Standard build/package receipts and paired native probes are [retained separately](evidence/agentic-head-follow-up-2026-11-29/README.md).

## The ten review findings

| Finding | Correction |
|---|---|
| 1. Nested sequence statements disappeared | Interleave native branch statements recursively at their recorded positions; retain notes and nested fragments. Ambiguous opaque statements stay explicit rather than silently vanishing. |
| 2. Wrong Franken central vocabulary | Read actual `source` / `target` / `both` metadata. |
| 3. Sequence lifecycle statements blocked messages | Create/destroy contribute no message-list entry; native lifecycle information remains available through its proper interface. |
| 4. Missing central markers/activation | Preserve target/both activation and ordered central-marker entries. Real activation ranges remain unsupported where authored placement is not retained. |
| 5. Mermaid ASCII pins disagreed | Align the default release pin with measured 1.6.2 at `e7a2d2f81cdb71e7db47db63f8317dd2aba86284`. |
| 6. Authored note wrap was called absent | Preserve native boolean wrap; attach an absence reason only when unrecorded. |
| 7. Parser sharing depended on prepared peers | Derive Dart/Flutter sharing from the final assessed rows and matching core identities after full or partial merges. |
| 8. A typed commit string unlocked review | Require the verified archive hash and declared reviewed revision together; reject conflicting provenance aliases and registry-review inheritance by unrelated candidate bytes. Offline rescoring also carries verified archive identity. |
| 9. Symlink caches failed module loading | Allow canonical real paths alongside supplied Vite roots; actual pinned-Vitest integration covers direct and symlinked caches. |
| 10. Usage errors omitted candidate flags | Include tarball and source-revision options in the usage line. |

Native Wardley, Cynefin, Venn, Block, Timeline and C4 data are now exposed directly. Additional corrections retain Agentflow public layout/edge semantics, Usecase AST records, nested sequence statements, classified comments and C4 deployment sprites. Missing fields are not reconstructed from authored syntax or filled with Mermaid's model. Treeview indentation must likewise use the retained native source-map columns; the earlier broad absence claim was false.

## What the audit established

Three sub-agents used [EveryState 0.4.1](https://github.com/mattzcarey/everystate) with the requested implicit-state-machine prompt. The [portable audit report](implicit-state-machine-audit-2026-11-29.md) includes the state/transition maps and executable bounded models. Finite models, failing mutations, production-path reproductions and trace conformance support **three repaired findings and four open findings**:

| Boundary | Disposition |
|---|---|
| Native build → copy → seal | Fixed revision ownership of Cargo output; concurrent revisions no longer share the executable being copied. Legacy locally built receipts are invalidated. |
| Requested candidate → frozen receipt → admission | Fixed conflicting revision provenance and archive-bound review. A declaration alone is not source proof. |
| Optional generated page → regeneration/check | Remove only obsolete managed outputs; checks detect staleness without mutation. |
| Generator read → concurrent prose edit → replacement | Open: a concurrent editor save can be overwritten, even if final check passes. |
| Competing whole generations → publication | Open: individual atomic renames do not make the complete generated snapshot atomic. |
| Busy parser → abrupt POSIX owner death | Open: foreground SIGTERM can leave a detached parser; normal close/deadline reaping works. |
| Concurrent cold source-cache initialization | Open: Git initialization can collide; one caller fails. No wrong-byte admission was established. |

These bounded findings do not establish contamination of the sequential retained campaign or prove whole-program safety. The [audit evidence bundle](evidence/state-machine-audit-2026-11-29/README.md) records 14 models, 26 finite configurations and 17 trace-conformance checks, including deliberately failing controls.

## Measurements and unresolved boundaries

The completed full Drawing run contains **4,445 observations**, with no blocked lanes: **3,220 correct, 326 incorrect, 584 renderer failures, 92 invalid and 223 unknown**. Agentic retains **126 correct plus one unnamed-subgraph refusal** in each of SVG and terminal, matching the frozen baseline. Drawing assesses labels under its recorded profiles; it does not certify every geometric property.

The final Fidelity table will compare the release, frozen upstream HEAD and local compatibility artifact under one fresh control, then account individually for the original 180 callbacks. **Pending:** final passes, assertion failures, verified refusals, confirmed absences, unassessed counts and transitions. Superseded reductions containing the eight false Treeview absences must not supply those totals.

Five source-reviewed native behavior differences remain relevant to that accounting: two Cynefin cases retain self-loops, two Timeline cases trim trailing event whitespace, and one Agentflow case differs in mutual-container membership. Candidate values must remain native; their exact final callback outcomes await recollection. Four headerless Railroad fragments remain unverified preserved/unknown bodies; Mermaid's detector also does not identify them as diagrams. Three additional sequence cases have an unconfirmed information-loss assessment for their exact input hashes. They cannot inherit an absence conclusion merely because its wording resembles an already reviewed case.

Separate evolution probes also corrected two interpretations: Termaid's sampled empty outputs deliberately replace generic raw-syntax flowchart fallback, while Latias's sampled newer Gantt timelines trigger a Trident admission false positive in their records appendix. See the [comparative article](implementation-evolution-2026-11-29.md); neither admitted-output loss alone proves lost correct diagram support.

## Verification and final publication boundary

Focused regressions exercised the changed boundaries, including real native captures and negative controls. A complete Trident CI test run at the earlier stable worker base passed **1,340 tests with three optional skips**; subsequent binding changes require their affected checks and exact-final-head CI. The local Agentic work passed **449 affected tests with one optional skip**, plus typecheck/lint and documentation checks; no complete Agentic suite is claimed. Tests establish their assertions, not benchmark outcomes.

Final Fidelity collection/reduction, documentation completion, serial timing and exact-head CI remain publication requirements. Timings must begin after correctness, builds and verification stop. The forthcoming evidence set will identify the final worker closure, shared control, all three artifacts, per-callback dispositions and test/check revisions. Historical published release results remain historical.
