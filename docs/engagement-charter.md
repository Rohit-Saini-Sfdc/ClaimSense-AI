# ClaimSense AI — Engagement Charter

**Client:** Regional Motor Insurer (Personal Motor Claims) · **Engagement:** 5-Week FDE Delivery (Weeks 13–17, Discovery → Handover)  
**Date:** 2026-12-23 · **Data Policy:** Synthetic data only (zero production data or PII at any stage)

---

## 1. Problem Statement

Personal motor claims adjusters process every first-pass claim manually across three disconnected systems — the Claims Management System, the Policy Administration System, and the Document Store — acting as the human integration layer across an estimated 45 to 90 minutes per file (~68-minute average, an unvalidated discovery baseline pending live shadowing) of opening systems, re-keying facts, checking coverage dates and policy wording, evaluating fraud/total-loss/injury exposure, and writing an initial decision. Because judgment is unrecorded (living in emails or free-text notes), two adjusters frequently reach different outcomes on the same file, while fraud referrals fire on a static rule-table score threshold (`fraud_score >= 0.5`) rather than cross-document narrative consistency, allowing a 2:14 AM unwitnessed loss with a contradictory medical note to slip past while generating false-positive SIU noise. Extending the legacy rule table cannot solve this: a stale `policy_status == Active` field on an expired term causes a field-only rule table to pay a lapsed policy, coverage applicability hinges on policy clause wording, and fraud assessment requires reconciling narratives across documents — all while licensing regulations mandate that a human licensed adjuster remains accountable for confirming every outcome.

---

## 2. Current-State Bottleneck Decomposition & Shadow Processes

Decomposing the assumed ~68-minute manual first pass (45–90 min range; unvalidated baseline to be verified during pilot shadowing) across the five operational steps isolates the governing throughput bottleneck:

| Step | Current Manual Workflow | System(s) Touched | Est. Share | Bottleneck / Finding |
| :--- | :--- | :--- | :---: | :--- |
| 1. Notice of loss | Review what happened and which vehicle was involved | Claims Management | ~10% (~7m) | Manual intake lookup; no automated dossier assembly |
| 2. Gather the file | Identify which documents exist and which are missing | Document Store | ~20% (~14m) | **Governing bottleneck:** adjuster acts as manual integration layer |
| 3. Check coverage | Verify policy term dates, deductibles, limits, and clause wording | Policy Administration | ~25% (~17m) | **Governing bottleneck:** stale status fields + unstructured clause search |
| 4. Assess the risk | Evaluate fraud consistency, total-loss ratio, and injury exposure | Documents + Claim History | ~30% (~20m) | **Governing bottleneck:** cross-doc narrative synthesis vs. static score |
| 5. First decision & shadow checks *(shadow)* | Consult personal clause spreadsheets / chat-ping seniors; write unrecorded verdict | Judgment only + Claims Mgmt | ~15% (~10m) | Invisible judgment living in inboxes; high inter-adjuster variance |

**Shadow processes surfaced:** (a) adjusters maintain personal local clause cheat-sheet spreadsheets because searching raw policy PDFs is slow; (b) junior adjusters informally message senior adjusters via email/chat on ambiguous exclusions or suspicious files, leaving zero audit record. **Scoped v1 lever:** replace manual re-keying and unstructured review in steps 1–4 with a deterministic dossier spine + four cited agents so a licensed adjuster confirms every first decision in minutes rather than hours.

---

## 3. Scope, Four-Agent Spine, Decision Outcomes & Fixed Constraints

### Co-Pilot Architecture & Four Decision Outcomes
**ClaimSense AI** is a **four-agent claims adjudicator (`Document Intake` → `Coverage Check` → `Claim Assessment` → `Decision Draft`) wrapped around a deterministic code spine (`identity · access control · policy dates · arithmetic`)**. Given an authenticated request and `claim_id`, it returns a fixed deterministic dossier, cited model reasoning, and one of four typed recommendations (mapping to *approve, deny, route, or flag*):
1. **`APPROVE_RECOMMENDED`** *(Approve)* — Active policy term, covered loss, consistent narrative, no exclusions or escalation triggers; ready for adjuster confirmation.
2. **`DENY_RECOMMENDED`** *(Deny)* — Deterministic non-coverage (lapsed term even if status field is stale; loss below deductible) or clause-grounded exclusion (e.g., TNC rideshare, excluded driver).
3. **`ESCALATE_SENIOR_ADJUSTER`** *(Route)* — Total-loss threshold (`repair >= 75% ACV`) triggered/borderline, bodily injury exposure, disputed liability, permissive-use ambiguity, or missing evidence.
4. **`REFER_SIU`** *(Flag)* — Cited cross-document narrative contradictions (timeline, impact zone, billing, medical note, or photo metadata) warranting Special Investigations Unit investigation.

