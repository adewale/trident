---- MODULE FactUpdate ----
EXTENDS Naturals
VARIABLES pc, document, captured, edited
vars == <<pc, document, captured, edited>>
Init == /\ pc = 0 /\ document = 0 /\ captured = 0 /\ edited = FALSE
\* published-facts.ts factOutputs captures all prose before any writes.
ReadDocument == /\ pc = 0 /\ captured' = document /\ pc' = 1 /\ UNCHANGED <<document, edited>>
\* Independent editor writes new handwritten prose after the read.
EditDocument == /\ ~edited /\ document' = 1 /\ edited' = TRUE /\ UNCHANGED <<pc, captured>>
\* results-snapshot.ts commits the captured full document, replacing current text.
PublishDocument == /\ pc = 1 /\ document' = captured /\ pc' = 2 /\ UNCHANGED <<captured, edited>>
Next == ReadDocument \/ EditDocument \/ PublishDocument
Spec == Init /\ [][Next]_vars
TypeOK == /\ pc \in 0..2 /\ document \in 0..1 /\ captured \in 0..1 /\ edited \in BOOLEAN
NoLostEdit == (edited /\ pc = 2) => document = 1
====
