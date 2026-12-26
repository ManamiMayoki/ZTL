import type { VercelRequest, VercelResponse } from '@vercel/node';
import { applySecurityHeaders, checkRateLimit, checkRolePermission } from './_shared.js';
import {
  SEED_CLASS_NEEDS,
  SEED_COURSES,
  SEED_GOVERNANCE,
  SEED_RULES,
  SEED_SCHOOLS,
  SEED_SKILLS,
  SEED_STAFF,
} from '../src/data/seed.js';
import { generateDeterministicPlan } from '../src/engine/alignment.js';
import { PlanRequestSchema } from '../src/engine/schemas.js';

export default function handler(req: VercelRequest, res: VercelResponse) {
  applySecurityHeaders(res);
  if (!checkRateLimit(req, res)) return;
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed; use POST.' });
  }

  const parsed = PlanRequestSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Validation failed',
      issues: parsed.error.flatten(),
    });
  }

  const perm = checkRolePermission(parsed.data.role ?? 'District Officer', [
    'Public Visitor',
    'School HR Lead',
    'District Officer',
    'Admin',
  ]);
  if (!perm.allowed) {
    return res.status(403).json({ error: perm.reason });
  }

  const rules = [...SEED_RULES, ...(parsed.data.customRules ?? [])];
  const governance = {
    ...SEED_GOVERNANCE,
    strictCredentialEnforcement:
      parsed.data.strictCredentialEnforcement ?? SEED_GOVERNANCE.strictCredentialEnforcement,
    confidenceThreshold:
      parsed.data.confidenceThreshold ?? SEED_GOVERNANCE.confidenceThreshold,
  };

  const recommendations = generateDeterministicPlan(
    {
      schools: SEED_SCHOOLS,
      staff: SEED_STAFF,
      skills: SEED_SKILLS,
      classNeeds: SEED_CLASS_NEEDS,
      courses: SEED_COURSES,
      rules,
      governance,
    },
    parsed.data.schoolId
  );

  return res.status(200).json({
    ok: true,
    banner: 'AI recommends; people decide.',
    count: recommendations.length,
    totalCostBDT: recommendations.reduce((s, r) => s + r.costBDT, 0),
    recommendations,
  });
}
