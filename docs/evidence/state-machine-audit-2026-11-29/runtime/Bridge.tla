------------------------------ MODULE Bridge ------------------------------
EXTENDS Naturals, TLC
CONSTANT GuardIdentity
VARIABLES phase, current, wire, accepted
vars == <<phase, current, wire, accepted>>
Init == /\ phase = "idle" /\ current = 0 /\ wire = 0 /\ accepted = 0
\* bridge-client.call: the synchronous owner posts exactly one request.
Call == /\ phase = "idle" /\ current < 2
        /\ current' = current + 1 /\ phase' = "waiting"
        /\ wire' = 0 /\ UNCHANGED accepted
\* The external bridge may emit a well-framed stale ID or the matching reply.
Frame == /\ phase = "waiting" /\ wire = 0
         /\ wire' \in 1..2 /\ UNCHANGED <<phase,current,accepted>>
\* Both worker and owner verify ID; failed transport stops the worker/port.
Receive == /\ phase = "waiting" /\ wire # 0
           /\ accepted' = IF ~GuardIdentity \/ wire = current THEN wire ELSE 0
           /\ phase' = "checked" /\ UNCHANGED <<current,wire>>
\* timeout/close invokes stop before another call can use that worker.
Timeout == /\ phase = "waiting" /\ phase' = "checked"
           /\ accepted' = 0 /\ UNCHANGED <<current,wire>>
NextCall == /\ phase = "checked" /\ current < 2
            /\ phase' = "idle" /\ wire' = 0 /\ accepted' = 0 /\ UNCHANGED current
Next == Call \/ Frame \/ Receive \/ Timeout \/ NextCall
Spec == Init /\ [][Next]_vars
TypeOK == /\ phase \in {"idle","waiting","checked"} /\ current \in 0..2 /\ wire \in 0..2 /\ accepted \in 0..2
NoWrongAttribution == accepted = 0 \/ accepted = current
=============================================================================
