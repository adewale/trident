---- MODULE ArchiveReview ----
CONSTANT RequireVerifiedArchive
VARIABLES archive, stage
vars == <<archive, stage>>
\* Claimed revision stays reviewed A in all states; bytes have independent identity.
Init == /\ archive = "reviewed" /\ stage = "frozen"
SelectNewBytes == /\ stage = "frozen" /\ archive' = "new" /\ stage' = "requested"
\* reviewed-versions.mjs unreviewedViewGap, called with verified candidate.sha256.
Validate == /\ stage = "requested"
            /\ stage' = IF RequireVerifiedArchive /\ archive # "reviewed" THEN "rejected" ELSE "admitted"
            /\ UNCHANGED archive
Next == SelectNewBytes \/ Validate
Spec == Init /\ [][Next]_vars
TypeOK == /\ archive \in {"reviewed", "new"} /\ stage \in {"frozen", "requested", "rejected", "admitted"}
OnlyReviewedBytesAdmitted == stage = "admitted" => archive = "reviewed"
====
