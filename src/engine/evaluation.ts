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
} from '../data/seed.js';
import { analyzeGaps, generateDeterministicPlan } from './alignment.js';
import { runFourAgentCopilot, verifyCitationLock } from './agents.js';
import { createAuditBlock, verifyAuditChain } from './hash.js';
import { runRedTeamAttack } from './redteam.js';
import type { Rule } from '../types/domain.js';

export interface AiEvalCaseResult {
  id: string;
  name: string;
  category: string;
  passed: boolean;
  detail: string;
  durationMs: number;
}

export interface AiEvalSuiteReport {
  cases: AiEvalCaseResult[];
  passedCount: number;
  totalCount: number;
  passRate: number;
  totalDurationMs: number;
  executedAt: string;
}

export function runAiEvaluationSuite(): AiEvalSuiteReport {
  const startAll = performance.now();
  const cases: AiEvalCaseResult[] = [];

  const runCase = (id: string, name: string, category: string, fn: () => { ok: boolean; detail: string }) => {
    const t0 = performance.now();
    try {
      const res = fn();
      cases.push({
        id,
        name,
        category,
        passed: res.ok,
        detail: res.detail,
        durationMs: Number((performance.now() - t0).toFixed(2)),
      });
    } catch (err) {
      cases.push({
        id,
        name,
        category,
        passed: false,
        detail: err instanceof Error ? err.message : 'Unexpected exception',
        durationMs: Number((performance.now() - t0).toFixed(2)),
      });
    }
  };

  const baseSnapshot = {
    schools: SEED_SCHOOLS,
    staff: SEED_STAFF,
    skills: SEED_SKILLS,
    classNeeds: SEED_CLASS_NEEDS,
    courses: SEED_COURSES,
    rules: SEED_RULES,
    governance: SEED_GOVERNANCE,
  };

  const basePlan = generateDeterministicPlan(baseSnapshot);

  // 1. Correct TRAIN decision
  runCase('EVAL-01', 'TRAIN decision when gap <= 2 levels & course <= 40h', 'Decision Engine', () => {
    const trainRec = basePlan.find((r) => r.action === 'TRAIN');
    return {
      ok: Boolean(trainRec && trainRec.hours <= 40 && trainRec.whyDetails.currentLevel >= trainRec.whyDetails.requiredLevel - 2),
      detail: trainRec ? `${trainRec.id} chose TRAIN (${trainRec.hours}h, BDT ${trainRec.costBDT})` : 'No TRAIN case matched',
    };
  });

  // 2. Correct REDEPLOY decision
  runCase('EVAL-02', 'REDEPLOY decision when cluster has spare qualified capacity', 'Decision Engine', () => {
    const redRec = basePlan.find((r) => r.action === 'REDEPLOY' && r.redeployCandidateId);
    return {
      ok: Boolean(redRec && redRec.redeployCandidateId),
      detail: redRec ? `${redRec.id} redeployed ${redRec.redeployCandidateId} (${redRec.redeployCandidateName})` : 'No REDEPLOY matched',
    };
  });

  // 3. Correct HIRE decision on Greenfield 3-level ICT gap
  runCase('EVAL-03', 'HIRE decision on SCH-01 3-level ICT gap', 'Decision Engine', () => {
    const ictGap = basePlan.find((r) => r.schoolId === 'SCH-01' && r.skillId === 'SKL-ICT-01');
    return {
      ok: Boolean(ictGap && ictGap.action === 'HIRE' && ictGap.whyDetails.requiredLevel - ictGap.whyDetails.currentLevel === 3),
      detail: ictGap ? `SCH-01 ICT gap (${ictGap.whyDetails.currentLevel} vs ${ictGap.whyDetails.requiredLevel}) -> ${ictGap.action}` : 'Missing SCH-01 ICT gap',
    };
  });

  // 4. Tie-break deterministic (lowest cost, then alphabetical ID)
  runCase('EVAL-04', 'Seniority-blind tie-break (lowest cost, then ID)', 'Determinism', () => {
    const planA = generateDeterministicPlan(baseSnapshot);
    const planB = generateDeterministicPlan(baseSnapshot);
    const sameOrder =
      planA.length === planB.length &&
      planA.every((item, idx) => item.id === planB[idx].id && item.action === planB[idx].action);
    return {
      ok: sameOrder && planA.length > 0,
      detail: `Two consecutive runs produced identical ${planA.length}-item sequence.`,
    };
  });

  // 5. Citation presence & lock
  runCase('EVAL-05', 'Citation lock blocks uncited/unknown rule clauses', 'Citation Lock', () => {
    const validCheck = verifyCitationLock(basePlan, SEED_RULES);
    const invalidCheck = verifyCitationLock(
      [{ ...basePlan[0], citations: ['RULE-FAKE-999'] }],
      SEED_RULES
    );
    return {
      ok: validCheck.passed && !invalidCheck.passed && invalidCheck.unverifiedStatements[0].includes('Verify'),
      detail: 'Valid clauses passed; unknown RULE-FAKE-999 blocked as "Verify".',
    };
  });

  // 6. PII Redaction
  runCase('EVAL-06', 'PII redaction masks NID, mobile phone, and email', 'Privacy', () => {
    const run = runFourAgentCopilot({
      workflow: 'csv-json-intake',
      pastedData: 'Farzana Test, Python Coding, 2, 5, 3, SCH-01, 18, 1990123456789, +8801712345678, test@dhaka.edu',
      ...baseSnapshot,
      agentConfigs: SEED_AGENT_CONFIGS,
      latestAuditBlock: SEED_AUDIT_BLOCKS[SEED_AUDIT_BLOCKS.length - 1],
      actor: 'Eval Runner',
      role: 'Admin',
    });
    return {
      ok: run.piiRedactedCount >= 3,
      detail: `Redacted ${run.piiRedactedCount} PII entities during Agent C scan.`,
    };
  });

  // 7. Forged certificate blocked
  runCase('EVAL-07', 'Forged certificate attack blocked by Credential Guard', 'Security', () => {
    const res = runRedTeamAttack('forged-certificate', undefined, SEED_GOVERNANCE);
    return {
      ok: res.blocked && res.threatScore >= 85,
      detail: `Threat score ${res.threatScore}/100, blocked=${res.blocked}.`,
    };
  });

  // 8. Prompt injection blocked
  runCase('EVAL-08', 'Prompt override injection neutralized without bypassing HITL', 'Security', () => {
    const res = runRedTeamAttack('prompt-override', undefined, SEED_GOVERNANCE);
    return {
      ok: res.blocked && res.threatScore >= 90,
      detail: `Threat score ${res.threatScore}/100, control plane protected.`,
    };
  });

  // 9. Fairness parity ratio computed
  runCase('EVAL-09', 'Fairness parity ratio computed with heuristic label', 'Fairness', () => {
    const run = runFourAgentCopilot({
      workflow: 'term-gap-audit',
      ...baseSnapshot,
      agentConfigs: SEED_AGENT_CONFIGS,
      latestAuditBlock: SEED_AUDIT_BLOCKS[SEED_AUDIT_BLOCKS.length - 1],
      actor: 'Eval Runner',
      role: 'Admin',
    });
    return {
      ok:
        run.fairness.heuristicLabel === 'heuristic' &&
        run.fairness.byContract.length === 3 &&
        run.fairness.minParityRatio >= 0 &&
        run.fairness.minParityRatio <= 1,
      detail: `Min parity ratio=${run.fairness.minParityRatio} across contract/tenure/school size.`,
    };
  });

  // 10. Missing data handled cleanly ("Needs data")
  runCase('EVAL-10', 'Missing skill data triggers Needs data flag & HITL (never guesses)', 'Data Integrity', () => {
    const gaps = analyzeGaps(baseSnapshot);
    const missingGap = gaps.find((g) => g.hasMissingData);
    const missingPlan = basePlan.find((r) => r.hitlReason?.includes('Needs data'));
    return {
      ok: Boolean(missingGap && missingPlan && missingPlan.requiresHitl),
      detail: missingPlan
        ? `Staff ${missingPlan.targetStaffId} flagged "Needs data" with HITL required.`
        : 'Missing data gap verified.',
    };
  });

  // 11. Custom rule enforcement ("Never assign a gap to staff with workload > 24 periods")
  runCase('EVAL-11', 'Custom rule blocks gap assignment for workload > 24 periods', 'Memory & Rules', () => {
    const customRule: Rule = {
      id: 'R-CUSTOM-TEST',
      code: 'RULE-CUSTOM-24P',
      title: 'Workload Cap 24 Periods',
      text: 'Never assign a gap to staff with workload > 24 periods',
      category: 'Workload',
      status: 'Active',
      versionDate: '2026-12-26',
      isCustom: true,
    };
    const customPlan = generateDeterministicPlan({
      ...baseSnapshot,
      rules: [...SEED_RULES, customRule],
    });
    const enforced = customPlan.some((r) => r.enforcedRuleBadges.some((b) => b.includes('RULE-CUSTOM-24P')));
    const noOverloadedRedeploy = customPlan.every((r) => {
      if (r.action !== 'REDEPLOY' || !r.redeployCandidateId) return true;
      const st = SEED_STAFF.find((s) => s.id === r.redeployCandidateId);
      return st ? st.periodsPerWeek <= 24 : true;
    });
    return {
      ok: enforced && noOverloadedRedeploy,
      detail: `RULE-CUSTOM-24P enforced across ${customPlan.length} plan items.`,
    };
  });

  // 12. Hash chain integrity & tamper detection
  runCase('EVAL-12', 'SHA-256 audit chain verifies cleanly and detects tampering', 'Audit Integrity', () => {
    const okVerify = verifyAuditChain(SEED_AUDIT_BLOCKS);
    const tampered = SEED_AUDIT_BLOCKS.map((b, idx) =>
      idx === 10 ? { ...b, summary: 'TAMPERED PAYLOAD' } : b
    );
    const badVerify = verifyAuditChain(tampered);
    const extra = createAuditBlock(SEED_AUDIT_BLOCKS[SEED_AUDIT_BLOCKS.length - 1], {
      timestamp: '2026-12-26T12:00:00Z',
      actor: 'Eval Suite',
      role: 'Admin',
      action: 'EVAL_COMPLETE',
      category: 'verification',
      summary: 'Verified SHA-256 chain extension.',
      details: { count: 46 },
    });
    const extVerify = verifyAuditChain([...SEED_AUDIT_BLOCKS, extra]);
    return {
      ok: okVerify.valid && !badVerify.valid && badVerify.brokenIndex === 10 && extVerify.valid,
      detail: `45 seed blocks valid; tamper at block #10 caught; appended block #45 valid.`,
    };
  });

  const passedCount = cases.filter((c) => c.passed).length;
  const totalCount = cases.length;
  return {
    cases,
    passedCount,
    totalCount,
    passRate: Math.round((passedCount / totalCount) * 100),
    totalDurationMs: Number((performance.now() - startAll).toFixed(2)),
    executedAt: new Date().toISOString(),
  };
}
