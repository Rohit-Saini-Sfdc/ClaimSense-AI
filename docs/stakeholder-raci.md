# ClaimSense AI — Stakeholder Map & RACI

**Engagement:** ClaimSense AI Motor Claims Adjudication Co-Pilot  
**Milestone:** Week 1 (Milestone 1 — Discovery & Scoping)  
**Date:** 2026-12-23

---

## 1. Key Engagement Roles Summary

Per engagement scoping requirements, the four critical operational roles are explicitly mapped below:

| Required Role | Assigned Stakeholder | Power / Gate |
| :--- | :--- | :--- |
| **Approver** | **VP of Claims Operations** (Executive Sponsor) | Sole **Accountable (`A`)** for pilot charter sign-off, SoW budget, and go-live approval. |
| **Reviewer of Co-Pilot Output** | **Claims QA & Technical Adjudication Lead** *(primary)* & **SIU Manager** *(fraud referrals)* | Reviews citation grounding, outcome accuracy, override logs, SIU precision/recall, and golden evaluation set labels. |
| **Daily User** | **Licensed Motor Claims Adjusters** *(off-org-chart front-line staff)* | Uses the co-pilot on every claim first pass and legally confirms every decision outcome; holds a **quiet veto**. |
| **Who Can Block Rollout** | **CISO / InfoSec** *(Hard Veto)* · **Regulatory & Legal Counsel** *(Hard Veto)* · **Core Systems IT Lead** *(Bandwidth Veto)* · **Licensed Adjusters** *(Quiet Veto)* | Can halt deployment immediately on security/compliance gaps, stall system access via backlog priority, or kill adoption silently on the floor. |

---

## 2. Stakeholder Power & Veto Map

> **FDE Principle:** The org chart is not the power map. The people who can kill production rollout (CISO on data/access controls, Legal on unlicensed adjudication risk, and daily adjusters routing around an unhelpful tool) are rarely the executive who signed the engagement.

| Stakeholder | Role / Title | Primary RACI *(Pilot Succeeds)* | Veto Type | On Org Chart? | What They Want | How We Lose Them |
| :--- | :--- | :---: | :---: | :---: | :--- | :--- |
| **VP of Claims Operations** | Executive Sponsor (**Approver**) | **A** | None | Yes | Measurable drop in first-pass review time (hours → minutes), consistent decisions, auditability without headcount spike | Over-engineering architecture without proving concrete accuracy, latency, and confirmation numbers |
| **Claims QA & Technical Adjudication Lead** | Claims Quality Manager (**Co-Pilot Output Reviewer**) | **C/R** | Quiet | Yes | Consistent, policy-cited reasoning across adjusters; zero hallucinated clause citations; clear distinction between code math and model judgment | Treating QA as an afterthought or shipping an uncalibrated model whose explanations look plausible but cite wrong policy clauses |
| **Special Investigations Unit (SIU) Manager** | Head of Fraud Investigation (**Fraud Output Reviewer**) | **C** | Quiet | Yes | Higher-signal fraud referrals grounded in cross-document narrative contradictions instead of noisy static score thresholds | Flooding SIU with false-positive referrals or missing obvious cross-document staging indicators |
| **Chief Information Security Officer (CISO)** | InfoSec & Access Governance (**Rollout Blocker**) | **C** | **Hard** | Yes | Zero unauthorized claim leakage, code-enforced entitlement before agent execution, immutable allow/deny audit trail, zero real PII | Putting access control inside an LLM system prompt, leaving any route unauthenticated, or requesting production data prematurely |
| **Regulatory & Legal Counsel** | Insurance Compliance Counsel (**Rollout Blocker**) | **C** | **Hard** | Yes | Strict compliance with state licensing & Unfair Claims Settlement Practices — a licensed adjuster explicitly confirms every outcome with recorded reasoning | Framing or building the system as autonomous auto-denial/auto-payout, or failing to retain evidence behind denials |
| **Core Systems & Platform IT Lead** | Owner of CMS, PAS & Document Store (**Rollout Blocker**) | **C/I** | **Bandwidth** | Yes | Minimal disruption to legacy PAS/CMS roadmaps; clean read-only contracts and idempotent write specs | Demanding live PAS schema migrations or heavy engineering lifts in Weeks 1–3 before value is demonstrated on synthetic mirrors |
| **Licensed Motor Claims Adjusters** | Front-Line Desk Adjusters (**Daily Users & Rollout Blocker**) | **R** | **Quiet** | **No** *(front-line floor)* | Less swivel-chair copying across 3 systems, fast cited briefs (`<= 60s` p95), full transparency into math and documents so they stay in control | Shipping a slow or opaque black-box tool that adds clicks, forces them to re-check every calculation manually, or makes them feel blamed for AI errors |
| **Forward-Deployed Engineer (FDE)** | Engagement Delivery Lead (Participant) | **R** | None | Yes *(vendor)* | Clear measurable scope, verified trust boundary, reproducible CI eval gate, smooth Week 5 handover | Skipping discovery, letting scope creep past fixed constraints, or hiding evaluation weaknesses |

