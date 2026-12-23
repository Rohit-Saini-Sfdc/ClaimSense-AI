# DECISIONS.md

Engagement architectural decision log (ADR-lite) for the **ClaimSense AI** capstone engagement. Newest first.

## 2026-12-23 - ADR-001: Enforce discovery-only scoping in Week 1 before building agent code
- **Decision:** Keep Week 1 strictly focused on customer discovery, engagement chartering, stakeholder alignment, quantified success criteria, and an initial 20-case evaluation baseline — writing zero production agent or cloud infrastructure code until Week 2 architecture and scoping sign-off.
- **Why:** The client's core pain is cross-system integration friction, unrecorded reasoning, and inconsistent human/rule-table decisions across claims management, policy administration, and the document store. Jumping into prompt engineering or agent prototypes before agreeing on the four decision outcomes, trust boundaries, and dispute-settling metrics risks automating the wrong bottleneck and triggering an immediate veto from InfoSec, Legal, or daily adjusters.
- **Alternatives considered:** Build an immediate LLM demo over mock claim PDFs in Week 1 to show early momentum (rejected — demo-first momentum toward undefined acceptance criteria creates rework, omits entitlement boundaries, and repeats the failure mode of unintegrated GenAI pilots).
- **Owner:** Forward-Deployed Engineer (ClaimSense Engagement Lead)
- **Revisit when:** Engagement charter, stakeholder RACI, four quantified success criteria, and initial 20-case evaluation baseline are committed and reviewed before Week 2 SoW and architecture design.
