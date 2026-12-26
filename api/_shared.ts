import type { VercelRequest, VercelResponse } from '@vercel/node';
import type { UserRole } from '../src/types/domain.js';

const rateMap = new Map<string, { count: number; resetAt: number }>();

export function applySecurityHeaders(res: VercelResponse) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Cache-Control', 'no-store, max-age=0');
}

export function checkRateLimit(req: VercelRequest, res: VercelResponse, limit = 120): boolean {
  const fwd = req.headers['x-forwarded-for'];
  const ip = Array.isArray(fwd) ? fwd[0] : (fwd || req.socket?.remoteAddress || 'local').split(',')[0].trim();
  const now = Date.now();
  const entry = rateMap.get(ip);

  if (!entry || entry.resetAt <= now) {
    rateMap.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }

  entry.count += 1;
  if (entry.count > limit) {
    res.status(429).json({
      error: 'Rate limit exceeded (120 requests/min). Please retry shortly.',
      retryAfterSeconds: Math.ceil((entry.resetAt - now) / 1000),
    });
    return false;
  }
  return true;
}

export function checkRolePermission(
  role: UserRole | undefined,
  required: UserRole[]
): { allowed: boolean; reason?: string } {
  const effective = role ?? 'Public Visitor';
  if (required.includes(effective)) {
    return { allowed: true };
  }
  return {
    allowed: false,
    reason: `Role "${effective}" is read-only for this operation; requires one of: ${required.join(', ')}.`,
  };
}
