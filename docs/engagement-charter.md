# ClaimSense AI — Engagement Charter

**Client:** Regional Motor Insurer (Personal Motor Claims) · **Engagement:** 5-Week FDE Delivery (Discovery → Handover)  
**Date:** 2026-12-23 · **Data Policy:** Synthetic data only (zero production data or PII at any stage)

---

## 1. Problem Statement

Motor claims adjusters manually complete every first-pass claim review across three disconnected systems — the Claims Management System, the Policy Administration System, and the Document Store — taking 90 to 150 minutes per file to assemble evidence, verify policy dates and clause wording, calculate deductibles and total-loss thresholds, evaluate fraud and injury exposure, and write an initial decision. Because review is manual and unstructured, outcomes vary across adjusters, adjudication reasoning is unrecorded, and fraud referrals rely on a static rule-table score threshold rather than cross-document narrative consistency, creating both high false-positive SIU volume and missed staged-loss contradictions. Extending the legacy rule table fails because coverage hinges on policy clause wording and fraud detection depends on reconciling narratives across police reports, repair estimates, witness statements, and medical records — while licensing regulations mandate that a licensed adjuster remains accountable for confirming every outcome.

---

## 2. Current-State Bottleneck Decomposition & Shadow Processes

| First-Pass Stage | Current Activity | Time Share | Bottleneck / Finding |
| :--- | :--- | :---: | :--- |
| 1. File assembly | Switch across Claims Management, Policy Admin, and Document Store to gather FNOL, policy, and PDFs | ~25% (30m) | **Governing bottleneck:** cross-system integration friction |
| 2. Policy & math checks | Manually verify effective dates, deductibles, sub-limits, ACV total-loss ratio, and policy wording PDFs | ~30% (36m) | **Governing bottleneck:** manual math + unstructured clause search |
| 3. Fraud & exposure review | Read police, repair, photo, and injury docs; compare against opaque static fraud score | ~30% (36m) | **Governing bottleneck:** cross-document narrative reconciliation |
| 4. Shadow lookup *(shadow)* | Consult personal clause cheat-sheet spreadsheets or chat-ping senior adjusters on edge cases | ~10% (12m) | Unaudited tacit knowledge driving inter-adjuster variance |
| 5. First-decision entry | Type free-text note into Claims Management without structured evidence links | ~5% (6m) | No auditable reasoning trail |

**Scoped v1 lever:** Compress stages 1–3 and structure stage 5 into a single cited co-pilot pass executed in seconds, enabling licensed adjusters to complete confirmed first-pass decisions in minutes rather than hours.

---

## 3. Scope, Decision Outcomes & Fixed Constraints

### Co-Pilot Scope & Four Decision Outcomes
Given an authenticated request and `claim_id`, **ClaimSense AI** returns a typed first decision, recorded reasoning (separating deterministic computation from model judgment), and retrieved source citations across four outcomes:
1. **`APPROVE_RECOMMENDED`** — Covered within active policy dates/limits, consistent evidence, no exclusions or escalation triggers; ready for adjuster confirmation.
2. **`DENY_RECOMMENDED`** — Deterministic non-coverage (lapsed policy, below deductible) or clause-grounded exclusion (e.g., commercial rideshare, excluded driver).
3. **`ESCALATE_SENIOR_ADJUSTER`** — Total-loss threshold triggered/borderline, bodily injury exposure, disputed liability, ambiguous clause wording, or incomplete evidence.
4. **`REFER_SIU`** — Cited cross-document narrative inconsistencies or staged/inflated damage indicators warranting Special Investigations Unit review.

For any caller not entitled to the claim, deterministic code refuses **before** any agent runs (`REFUSE_UNAUTHORIZED`, HTTP 403), returning zero claim data and writing a denial audit record.

### Three Non-Negotiable Fixed Constraints
1. **Deterministic operations in code:** Identity, access control, policy effective/expiry date checks, and monetary calculations (deductibles, sub-limits, ACV total-loss ratio, net payable) are never delegated to a model.
2. **Judgment delegated to a model, and cited:** File reading, policy clause coverage interpretation, fraud/total-loss/injury narrative assessment, and first-decision drafting run on the OpenAI Agents SDK with strict typed outputs citing retrieved clause/document IDs.
3. **Synthetic data only:** Zero production records or real PII at any stage.

