# ClaimSense AI — Engagement Charter

**Client:** Regional Motor Insurer (Personal Motor Claims Operations)  
**Engagement:** 5-Week Forward-Deployed Engineering (FDE) Engagement — Discovery to Handover  
**Milestone:** Week 1 (Milestone 1 — Discovery & Scoping)  
**Date:** 2026-12-23  
**Data Classification:** Synthetic Data Only (zero production or PII data at any stage)

---

## 1. Problem Statement

Personal motor claims adjusters currently complete every first-pass claim review manually across three disconnected systems — the Claims Management System, the Policy Administration System, and the Document Store — requiring 90 to 150 minutes per file to gather evidence, verify policy dates and coverage wording, calculate deductibles and total-loss thresholds, assess injury exposure and fraud indicators, and draft the initial decision. Because the work relies on manual cross-referencing and individual interpretation, outcomes vary materially between adjusters, adjudication reasoning is not recorded for audit or regulatory review, and fraud referrals are triggered by a static rule-table score threshold rather than cross-document narrative consistency, creating both high false-positive SIU workload and missed staged-loss contradictions. Extending the existing rule table cannot resolve this bottleneck because coverage applicability depends on interpreting specific policy clause wording against loss facts, and reliable fraud triage depends on reconciling narrative consistency across police reports, repair estimates, witness statements, and medical records; simultaneously, state insurance licensing rules require a licensed adjuster to remain legally accountable for confirming every claim outcome.

---

## 2. Bottleneck Decomposition & Shadow Processes

Decomposing the current ~120-minute manual first pass isolates the governing throughput bottleneck:

| First-Pass Stage | Current Mechanism | Est. Time Share | Primary Lever / Bottleneck |
| :--- | :--- | :---: | :--- |
| 1. File assembly & entitlement check | Log into Claims Management, Policy Admin, and Document Store; pull FNOL, policy summary, and PDFs | ~25% (30 min) | **Governing bottleneck (part 1):** integration friction across 3 systems |
| 2. Policy date, coverage & financial math | Manually check effective dates, deductibles, sub-limits, ACV/total-loss ratio, and search policy wording PDFs | ~30% (36 min) | **Governing bottleneck (part 2):** manual math + unstructured clause lookup |
| 3. Fraud, total-loss & injury risk review | Read across police report, repair estimate, photos, and medical notes; compare against opaque rule score | ~30% (36 min) | **Governing bottleneck (part 3):** cross-document narrative reconciliation |
| 4. Senior ping / shadow lookup *(shadow process)* | Check personal clause cheat-sheet spreadsheets or ping senior adjusters on chat for edge exclusions | ~10% (12 min) | Undocumented tacit knowledge driving inter-adjuster variance |
| 5. First-decision entry | Write brief free-text note in Claims Management (reasoning rarely cited) | ~5% (6 min) | No structured audit trail or cited evidence |

**Shadow processes surfaced:** (a) adjusters maintain personal local spreadsheets/cheat-sheets of common motor policy exclusions because searching raw policy PDFs is slow; (b) junior adjusters informally message senior adjusters on chat to sanity-check ambiguous exclusions or suspicious narratives, leaving no auditable record. **Scoped v1 target:** compress stages 1–3 and structure stage 5 into a single cited co-pilot pass completed in seconds so a licensed adjuster finishes first-pass confirmation in minutes rather than hours.

---

## 3. Engagement Scope, Outcomes & Fixed Constraints

### Target Co-Pilot Behavior
Given a claim ID and an authenticated adjuster request, **ClaimSense AI** returns:
1. A typed **first-decision recommendation** across four outcomes:
   - `APPROVE_RECOMMENDED` — covered within active policy dates/limits, consistent evidence, no exclusions or escalation triggers; ready for adjuster confirmation.
   - `DENY_RECOMMENDED` — deterministic non-coverage (lapsed policy, below deductible) or clause-grounded exclusion (e.g., commercial rideshare, excluded driver).
   - `ESCALATE_SENIOR_ADJUSTER` — total-loss threshold triggered/borderline, bodily injury exposure, disputed multi-party liability, ambiguous clause wording, or incomplete evidence.
   - `REFER_SIU` — cited cross-document narrative inconsistencies or staged/inflated-loss indicators warranting Special Investigations Unit review.
2. **Recorded reasoning** explicitly distinguishing **deterministic code outputs** from **model-generated judgment**.
3. **Grounded evidence citations** (retrieved policy clause IDs, document excerpts, and calculation trace).
4. **Hard refusal on entitlement** (`REFUSE_UNAUTHORIZED`, HTTP 403): if the caller lacks entitlement to the claim, deterministic code refuses before any agent runs, returns zero claim data, and writes a denial audit record.

### Non-Negotiable Fixed Constraints
1. **Deterministic operations are implemented in code:** identity verification, access control, policy date/lapse validation, and all monetary calculations (deductibles, sub-limits, ACV total-loss ratio, net payable) are never delegated to an LLM.
2. **Judgment is delegated to a model, and is cited:** reading claim files, interpreting policy clauses, assessing fraud/total-loss/injury narratives, and drafting the first decision use the OpenAI Agents SDK with strict typed outputs and explicit citations to retrieved evidence.
3. **Synthetic data only:** no production records or personally identifiable information (PII) are introduced at any stage.

