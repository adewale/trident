---- MODULE ControlReuse ----
EXTENDS Naturals
CONSTANT VerifyEvidence
Kinds == {"results", "audit", "environment"}
VARIABLES bytes, requestedIdentity, stage
vars == <<bytes, requestedIdentity, stage>>
\* control.json seals identity A and three evidence objects at byte version 0.
Init == /\ bytes = [k \in Kinds |-> 0] /\ requestedIdentity = "A" /\ stage = "retained"
\* Actual file edits before reuse; immutable during the validation/read window.
Edit(k) == /\ stage = "retained" /\ bytes[k] = 0
           /\ bytes' = [bytes EXCEPT ![k] = 1]
           /\ UNCHANGED <<requestedIdentity, stage>>
RequestOtherInputs == /\ stage = "retained" /\ requestedIdentity = "A"
                      /\ requestedIdentity' = "B" /\ UNCHANGED <<bytes, stage>>
\* fidelity-control.ts assertReusableControl compares identity and all hashes.
Validate == /\ stage = "retained"
            /\ stage' = IF requestedIdentity = "A" /\ (~VerifyEvidence \/ \A k \in Kinds: bytes[k] = 0) THEN "admitted" ELSE "rejected"
            /\ UNCHANGED <<bytes, requestedIdentity>>
Next == (\E k \in Kinds: Edit(k)) \/ RequestOtherInputs \/ Validate
Spec == Init /\ [][Next]_vars
TypeOK == /\ bytes \in [Kinds -> 0..1] /\ requestedIdentity \in {"A", "B"}
          /\ stage \in {"retained", "admitted", "rejected"}
NoChangedEvidenceAdmitted == stage = "admitted" => /\ requestedIdentity = "A" /\ \A k \in Kinds: bytes[k] = 0
====
