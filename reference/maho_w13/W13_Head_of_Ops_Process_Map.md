```mermaid
flowchart TD
    start([New dispute arrives])
    classify["1. Classify Type A vs Type B<br/>Fraud / unauthorized vs merchant / quality<br/>Changes evidence, deadline, and access"]
    transaction["2. Look up transaction<br/>Core banking system"]
    history["3. Review customer's recent activity<br/>About 90 days; check for related charges"]
    duplicate["4. Check for an existing customer contact or ticket<br/>ServiceNow; avoid duplicate work"]
    patterns["5. Check merchant patterns<br/>Senior analyst's spreadsheet — shadow workflow<br/>Separate copies may conflict; knowledge may be unavailable"]
    policy["6. Check the reason-code policy<br/>SharePoint policy document"]
    judgment["7. Make the provisional-credit decision<br/>Human judgment; loss-bearing"]
    gap["Discovery gap<br/>Who completes, records, and closes the case?<br/>The persona script does not specify the current handoff."]
    future["Desired future state — not a demonstrated capability<br/>Handle routine work; give a human the hard cases<br/>with evidence gathered; never auto-credit a fraudster"]
    pain["Reported pain to validate<br/>Messy cases: evidence scattered across systems<br/>Interruptions pull senior analysts off the queue<br/>24-minute average and ~1-in-8 breach rate are persona claims,<br/>not validated baselines."]

    start --> classify --> transaction --> history --> duplicate --> patterns --> policy --> judgment
    judgment --> gap
    judgment -. "aspiration" .-> future
    pain -. "discovery evidence" .-> history

    classDef action fill:#eaf2ff,stroke:#3164a5,color:#14263d,stroke-width:1.5px
    classDef shadow fill:#fff2d6,stroke:#ad7412,color:#39290c,stroke-width:2px
    classDef decision fill:#f0e9ff,stroke:#7651a5,color:#24163b,stroke-width:1.5px
    classDef caveat fill:#f2f4f7,stroke:#657386,color:#253244,stroke-dasharray:5 4
    classDef future fill:#e6f5eb,stroke:#378452,color:#14341f,stroke-dasharray:5 4

    class classify,transaction,history,duplicate,policy action
    class patterns shadow
    class judgment decision
    class gap,pain caveat
    class future future
```