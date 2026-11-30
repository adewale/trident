---- MODULE Publication ----
EXTENDS Naturals
CONSTANT Workers
VARIABLES pc, results, facts
vars == <<pc, results, facts>>
\* Each worker has read a different, internally valid campaign generation.
Init == /\ pc = [w \in Workers |-> 0] /\ results = 0 /\ facts = 0
\* results-snapshot.ts ordered loop: RESULTS.md commits first.
PublishResults(w) == /\ pc[w] = 0 /\ results' = w /\ pc' = [pc EXCEPT ![w] = 1] /\ UNCHANGED facts
\* A later loop entry commits a fact document, independently of RESULTS.md.
PublishFacts(w) == /\ pc[w] = 1 /\ facts' = w /\ pc' = [pc EXCEPT ![w] = 2] /\ UNCHANGED results
Next == \E w \in Workers : PublishResults(w) \/ PublishFacts(w)
Spec == Init /\ [][Next]_vars
TypeOK == /\ pc \in [Workers -> 0..2] /\ results \in Workers \cup {0} /\ facts \in Workers \cup {0}
QuiescentGeneration == (\A w \in Workers : pc[w] = 2) => results = facts
====
