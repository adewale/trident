---- MODULE FrozenCandidate ----
EXTENDS Naturals
CONSTANT CompareSourceRevision
VARIABLES requestedRevision, artifactRevision, stage
vars == <<requestedRevision, artifactRevision, stage>>
\* Same archive hash and all other node/installed-byte checks already match.
Init == /\ requestedRevision = "A" /\ artifactRevision = "A" /\ stage = "frozen"
\* Caller selects the identical packed bytes with a different declared commit.
SelectDifferentRevision == /\ stage = "frozen"
                           /\ requestedRevision' = "B" /\ stage' = "requested"
                           /\ UNCHANGED artifactRevision
\* community.ts validateFrozenCommunityEntry candidateKey equality currently
\* ignores npm sourceRevision. CompareSourceRevision=TRUE is a proposed guard.
Validate == /\ stage = "requested"
            /\ stage' = IF CompareSourceRevision /\ requestedRevision # artifactRevision THEN "rejected" ELSE "admitted"
            /\ UNCHANGED <<requestedRevision, artifactRevision>>
Next == SelectDifferentRevision \/ Validate
Spec == Init /\ [][Next]_vars
TypeOK == /\ requestedRevision \in {"A", "B"} /\ artifactRevision = "A"
          /\ stage \in {"frozen", "requested", "rejected", "admitted"}
RequestedProvenancePreserved == stage = "admitted" => requestedRevision = artifactRevision
====
