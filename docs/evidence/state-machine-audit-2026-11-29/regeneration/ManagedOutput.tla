---- MODULE ManagedOutput ----
EXTENDS Naturals
CONSTANT Cleanup
VARIABLES present, pc
vars == <<present, pc>>
\* A formerly generated optional page exists; the new result omits its data.
Init == /\ present = TRUE /\ pc = "ready"
\* results-snapshot.ts: absent render result is omitted (baseline) or rmSync (patch).
Regenerate == /\ pc = "ready" /\ present' = (IF Cleanup THEN FALSE ELSE present) /\ pc' = "done"
Next == Regenerate
Spec == Init /\ [][Next]_vars
TypeOK == /\ present \in BOOLEAN /\ pc \in {"ready", "done"}
NoObsoleteOutput == pc = "done" => ~present
====
