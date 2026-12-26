# ROLE AND GOAL
You are a senior forward deployed engineer. Build, test, deploy and publish Meridian (tagline: "Right people. Right skills. Right classroom.") in this one run.
Selected challenge: AI School Workforce & Skills Alignment Platform.
Builder: Antigravity (use the terminal, browser and git/Vercel CLI yourself). Stack: React + TypeScript + Vite, Tailwind CSS, shadcn/ui, React Router, Three.js (@react-three/fiber, drei, postprocessing), GSAP, Vercel serverless functions in /api (Node/TypeScript), zod validation. No external AI key is needed: use a deterministic engine plus a simulated, citation-locked LLM layer with streamed traces.
Make every decision yourself. No questions, no TODOs, no placeholders, no lorem ipsum, no dead buttons.

# 1. PROBLEM AND USER
User: Head teachers, school HR leads and district education officers in Dhaka-area public and private schools, planning staffing for next term.
Pain: Subject teachers (ICT, English, science, special needs) are mismatched to classes. Skills gaps are found weeks late, by hand, in spreadsheets, 3 to 4 times a year. Result: about 1 in 3 classes is taught by a teacher without the needed subject skill, training money is spent on the wrong courses, and hiring happens after the term starts.
Success: share of classes taught by a skills-aligned teacher rises from 62% to 85%, and gap-planning time drops from 3 weeks to 1 day.

# 2. DOMAIN RULES
Real workflow today: collect staff CVs and certificates > list class needs per subject/grade > compare in spreadsheets > decide train, redeploy or hire > send PD requests > report to district.
Rules, terms and calculations (all must be visible in the UI with formulas):
- Skill proficiency scale 0 to 5 (0 none, 3 competent, 5 expert). Each class need has a required level and a weight 1 to 3.
- Staff alignment score = 100 x sum(min(current, required) x weight) / sum(required x weight), per staff member and role.
- Gap = max(0, required - current) x weight. School alignment = headcount-weighted average. District alignment = school-weighted average.
- Decision rule per gap: TRAIN if gap closable in <= 40 course hours and the person's current level >= required - 2; else REDEPLOY if another qualified staff member (level >= required) exists in the same cluster with spare load; else HIRE.
- Priority = gap x weight x urgency (urgency 1 to 3 by weeks until term start). Training ROI = alignment points gained per BDT 10,000 spent.
- Credential rules (example set, labelled "Example rules, verify with current NCTB/Ministry circulars"): valid B.Ed. or equivalent for subject teaching; CPD hours target per year; special-needs endorsement for inclusive classrooms; credential expiry alerts at 90, 30 and 7 days.
- Career-pathway alignment: map 6 student pathways (e.g., ICT/software, garments technology, healthcare, renewable energy, agriculture tech, education) to required school skills and local employers; show a "pathway readiness" score = share of required skills covered by staff.
Exceptions and edge cases: part-time and contract staff (reduced capacity), staff teaching out of field, expired credentials, ties in scoring (break by seniority-blind rule: lowest training cost, then alphabetical ID), missing data (show "Needs data" badge, never guess), duplicate skills under different names (alias table), one person overloaded across schools (cap 3 gap-assignments per person), unit/period conflicts.

# 3. FEATURE CLAIMS (publish this exact list at /features; each row has a working link)
F1. Skills Graph | Where: /app/skills-graph | Do: open and click a staff or skill node in the 3D graph | See: floating card with level, credential status, gaps
F2. Gap Analysis | Where: /app/gap-analysis | Do: pick school + term | See: alignment score, ranked gaps, formula and per-factor bars
F3. Train/Redeploy/Hire Planner | Where: /app/planner | Do: click "Generate plan" | See: recommended action per gap with cost, hours, ROI; approve/reject buttons
F4. PD Course Matcher | Where: /app/training | Do: choose a staff member | See: ranked courses with expected alignment gain and schedule conflicts
F5. Hiring Brief Generator | Where: /app/hiring | Do: select a HIRE gap | See: downloadable job brief (Markdown + printable HTML) with required skills
F6. Career Pathway Alignment | Where: /app/pathways | Do: choose a pathway | See: readiness score, missing skills, linked local employers
F7. 4-Agent AI Copilot | Where: /app/copilot | Do: choose one of 4 workflows or paste CSV/JSON | See: live agent trace, citations, confidence, downloadable plan
F8. Rules & Memory Drawer | Where: /app/copilot (drawer) | Do: add a custom rule (e.g., "Never assign a gap to staff with workload > 24 periods") | See: next run enforces it with a rule badge
F9. Hash-Chained Audit + Tamper Demo | Where: /audit | Do: Verify Chain, then Tamper Demo | See: chain passes, breaks visibly, restores; export CSV/JSON
F10. Red-Team Security Simulator | Where: /security | Do: run 3 attacks (forged certificate, prompt override to skip credential check, staff PII extraction) | See: threat score, guardrail trace, blocked outcome, audit entry
After the final test, set each claim's status on /features to Passed or "Not built" honestly (with the test timestamp).

