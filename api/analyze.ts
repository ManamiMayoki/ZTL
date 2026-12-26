import type { VercelRequest, VercelResponse } from '@vercel/node';
import { applySecurityHeaders, checkRateLimit } from './_shared.js';
import {
  SEED_CLASS_NEEDS,
  SEED_COURSES,
  SEED_GOVERNANCE,
  SEED_RULES,
  SEED_SCHOOLS,
  SEED_SKILLS,
  SEED_STAFF,
} from '../src/data/seed.js';
import { analyzeGaps, computeDistrictMetrics } from '../src/engine/alignment.js';
import { AnalyzeRequestSchema } from '../src/engine/schemas.js';

export default function handler(req: VercelRequest, res: VercelResponse) {
  applySecurityHeaders(res);
  if (!checkRateLimit(req, res)) return;
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed; use POST.' });
  }

  const parsed = AnalyzeRequestSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Validation failed',
      issues: parsed.error.flatten(),
    });
  }

  const snapshot = {
    schools: SEED_SCHOOLS,
    staff: SEED_STAFF,
    skills: SEED_SKILLS,
    classNeeds: SEED_CLASS_NEEDS,
    courses: SEED_COURSES,
    rules: SEED_RULES,
    governance: SEED_GOVERNANCE,
  };

  const metrics = computeDistrictMetrics(snapshot);
  const gaps = analyzeGaps(snapshot, parsed.data.schoolId);

  return res.status(200).json({
    ok: true,
    term: parsed.data.term ?? '2027 Term 1',
    schoolId: parsed.data.schoolId ?? 'ALL',
    districtAlignmentScore: metrics.districtAlignmentScore,
    alignedClassesShare: metrics.alignedClassesShare,
    schoolMetrics: parsed.data.schoolId
      ? metrics.schoolMetrics.filter((m) => m.schoolId === parsed.data.schoolId)
      : metrics.schoolMetrics,
    gaps,
    formula: 'Alignment = 100 * sum(min(current, required) * weight) / sum(required * weight)',
  });
}
