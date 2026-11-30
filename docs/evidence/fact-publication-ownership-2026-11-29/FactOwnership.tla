---- MODULE FactOwnership ----
EXTENDS Naturals
CONSTANT GeneratedOnly
VARIABLES pc, document, captured, edited, checkedEdited, facts
vars == <<pc, document, captured, edited, checkedEdited, facts>>
Init == /\ pc = "ready" /\ document = 0 /\ captured = 0 /\ edited = FALSE /\ checkedEdited = FALSE /\ facts = 0
\* writeSnapshot reads numeric inputs. Mixed baseline also captures human prose;
\* GeneratedOnly never reads the human document.
ReadInputs == /\ pc = "ready" /\ captured' = (IF GeneratedOnly THEN captured ELSE document) /\ pc' = "read"
              /\ UNCHANGED <<document, edited, checkedEdited, facts>>
\* atomicWrite prepares complete bytes without changing either public target.
PrepareTemporary == /\ pc = "read" /\ pc' = "prepared" /\ UNCHANGED <<document, captured, edited, checkedEdited, facts>>
\* The editor may save at EVERY boundary, including after the final guard read.
EditDocument == /\ ~edited /\ document' = 1 /\ edited' = TRUE /\ UNCHANGED <<pc, captured, checkedEdited, facts>>
\* Numeric-input guard checks are separate from rename. The baseline also checks
\* prose, whereas generated-only ownership has no prose read/comparison at all.
GuardRead == /\ pc = "prepared" /\ checkedEdited' = (IF GeneratedOnly THEN FALSE ELSE edited)
             /\ pc' = (IF ~GeneratedOnly /\ document # captured THEN "conflict" ELSE "checked")
             /\ UNCHANGED <<document, captured, edited, facts>>
\* The actual ownership change: same separate rename syscall, different target.
RenameCommit == /\ pc = "checked" /\ pc' = "published"
                /\ document' = (IF GeneratedOnly THEN document ELSE captured)
                /\ facts' = (IF GeneratedOnly THEN 1 ELSE facts)
                /\ UNCHANGED <<captured, edited, checkedEdited>>
Next == ReadInputs \/ PrepareTemporary \/ EditDocument \/ GuardRead \/ RenameCommit
Spec == Init /\ [][Next]_vars
TypeOK == /\ pc \in {"ready", "read", "prepared", "checked", "published", "conflict"}
          /\ document \in 0..1 /\ captured \in 0..1 /\ edited \in BOOLEAN /\ checkedEdited \in BOOLEAN /\ facts \in 0..1
\* Identical original prose safety invariant; NOT the narrower observed-edit one.
NoLostEdit == (edited /\ pc = "published") => document = 1
====
