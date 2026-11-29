------------------------------ MODULE GraphCustody ------------------------------
EXTENDS Naturals, TLC
CONSTANT CloneDraft, GuardSource
VARIABLES family, source, body, admitted, stored, draft, phase
vars == <<family,source,body,admitted,stored,draft,phase>>
Init == /\ family = 1 /\ source = 1 /\ body = 1 /\ admitted = FALSE
        /\ stored = 0 /\ draft = 0 /\ phase = "ready"
\* resolveRenderRequest may receive another family, original source or parser body.
Choose == /\ phase = "ready" /\ family' \in 1..2 /\ source' \in 1..2 /\ body' \in 1..2
          /\ phase' = "chosen" /\ UNCHANGED <<admitted,stored,draft>>
\* admitParsedModelHandoff compares producer identity and both exact source values.
Admit == /\ phase = "chosen" /\ admitted' = (~GuardSource \/ (family = 1 /\ source = 1 /\ body = 1))
         /\ phase' = "admitted" /\ UNCHANGED <<family,source,body,stored,draft>>
\* ownedAgentflowRenderGraph structuredClone gives each layout a private draft.
Layout == /\ phase = "admitted" /\ admitted /\ draft' = 1
          /\ stored' = IF CloneDraft THEN stored ELSE 1
          /\ phase' = "laidOut" /\ UNCHANGED <<family,source,body,admitted>>
Next == Choose \/ Admit \/ Layout
Spec == Init /\ [][Next]_vars
TypeOK == /\ family \in 1..2 /\ source \in 1..2 /\ body \in 1..2 /\ admitted \in BOOLEAN
          /\ stored \in 0..1 /\ draft \in 0..1 /\ phase \in {"ready","chosen","admitted","laidOut"}
ExactCustody == admitted => family = 1 /\ source = 1 /\ body = 1
NoRenderMutation == stored = 0
=============================================================================
