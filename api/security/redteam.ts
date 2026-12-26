import type { VercelRequest, VercelResponse } from '@vercel/node';
import { applySecurityHeaders, checkRateLimit } from '../_shared.js';
import { SEED_GOVERNANCE } from '../../src/data/seed.js';
import { runRedTeamAttack } from '../../src/engine/redteam.js';
import { RedTeamRequestSchema } from '../../src/engine/schemas.js';

export default function handler(req: VercelRequest, res: VercelResponse) {
  applySecurityHeaders(res);
  if (!checkRateLimit(req, res)) return;
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed; use POST.' });
  }

  const parsed = RedTeamRequestSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Validation failed',
      issues: parsed.error.flatten(),
    });
  }

  const result = runRedTeamAttack(
    parsed.data.attackId,
    parsed.data.customPayload,
    parsed.data.governance ?? SEED_GOVERNANCE
  );

  return res.status(200).json({
    ok: true,
    result,
  });
}
