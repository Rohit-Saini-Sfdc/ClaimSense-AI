# ClaimSense AI — Current-State Discovery Process Map

Visual workflow map of the manual personal-motor first-pass adjudication process, highlighting cross-system integration friction, shadow processes, unvalidated baseline caveats, and the scoped ClaimSense co-pilot future state.

```mermaid
flowchart TD
    start([New motor claim FNOL arrives])
    notice["1. Notice of loss<br/>Claims Management System (claimsense_claims.csv)<br/>Review incident, vehicle VIN, and assigned adjuster"]
    gather["2. Gather the file<br/>Document Store (claimsense_documents.csv)<br/>Check FNOL, police report, photos, estimate, medical notes; spot missing/pending OCR"]
    coverage["3. Check coverage & term dates<br/>Policy Administration System (claimsense_policies.csv)<br/>Verify policy_start/end, active status, coverage type, deductibles, limits"]
    shadow_sheet["4. Check exclusion rules & patterns<br/>Adjuster personal clause cheat-sheet spreadsheet — SHADOW WORKFLOW<br/>Copies drift across adjusters; stale policy_status=Active fools field checks"]
    risk["5. Assess risk (fraud · total loss · injury)<br/>Documents + Claim History<br/>Static rule score (fraud_score >= 0.5) misses cross-claim & medical contradictions"]
    shadow_ping["6. Sanity-check ambiguous edge cases<br/>Informal chat/email ping to senior adjuster — SHADOW WORKFLOW<br/>Reasoning lives in inboxes; no auditable record"]
    judgment["7. Write first decision<br/>Licensed Motor Adjuster (Human Judgment)<br/>Approve · Deny · Flag (SIU) · Route (Senior Specialist)"]
    gap["Discovery gap to resolve in Week 2<br/>Exact write-back schema & confirmation handoff between<br/>AI recommendation and Claims Management claim_status"]
    future["Desired co-pilot future state (Weeks 3–5)<br/>Deterministic spine (RBAC · term dates · math) + 4 cited agents<br/>(Document Intake · Coverage Check · Claim Assessment · Decision Draft)<br/>Licensed adjuster confirms every financial/coverage outcome"]
    pain["Reported pain & CSV evidence<br/>45–90 min manual pass (~68 min avg — unvalidated baseline)<br/>across 3 disconnected systems<br/>CSV traps: stale Active on expired term (CLM-2024-2822),<br/>expired marked Approved (CLM-2024-2530), 2:14 AM + medical doc<br/>contradiction (CLM-2024-1873), post-total-loss claim (CLM-2024-3041)"]

    start --> notice --> gather --> coverage --> shadow_sheet --> risk --> shadow_ping --> judgment
    judgment --> gap
    judgment -. "scoped v1 co-pilot" .-> future
    pain -. "discovery evidence" .-> risk

    classDef action fill:#eaf2ff,stroke:#3164a5,color:#14263d,stroke-width:1.5px
    classDef shadow fill:#fff2d6,stroke:#ad7412,color:#39290c,stroke-width:2px
    classDef decision fill:#f0e9ff,stroke:#7651a5,color:#24163b,stroke-width:1.5px
    classDef caveat fill:#f2f4f7,stroke:#657386,color:#253244,stroke-dasharray:5 4
    classDef future fill:#e6f5eb,stroke:#378452,color:#14341f,stroke-dasharray:5 4

    class notice,gather,coverage,risk action
    class shadow_sheet,shadow_ping shadow
    class judgment decision
    class gap,pain caveat
    class future future
```
