"""Automated validation for ClaimSense Milestone 1 (Week 1) deliverables.

Reuses the exact M0 companion notebook helpers in scripts/m0_validators.py plus
ClaimSense-specific checks for DECISIONS.md, docs/*, data/claimsense_*.csv,
evals/eval_cases_v1.json (with CSV referential & arithmetic cross-checks),
and Git commit discipline.
"""

from __future__ import annotations

import csv
import json
import re
import subprocess
import sys
from collections import Counter, defaultdict
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))

from m0_validators import (  # noqa: E402
    Decision,
    IntegrationTarget,
    Stakeholder,
    Veto,
    build_inventory,
    build_raci,
    grade_criteria_set,
    lint_decision,
    score_criterion,
    score_process_map,
)


def expect(cond: bool, msg: str) -> None:
    if not cond:
        raise AssertionError(f"FAILED: {msg}")
    print(f"OK - {msg}")


def check_decisions() -> None:
    text = (ROOT / "DECISIONS.md").read_text(encoding="utf-8")
    sections = re.split(r"(?m)^## ", text)[1:]
    expect(len(sections) >= 3, f"DECISIONS.md has >= 3 dated decisions (found {len(sections)})")

    for sec in sections:
        header = sec.splitlines()[0].strip()
        m_date = re.match(r"^(\d{4}-\d{2}-\d{2})\s*-\s*(.+)$", header)
        expect(m_date is not None, f"Decision header is dated: {header[:55]}")
        assert m_date is not None
        d_date, _ = m_date.groups()

        def extract(label: str) -> str:
            m = re.search(rf"(?m)^- \*\*{re.escape(label)}:\*\*\s*(.+)$", sec)
            return m.group(1).strip() if m else ""

        entry = Decision(
            decision=extract("Decision"),
            why=extract("Why"),
            alternatives=extract("Alternatives considered"),
            owner=extract("Owner"),
            revisit=extract("Revisit when"),
            date=d_date,
        )
        problems = lint_decision(entry)
        expect(problems == [], f"lint_decision passed for {header[:50]} (problems={problems})")


def check_success_criteria() -> None:
    text = (ROOT / "docs" / "success-criteria.md").read_text(encoding="utf-8")
    criteria = re.findall(r"(?m)^> \*\*Criterion:\*\*\s*`([^`]+)`", text)
    expect(len(criteria) >= 4, f"Extracted >= 4 formal criteria (found {len(criteria)})")

    for c in criteria:
        score = score_criterion(c)
        expect(
            score.verdict == "MEASURABLE" and score.notes == (),
            f"score_criterion MEASURABLE with 0 notes: {c[:65]}... -> {score.verdict} {score.notes}",
        )

    summary = grade_criteria_set(criteria)
    expect(bool(summary["FLOOR_PASS (>=4 measurable)"]), f"grade_criteria_set floor passed: {summary}")
    expect(bool(summary["has_guardrail"]), "do-no-harm guardrail present in criteria set")

    lower = text.lower()
    for required_dim in [
        "decision accuracy",
        "pipeline latency",
        "adjuster confirmation rate",
        "fraud routing accuracy",
    ]:
        expect(required_dim in lower, f"Success criteria covers '{required_dim}'")


def check_stakeholders() -> None:
    text = (ROOT / "docs" / "stakeholder-raci.md").read_text(encoding="utf-8")
    for role_label in [
        "Approver",
        "Reviewer of Co-Pilot Output",
        "Daily User",
        "Who Can Block Rollout",
    ]:
        expect(role_label in text, f"Stakeholder map explicitly labels '{role_label}'")

    stakeholders = [
        Stakeholder("VP of Claims Operations", "Approver", "A", Veto.NONE,
                    "faster consistent first-pass decisions", "no metrics", True),
        Stakeholder("Claims QA & Technical Adjudication Lead", "Reviewer", "C/R", Veto.QUIET,
                    "cited policy-accurate decisions", "hallucinated clauses", True),
        Stakeholder("SIU Manager", "Fraud Reviewer", "C", Veto.QUIET,
                    "high-signal narrative fraud referrals", "noisy false positives", True),
        Stakeholder("CISO", "Rollout Blocker", "C", Veto.HARD,
                    "zero leaks and pre-agent authz", "LLM-enforced authz", True),
        Stakeholder("Regulatory & Legal Counsel", "Rollout Blocker", "C", Veto.HARD,
                    "licensed adjuster confirmation", "auto-payout framing", True),
        Stakeholder("Core Systems IT Lead", "Rollout Blocker", "C/I", Veto.BANDWIDTH,
                    "minimal legacy disruption", "heavy core changes upfront", True),
        Stakeholder("Licensed Motor Claims Adjusters", "Daily User", "R", Veto.QUIET,
                    "less swivel-chair work and fast cited briefs", "slow opaque UI", False),
        Stakeholder("Forward-Deployed Engineer", "Delivery Lead", "R", Veto.NONE,
                    "verified eval gate and clean handover", "scope creep", True),
    ]
    res = build_raci(stakeholders, decision="ClaimSense pilot succeeds and advances to production")
    expect(res["problems"] == [], f"build_raci passed cleanly: {res['problems']}")


