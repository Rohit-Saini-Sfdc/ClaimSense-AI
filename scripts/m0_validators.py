"""M0 Discovery & Scoping validators extracted verbatim from the course companion notebook.

Source: reference/m0_discovery_scoping_reference.ipynb (originally notebook.ipynb)
Use these helpers to self-check ClaimSense Week 1 deliverables against the M0 rubric:
  - Decision / write_decisions_md / lint_decision
  - score_criterion / grade_criteria_set
  - Veto / Stakeholder / build_raci
  - IntegrationTarget / build_inventory
  - score_process_map
"""

from __future__ import annotations

import datetime
import re
import textwrap
from dataclasses import dataclass, field
from enum import Enum
from typing import Iterable, Sequence


# ---------------------------------------------------------------------------
# 1. DECISIONS.md (ADR-lite)
# ---------------------------------------------------------------------------

@dataclass
class Decision:
    decision: str
    why: str
    alternatives: str
    owner: str
    revisit: str
    date: str = field(default_factory=lambda: datetime.date.today().isoformat())

    def to_markdown(self) -> str:
        return textwrap.dedent(f"""\
        ## {self.date} - {self.decision}
        - **Decision:** {self.decision}
        - **Why:** {self.why}
        - **Alternatives considered:** {self.alternatives}
        - **Owner:** {self.owner}
        - **Revisit when:** {self.revisit}
        """).strip()


def write_decisions_md(decisions: Sequence[Decision], path: str) -> str:
    header = "# DECISIONS.md\n\nEngagement decision log (ADR-lite). Newest first.\n"
    body = "\n\n".join(d.to_markdown() for d in reversed(decisions))
    with open(path, "w", encoding="utf-8") as f:
        f.write(header + "\n" + body + "\n")
    return path


def lint_decision(d: Decision) -> list[str]:
    """Returns a list of problems. Empty list == a good entry."""
    problems: list[str] = []
    if len(d.why.split()) < 4:
        problems.append("Why is too thin - explain the reasoning, not just the choice")
    if d.alternatives.strip().lower() in ("", "n/a", "none", "na"):
        problems.append("Alternatives is empty - every real decision had a road not taken")
    if not d.owner.strip():
        problems.append("Owner missing - decisions need an accountable name")
    return problems


# ---------------------------------------------------------------------------
# 2. Eval-anchored success criteria
# ---------------------------------------------------------------------------

VAGUE_WORDS = {
    "faster", "better", "accurate", "accurately", "good", "great", "improve", "improved",
    "efficient", "efficiently", "quickly", "quick", "robust", "seamless", "smart", "smarter",
    "easy", "easier", "reliable", "high-quality", "optimal", "significantly", "a lot", "some",
}

NUMBER_RE = re.compile(
    r"(\d+(?:\.\d+)?\s*%|\bzero\b|\b0\b|\d+(?:\.\d+)?\s*"
    r"(?:min|minute|minutes|sec|second|seconds|hour|hours|day|days|"
    r"cases|disputes|cents|dollars|\$))",
    re.I,
)
COMPARATOR_RE = re.compile(
    r"(>=|<=|>|<|=|\bat least\b|\bat most\b|\bno more than\b|"
    r"\bunder\b|\bover\b|\bbelow\b|\babove\b|\bequal\b|"
    r"\bexactly\b|\bwithin\b)",
    re.I,
)
POPULATION_RE = re.compile(
    r"(\bon\b|\bof\b|\bper\b|\bType[- ]?[AB]\b|\bgolden\b|"
    r"\bcases\b|\bdisputes\b|\bset\b|\bsubset\b|\bpopulation\b)",
    re.I,
)


@dataclass
class CriterionScore:
    text: str
    has_number: bool
    has_comparator: bool
    has_population: bool
    vague_terms: tuple[str, ...]
    verdict: str
    notes: tuple[str, ...]


