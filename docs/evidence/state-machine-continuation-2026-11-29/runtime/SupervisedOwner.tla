--------------------------- MODULE SupervisedOwner ---------------------------
EXTENDS Naturals, TLC
CONSTANTS WatchOwner, WaitForReap, GuardReaped
VARIABLES owner, supervisor, parser, reused, wrongSignal
vars == <<owner,supervisor,parser,reused,wrongSignal>>
Init == /\ owner = TRUE /\ supervisor = "absent" /\ parser = "absent"
        /\ reused = FALSE /\ wrongSignal = FALSE
\* bridge-client worker spawns an independent supervisor with lifetime IPC.
Start == /\ owner /\ supervisor = "absent" /\ supervisor' = "starting"
         /\ UNCHANGED <<owner,parser,reused,wrongSignal>>
\* Supervisor may see queued EOF only after startup; no parser code runs in it.
SpawnParser == /\ supervisor = "starting" /\ parser = "absent"
               /\ supervisor' = "running" /\ parser' = "busy"
               /\ UNCHANGED <<owner,reused,wrongSignal>>
\* The foreground group can die while owner is blocked in Atomics.wait.
OwnerExit == /\ owner /\ owner' = FALSE
             /\ UNCHANGED <<supervisor,parser,reused,wrongSignal>>
\* IPC EOF is delivered independently of parser CPU/stdio progress.
ObserveEOF == /\ WatchOwner /\ ~owner /\ supervisor \in {"starting","running"}
              /\ supervisor' = "stopping" /\ UNCHANGED <<owner,parser,reused,wrongSignal>>
\* A normal stop/deadline uses the same surviving supervisor and cleanup path.
Close == /\ owner /\ supervisor \in {"starting","running"}
         /\ supervisor' = "stopping" /\ UNCHANGED <<owner,parser,reused,wrongSignal>>
KillParser == /\ supervisor = "stopping" /\ parser = "busy"
              /\ parser' = "killed" /\ UNCHANGED <<owner,supervisor,reused,wrongSignal>>
\* ChildProcess exit is delivered after libuv has reaped this child.
ReapParser == /\ supervisor = "stopping" /\ parser = "killed" /\ parser' = "reaped"
              /\ UNCHANGED <<owner,supervisor,reused,wrongSignal>>
\* Allow reuse before supervisor exits: an overapproximation of queued callbacks.
ReusePid == /\ parser = "reaped" /\ ~reused /\ reused' = TRUE
            /\ UNCHANGED <<owner,supervisor,parser,wrongSignal>>
\* Guard mutation tests that duplicate stop/EOF must not signal a reaped PID.
RepeatStop == /\ ~GuardReaped /\ supervisor = "stopping" /\ parser = "reaped" /\ reused
              /\ wrongSignal' = TRUE /\ UNCHANGED <<owner,supervisor,parser,reused>>
ExitSupervisor == /\ supervisor = "stopping"
                  /\ (parser \in {"absent","reaped"} \/ (~WaitForReap /\ parser = "killed"))
                  /\ supervisor' = "exited" /\ UNCHANGED <<owner,parser,reused,wrongSignal>>
Next == Start \/ SpawnParser \/ OwnerExit \/ ObserveEOF \/ Close \/ KillParser \/ ReapParser \/ ReusePid \/ RepeatStop \/ ExitSupervisor
Spec == Init /\ [][Next]_vars /\ WF_vars(ObserveEOF) /\ WF_vars(KillParser)
        /\ WF_vars(ReapParser) /\ WF_vars(ExitSupervisor) /\ WF_vars(SpawnParser)
TypeOK == /\ owner \in BOOLEAN /\ supervisor \in {"absent","starting","running","stopping","exited"}
          /\ parser \in {"absent","busy","killed","reaped"} /\ reused \in BOOLEAN /\ wrongSignal \in BOOLEAN
ReapedBeforeExit == supervisor = "exited" => parser \in {"absent","reaped"}
NoReusedPidSignal == ~wrongSignal
OwnerEventuallyClean == [](~owner => <> (parser \in {"absent","reaped"} /\ supervisor \in {"absent","exited"}))
=============================================================================