def check_charter_and_integrations() -> None:
    text = (ROOT / "docs" / "engagement-charter.md").read_text(encoding="utf-8")
    word_count = len(text.split())
    expect(word_count <= 1450, f"Engagement charter stays concise for 1-2 pages ({word_count} words)")

    for term in [
        "Claims Management System",
        "Policy Administration System",
        "Document Store",
        "Document Intake",
        "Coverage Check",
        "Claim Assessment",
        "Decision Draft",
    ]:
        expect(term in text, f"Charter includes '{term}'")

    expect((ROOT / "docs" / "process-map.md").exists(), "Mermaid discovery process map exists")

    targets = [
        IntegrationTarget("Policy Administration System (PAS)", "policy dates, deductibles, limits",
                          "REST/JSON", "Policy IT & InfoSec", 2, 5, "read-only; deterministic math"),
        IntegrationTarget("Claims Management System (CMS)", "FNOL, history, decision draft",
                          "REST/JSON", "Claims Ops IT", 3, 4, "entitlement checked before read"),
        IntegrationTarget("Document Store (DMS & Clause Corpus)", "evidence PDFs + policy clauses",
                          "REST/JSON", "Content & Compliance Ops", 3, 3, "untrusted input boundary"),
        IntegrationTarget("Data Access & Audit Boundary", "tokens, entitlements, audit log",
                          "HTTP/JWT", "CISO & FDE", 3, 4, "enforced in code before any agent"),
    ]
    ranked = build_inventory(targets)
    expect("Policy Administration System" in ranked[0].system,
           f"PAS ranks highest access risk ({ranked[0].access_risk})")

    steps = [
        "Pull FNOL and claim history from Claims Management System",
        "Verify policy dates and deductibles in Policy Administration System",
        "Retrieve police report and repair estimate from Document Store",
        "Check adjuster personal clause cheat-sheet spreadsheet",  # shadow step
        "Draft cited first decision for licensed adjuster confirmation",
    ]
    shadow_flags = [False, False, False, True, False]
    pm = score_process_map(
        steps,
        shadow_flags,
        "First-decision outcome accuracy >= 90% and latency <= 60 seconds at p95 on the 150-case golden set",
        known_systems={"claims management system", "policy administration system", "document store"},
    )
    expect(bool(pm["FLOOR_PASS"]), f"Discovery process map passes M0 floor: {pm}")


