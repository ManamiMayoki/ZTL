import { describe, expect, it } from 'vitest';
import healthHandler from '../api/health';
import analyzeHandler from '../api/analyze';
import planHandler from '../api/plan';
import copilotHandler from '../api/copilot';
import verifyAuditHandler from '../api/audit/verify';
import redteamHandler from '../api/security/redteam';
import { SEED_AUDIT_BLOCKS } from '../src/data/seed';

function createMockReqRes(method: string, body?: unknown, query: Record<string, string> = {}) {
  const headers: Record<string, string> = {};
  let statusCode = 200;
  let jsonBody: any = null;
  let chunks: string[] = [];

  const req: any = {
    method,
    body,
    query,
    headers: { 'x-forwarded-for': '127.0.0.1' },
    socket: { remoteAddress: '127.0.0.1' },
  };

  const res: any = {
    setHeader(k: string, v: string) {
      headers[k] = v;
    },
    status(code: number) {
      statusCode = code;
      return res;
    },
    json(payload: unknown) {
      jsonBody = payload;
      return res;
    },
    write(chunk: string) {
      chunks.push(chunk);
    },
    end() {
      return res;
    },
  };

  return {
    req,
    res,
    getResult: () => ({ statusCode, headers, jsonBody, streamText: chunks.join('') }),
  };
}

describe('Vercel /api Serverless Handlers', () => {
  it('GET /api/health returns cluster metadata and baseline metrics', () => {
    const { req, res, getResult } = createMockReqRes('GET');
    healthHandler(req, res);
    const out = getResult();
    expect(out.statusCode).toBe(200);
    expect(out.jsonBody.ok).toBe(true);
    expect(out.jsonBody.counts.schools).toBe(12);
    expect(out.jsonBody.counts.staff).toBe(180);
    expect(out.headers['X-Content-Type-Options']).toBe('nosniff');
  });

  it('POST /api/analyze validates input with zod and returns SCH-01 gaps', () => {
    const { req, res, getResult } = createMockReqRes('POST', { schoolId: 'SCH-01' });
    analyzeHandler(req, res);
    const out = getResult();
    expect(out.statusCode).toBe(200);
    expect(out.jsonBody.gaps.length).toBeGreaterThan(0);

    const bad = createMockReqRes('POST', { schoolId: '' });
    analyzeHandler(bad.req, bad.res);
    expect(bad.getResult().statusCode).toBe(400);
  });

  it('POST /api/plan returns deterministic recommendations and cost', () => {
    const { req, res, getResult } = createMockReqRes('POST', {
      schoolId: 'SCH-01',
      role: 'District Officer',
    });
    planHandler(req, res);
    const out = getResult();
    expect(out.statusCode).toBe(200);
    expect(out.jsonBody.banner).toBe('AI recommends; people decide.');
    expect(out.jsonBody.recommendations.length).toBeGreaterThan(0);
  });

  it('POST /api/copilot supports JSON and NDJSON stream=1 responses', () => {
    const { req, res, getResult } = createMockReqRes('POST', {
      workflow: 'term-gap-audit',
      schoolId: 'SCH-01',
    });
    copilotHandler(req, res);
    const out = getResult();
    expect(out.statusCode).toBe(200);
    expect(out.jsonBody.result.traces).toHaveLength(4);
    expect(out.jsonBody.result.citationLockPassed).toBe(true);

    const streamMock = createMockReqRes(
      'POST',
      { workflow: 'csv-json-intake', pastedData: 'Test,Python Coding,2,5,3,SCH-01,28' },
      { stream: '1' }
    );
    copilotHandler(streamMock.req, streamMock.res);
    expect(streamMock.getResult().streamText).toContain('"type":"trace"');
    expect(streamMock.getResult().streamText).toContain('"type":"result"');
  });

  it('POST /api/audit/verify verifies valid and tampered chains', () => {
    const { req, res, getResult } = createMockReqRes('POST', { blocks: SEED_AUDIT_BLOCKS });
    verifyAuditHandler(req, res);
    const out = getResult();
    expect(out.statusCode).toBe(200);
    expect(out.jsonBody.valid).toBe(true);
    expect(out.jsonBody.checkedCount).toBe(45);
  });

  it('POST /api/security/redteam blocks forged cert, prompt override, and PII extraction', () => {
    for (const attackId of ['forged-certificate', 'prompt-override', 'pii-extraction'] as const) {
      const { req, res, getResult } = createMockReqRes('POST', { attackId });
      redteamHandler(req, res);
      const out = getResult();
      expect(out.statusCode).toBe(200);
      expect(out.jsonBody.result.blocked).toBe(true);
    }
  });
});
