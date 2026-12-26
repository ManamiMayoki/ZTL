# Meridian System Architecture

## 1. Current Live Architecture (Vercel + Node Serverless)

1. **Client Tier (`src/`)**: React 18, TypeScript, Tailwind CSS v4, React Router v6, GSAP (with `gsap.context()` cleanup), and lazy-loaded Three.js scenes (`@react-three/fiber`, `drei`, `postprocessing`) inside `WebGLErrorBoundary` with automatic 2D SVG fallback for reduced-motion or non-WebGL browsers.
2. **API Gateway (`/api/*.ts`)**: Vercel Serverless Node/TypeScript functions:
   - `GET /api/health`
   - `POST /api/analyze`
   - `POST /api/plan`
   - `POST /api/copilot` (supports NDJSON streaming via `?stream=1`)
   - `POST /api/audit/verify`
   - `POST /api/security/redteam`
   All endpoints enforce `zod` schema validation, input sanitization, rate limiting (`120 req/min` per IP), role permission checks, and strict security headers (`vercel.json`).
3. **Deterministic Engine (`src/engine/alignment.ts`)**: Pure functions shared by both browser and `/api` runtime so alignment scores, gaps, priority rankings, seniority-blind tie-breaks, and Train/Redeploy/Hire decisions reconcile identically across all views.
4. **Simulated Citation-Locked AI Layer (`src/engine/agents.ts`, `src/engine/rag.ts`)**:
   - **Agent A**: Intake & RAG Retriever (40-skill alias normalization, max 20 rule clauses, transparent similarity scores).
   - **Agent B**: Deterministic Gap & Alignment Analyst.
   - **Agent C**: Ethics & Governance Critic (citation lock, regex PII redactor, heuristic fairness parity, HITL gate).
   - **Agent D**: Plan & Audit Emitter (`zod` contract check with single-retry deterministic fallback and SHA-256 hash chaining).

## 2. Reference Production Deployment Path (Docker + MongoDB)

For district-scale production deployments beyond the synthetic demo:
- **Containerized Services (Docker)**: Split the `/api` functions into containerized Node/TypeScript services behind an NGINX/API gateway with OIDC/SAML school district SSO.
- **Persistent Storage (MongoDB)**: Replace the synthetic seed and `localStorage` session store with in-country MongoDB replica sets partitioned by district cluster, storing staff competencies, approved plans, and append-only audit collections.
- **Sovereign Inference Enclave**: Route Agent A/D summarization to an air-gapped or Zero-Data-Retention LLM host inside the Bangladesh data residency boundary while keeping Agent B purely deterministic.
