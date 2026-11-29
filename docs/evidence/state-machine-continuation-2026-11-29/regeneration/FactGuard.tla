---- MODULE FactGuard ----
EXTENDS Naturals
CONSTANT DetectChanges
VARIABLES pc, document, captured, edited, checkedEdited
vars == <<pc, document, captured, edited, checkedEdited>>
Init == /\ pc = "ready" /\ document = 0 /\ captured = 0 /\ edited = FALSE /\ checkedEdited = FALSE
\* results-snapshot captures the mixed document before rendering.
ReadDocument == /\ pc = "ready" /\ captured' = document /\ pc' = "read" /\ UNCHANGED <<document, edited, checkedEdited>>
\* atomicWrite writes the complete pending replacement without changing target.
PrepareTemporary == /\ pc = "read" /\ pc' = "prepared" /\ UNCHANGED <<document, captured, edited, checkedEdited>>
\* An independent editor may save at ANY boundary, including after validation.
EditDocument == /\ ~edited /\ document' = 1 /\ edited' = TRUE /\ UNCHANGED <<pc, captured, checkedEdited>>
\* assertUnchanged reads/checks the current target. This is NOT the rename.
GuardRead == /\ pc = "prepared" /\ checkedEdited' = edited
             /\ pc' = IF DetectChanges /\ document # captured THEN "conflict" ELSE "checked"
             /\ UNCHANGED <<document, captured, edited>>
\* renameSync is a distinct syscall; an editor may have saved since GuardRead.
RenameCommit == /\ pc = "checked" /\ pc' = "published" /\ document' = captured /\ UNCHANGED <<captured, edited, checkedEdited>>
Next == ReadDocument \/ PrepareTemporary \/ EditDocument \/ GuardRead \/ RenameCommit
Spec == Init /\ [][Next]_vars
TypeOK == /\ pc \in {"ready", "read", "prepared", "checked", "published", "conflict"}
          /\ document \in 0..1 /\ captured \in 0..1 /\ edited \in BOOLEAN /\ checkedEdited \in BOOLEAN
\* Original promise is retained and still fails for the late-editor schedule.
NoLostEdit == (edited /\ pc = "published") => document = 1
\* Narrow implemented mitigation, not a replacement for the original promise.
ObservedEditsPreserved == (checkedEdited /\ pc = "published") => document = 1
====
