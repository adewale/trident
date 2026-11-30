------------------------------ MODULE Callback ------------------------------
EXTENDS Naturals, TLC
CONSTANT AlwaysFinalize
VARIABLES active, stage, emitted, test
vars == <<active,stage,emitted,test>>
Init == /\ active = 0 /\ stage = "ready" /\ emitted = {} /\ test = 1
\* setup.ts beforeEach calls begin, then registers onTestFinished synchronously.
Begin == /\ stage = "ready" /\ active = 0
         /\ active' = test /\ stage' = "running" /\ UNCHANGED <<emitted,test>>
\* Test or upstream beforeEach/afterEach may throw; Vitest still finishes.
Run == /\ stage = "running" /\ stage' \in {"success","failure"}
       /\ UNCHANGED <<active,emitted,test>>
\* runtime.finish appends one record, releases active, then may throw gap.
Finish == /\ stage \in {"success","failure"}
          /\ (AlwaysFinalize \/ stage = "success")
          /\ active = test /\ emitted' = emitted \cup {test}
          /\ active' = 0 /\ stage' = "finished" /\ UNCHANGED test
\* Mutation is historical afterEach-only cleanup skipped by earlier teardown error.
SkipCleanup == /\ ~AlwaysFinalize /\ stage = "failure"
               /\ stage' = "finished" /\ UNCHANGED <<active,emitted,test>>
Advance == /\ stage = "finished" /\ test = 1
           /\ test' = 2 /\ stage' = "ready" /\ UNCHANGED <<active,emitted>>
Next == Begin \/ Run \/ Finish \/ SkipCleanup \/ Advance
Spec == Init /\ [][Next]_vars
TypeOK == /\ active \in 0..2 /\ test \in 1..2 /\ emitted \subseteq 1..2
          /\ stage \in {"ready","running","success","failure","finished"}
ReleasedAtBoundary == stage \in {"ready","finished"} => active = 0
RecordedAtBoundary == stage = "finished" => test \in emitted
=============================================================================