### Explicit Out of Scope (v1)
Autonomous claim payout or settlement without licensed adjuster confirmation; direct customer-facing chat; live production database access; commercial fleet, homeowners, or life/health insurance lines.

---

## 4. Three Client Systems & Integration Points

Access difficulty is scored separately on **Technical Effort (1–5)** and **Political Difficulty (1–5)** using `Access Risk = Political × 2 + Technical` because data-governance gates dominate enterprise integration timelines.

| Client System / Boundary | Data Held | Integration Points & Protocol | Owner | Tech | Pol | Risk | Identity & Boundary Control |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| **1. Policy Administration System (PAS)** | Policy status, effective/expiry dates, coverages, deductibles, sub-limits, endorsements, named/excluded drivers & vehicles | `GET /policies/{policy_id}` (typed snapshot) · `GET /policies/{policy_id}/endorsements` · Read-only REST/JSON | Policy Systems IT & InfoSec | 2 | **5** | **12** | **Politically hardest:** authoritative contract data; strictly read-only; deterministic code owns date & financial math. |
| **2. Claims Management System (CMS)** | FNOL details, claim status, loss date/location, prior claim history, adjuster assignment/region, first-decision draft record | `GET /claims/{claim_id}` · `GET /claims/{claim_id}/history` · `POST /claims/{claim_id}/first-decision` (REST/JSON; idempotent via `claim_id + pass_version`) | Claims Operations IT | 3 | **4** | **11** | Adjuster-scoped entitlement verified in code before read; write-back restricted to confirmed draft with adjuster ID & audit trace. |
| **3. Document Store (DMS & Policy Clause Corpus)** | Claim evidence (police reports, repair estimates, witness statements, medical bills, appraisal photos) + searchable policy clause wording corpus | `GET /claims/{claim_id}/documents` (metadata + text) · `POST /policy-corpus/search` (clause retrieval returning clause IDs + excerpts) · REST/JSON | Enterprise Content & Compliance Ops | 3 | **3** | **9** | Read-only scoped to entitled `claim_id`; all document text treated as untrusted input (prompt-injection defense); clause IDs required for citations. |
| **Trust & Audit Boundary** *(participant-owned service)* | Auth tokens, adjuster-to-claim entitlement rules, immutable access & decision audit log | AuthN/AuthZ middleware wrapping all routes + `POST /audit/events` (`user_id`, `action`, `resource`, `outcome`) | CISO / Platform Security & FDE | 3 | **4** | **11** | Enforced in deterministic code **ahead of any agent invocation**; every granted and denied request logged. |

**Sequencing strategy:** Weeks 2–3 implement typed synthetic contracts and containerised local services mirroring all three client systems; Week 4 deploys the authenticated participant-owned data access boundary on AWS with code-level enforcement and two-user isolation verification; Week 5 runs full evaluation, observability, incident drill, and handover.

---

## 5. Delivery Milestones & Week 5 Pre-Mortem

- **Week 1 (M1):** Discovery, Engagement Charter, Stakeholder RACI, 4 Quantified Success Criteria, `DECISIONS.md`, 20 eval cases.
- **Week 2 (M2):** 2-page SoW, labeled architecture diagram (code vs. model boundary), pricing model, 5-item risk register, typed system contracts + idempotency rules, synthetic data shapes, AWS account provisioned. *(Checkpoint Submission 1)*
- **Week 3 (M3):** OpenAI Agents SDK pipeline with strict typed outputs, single-command Docker stack, clause retrieval with grounded IDs, CI evaluation gate blocking image push.
- **Week 4 (M4):** Deployed data access boundary, token auth on every route, pre-agent code authz, two-user access test, full allow/deny audit logging.
- **Week 5 (M5):** 150-case eval suite (including prompt injection, cross-record leakage, forced auto-decision), AWS operational dashboard + alarm, incident rollback drill, 4-procedure runbook, client live demo & handover pack. *(Final Graded Submission 2)*

### Pre-Mortem (If the Pilot Failed in Week 5, Why — and How M1 Prevents It)
1. **Unverified citations or hidden fallback masking:** Model fabricates clause IDs or silently falls back to rules. *M1 prevention:* Require grounded clause-ID assertions in every eval case and explicit attribution separating deterministic computation from model verdicts.
2. **CISO/Legal halt over entitlement leak or autonomous decision language:** One unguarded route leaks another claim, or UI looks like auto-approval. *M1 prevention:* Lock `REFUSE_UNAUTHORIZED` and `requires_adjuster_confirmation=true` into Week 1 charter, `DECISIONS.md`, and adversarial eval cases (`CS-EVAL-005`, `014`, `019`, `020`).
3. **Adjuster quiet veto (abandonment):** Co-pilot exceeds latency expectations or hides source evidence behind opaque scores. *M1 prevention:* Quantify p95 latency (`<= 15s`) and adjuster confirmation rate (`>= 80%`) upfront and involve front-line adjusters in review loops.