For any caller not entitled to the claim, deterministic code refuses **before** any agent runs (`REFUSE_UNAUTHORIZED`, HTTP 403), returning zero claim data and writing a denial audit record.

### Three Non-Negotiable Fixed Constraints
1. **Code, never a model (deterministic spine):** Identity, access control, policy term dates, and monetary arithmetic (deductibles, sub-limits, ACV total-loss ratio, net payable) are implemented strictly in testable Python code.
2. **Model, always cited (and distinguishable from rules):** File reading, clause-grounded coverage checks, risk assessment, and decision drafting run on the OpenAI Agents SDK with strict typed outputs citing retrieved clause/document IDs; model verdicts must be distinguishable from deterministic fallback in every response.
3. **Synthetic data only:** Nothing real touches any local or cloud environment at any stage.

**Out of scope (v1):** Autonomous claim payout without licensed adjuster confirmation, customer-facing chat, live production core writes, and non-motor lines.

---

## 4. Three Client Systems & Integration Points

Systems are scored on **Technical Effort (1–5)** and **Political Difficulty (1–5)** (`Access Risk = Political × 2 + Technical`), reflecting that governance gates dominate enterprise timelines.

| System / Boundary | Data Held | Integration Points (REST/JSON) | Owner | Tech | Pol | Risk | Identity & Control Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| **1. Policy Administration System (PAS)** | Policy term dates, stale/live status, coverages, deductibles, sub-limits, endorsements, excluded drivers | `GET /policies/{policy_id}` · `GET /policies/{policy_id}/endorsements` (read-only) | Policy IT & InfoSec | 2 | **5** | **12** | **Politically hardest** (binding contract crown jewels). Read-only; deterministic code validates term dates independently of stale status fields. |
| **2. Claims Management System (CMS)** | FNOL notice of loss, claim status, loss date/location, claim history, adjuster region, first-decision draft | `GET /claims/{claim_id}` · `GET /claims/{claim_id}/history` · `POST /claims/{claim_id}/first-decision` *(idempotent on `claim_id + pass_version`)* | Claims Ops IT | 3 | **4** | **11** | Adjuster entitlement checked in code ahead of any read; write-back gated behind confirmed adjuster ID and audit trace. |
| **3. Document Store (DMS & Policy Corpus)** | Police reports, repair estimates, witness statements, medical notes, photos + searchable policy clause corpus | `GET /claims/{claim_id}/documents` · `POST /policy-corpus/search` (returns clause IDs + excerpts) | Content & Compliance Ops | 3 | **3** | **9** | Scoped to entitled `claim_id`; document text treated as untrusted input (prompt-injection defense); clause IDs cited verbatim. |
| **Data Access & Audit Boundary** *(participant-owned)* | Auth tokens, adjuster-to-claim entitlements, append-only allow/deny audit log | AuthN/AuthZ middleware guarding every route + `POST /audit/events` (`user`, `action`, `resource`, `outcome`) | CISO & FDE | 3 | **4** | **11** | Runs in code **before any agent is invoked**; logs every granted and refused request. |

---

## 5. Five-Week Delivery Plan & Week 5 Pre-Mortem

- **W1 (Course Wk 13 — Discovery):** Charter, Stakeholder RACI, 4 Quantified Success Criteria, `DECISIONS.md`, 20 synthetic eval cases.
- **W2 (Course Wk 14 — Design & SoW):** 2-page SoW, labeled code/agent architecture diagram, pricing model, 5-risk register, typed contracts + idempotency rules, synthetic shapes, AWS provisioning *(Form 1 Checkpoint)*.
- **W3 (Course Wk 15 — Build):** Four OpenAI Agents SDK agents over deterministic spine, single-command Docker stack, policy corpus retrieval with clause citations, CI eval gate blocking image push.
- **W4 (Course Wk 16 — Integrate & Guard):** Deployed AWS data access boundary, token auth on every route, pre-agent code authz, two-user access test, allow/deny audit trail.
- **W5 (Course Wk 17 — Prove & Hand Over):** 150-case eval suite (incl. adversarial families), AWS CloudWatch dashboard + alarm, rollback incident drill, 4-procedure runbook, deployed frontend + 10-min demo + annotated evidence pack *(Form 2 Graded Submission)*.

**Pre-mortem (top 3 Week 5 failure modes prevented in M1):** (1) *Rule-table verdict masquerading as model judgment or ungrounded clauses* → enforce grounded clause-ID assertions and explicit code-vs-model response attribution; (2) *CISO/Legal halt over unguarded route or auto-decision framing* → enforce pre-agent `REFUSE_UNAUTHORIZED` and mandatory human confirmation from Day 1; (3) *Adjuster quiet abandonment* → lock p95 latency (`<= 60s`, p99 `<= 90s`) and confirmation rate (`>= 80%`) as charter gates.
