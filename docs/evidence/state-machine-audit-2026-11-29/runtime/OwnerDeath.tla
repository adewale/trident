------------------------------ MODULE OwnerDeath ------------------------------
EXTENDS Naturals, TLC
VARIABLES owner, bridge, phase
vars == <<owner,bridge,phase>>
Init == /\ owner = TRUE /\ bridge = FALSE /\ phase = "initial"
\* persistentBridge.start spawns detached bridge through a worker thread.
Start == /\ owner /\ phase = "initial" /\ bridge' = TRUE /\ phase' = "ready" /\ UNCHANGED owner
\* setup.afterAll invokes shutdown/close on the normal exit path.
NormalClose == /\ phase = "ready" /\ bridge' = FALSE /\ phase' = "closed" /\ UNCHANGED owner
\* SIGTERM/process.exit terminates owner without executing Vitest afterAll.
AbruptOwnerExit == /\ phase = "ready" /\ owner' = FALSE /\ phase' = "abrupt" /\ UNCHANGED bridge
Next == Start \/ NormalClose \/ AbruptOwnerExit
Spec == Init /\ [][Next]_vars
TypeOK == /\ owner \in BOOLEAN /\ bridge \in BOOLEAN /\ phase \in {"initial","ready","closed","abrupt"}
NoOrphan == ~owner => ~bridge
=============================================================================
