# Week 13 — Customer Discovery & Scoping

## Post-class material

The assignment for this week and everything you need to complete it before the next session.


---

# Milestone M0 — The Engagement Charter

## Milestone M0 — The Engagement Charter

**Capstone:** The Meridian Engagement Dossier · **Milestone 0 of 4 (+2 extensions)**
**Due:** before Week 14
**Effort:** ~3–4 hours
**Stack note:** no code or cloud this week. Git + a text editor only. **Cost: $0.**

---

### The assignment

You ran kickoff at Meridian Bank. Now turn what you learned into the **Engagement Charter** — the document that defines the engagement before anyone writes a line of agent code. Every later milestone builds on this one. The acceptance criteria you write here become the W14 SoW's acceptance criteria and the W17 eval suite, so write them like you'll be graded against them, because you will.

Initialize your capstone repo and produce the five artifacts below in `capstone/M0-charter/`. Commit `capstone/DECISIONS.md` first and keep committing to it as you make choices — the history is part of the grade.

> **You start this in class.** In the M0 activity block, you create all five files in your repo and
> write **two things live**: the opening `DECISIONS.md` entry, and **one** eval-anchored success
> criterion (pasted into chat). In class you then see what a graded criterion looks
> like — weak adjectives vs `[metric][threshold][population]`. You finish the remaining three artifacts
> as the take-home below. So the floor is already moving before you leave the room.

---

### The five required artifacts (the floor — everyone passes)

#### 1. Problem statement (`charter/problem-statement.md`)
One tight paragraph. The **real** problem, not the symptom. What is actually slow, who feels it, what it costs, and what the hard constraint is (hint: Reg E's 10-business-day clock). Avoid adjectives; name the mechanism.

#### 2. Eval-anchored success criteria (`charter/success-criteria.md`)
At least **four** criteria, each phrased as `[metric] [threshold] [on what population]` — measurable and testable on day one. At least one must come from the Head of Ops's own words (zero Reg E breaches; human-in-the-loop on the hard cases). No adjectives. If you can't write the test, it's not a criterion.

#### 3. Stakeholder / RACI map (`charter/stakeholders.md`)
Every person who can authorize, block, or veto. For each: their RACI role for "the pilot succeeds," whether they hold a veto (and what kind — hard / quiet / bandwidth), what they want, and how you lose them. Must include at least one **veto-holder who is not on the formal org chart** (the analysts).

#### 4. Integration inventory (`charter/integrations.md`)
Every system the agent must touch. For each: what data it holds, the protocol, the owner, and an **access-difficulty rating that separates technical from political** difficulty. Must correctly identify the core banking system as the politically-hardest despite being technically simple.

#### 5. `DECISIONS.md` (repo root, initialized)
ADR-lite. At least the opening entry: *"W13 is discovery only — no build until success criteria are agreed."* Each entry: **Decision / Why / Alternatives considered / Owner / Revisit-trigger.** The Why and Alternatives fields are where the marks are.

---

### Graded artifact checklist

Tick every box. The notebook's helpers will check the mechanical ones for you.

**Problem statement**
- [ ] One paragraph, names the real problem (not "disputes are slow")
- [ ] States the Reg E 10-business-day constraint explicitly
- [ ] Quantifies the pain (volume, handle time, breach rate, or $ of provisional-credit error)
- [ ] No solution language — it describes the problem, not the agent

**Eval-anchored success criteria**
- [ ] ≥4 criteria, each in `[metric] [threshold] [population]` form
- [ ] Every criterion is measurable and testable (would pass `score_criterion()` as MEASURABLE)
- [ ] ≥1 criterion traces to the Head of Ops's words (zero Reg E breaches OR human-on-hard-cases)
- [ ] ≥1 criterion is a *guardrail / do-no-harm* criterion (e.g. agent-caused breaches = 0)
- [ ] No bare adjectives ("faster," "better," "accurate") without a number

**Stakeholder / RACI map**
- [ ] All five named stakeholders present (the CIO, the Head of Ops, the CISO, the data lead, analysts)
- [ ] Exactly one **Accountable** for "the pilot succeeds"
- [ ] Veto type labeled for each (hard / quiet / bandwidth / none)
- [ ] ≥1 veto-holder who is NOT on the formal org chart
- [ ] "How we lose them" filled for every veto-holder

**Integration inventory**
- [ ] All four+ systems listed (core banking, ServiceNow, SharePoint, warehouse, the identity provider)
- [ ] Each row: data · protocol · owner · access difficulty
- [ ] Technical vs political difficulty separated
- [ ] Core banking correctly flagged politically-hardest
- [ ] "Identity" addressed (can the agent act as a specific user?)

**`DECISIONS.md`**
- [ ] Exists at repo root, committed first
- [ ] Opening entry present with all five fields
- [ ] ≥2 entries total (the discovery-only decision + at least one scoping choice)
- [ ] Each entry has a real Alternatives line (not "n/a")

**Repo hygiene**
- [ ] Clean structure (`charter/`, `DECISIONS.md` at root, a `README.md`)
- [ ] `DECISIONS.md` has commit history, not a single dump commit

---

### Stretch goals (optional)

- **Adversarial stakeholder analysis:** for each veto-holder, write the sentence they'd say to kill the pilot, and your one-line counter.
- **Risk-weighted integration inventory:** add a `political_risk × technical_effort` score per system and rank them; justify which you'd sequence first.
- **Pre-mortem:** assume the pilot failed in week 17. Write the three most likely reasons, traced back to something you could fix in M0 now.
- **Eval criteria with denominators:** specify the golden-set population for each criterion (e.g. "on the 150-case golden dispute set, Type-A subset").

---

### How this connects forward

| M0 artifact | Becomes, later |
|---|---|
| Eval-anchored success criteria | W14 SoW acceptance criteria · W17 eval suite |
| Stakeholder / RACI map | W14 procurement/CISO defense · W16 RBAC scoping |
| Integration inventory | W14 architecture · W16 MCP server tools |
| `DECISIONS.md` | every later week (scope-creep armor) |
| Problem statement | the steering-committee readout in W17 |

Nothing here is throwaway. M0 is the foundation the whole dossier stands on.

---

### Submission

Push `capstone/` to your capstone repo and post the 5-line progress update in your pod channel:
1. What I scoped · 2. The success criterion I'm most confident in · 3. The veto-holder I'm most worried about · 4. The integration I expect to fight for · 5. One open question for office hours.
