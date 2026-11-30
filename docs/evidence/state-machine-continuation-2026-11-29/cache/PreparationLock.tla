---- MODULE PreparationLock ----
EXTENDS Naturals, FiniteSets
CONSTANT EnforceExclusive
Workers == {"w1", "w2"}
VARIABLES owner, phase
vars == <<owner, phase>>
Init == /\ owner = "none" /\ phase = [w \in Workers |-> "waiting"]
\* result-storage.ts exclusiveFile: openSync(path, 'wx').
Acquire(w) == /\ phase[w] = "waiting"
              /\ (~EnforceExclusive \/ owner = "none")
              /\ owner' = w /\ phase' = [phase EXCEPT ![w] = "holding"]
\* The ownership error is fail-fast; the waiting caller may retry later.
Reject(w) == /\ phase[w] = "waiting" /\ owner # "none"
             /\ phase' = [phase EXCEPT ![w] = "rejected"] /\ UNCHANGED owner
Retry(w) == /\ phase[w] = "rejected"
            /\ phase' = [phase EXCEPT ![w] = "waiting"] /\ UNCHANGED owner
\* Symbol.dispose/normal process exit removes the owned lock.
Release(w) == /\ phase[w] = "holding" /\ owner = w
              /\ owner' = "none" /\ phase' = [phase EXCEPT ![w] = "done"]
\* SIGKILL deliberately leaves the lock; no stale timeout exists.
Crash(w) == /\ phase[w] = "holding"
            /\ phase' = [phase EXCEPT ![w] = "crashed"] /\ UNCHANGED owner
\* Explicit owner inspection after confirmed process death is external recovery.
InspectDeadOwner == /\ owner \in Workers /\ phase[owner] = "crashed"
                    /\ owner' = "none" /\ UNCHANGED phase
Next == (\E w \in Workers: Acquire(w) \/ Reject(w) \/ Retry(w) \/ Release(w) \/ Crash(w)) \/ InspectDeadOwner
Spec == Init /\ [][Next]_vars
TypeOK == /\ owner \in Workers \cup {"none"}
          /\ phase \in [Workers -> {"waiting", "holding", "rejected", "done", "crashed"}]
AtMostOnePreparer == Cardinality({w \in Workers: phase[w] = "holding"}) <= 1
====