def score_criterion(text: str) -> CriterionScore:
    has_number = bool(NUMBER_RE.search(text))
    has_comparator = bool(COMPARATOR_RE.search(text))
    has_population = bool(POPULATION_RE.search(text))
    found_vague = tuple(
        w for w in VAGUE_WORDS if re.search(r"\b" + re.escape(w) + r"\b", text, re.I)
    )
    notes: list[str] = []
    if not has_number:
        notes.append("no measurable threshold (add a number: %, count, time, $)")
    if not has_comparator:
        notes.append("no comparator (>=, <=, zero, at least, within...)")
    if not has_population:
        notes.append("no population (on WHAT cases? e.g. the golden evaluation set?)")
    if found_vague and not has_number:
        notes.append(f"relies on adjectives {list(found_vague)} instead of a metric")
    if has_number and has_population:
        verdict = "MEASURABLE"
    elif has_number:
        verdict = "PARTIAL (has a number, missing population)"
    else:
        verdict = "VAGUE"
    return CriterionScore(
        text, has_number, has_comparator, has_population, found_vague, verdict, tuple(notes)
    )


def grade_criteria_set(criteria: Sequence[str]) -> dict[str, object]:
    measurable = [c for c in criteria if score_criterion(c).verdict == "MEASURABLE"]
    has_guardrail = any(
        re.search(r"\b(0|zero)\b", c, re.I)
        and re.search(r"breach|error|leak|harm", c, re.I)
        for c in criteria
    )
    floor_pass = len(measurable) >= 4
    return {
        "total": len(criteria),
        "measurable": len(measurable),
        "has_guardrail": has_guardrail,
        "FLOOR_PASS (>=4 measurable)": floor_pass,
    }


# ---------------------------------------------------------------------------
# 3. Stakeholder / RACI builder
# ---------------------------------------------------------------------------

class Veto(Enum):
    NONE = "none"
    HARD = "hard"           # can stop it dead (e.g. CISO / Legal / Compliance)
    QUIET = "quiet"         # kills it silently (front-line users route around a bad tool)
    BANDWIDTH = "bandwidth" # blocks by being unavailable (overloaded platform/data lead)


@dataclass
class Stakeholder:
    name: str
    role: str
    raci: str               # one of R / A / C / I (or combos like 'C/R')
    veto: Veto
    wants: str
    how_we_lose_them: str
    on_org_chart: bool = True


def build_raci(stakeholders: Sequence[Stakeholder], decision: str) -> dict[str, object]:
    accountable = [s for s in stakeholders if "A" in s.raci.split("/")]
    problems: list[str] = []
    if len(accountable) != 1:
        problems.append(f"RACI needs exactly ONE Accountable, found {len(accountable)}")
    hidden_vetoes = [s for s in stakeholders if s.veto != Veto.NONE and not s.on_org_chart]
    if not hidden_vetoes:
        problems.append(
            "No off-org-chart veto found - you probably missed the front-line users"
        )
    return {
        "decision": decision,
        "accountable": accountable,
        "hidden_vetoes": hidden_vetoes,
        "problems": problems,
    }


# ---------------------------------------------------------------------------
# 4. Integration inventory
# ---------------------------------------------------------------------------

@dataclass
class IntegrationTarget:
    system: str
    data: str
    protocol: str
    owner: str
    technical_effort: int      # 1 (easy) .. 5 (hard)
    political_difficulty: int  # 1 (easy) .. 5 (hard)
    identity_note: str

    @property
    def access_risk(self) -> int:
        # Political difficulty dominates technical effort
        return self.political_difficulty * 2 + self.technical_effort


def build_inventory(targets: Iterable[IntegrationTarget]) -> list[IntegrationTarget]:
    return sorted(targets, key=lambda t: t.access_risk, reverse=True)


# ---------------------------------------------------------------------------
# 5. Discovery process map self-check
# ---------------------------------------------------------------------------

def score_process_map(
    steps: Sequence[str],
    shadow_flags: Sequence[bool],
    success_definition: str,
    known_systems: set[str],
) -> dict[str, object]:
    """Check process map has >=1 shadow step, >=3 systems touched, and measurable success."""
    assert len(steps) == len(shadow_flags), "each step needs a shadow flag"
    has_shadow = any(shadow_flags)
    systems_hit = {s for st in steps for s in known_systems if s.lower() in st.lower()}
    enough_systems = len(systems_hit) >= 3
    success_measurable = score_criterion(success_definition).verdict in (
        "MEASURABLE",
        "PARTIAL (has a number, missing population)",
    )
    floor = has_shadow and enough_systems and success_measurable
    return {
        "has_shadow_step": has_shadow,
        "systems_touched": sorted(systems_hit),
        "enough_systems (>=3)": enough_systems,
        "success_is_measurable": success_measurable,
        "FLOOR_PASS": floor,
    }