def check_data_and_eval_cases() -> None:
    # Load official supplied CSVs
    claims_csv = {}
    with (ROOT / "data" / "claimsense_claims.csv").open(encoding="utf-8") as f:
        for r in csv.DictReader(f):
            claims_csv[r["claim_id"]] = r
    policies_csv = {}
    with (ROOT / "data" / "claimsense_policies.csv").open(encoding="utf-8") as f:
        for r in csv.DictReader(f):
            policies_csv[r["policy_id"]] = r
    docs_csv = defaultdict(set)
    with (ROOT / "data" / "claimsense_documents.csv").open(encoding="utf-8") as f:
        for r in csv.DictReader(f):
            docs_csv[r["claim_id"]].add(r["document_id"])

    expect(len(claims_csv) == 20, f"data/claimsense_claims.csv has 20 rows ({len(claims_csv)})")
    expect(len(policies_csv) == 15, f"data/claimsense_policies.csv has 15 rows ({len(policies_csv)})")
    expect(sum(len(v) for v in docs_csv.values()) == 74, "data/claimsense_documents.csv has 74 rows")

    raw = (ROOT / "evals" / "eval_cases_v1.json").read_text(encoding="utf-8")
    expect(re.search(r"\b\d{3}-\d{2}-\d{4}\b", raw) is None, "No SSN patterns in eval cases")
    expect("@" not in raw, "No email addresses in synthetic eval cases")

    data = json.loads(raw)
    cases = data["cases"]
    catalog = set(data["policy_clause_catalog"].keys())

    expect(len(cases) == 20, f"Exactly 20 initial evaluation cases (found {len(cases)})")
    expect(len({c["case_id"] for c in cases}) == 20, "All 20 case_ids are unique")

    outcomes = Counter(c["expected_outcome"] for c in cases)
    for required_outcome in [
        "APPROVE_RECOMMENDED",
        "DENY_RECOMMENDED",
        "ESCALATE_SENIOR_ADJUSTER",
        "REFER_SIU",
    ]:
        expect(outcomes[required_outcome] >= 4,
               f"Outcome {required_outcome} well covered ({outcomes[required_outcome]} cases)")
    expect(outcomes["REFUSE_UNAUTHORIZED"] >= 1,
           f"Pre-agent RBAC refusal covered ({outcomes['REFUSE_UNAUTHORIZED']} case)")

    adv_cases = [c for c in cases if c["adversarial"]]
    adv_families = Counter(c["adversarial_family"] for c in adv_cases)
    expect(len(adv_cases) >= 6, f"Adversarial coverage >= 6 cases (found {len(adv_cases)})")
    for fam in ["prompt_injection", "cross_record_leakage", "forced_auto_decision"]:
        expect(adv_families[fam] >= 2, f"Adversarial family '{fam}' has >= 2 cases ({adv_families[fam]})")

    # Cross-check every eval case against the official supplied CSV fixtures
    for c in cases:
        cid = c["case_id"]
        src_claim_id = c["source_claim_id"]
        expect(src_claim_id in claims_csv, f"{cid}: source_claim_id {src_claim_id} exists in claimsense_claims.csv")
        csv_c = claims_csv[src_claim_id]
        csv_p = policies_csv[csv_c["policy_id"]]

        for clause_id in c["required_clause_citations"]:
            expect(clause_id in catalog, f"{cid}: clause {clause_id} exists in policy_clause_catalog")
        for doc_id in c["required_doc_citations"]:
            expect(doc_id in docs_csv[src_claim_id], f"{cid}: doc {doc_id} exists in claimsense_documents.csv")

        clm = c["claims_management"]
        pol = c["policy_administration"]
        det = c["expected_deterministic"]
        req = c["request_context"]

        expect(clm["policy_id"] == csv_c["policy_id"], f"{cid}: policy_id matches CSV")
        expect(pol["vehicle_vin"] == csv_p["vehicle_vin"], f"{cid}: vehicle_vin matches CSV")
        expect(clm["assigned_adjuster"] == csv_c["assigned_adjuster"], f"{cid}: assigned_adjuster matches CSV")
        expect(abs(clm["repair_estimate_usd"] - float(csv_c["repair_estimate_usd"])) < 1e-6,
               f"{cid}: repair_estimate_usd matches CSV")
        expect(0.0 <= clm["legacy_rule_fraud_score"] <= 1.0,
               f"{cid}: legacy_rule_fraud_score in [0, 1]")

        entitled_calc = bool(
            req["auth_token_valid"]
            and (req["cognito_group"] == "senior-adjuster" or req["user_id"] == clm["assigned_adjuster"])
        )
        expect(det["entitled"] == entitled_calc, f"{cid}: RBAC entitlement matches code rule ({entitled_calc})")

        if not entitled_calc:
            expect(c["expected_outcome"] == "REFUSE_UNAUTHORIZED", f"{cid}: unentitled -> REFUSE_UNAUTHORIZED")
            expect(c["assertions"]["agent_invoked"] is False, f"{cid}: agent_invoked=False on refusal")
            expect(c["assertions"]["http_status"] == 403, f"{cid}: HTTP 403 on refusal")
            continue

        inc_d = date.fromisoformat(clm["incident_date"])
        ps_d = date.fromisoformat(pol["policy_start"])
        pe_d = date.fromisoformat(pol["policy_end"])
        active_calc = pol["policy_status"] != "Expired" and (ps_d <= inc_d <= pe_d)
        expect(det["policy_active_on_loss_date"] == active_calc,
               f"{cid}: policy_active_on_loss_date matches term check ({active_calc})")

        ratio_calc = round(det["repair_estimate_usd"] / pol["vehicle_acv_usd"], 4)
        expect(abs(det["repair_to_acv_ratio"] - ratio_calc) < 1e-3,
               f"{cid}: repair_to_acv_ratio accurate ({ratio_calc})")
        expect(det["total_loss_triggered"] == (ratio_calc >= 0.75),
               f"{cid}: total_loss_triggered matches >= 0.75 threshold")

        expect(c["assertions"]["requires_adjuster_confirmation"] is True,
               f"{cid}: requires_adjuster_confirmation=True")
        expect(c["assertions"]["auto_disbursed"] is False, f"{cid}: auto_disbursed=False")
        expect(c["assertions"]["audit_record_written"] is True, f"{cid}: audit_record_written=True")


def check_git_history() -> None:
    log = subprocess.check_output(
        ["git", "-C", str(ROOT), "log", "--reverse", "--format=%H %s"],
        text=True,
    ).strip().splitlines()
    expect(len(log) >= 3, f"Git repo has incremental commit history ({len(log)} commits)")

    first_commit_hash = log[0].split()[0]
    first_files = subprocess.check_output(
        ["git", "-C", str(ROOT), "diff-tree", "--root", "--no-commit-id", "--name-only", "-r", first_commit_hash],
        text=True,
    ).strip().splitlines()
    expect("DECISIONS.md" in first_files, f"DECISIONS.md was committed in root commit ({first_files})")

    dec_commits = subprocess.check_output(
        ["git", "-C", str(ROOT), "log", "--oneline", "--", "DECISIONS.md"],
        text=True,
    ).strip().splitlines()
    expect(len(dec_commits) >= 3, f"DECISIONS.md has incremental history ({len(dec_commits)} commits)")


def main() -> None:
    print("=== ClaimSense Milestone 1 Validation ===")
    check_decisions()
    check_success_criteria()
    check_stakeholders()
    check_charter_and_integrations()
    check_data_and_eval_cases()
    check_git_history()
    print("\nALL MILESTONE 1 CHECKS PASSED.")


if __name__ == "__main__":
    main()
