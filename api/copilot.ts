import type { VercelRequest, VercelResponse } from '@vercel/node';
import { applySecurityHeaders, checkRateLimit } from './_shared.js';
import {
  SEED_AGENT_CONFIGS,
  SEED_AUDIT_BLOCKS,
  SEED_CLASS_NEEDS,
  SEED_COURSES,
  SEED_GOVERNANCE,
  SEED_RULES,
  SEED_SCHOOLS,
  SEED_SKILLS,
  SEED_STAFF,
} from '../src/data/seed.js';
import { runFourAgentCopilot } from '../src/engine/agents.js';
import { CopilotRequestSchema } from '../src/engine/schemas.js';

export default function handler(req: VercelRequest, res: VercelResponse) {
  applySecurityHeaders(res);
  if (!checkRateLimit(req, res)) return;
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed; use POST.' });
  }

  const parsed = CopilotRequestSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Validation failed',
      issues: parsed.error.flatten(),
    });
  }

  const rules = [...SEED_RULES, ...(parsed.data.customRules ?? [])];
  const governance = parsed.data.governance ?? SEED_GOVERNANCE;
  const agentConfigs =
    parsed.data.agentConfigs && parsed.data.agentConfigs.length > 0
      ? parsed.data.agentConfigs
      : SEED_AGENT_CONFIGS;

  const result = runFourAgentCopilot({
    workflow: parsed.data.workflow,
    schoolId: parsed.data.schoolId,
    pastedData: parsed.data.pastedData,
    schools: SEED_SCHOOLS,
    staff: SEED_STAFF,
    skills: SEED_SKILLS,
    classNeeds: SEED_CLASS_NEEDS,
    courses: SEED_COURSES,
    rules,
    governance,
    agentConfigs,
    latestAuditBlock: SEED_AUDIT_BLOCKS[SEED_AUDIT_BLOCKS.length - 1],
    actor: parsed.data.role ?? 'District Officer',
    role: parsed.data.role ?? 'District Officer',
  });

  if (req.query?.stream === '1') {
    res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
    for (const trace of result.traces) {
      res.write(JSON.stringify({ type: 'trace', trace }) + '\n');
    }
    res.write(JSON.stringify({ type: 'result', result }) + '\n');
    res.end();
    return;
  }

  return res.status(200).json({ ok: true, result });
}