# 4. CONTEXT (AI)
Data model (TypeScript types + JSON seed + API schemas): District, School(id, name, type, students, location), Staff(id, schoolId, role, contract, periodsPerWeek, credentials[], skills{skillId:level}), Skill(id, name, aliases[], category), ClassNeed(schoolId, subject, grade, skillId, requiredLevel, weight, termStart), Course(id, skillId, hours, costBDT, seatsLeft, schedule), JobOpening, Employer, Pathway, Rule(id, code, text, status, versionDate), AuditBlock.
Sample data: 1 fictional cluster "Dhaleshwari Education Cluster", 12 schools, 180 staff, 40 skills, 24 class needs per school group, 30 courses, 15 openings, 20 employers, 6 pathways, 14 rule clauses, 45 pre-chained audit blocks (SHA-256 computed at seed time). All synthetic and internally consistent (alignment totals must reconcile between pages). Include: 3 expiring credentials, 2 out-of-field teachers, 1 forged certificate case, 1 overloaded staff member, 1 school with an ICT gap of 3 levels.
Knowledge the AI uses: the rule clauses, skill taxonomy with aliases, course catalogue and curriculum-need documents (example standards, labelled "verify").
Retrieval: keyword + weighted alias matching with a transparent similarity score; show retrieved vs rejected passages; every statement cites a clause ID (e.g., RULE-CRED-03). Citation lock: an uncited or unknown clause is blocked and shown as "Verify".
Memory: session rules and staff-preference notes persist in localStorage (versioned key, schema migration) until deleted or "Reset Demo Data"; editable and deletable in the drawer.
Never use: real personal data, real school or person names, unsourced facts, protected attributes (gender, religion, ethnicity, age, disability status) in any score.

# 5. AGENTS AND HARNESS (AI)
Agent A Intake & RAG Retriever: input = uploaded/pasted staff or need data or a selected workflow; tools = parser, rule retriever, alias matcher; output = normalized JSON + retrieved clauses with scores; limit = 5 s, max 20 clauses.
Agent B Gap & Alignment Analyst: input = Agent A JSON; tools = deterministic engine from Section 2; output = alignment scores, ranked gaps, train/redeploy/hire decisions with cost, hours, ROI; limit = pure functions, same result on every run.
Agent C Ethics & Governance Critic: input = Agent B output; tools = citation verifier, PII redactor, fairness checker; output = pass/fail checks, redacted data, fairness metric (recommendation rate parity across contract type, tenure band and school size; flag if ratio < 0.8, labelled "heuristic"), HITL flag when confidence < 90% or credential data is missing.
Agent D Plan & Audit Emitter: input = approved results; output = downloadable plan (JSON, Markdown, printable HTML) and a SHA-256 audit block chained to the previous hash.
Check every AI output against a zod schema and the citation lock. If it fails: retry once with the deterministic template; if it still fails, show the engine result with a "Fallback" badge and log the failure.
A human must approve: any HIRE decision, any redeployment, any credential-based exclusion, any admin rule change. The AI never decides final employment actions (banner: "AI recommends; people decide").
Log every AI decision, approval, guardrail block and admin change to /audit. Per-agent latency, tokens and confidence are displayed in traces.

# 6. BUILD LOOP (AI)
Plan > build > test > fix > re-test. Test every F-claim and every route below in a real browser session (desktop and a 390px phone viewport). Check console errors and horizontal overflow on every route.
Exit when: all F-claims pass, no console errors, every route returns a page, engine unit tests pass (alignment formula, decision rule, tie-breaks, hash chain).
Stop after 3 fix rounds; then mark unfinished items "Not built" on /features.
In the product: score the AI layer against 12 labelled test cases (e.g., correct train/redeploy/hire decision, citation present, PII redacted, forged certificate blocked, injection blocked, fairness ratio computed, missing-data handled, tie-break correct) and show pass/fail, pass rate and run time at /audit under "AI Evaluation".

