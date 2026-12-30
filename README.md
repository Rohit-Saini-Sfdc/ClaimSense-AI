# ClaimSense AI — Capstone Engagement Repository

Five-week Forward-Deployed Engineering (FDE) engagement for a personal motor insurer: building a **four-agent claims adjudication co-pilot (`Document Intake` → `Coverage Check` → `Claim Assessment` → `Decision Draft`) over a deterministic code spine** that reduces adjuster first-pass review from hours to minutes while keeping a licensed adjuster accountable for every outcome.

---

## Week 1 (Milestone 1): Customer Discovery & Scoping

### Milestone 1 Deliverables
- [x] **Engagement Charter (1–2 pages)** — Problem statement, 5-step bottleneck decomposition, shadow processes, 4 canonical agent roles & 4 decision outcomes, 3 fixed constraints, risk-weighted integration inventory for all 3 client systems + Data Access Boundary, roadmap & pre-mortem: [`docs/engagement-charter.md`](./docs/engagement-charter.md)
- [x] **Discovery Process Map (Mermaid)** — Visual current-state workflow highlighting shadow spreadsheets/pings, CSV evidence traps, discovery gaps, and scoped co-pilot future state: [`docs/process-map.md`](./docs/process-map.md)
- [x] **Stakeholder Map & RACI** — Explicitly maps Approver (sole `Accountable`), Reviewers of co-pilot output (Claims QA & SIU), Daily Users (off-org-chart adjusters with `quiet` veto), and Rollout Blockers (CISO, Legal, Core IT), plus adversarial kill-sentences & counters: [`docs/stakeholder-raci.md`](./docs/stakeholder-raci.md)
- [x] **Four Quantified Success Criteria (+ Guardrails)** — Dispute-settling criteria covering decision accuracy, pipeline latency, adjuster confirmation rate, and fraud routing accuracy, plus two non-negotiable zero-leak/deterministic safety guardrails: [`docs/success-criteria.md`](./docs/success-criteria.md)
- [x] **`DECISIONS.md`** — ADR-lite log committed first at repo root with incremental Git history and 6 dated architectural decisions (`ADR-001` through `ADR-006`): [`DECISIONS.md`](./DECISIONS.md)
- [x] **Official Synthetic Data Fixtures** — The 3 supplied synthetic CSV tables powering the mock client systems and evaluation suite (`20` claims, `15` policies, `74` document records): [`data/`](./data/)
- [x] **Initial Set of 20 Evaluation Cases** — Grounded directly in `data/claimsense_*.csv` (`CLM-2024-*` / `POL-TXA-*` / `DOC-*`), spanning all four decision outcomes, pre-agent `alice` vs. `carol`/`bob` RBAC refusal, all planted CSV data traps, and all three Week 5 adversarial families (`prompt_injection`, `cross_record_leakage`, `forced_auto_decision`): [`evals/eval_cases_v1.json`](./evals/eval_cases_v1.json) & [`evals/README.md`](./evals/README.md)

---

## Automated Verification

Validates all Milestone 1 deliverables against the M0 rubric helpers (`lint_decision`, `score_criterion`, `grade_criteria_set`, `build_raci`, `build_inventory`, `score_process_map`), cross-checks every evaluation case verbatim against `data/claimsense_*.csv`, scans for PII, and verifies Git commit discipline:

```bash
python3 scripts/validate_m1.py
```

---

## Directory Structure

```text
claimsense/
├── README.md
├── DECISIONS.md                     # ADR-lite architectural decision log (committed first)
├── data/
│   ├── claimsense_claims.csv        # 20 synthetic motor claims (CLM-2024-1800..3187)
│   ├── claimsense_policies.csv      # 15 synthetic policies (POL-TXA-88000..89582)
│   └── claimsense_documents.csv     # 74 synthetic document metadata rows (DOC-00001..00074)
├── docs/
│   ├── engagement-charter.md        # 1–2 page charter + 3 client systems & integration points
│   ├── process-map.md               # Mermaid discovery process map (shadow steps & traps)
│   ├── stakeholder-raci.md          # Stakeholder map, RACI, vetoes, and adversarial counters
│   └── success-criteria.md          # 4 quantified success criteria + 2 do-no-harm guardrails
├── evals/
│   ├── README.md                    # Coverage matrix, planted CSV traps, adversarial families
│   └── eval_cases_v1.json           # 20 evaluation cases grounded directly in data/*.csv
├── scripts/
│   ├── m0_validators.py             # Course M0 companion rubric & linter functions
│   └── validate_m1.py               # Automated M1 rubric + CSV referential integrity checker
└── reference/                       # Course briefs, slides, Parijat JSX guides, AWS guide, transcripts
```

---

## Week 1 Pod Progress Update (5-Line Summary)

1. **What I scoped:** A four-agent motor claims adjudication co-pilot (`Document Intake`, `Coverage Check`, `Claim Assessment`, `Decision Draft`) over a deterministic code spine integrating Claims Management, Policy Administration, and Document Store, grounded in the 3 supplied CSV fixtures and 20 baseline eval cases.
2. **Success criterion I'm most confident in:** Fraud routing accuracy (`>= 90%` recall, `>= 85%` precision citing cross-document/cross-claim contradictions such as `CLM-2024-1873` and post-total-loss `CLM-2024-3041`) paired with `0` unauthorized RBAC data leaks (`alice` vs. `carol`/`bob`).
3. **Veto-holder I'm most worried about:** Licensed Motor Claims Adjusters (off-org-chart quiet veto) and the CISO (hard veto on Cognito JWT / pre-agent RBAC / audit logging).
4. **Integration I expect to fight for:** The **Policy Administration System (PAS)** (political difficulty 5/5, access risk 12) — technically a simple read-only REST/CSV lookup, politically guarded as binding contract data where stale `Active` flags (`CLM-2024-2822`) must be overridden by deterministic term-date validation.
5. **Open question for office hours:** Should Week 2 synthetic contracts keep `ESCALATE_SENIOR_ADJUSTER` unified or emit a secondary `escalation_queue` field (`TOTAL_LOSS` | `BODILY_INJURY` | `LIABILITY_AMBIGUITY`) for downstream specialist routing?
