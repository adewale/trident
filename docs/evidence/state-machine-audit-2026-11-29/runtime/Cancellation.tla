------------------------------ MODULE Cancellation ------------------------------
EXTENDS Naturals, TLC
CONSTANT RetainDuringCancel
VARIABLES parent, descendant, tracked, interrupted, exited
vars == <<parent,descendant,tracked,interrupted,exited>>
Init == /\ parent = TRUE /\ descendant = TRUE /\ tracked = TRUE
        /\ interrupted = FALSE /\ exited = FALSE
\* cancel(): first signal may be ignored by descendants; force timer remains live.
Cancel == /\ ~interrupted /\ ~exited /\ interrupted' = TRUE
          /\ UNCHANGED <<parent,descendant,tracked,exited>>
\* release(): preserve group after its immediate child closes during cancellation.
ParentExit == /\ interrupted /\ parent /\ ~exited
              /\ parent' = FALSE /\ tracked' = IF RetainDuringCancel THEN tracked ELSE FALSE
              /\ UNCHANGED <<descendant,interrupted,exited>>
\* referenced 1-second timer kills all retained process groups then exits collector.
ForceExit == /\ interrupted /\ ~exited /\ exited' = TRUE
             /\ descendant' = IF tracked THEN FALSE ELSE descendant
             /\ parent' = IF tracked THEN FALSE ELSE parent
             /\ UNCHANGED <<tracked,interrupted>>
Next == Cancel \/ ParentExit \/ ForceExit
Spec == Init /\ [][Next]_vars
TypeOK == /\ parent \in BOOLEAN /\ descendant \in BOOLEAN /\ tracked \in BOOLEAN
          /\ interrupted \in BOOLEAN /\ exited \in BOOLEAN
NoCancelledOrphan == exited => ~parent /\ ~descendant
=============================================================================
