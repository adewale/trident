---- MODULE SnapshotOwner ----
EXTENDS Naturals, FiniteSets
CONSTANT Exclusive
Workers == {1, 2}
VARIABLES pc, lock, input, captured, results, facts, lastSucceeded
vars == <<pc, lock, input, captured, results, facts, lastSucceeded>>
\* Each output records the source generation its writer captured.
Generation(w) == captured[w]
Init == /\ pc = [w \in Workers |-> 0] /\ lock = 0 /\ input = 1
        /\ captured = [w \in Workers |-> 0] /\ results = 0 /\ facts = 0 /\ lastSucceeded = FALSE
\* exclusiveFile is acquired before all source and mixed-document capture.
Reserve(w) == /\ pc[w] = 0 /\ (~Exclusive \/ lock = 0)
              /\ pc' = [pc EXCEPT ![w] = 1] /\ lock' = (IF Exclusive THEN w ELSE lock)
              /\ UNCHANGED <<input, captured, results, facts, lastSucceeded>>
Reject(w) == /\ pc[w] = 0 /\ Exclusive /\ lock # 0 /\ pc' = [pc EXCEPT ![w] = 8]
             /\ UNCHANGED <<lock, input, captured, results, facts, lastSucceeded>>
Capture(w) == /\ pc[w] = 1 /\ captured' = [captured EXCEPT ![w] = input] /\ pc' = [pc EXCEPT ![w] = 2]
              /\ UNCHANGED <<lock, input, results, facts, lastSucceeded>>
\* Byte check is separate from the following publication syscall.
CheckResults(w) == /\ pc[w] = 2 /\ pc' = [pc EXCEPT ![w] = IF input = captured[w] THEN 3 ELSE 9]
                   /\ UNCHANGED <<lock, input, captured, results, facts, lastSucceeded>>
PublishResults(w) == /\ pc[w] = 3 /\ results' = Generation(w) /\ pc' = [pc EXCEPT ![w] = 4]
                     /\ UNCHANGED <<lock, input, captured, facts, lastSucceeded>>
CheckFacts(w) == /\ pc[w] = 4 /\ pc' = [pc EXCEPT ![w] = IF input = captured[w] THEN 5 ELSE 9]
                 /\ UNCHANGED <<lock, input, captured, results, facts, lastSucceeded>>
PublishFacts(w) == /\ pc[w] = 5 /\ facts' = Generation(w) /\ pc' = [pc EXCEPT ![w] = 6]
                   /\ UNCHANGED <<lock, input, captured, results, lastSucceeded>>
\* Final stability read and ownership disposal are separate syscalls too.
FinishCheck(w) == /\ pc[w] = 6 /\ pc' = [pc EXCEPT ![w] = IF input = captured[w] THEN 7 ELSE 9]
                  /\ UNCHANGED <<lock, input, captured, results, facts, lastSucceeded>>
Release(w) == /\ pc[w] \in {7, 9} /\ pc' = [pc EXCEPT ![w] = IF pc[w] = 7 THEN 10 ELSE 11]
              /\ lock' = (IF lock = w THEN 0 ELSE lock) /\ lastSucceeded' = (pc[w] = 7)
              /\ UNCHANGED <<input, captured, results, facts>>
ChangeInput == /\ input = 1 /\ input' = 2 /\ UNCHANGED <<pc, lock, captured, results, facts, lastSucceeded>>
Next == ChangeInput \/ (\E w \in Workers: Reserve(w) \/ Reject(w) \/ Capture(w) \/ CheckResults(w) \/ PublishResults(w) \/ CheckFacts(w) \/ PublishFacts(w) \/ FinishCheck(w) \/ Release(w))
Spec == Init /\ [][Next]_vars
TypeOK == /\ pc \in [Workers -> 0..11] /\ lock \in 0..2 /\ input \in 1..2
          /\ captured \in [Workers -> 0..2] /\ results \in 0..2 /\ facts \in 0..2 /\ lastSucceeded \in BOOLEAN
NoOverlappingOwners == Cardinality({w \in Workers: (pc[w] \in 1..7 \/ pc[w] = 9)}) <= 1
\* Failed or interrupted generations may leave partial output. No rollback claim.
SuccessfulBoundaryCoherent == (lock = 0 /\ lastSucceeded /\ (\A w \in Workers: ~(pc[w] \in 1..7 \/ pc[w] = 9))) => results = facts
====
