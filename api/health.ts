import type { VercelRequest, VercelResponse } from '@vercel/node';
import { applySecurityHeaders, checkRateLimit } from './_shared.js';
import {
  SEED_CLASS_NEEDS,
  SEED_COURSES,
  SEED_DISTRICT,
  SEED_EMPLOYERS,
  SEED_GOVERNANCE,
  SEED_PATHWAYS,
  SEED_RULES,
  SEED_SCHOOLS,
  SEED_SKILLS,
  SEED_STAFF,
} from '../src/data/seed.js';
import { computeDistrictMetrics } from '../src/engine/alignment.js';

export default function handler(req: VercelRequest, res: VercelResponse) {
  applySecurityHeaders(res);
  if (!checkRateLimit(req, res)) return;
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed; use GET.' });
  }

  const metrics = computeDistrictMetrics({
    schools: SEED_SCHOOLS,
    staff: SEED_STAFF,
    skills: SEED_SKILLS,
    classNeeds: SEED_CLASS_NEEDS,
    courses: SEED_COURSES,
    rules: SEED_RULES,
    governance: SEED_GOVERNANCE,
  });

  return res.status(200).json({
    ok: true,
    product: 'Meridian',
    tagline: 'Right people. Right skills. Right classroom.',
    cluster: SEED_DISTRICT.name,
    counts: {
      schools: SEED_SCHOOLS.length,
      staff: SEED_STAFF.length,
      skills: SEED_SKILLS.length,
      classNeeds: SEED_CLASS_NEEDS.length,
      courses: SEED_COURSES.length,
      employers: SEED_EMPLOYERS.length,
      pathways: SEED_PATHWAYS.length,
      rules: SEED_RULES.length,
    },
    baseline: {
      districtAlignmentScore: metrics.districtAlignmentScore,
      alignedClassesShare: metrics.alignedClassesShare,
      totalGaps: metrics.totalGaps,
    },
    timestamp: new Date().toISOString(),
  });
}
