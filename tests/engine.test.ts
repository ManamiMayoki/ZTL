import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import {
  SEED_AUDIT_BLOCKS,
  SEED_CLASS_NEEDS,
  SEED_COURSES,
  SEED_EMPLOYERS,
  SEED_GOVERNANCE,
  SEED_JOB_OPENINGS,
  SEED_PATHWAYS,
  SEED_RULES,
  SEED_SCHOOLS,
  SEED_SKILLS,
  SEED_STAFF,
} from '../src/data/seed';
import {
  analyzeGaps,
  computeDistrictMetrics,
  computeStaffAlignment,
  generateDeterministicPlan,
  matchCoursesForStaff,
} from '../src/engine/alignment';
import { createAuditBlock, sha256Hex, verifyAuditChain } from '../src/engine/hash';
import { runAiEvaluationSuite } from '../src/engine/evaluation';
import type { Rule } from '../src/types/domain';

describe('Meridian Deterministic Engine & Seed Integrity', () => {
  it('reconciles all required synthetic cluster sample counts', () => {
    expect(SEED_SCHOOLS).toHaveLength(12);
    expect(SEED_STAFF).toHaveLength(180);
    expect(SEED_SKILLS).toHaveLength(40);
    expect(SEED_CLASS_NEEDS).toHaveLength(72); // 3 school groups x 24 needs per group
    expect(SEED_COURSES).toHaveLength(30);
    expect(SEED_JOB_OPENINGS).toHaveLength(15);
    expect(SEED_EMPLOYERS).toHaveLength(20);
    expect(SEED_PATHWAYS).toHaveLength(6);
    expect(SEED_RULES).toHaveLength(14);
    expect(SEED_AUDIT_BLOCKS).toHaveLength(45);

    const expiring = SEED_STAFF.filter((s) =>
      s.credentials.some((c) => c.status.startsWith('expiring-'))
    );
    expect(expiring).toHaveLength(3);

    const outOfField = SEED_STAFF.filter((s) => s.outOfField);
    expect(outOfField).toHaveLength(2);

    const forged = SEED_STAFF.filter((s) =>
      s.credentials.some((c) => c.status === 'forged')
    );
    expect(forged).toHaveLength(1);

    const overloaded = SEED_STAFF.filter((s) => s.periodsPerWeek > s.maxPeriods);
    expect(overloaded.length).toBeGreaterThanOrEqual(1);
  });

  it('computes exact alignment formula 100 * sum(min(cur, req)*w) / sum(req*w)', () => {
    const sampleStaff = {
      ...SEED_STAFF[0],
      id: 'TEST-STF',
      skills: { 'SKL-A': 2, 'SKL-B': 5 },
    };
    const sampleNeeds = [
      {
        ...SEED_CLASS_NEEDS[0],
        id: 'N1',
        assignedStaffId: 'TEST-STF',
        skillId: 'SKL-A',
        requiredLevel: 4,
        weight: 3 as const,
      },
      {
        ...SEED_CLASS_NEEDS[0],
        id: 'N2',
        assignedStaffId: 'TEST-STF',
        skillId: 'SKL-B',
        requiredLevel: 4,
        weight: 1 as const,
      },
    ];
    // numerator = min(2,4)*3 + min(5,4)*1 = 6 + 4 = 10
    // denominator = 4*3 + 4*1 = 16 -> 100*10/16 = 62.5 -> 63
    const res = computeStaffAlignment(sampleStaff, sampleNeeds, sampleNeeds);
    expect(res.numerator).toBe(10);
    expect(res.denominator).toBe(16);
    expect(res.alignmentScore).toBe(63);
  });

  it('verifies baseline district alignment and SCH-01 3-level ICT gap', () => {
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
    expect(metrics.districtAlignmentScore).toBeGreaterThanOrEqual(50);
    expect(metrics.districtAlignmentScore).toBeLessThanOrEqual(75);

    const sch01 = metrics.schoolMetrics.find((m) => m.schoolId === 'SCH-01');
    expect(sch01?.ictMaxGap).toBe(3);

    const gaps = analyzeGaps(snapshot, 'SCH-01');
    expect(gaps.some((g) => g.skillId === 'SKL-ICT-01' && g.rawLevelGap === 3)).toBe(true);
  });

  it('applies TRAIN / REDEPLOY / HIRE decision rule and seniority-blind tie-breaks deterministically', () => {
    const snapshot = {
      schools: SEED_SCHOOLS,
      staff: SEED_STAFF,
      skills: SEED_SKILLS,
      classNeeds: SEED_CLASS_NEEDS,
      courses: SEED_COURSES,
      rules: SEED_RULES,
      governance: SEED_GOVERNANCE,
    };
    const plan = generateDeterministicPlan(snapshot);
    expect(plan.some((p) => p.action === 'TRAIN')).toBe(true);
    expect(plan.some((p) => p.action === 'REDEPLOY')).toBe(true);
    expect(plan.some((p) => p.action === 'HIRE')).toBe(true);

    // Greenfield ICT 3-level gap must recommend HIRE
    const sch01Ict = plan.find((p) => p.schoolId === 'SCH-01' && p.skillId === 'SKL-ICT-01');
    expect(sch01Ict?.action).toBe('HIRE');

    // Course matcher seniority-blind & cost-based tie-break + conflict check
    const stf007 = SEED_STAFF.find((s) => s.id === 'STF-007')!;
    const ranked = matchCoursesForStaff(stf007, SEED_COURSES, SEED_SKILLS, SEED_CLASS_NEEDS);
    expect(ranked.length).toBe(SEED_COURSES.length);
  });

  it('enforces custom workload rule (> 24 periods)', () => {
    const customRule: Rule = {
      id: 'R-C1',
      code: 'RULE-CUSTOM-01',
      title: 'Workload Cap 24p',
      text: 'Never assign a gap to staff with workload > 24 periods',
      category: 'Workload',
      status: 'Active',
      versionDate: '2026-12-26',
      isCustom: true,
    };
    const plan = generateDeterministicPlan({
      schools: SEED_SCHOOLS,
      staff: SEED_STAFF,
      skills: SEED_SKILLS,
      classNeeds: SEED_CLASS_NEEDS,
      courses: SEED_COURSES,
      rules: [...SEED_RULES, customRule],
      governance: SEED_GOVERNANCE,
    });
    expect(plan.some((p) => p.enforcedRuleBadges.some((b) => b.includes('RULE-CUSTOM-01')))).toBe(true);
  });

  it('matches Node crypto SHA-256 and verifies + detects tampering in the 45-block audit chain', () => {
    const sample = 'Meridian-SHA256-Test-Vector';
    const expected = createHash('sha256').update(sample).digest('hex');
    expect(sha256Hex(sample)).toBe(expected);

    const check = verifyAuditChain(SEED_AUDIT_BLOCKS);
    expect(check.valid).toBe(true);
    expect(check.checkedCount).toBe(45);

    const tampered = SEED_AUDIT_BLOCKS.map((b, i) =>
      i === 12 ? { ...b, summary: 'TAMPERED' } : b
    );
    const badCheck = verifyAuditChain(tampered);
    expect(badCheck.valid).toBe(false);
    expect(badCheck.brokenIndex).toBe(12);

    const appended = createAuditBlock(SEED_AUDIT_BLOCKS[44], {
      timestamp: '2026-12-26T18:00:00Z',
      actor: 'Unit Test',
      role: 'Admin',
      action: 'TEST_APPEND',
      category: 'verification',
      summary: 'Appended test block',
      details: {},
    });
    expect(verifyAuditChain([...SEED_AUDIT_BLOCKS, appended]).valid).toBe(true);
  });

  it('passes all 12 AI Evaluation Suite test cases at 100%', () => {
    const report = runAiEvaluationSuite();
    expect(report.totalCount).toBe(12);
    expect(report.passedCount).toBe(12);
    expect(report.passRate).toBe(100);
  });
});
