---- MODULE SharedCargoTarget ----
EXTENDS Naturals
CONSTANT IsolatedTargets
Workers == {"A", "B"}
Slots == IF IsolatedTargets THEN Workers ELSE {"shared"}
Slot(w) == IF IsolatedTargets THEN w ELSE "shared"
VARIABLES phase, target, copied
vars == <<phase, target, copied>>
Init == /\ phase = [w \in Workers |-> "waiting"]
        /\ target = [s \in Slots |-> "none"]
        /\ copied = [w \in Workers |-> "none"]
\* community-source-prepare.ts:193-194 await cargo build. Cargo serializes its
\* own builds; these atomic completions already give it that protection.
Build(w) == /\ phase[w] = "waiting"
            /\ target' = [target EXCEPT ![Slot(w)] = w]
            /\ phase' = [phase EXCEPT ![w] = "built"]
            /\ UNCHANGED copied
\* community-source-prepare.ts:195-196 read shared output, copy to private bin;
\* artifact revision remains w and sha256 describes whichever bytes were copied.
Copy(w) == /\ phase[w] = "built"
           /\ copied' = [copied EXCEPT ![w] = target[Slot(w)]]
           /\ phase' = [phase EXCEPT ![w] = "sealed"]
           /\ UNCHANGED target
Next == \E w \in Workers: Build(w) \/ Copy(w)
Spec == Init /\ [][Next]_vars
TypeOK == /\ phase \in [Workers -> {"waiting", "built", "sealed"}]
          /\ target \in [Slots -> Workers \cup {"none"}]
          /\ copied \in [Workers -> Workers \cup {"none"}]
SealedBytesBelongToRevision == \A w \in Workers: phase[w] = "sealed" => copied[w] = w
====
