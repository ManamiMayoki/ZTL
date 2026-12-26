# Meridian — AI School Workforce & Skills Alignment Platform

**Tagline:** *Right people. Right skills. Right classroom.*

Meridian helps head teachers, school HR leads, and district education officers in Dhaka-area schools detect subject skills gaps, credential expiries, and timetable mismatches before term start—combining a deterministic workforce math engine with a citation-locked 4-agent AI copilot.

## Judge 3-Minute Quickstart

1. Open **`/`** to inspect the interactive **3D Skills Constellation** (12 Dhaka schools) and run the **Instant Staffing Quick Test**.
2. Open **`/features`** for direct clickable links to all 10 verified feature claims (**F1–F10**).
3. Switch personas from the top bar:
   - **`/demo-user`** (*Farzana Akter*, Head Teacher, Greenfield Model School): resolve the 7-day expiring credential & escalate the 3-level ICT HIRE gap.
   - **`/demo-admin`** (*Imran Hossain*, District Education Officer): view the 12-school heatmap, switch model routing tiers, adjust the HITL confidence slider, and trigger **Simulate Term-Start Staffing Shock**.
4. Open **`/app/copilot`** (**F7 & F8**): run one of 4 workflows or paste CSV/JSON, open the **Rules & Memory Drawer**, add `"Never assign a gap to staff with workload > 24 periods"`, and verify the enforced rule badge on the next run.
5. Open **`/audit`** (**F9**) and **`/security`** (**F10**): verify the 45+ SHA-256 hash-chained blocks, run **Tamper Demo → Restore Chain**, inspect the **12 AI Evaluation cases**, and run all 3 **Red-Team attacks**.

## Route Map (All Public, No Login Wall)

- `/` — Landing Hero, 3D Skills Constellation, 3 Demo Benchmarks, Instant Quick Test
- `/app` — Workspace Overview & Formulas
- `/app/skills-graph` — **F1:** 3D Staff–Skill Graph + Floating Inspector Card
- `/app/gap-analysis` — **F2:** School & Term Gap Analysis + Per-Factor Bars
- `/app/planner` — **F3:** Train / Redeploy / Hire Action Planner + Approval Gates
- `/app/training` — **F4:** PD Course Matcher + Period Schedule Conflict Detection
- `/app/hiring` — **F5:** Hiring Brief Generator (Markdown & Printable HTML)
- `/app/pathways` — **F6:** 6 Student Career Pathways + 20 Linked Dhaka Employers
- `/app/copilot` — **F7 & F8:** 4-Agent AI Copilot + Rules & Memory Drawer
- `/features` — **F1–F10** Verification Matrix
- `/demo-user` — Head Teacher Persona (*Farzana Akter*)
- `/demo-admin` — District Officer Persona (*Imran Hossain*)
- `/admin` — Agent System Prompts, Diff/Rollback, Guardrail & HITL Switches
- `/data` — Rule/Staff/Audit Store Explorer, CSV/JSON Export & 3D Residency Topology
- `/security` — Compliance Mapping & **F10** Red-Team Security Simulator
- `/architecture` — 3D Node-and-Pulse Architecture Diagram
- `/presentation` — Full-Screen 8-Slide Walkthrough with 60-Minute Timer
- `/pitchdeck` — 8-Slide Commercial & Scale Deck (with Section 9 Projections)
- `/launch` — Go-to-Market Hero, Launch Copy, Channels & First-100-Customers Plan
- `/audit` — **F9** SHA-256 Ledger + Tamper Demo + **12-Case AI Evaluation**
- `/docs` (alias `/documentation`) — Quickstart, Specs, REST API, Policy & Deploy Guide
- `/prompt` — Full Verbatim Master Prompt with Copy & Word/Character Counts

## Honest Architecture Note

This hackathon/competition deployment runs as a **React 18 + Vite + TypeScript** SPA paired with **Vercel Serverless Node/TypeScript API routes (`/api/*`)** and **synthetic JSON seed data** (*Dhaleshwari Education Cluster*: 12 schools, 180 staff, 40 skills, 72 class needs, 30 courses, 15 openings, 20 employers, 6 pathways, 14 rule clauses, 45 SHA-256 audit blocks). No external LLM API keys or paid databases are required; AI traces are generated deterministically with citation locks and zod validation, and custom session rules persist in browser `localStorage`. See [ARCHITECTURE.md](./ARCHITECTURE.md) for the reference production path (Docker + MongoDB).

## Local Development & Redeploy

```bash
npm install
npm test        # Vitest engine + hash-chain + 12 AI eval cases
npm run build   # TypeScript check + Vite production bundle
vercel --prod --yes
```