**Out of scope (v1):** Autonomous claim payout without licensed adjuster confirmation, customer-facing chatbot, live production core writes, and non-motor insurance lines.

---

## 4. Three Client Systems & Integration Points

Systems are rated on **Technical Effort (1–5)** and **Political Difficulty (1–5)** (`Access Risk = Political × 2 + Technical`), reflecting that governance and data-access approvals dominate enterprise schedules.

| System / Boundary | Data Held | Integration Points (REST/JSON) | Owner | Tech | Pol | Risk | Identity & Control Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| **1. Policy Administration System (PAS)** | Policy status, effective/expiry dates, coverages, deductibles, sub-limits, endorsements, drivers | `GET /policies/{policy_id}` · `GET /policies/{policy_id}/endorsements` (read-only) | Policy IT & InfoSec | 2 | **5** | **12** | **Politically hardest** (binding contract crown jewels). Read-only; deterministic code owns all date & financial math. |
| **2. Claims Management System (CMS)** | FNOL, claim status, loss details, claim history, adjuster region/assignment, first-decision draft | `GET /claims/{claim_id}` · `GET /claims/{claim_id}/history` · `POST /claims/{claim_id}/first-decision` *(idempotent on `claim_id + pass_version`)* | Claims Ops IT | 3 | **4** | **11** | Adjuster entitlement checked in code before read; write-back restricted to adjuster-confirmed draft with audit ID. |
| **3. Document Store (DMS & Clause Corpus)** | Police reports, repair estimates, witness statements, medical bills, photos + policy clause corpus | `GET /claims/{claim_id}/documents` · `POST /policy-corpus/search` (returns clause IDs + excerpts) | Content & Compliance Ops | 3 | **3** | **9** | Scoped to entitled `claim_id`; document text treated as untrusted input (prompt-injection boundary); clause IDs cited verbatim. |
| **Data Access & Audit Boundary** *(participant-owned)* | Auth tokens, adjuster-to-claim entitlements, append-only allow/deny audit log | AuthN/AuthZ middleware guarding every route + `POST /audit/events` (`user`, `action`, `resource`, `outcome`) | CISO & FDE | 3 | **4** | **11** | Executes in code **ahead of any agent**; every granted and denied call logged with user, action, and resource. |

---

## 5. Five-Week Roadmap & Week 5 Pre-Mortem

- **W1 (M1):** Discovery, Charter, Stakeholder RACI, 4 Quantified Success Criteria, `DECISIONS.md`, 20 eval cases.
- **W2 (M2):** 2-page SoW, labeled code/model architecture diagram, pricing model, 5-risk register, typed contracts + idempotency rules, synthetic schemas, AWS provisioning *(Checkpoint Submission 1)*.
- **W3 (M3):** OpenAI Agents SDK pipeline, single-command Docker stack, clause retrieval with grounded IDs, CI eval gate blocking image push.
- **W4 (M4):** Deployed AWS data access boundary, token auth on all routes, pre-agent code authz, two-user access test, allow/deny audit trail.
- **W5 (M5):** 150-case eval suite (including adversarial families), operational dashboard + alarm, rollback incident drill, 4-procedure runbook, live client demo & handover pack *(Graded Submission 2)*.

**Pre-mortem (top 3 Week 5 failure modes mitigated in M1):** (1) *Fabricated citations or silent rule-fallback masking* → enforce grounded clause-ID assertions and explicit code-vs-model response attribution; (2) *CISO/Legal halt over unguarded route or auto-decision framing* → enforce pre-agent `REFUSE_UNAUTHORIZED` and mandatory adjuster confirmation from Day 1; (3) *Adjuster quiet abandonment from slow or opaque UX* → anchor p95 latency (`<= 15s`) and confirmation rate (`>= 80%`) as primary charter metrics.
