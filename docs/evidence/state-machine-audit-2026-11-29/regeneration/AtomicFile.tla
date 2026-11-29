---- MODULE AtomicFile ----
EXTENDS Naturals
CONSTANT Atomic
VARIABLES pc, target, temporary
vars == <<pc, target, temporary>>
\* 0=complete old bytes, 1=partial new bytes, 2=complete new bytes; - not payload data.
Init == /\ pc = 0 /\ target = 0 /\ temporary = 0
\* writeFileSync(tmp, ..., wx) may perform multiple OS writes before it returns.
StartWrite == /\ pc = 0 /\ pc' = 1 /\ temporary' = 1 /\ target' = IF Atomic THEN target ELSE 1
FinishWrite == /\ pc = 1 /\ pc' = 2 /\ temporary' = 2 /\ target' = IF Atomic THEN target ELSE 2
\* renameSync is the one-file commit; no intervening partial target state.
Rename == /\ pc = 2 /\ pc' = 3 /\ target' = temporary /\ UNCHANGED temporary
\* SIGKILL can leave the pending file but leaves target as last committed bytes.
Crash == /\ pc < 3 /\ pc' = 3 /\ UNCHANGED <<target, temporary>>
Next == StartWrite \/ FinishWrite \/ Rename \/ Crash
Spec == Init /\ [][Next]_vars
TypeOK == /\ pc \in 0..3 /\ target \in 0..2 /\ temporary \in 0..2
NoPartialTarget == target # 1
====