---

## 3. RACI Matrix Across Engagement Decisions

**Rule enforced:** Exactly **one `A` (Accountable)** per decision row.  
*(R = Responsible, A = Accountable, C = Consulted, I = Informed)*

| Engagement Decision | VP Claims Ops *(Approver)* | Claims QA Lead *(Reviewer)* | SIU Manager *(Fraud Reviewer)* | CISO *(Blocker)* | Legal Counsel *(Blocker)* | Core IT Lead *(Blocker)* | Licensed Adjusters *(Daily Users)* | FDE *(Delivery)* |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **1. ClaimSense pilot succeeds & advances to production** | **A** | C/R | C | C | C | C/I | R | R |
| **2. Week 1 Charter & 4 Quantified Success Criteria sign-off** | **A** | C | C | C | C | I | C | R |
| **3. Four Decision Outcomes & Golden Eval Set (20 → 150 cases) sign-off** | I | **A** | C | I | C | I | C | R |
| **4. Fraud Referral (SIU) Narrative Criteria & Recall/Precision Gate** | I | C | **A** | I | C | I | C | R |
| **5. Data Access Boundary, AuthZ Enforcement & Audit Log Approval** | I | I | I | **A** | C | C | I | R |
| **6. Licensing Compliance & Human-Confirmation Gate Approval** | I | C | I | C | **A** | I | I | R |
| **7. Typed System Contracts (PAS / CMS / Document Store) & Idempotency** | I | I | I | C | I | **A** | I | R |
| **8. Daily Claim First-Pass Outcome Confirmation (Production Workflow)** | I | C | I | I | I | I | **A/R** | I |

> **Validation check:** For the primary engagement decision (*"ClaimSense pilot succeeds & advances to production"*), **VP of Claims Operations** is the sole `Accountable` (`A`), and **Licensed Motor Claims Adjusters** represent the required off-org-chart `quiet` veto-holder.

---

## 4. Adversarial Stakeholder Analysis (Kill-Sentences & Counters)

| Veto-Holder (Veto Type) | Sentence They Would Say to Kill the Pilot | FDE One-Line Counter (Backed by ClaimSense Controls) |
| :--- | :--- | :--- |
| **CISO** *(Hard)* | *"We are stopping this — an LLM talking to our policy and claims APIs will leak another claimant's record the first time someone writes a clever prompt."* | *"Access control never touches the LLM: our data access boundary validates tokens and claim entitlement in deterministic code before any agent is invoked, refuses unauthorized calls with zero data returned, logs every allow/deny event, and runs strictly on synthetic data."* |
| **Regulatory & Legal Counsel** *(Hard)* | *"State regulators will fine us for unlicensed claims adjustment the moment an AI starts approving or denying motor claims."* | *"ClaimSense is strictly a decision-support co-pilot — every outcome requires explicit confirmation by a licensed adjuster, and the co-pilot records full policy-clause citations and deterministic math for every file."* |
| **Core Systems IT Lead** *(Bandwidth)* | *"My PAS and CMS teams are booked through Q3; we cannot build custom integration endpoints for an unproved AI experiment."* | *"We require zero legacy core changes in Weeks 1–5: we build against strict typed synthetic contracts with idempotent write-backs and prove full evaluation metrics before asking IT to connect production adapters."* |
| **Claims QA Lead / SIU Manager** *(Quiet)* | *"The model either makes up policy clauses or sends SIU the same noisy false positives our rule table already generates."* | *"Every coverage decision cites retrieved clause IDs verified by our CI evaluation gate, fraud routing is judged on cross-document narrative consistency with >= 90% recall and >= 85% precision, and model verdicts are explicitly separated from deterministic computation."* |
| **Licensed Motor Claims Adjusters** *(Quiet — Off Org Chart)* | *"It takes me longer to verify what this thing guessed than to just open the three tabs myself — I'm going back to my spreadsheet."* | *"ClaimSense pulls all three systems, runs deterministic deductible/date/total-loss math, and surfaces clickable clause and document excerpts in <= 60 seconds (p95) so you confirm or override in minutes without re-typing."* |
