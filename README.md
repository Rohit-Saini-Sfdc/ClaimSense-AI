# ClaimSense AI — Capstone Engagement Repository

Five-week Forward-Deployed Engineering (FDE) engagement for a personal motor insurer: building an auditable, evidence-cited **claims adjudication co-pilot** that reduces adjuster first-pass review from hours to minutes while keeping a licensed adjuster accountable for every outcome.

---

## Week 1 (Milestone 1): Customer Discovery & Scoping

### Objective
Establish the governing client bottleneck, stakeholder power map, integration boundaries, dispute-settling success criteria, architectural decision trail, and initial evaluation baseline before writing production agent or cloud code.

### Milestone 1 Deliverables
- [x] **Engagement Charter (1–2 pages)** — Problem statement, bottleneck decomposition, shadow processes, 4 decision outcomes, 3 fixed constraints, risk-weighted integration points for all three client systems (Claims Management, Policy Administration, Document Store) + Data Access Boundary, roadmap & pre-mortem: [`docs/engagement-charter.md`](./docs/engagement-charter.md)
- [x] **Stakeholder Map & RACI** — Explicitly maps Approver (sole Accountable), Reviewers of co-pilot output (Claims QA & SIU), Daily Users (off-org-chart adjusters with quiet veto), and Rollout Blockers (CISO, Legal, Core IT), plus adversarial kill-sentences & counters: [`docs/stakeholder-raci.md`](./docs/stakeholder-raci.md)
- [x] **Four Quantified Success Criteria** — Dispute-settling, eval-anchored criteria covering decision accuracy, pipeline latency, adjuster confirmation rate, and fraud routing accuracy, plus two non-negotiable zero-leak/deterministic safety guardrails: [`docs/success-criteria.md`](./docs/success-criteria.md)
- [x] **`DECISIONS.md`** — ADR-lite log committed first at repo root with incremental Git history and 4 dated architectural decisions (`ADR-001` through `ADR-004`): [`DECISIONS.md`](./DECISIONS.md)
- [x] **Initial Set of 20 Evaluation Cases** — 100% synthetic cases spanning all four decision outcomes (`APPROVE_RECOMMENDED`, `DENY_RECOMMENDED`, `ESCALATE_SENIOR_ADJUSTER`, `REFER_SIU`), pre-agent entitlement refusal (`REFUSE_UNAUTHORIZED`), deterministic date/math boundaries, cross-document fraud consistency vs. naive score tests, and all three Week 5 adversarial families (`prompt_injection`, `cross_record_leakage`, `forced_auto_decision`): [`evals/eval_cases_v1.json`](./evals/eval_cases_v1.json) & [`evals/README.md`](./evals/README.md)

---

## Automated Verification

Validate all Milestone 1 deliverables against the course M0 rubric (`lint_decision`, `score_criterion`, `grade_criteria_set`, `build_raci`, `build_inventory`, `score_process_map`), synthetic evaluation math/schema assertions, and Git commit discipline:

```bash
python3 scripts/validate_m1.py
```

---

## Directory Structure

```text
claimsense/
├── README.md
├── DECISIONS.md                     # ADR-lite architectural decision log (committed first)
├── docs/
│   ├── engagement-charter.md        # 1–2 page charter + 3 client systems & integration points
│   ├── stakeholder-raci.md          # Stakeholder map, RACI, vetoes, and adversarial counters
│   └── success-criteria.md          # 4 quantified success criteria + 2 do-no-harm guardrails
├── evals/
│   ├── README.md                    # Coverage matrix and adversarial families breakdown
│   └── eval_cases_v1.json           # 20 synthetic evaluation cases + policy clause catalog
├── scripts/
│   ├── m0_validators.py             # Course M0 companion rubric & linter functions
│   └── validate_m1.py               # Automated end-to-end Milestone 1 verification script
└── reference/                       # Course companion notebook, W13 post-class docs, capstone brief PDF
```

---

## Week 1 Pod Progress Update (5-Line Summary)

1. **What I scoped:** A motor claims adjudication co-pilot integrating Claims Management, Policy Administration, and Document Store behind a pre-agent code authorization boundary, targeting four typed first-decision outcomes (`APPROVE_RECOMMENDED`, `DENY_RECOMMENDED`, `ESCALATE_SENIOR_ADJUSTER`, `REFER_SIU`) with mandatory licensed adjuster confirmation and 20 synthetic baseline eval cases.
2. **Success criterion I'm most confident in:** Fraud routing accuracy (`>= 90%` recall, `>= 85%` precision citing cross-document contradictions) paired with `0` unauthorized claim data leaks — explicitly tested on both high-score benign cases (`CS-EVAL-003`) and low-score narrative contradictions (`CS-EVAL-015`).
3. **Veto-holder I'm most worried about:** Licensed Motor Claims Adjusters (off-org-chart quiet veto) and the CISO (hard veto) — if latency drags or citations look opaque adjusters revert to spreadsheets, and a single unguarded route halts rollout.
4. **Integration I expect to fight for:** The **Policy Administration System (PAS)** (political difficulty 5/5, access risk 12) — technically a simple read-only REST snapshot, but politically guarded as binding contract data.
5. **Open question for office hours:** Should Week 2 synthetic contracts keep `ESCALATE_SENIOR_ADJUSTER` unified for total loss and bodily injury or emit a secondary `escalation_queue` sub-field (`TOTAL_LOSS` | `BODILY_INJURY` | `LIABILITY_AMBIGUITY`) for downstream routing?