# 7. ROUTES (public, no login wall)
/ /app /app/skills-graph /app/gap-analysis /app/planner /app/training /app/hiring /app/pathways /app/copilot /features /demo-user /demo-admin /admin /data /security /architecture /presentation /pitchdeck /audit /docs /documentation (alias of /docs) /prompt (shows this Master Prompt with a copy button and word/character count) and a 404 page with links back.
One-click demo entry: top utility bar with role switcher (Public Visitor | Demo School HR Lead -> /demo-user | Demo District Officer -> /demo-admin), "Reset Demo Data", theme toggle, EN/বাংলা toggle for navigation and key labels, command palette (Ctrl/Cmd+K). Sample data already loaded. Short guided tour (5 steps, skippable, replayable from the header). Works on a phone (collapsible sidebar; icon + 1-2 word labels).
Page contents:
- `/` Hero with a one-line message, 3 metric cards (labelled "simulated demo benchmarks"), quick test (pick school + subject -> instant alignment score and top gap), launch buttons.
- `/demo-user` as Farzana Akter, Head Teacher, Greenfield Model School (fictional): alignment dashboard, 2 flagged items (expiring credential; ICT gap needing a hire) with working "Approve Plan" and "Escalate to District" buttons that update metrics and /audit; staff table (search/filter/sort); downloadable certificates and reports.
- `/demo-admin` as Imran Hossain, District Education Officer (fictional): cluster heat-map, ranked school gaps, approval queue, model-routing selector (Frontier Reasoning | Fast General | Sovereign Air-Gapped) that changes latency/cost/confidence, confidence slider that changes HITL volume live, "Simulate Term-Start Staffing Shock" button (10 resignations -> alignment drops, guardrails hold, plan regenerates, audit blocks appended).
- `/admin` edit system prompt, temperature, token limit and tool scopes for all 4 agents (validated, versioned, diff view, rollback); working switches: PII Redaction, Citation Lock, Fairness Parity Check, Strict Credential Enforcement; HITL rules; every change writes an audit block and changes later agent behavior.
- `/data` explorer for Rule Corpus, Staff/Skill store, Audit Memory (search, filter, paginate); schema viewer; JSON & CSV export; 3D residency nodes (Bangladesh region, District store, Zero-Retention LLM enclave) with jurisdiction selector and Zero-Data-Retention toggle.
- `/security` posture matrix (SOC 2 Type II, ISO 27001, GDPR, Bangladesh data-protection direction, EU AI Act employment/education high-risk mapping, OWASP LLM Top 10) as "design-aligned/controls mapped", never certified; red-team simulator (F10).
- `/architecture` real 3D node-and-pulse diagram: Vercel React client > /api gateway with guardrail middleware > 4-agent orchestrator > RAG rule store + data store > hash-chained audit ledger; clickable nodes show responsibilities and SLOs; list the Vercel CLI + GitHub flow and the production path (Docker + MongoDB) honestly as a reference.
- `/presentation` full-screen 8-slide judge walkthrough with GSAP transitions, Left/Right keys, on-screen controls, slide dots, deep links and a 60-minute timer.
- `/pitchdeck` 8 slides: Title; the problem; the Meridian solution; live product proof (links); agents + memory + data-sovereignty moat; business model; scale plan; impact. Slide 6 must hold the Section 9 numbers.
- `/docs` tabs: Quickstart (3-minute judge click path), Agents/RAG/Three.js specs, REST API and examples (copy buttons), Responsible AI & Data Policy, Deployment Guide.

# 8. SECURITY, DATA AND RESPONSIBLE AI
Roles and permissions (simulated, enforced in the API and UI): Public Visitor (read-only demo), School HR Lead (own school, can approve plans), District Officer (cluster-wide, approves HIRE/redeploy), Admin (rules and agent config). Every role switch is logged.
Validate all input with zod; sanitize file/CSV/text input; size limits; rate-limit the API; security headers; never use eval or innerHTML with user data. Keep secrets in Vercel environment settings, never in code or the repo; provide .env.example.
Data location, retention, consent and deletion: all data is synthetic; browser localStorage only; "Reset Demo Data" and a "Delete my session data" button; staff data minimization; retention shown as 30 days in the policy; consent banner explaining synthetic data.
Bias checks and explanation: protected attributes are never used; fairness parity metric displayed per run; every recommendation has a "Why this?" panel with formula inputs; HITL on low confidence.
Known limits (shown in UI and /docs): rules are examples and need verification; skill levels are self/assessor reported; AI cannot make employment decisions; scores are decision support.

