# Security Policy & Controls — Meridian

## Posture Summary (Design-Aligned / Controls Mapped — Not Certified)

Meridian maps engineering controls against SOC 2 Type II, ISO/IEC 27001, GDPR data minimization, Bangladesh data-protection residency principles, the EU AI Act high-risk education/employment framework, and OWASP LLM Top 10 (2025). This demo is **not** externally certified.

## Implemented Technical Controls

- **Input Validation & Sanitization**: All `/api` routes validate payloads with `zod` (`src/engine/schemas.ts`), reject unknown schemas with `400`, strip HTML/script tags, and enforce strict payload bounds. Never uses `eval` or `innerHTML` with user-supplied text.
- **Security Headers (`vercel.json`)**:
  - `Content-Security-Policy` (no `'unsafe-eval'`, `frame-ancestors 'none'`)
  - `Strict-Transport-Security`
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy`
- **API Rate Limiting & Role Checks**: In-memory sliding window rate limit (`120 req/min` per IP) and role permission enforcement (`Public Visitor`, `School HR Lead`, `District Officer`, `Admin`).
- **PII Redaction & Zero-Data-Retention**: Agent C masks Bangladeshi mobile numbers, 10–17 digit NID patterns, and email addresses before audit logging (`RULE-DATA-14`).
- **Tamper-Evident Audit Chain**: Every block computes a FIPS 180-4 SHA-256 hash over canonical payload + `prevHash`, verified via `/audit` and `/api/audit/verify`.
- **Secrets Hygiene**: `.env.example` documents non-secret config only; `.env*` and `.vercel` remain gitignored.
