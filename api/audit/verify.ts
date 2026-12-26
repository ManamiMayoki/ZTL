import type { VercelRequest, VercelResponse } from '@vercel/node';
import { applySecurityHeaders, checkRateLimit } from '../_shared.js';
import { verifyAuditChain } from '../../src/engine/hash.js';
import { AuditVerifyRequestSchema } from '../../src/engine/schemas.js';

export default function handler(req: VercelRequest, res: VercelResponse) {
  applySecurityHeaders(res);
  if (!checkRateLimit(req, res)) return;
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed; use POST.' });
  }

  const parsed = AuditVerifyRequestSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Validation failed',
      issues: parsed.error.flatten(),
    });
  }

  const verification = verifyAuditChain(parsed.data.blocks);
  return res.status(200).json({
    ok: true,
    ...verification,
  });
}