# 9. BUSINESS (show at /pitchdeck, label every figure "Projection")
Who pays: school owners, school groups and district/education authorities (B2B/B2G).
Price: BDT-equivalent subscription per school per year: Year 1 US$2,400, Year 2 US$3,000, Year 3 US$4,000, Year 4 US$5,000, Year 5 US$6,000 blended average (Starter/District/Enterprise mix plus training-marketplace and hiring-brief fees).
Cost to serve: about US$900 per school per year (hosting, AI inference, support).
Customers and revenue (Projection, show arithmetic in a table):
Y1: 60 schools x $2,400 = $144,000
Y2: 600 x $3,000 = $1,800,000
Y3: 3,000 x $4,000 = $12,000,000
Y4: 8,500 x $5,000 = $42,500,000
Y5: 16,700 x $6,000 = $100,200,000 (reaches US$100M)
Add gross margin per year, a "cost of a bad staffing term vs Meridian" comparison, and a one-line assumption under each row.
Local: Dhaka cluster pilots with 12 schools, then Dhaka division. National: Bangladesh district packs, Bangla-first, NCTB curriculum mapping, ministry reporting formats. Global: first 3 countries India, Nepal, Vietnam (languages: Hindi/Bengali, Nepali, Vietnamese; currencies INR, NPR, VND; local credential and data-residency laws mapped per country pack; in-country data hosting option).

# 10. LAUNCH AND MARKETING (publish it)
Publish at `/launch` (add it to the sidebar) with: landing-page hero, one-line message ("Find every skills gap in a day, not a term."), launch post text (copy button), channel plan (LinkedIn, education Facebook groups, district workshops, teacher-trainer networks, EdTech events), and a first-100-customers plan (30 pilot schools through district officers, 40 through school-group owners, 30 through teacher-training institutes, with weekly targets).

# 11. DESIGN, DEPLOY AND PROVE
Design rules (mandatory): dark default bg #070B1A, text #F8FAFC/#CBD5E1, indigo #6366F1, cyan #22D3EE, success #10B981, warning #F59E0B, danger #EF4444; crisp light mode. Body text 16px minimum, no 10-11px copy, h1 48-64px hero / 32px pages, line-height 1.6, max 65ch. Cut text: one-line headline per page, metric cards, badges, tabs/accordions/drawers for detail; cards p-6 to p-8, gaps of 24px. Glass cards (bg-[#0E1530]/80 backdrop-blur border border-white/10 rounded-2xl), lucide-react icons, toasts for every action, WCAG AA, focus rings.
Real 3D (never placeholder boxes), shown by default: `/` Polaris-style "Skills Constellation" (school nodes orbiting a glowing core, clickable nodes with KPI pills, starfield, bloom); `/app/skills-graph` interactive staff-skill network; `/architecture` and `/data` glowing node-and-pulse networks; OrbitControls with damping. Lazy-load every canvas inside an Error Boundary; show the 2D SVG fallback ONLY if WebGL fails or prefers-reduced-motion is on. Dispose resources on unmount; cap devicePixelRatio. GSAP: gsap.context() with cleanup, timelines for agent pipeline and slides, ScrollTrigger on `/` only. Procedural geometry only.
Git and deploy (ONE branch only: main):
1. In the project root run git init if needed, set branch main, add a proper .gitignore, commit, and push to the already-configured origin remote on main (if no remote exists, run `gh repo create meridian --public --source=. --push`).
2. Provide vercel.json with the SPA rewrite so direct URLs work, /api functions, and security headers.
3. Run `vercel --prod --yes` using the already logged-in and linked Vercel CLI (run `vercel link --yes` if the project is unlinked). Never print or commit tokens. If the repo is connected to Vercel Git, every later push to main auto-deploys; if it is not, run `vercel git connect` once.
4. After deploy, open the public URL as a logged-out visitor (fresh incognito context), check every route and every F-claim, check the console and mobile layout, and fix problems with a new commit, push, and `vercel --prod --yes` (max 3 rounds).
5. Write the results (route status, F-claim status, evaluation pass rate, test time, commit SHA, deployment URL) to /audit as audit blocks and to /features.
6. Deliverables: README.md (judge quickstart, route map, honest architecture note, how to redeploy), ARCHITECTURE.md, RESPONSIBLE_AI.md, SECURITY.md, .env.example, LICENSE.
Finish by printing the public URL, the GitHub repo URL and the Vercel project URL.