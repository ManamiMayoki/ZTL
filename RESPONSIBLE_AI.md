# Responsible AI Policy — Meridian

## Core Principles

1. **AI Recommends; People Decide**: Meridian never executes final employment actions automatically. Human sign-off is required for every HIRE brief, cross-school REDEPLOY decision, credential-based exclusion, admin rule edit, and low-confidence recommendation (`< 90%` default threshold).
2. **Zero Protected Attributes**: Gender, religion, ethnicity, age, and disability status are never collected, inferred, or weighted in any alignment score, ranking, tie-break, or hiring brief.
3. **Seniority-Blind Deterministic Scoring**: Candidate and course ties break strictly by lowest total cost (BDT) and alphabetical ID (`RULE-PLAN-07`).
4. **No Extrapolation on Missing Data**: Missing proficiency or credential records display a `"Needs data"` badge and trigger human verification rather than guessing values (`RULE-DATA-13`).
5. **Citation Lock & Transparency**: Every AI recommendation cites active `RULE-*` clauses; unknown or uncited claims are blocked and flagged `"Verify"`. Every recommendation includes a `"Why this?"` breakdown showing exact formula inputs.
6. **Heuristic Fairness Parity Monitoring**: Agent C computes recommendation-rate parity across contract type (`full-time`, `part-time`, `contract`), tenure band, and school size, flagging any ratio below `0.80` (explicitly labelled `"heuristic"`).

## Known Limits

- **Example Rules**: Seeded credential and CPD clauses (`RULE-CRED-01..04`) are example policies and must be verified against current NCTB and Ministry of Education circulars.
- **Self/Assessor Reported Inputs**: Alignment accuracy depends on verified school assessments and up-to-date credential logs.
- **Synthetic Demo Scope**: All 12 schools, 180 staff, 20 employers, and audit events in this public demo are 100% synthetic. Session edits remain strictly in browser `localStorage` (30-day policy) and can be cleared anytime via **Delete Session Data**.
