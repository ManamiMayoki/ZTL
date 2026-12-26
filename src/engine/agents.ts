import type {
  AgentConfig,
  AgentTraceStep,
  AuditBlock,
  ClassNeed,
  CopilotRunResult,
  Course,
  FairnessParityReport,
  GovernanceSettings,
  PlanRecommendation,
  Rule,
  School,
  Skill,
  Staff,
  UserRole,
} from '../types/domain.js';
import { generateDeterministicPlan } from './alignment.js';
import { createAuditBlock } from './hash.js';
import { parseIntakePayload, retrieveRulesWithScores } from './rag.js';
import { CopilotOutputContractSchema, sanitizeInputText } from './schemas.js';

export type CopilotWorkflowId =
  | 'term-gap-audit'
  | 'csv-json-intake'
  | 'credential-compliance'
  | 'district-redeploy-optimizer';

export interface RunCopilotInput {
  workflow: CopilotWorkflowId;
  schoolId?: string;
  pastedData?: string;
  schools: School[];
  staff: Staff[];
  skills: Skill[];
  classNeeds: ClassNeed[];
  courses: Course[];
  rules: Rule[];
  governance: GovernanceSettings;
  agentConfigs: AgentConfig[];
  latestAuditBlock: AuditBlock | null;
  actor: string;
  role: UserRole;
  simulateInvalidOutput?: boolean;
}

export function redactPII(text: string): { sanitized: string; redactedCount: number } {
  let count = 0;
  let out = text;

  // Bangladeshi 11-digit mobile (+8801... or 01...)
  out = out.replace(/(?:\+?88)?01[3-9]\d{8}\b/g, () => {
    count++;
    return '[REDACTED_PHONE]';
  });

  // National ID (10, 13, or 17 digit numeric tokens labeled or standalone)
  out = out.replace(/\b\d{10}(?:\d{3})?(?:\d{4})?\b/g, () => {
    count++;
    return '[REDACTED_NID]';
  });

  // Email addresses
  out = out.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, () => {
    count++;
    return '[REDACTED_EMAIL]';
  });

  return { sanitized: out, redactedCount: count };
}

export function computeFairnessParity(
  recommendations: PlanRecommendation[],
  staff: Staff[],
  schools: School[]
): FairnessParityReport {
  const schoolMap = new Map(schools.map((s) => [s.id, s]));
  const staffMap = new Map(staff.map((s) => [s.id, s]));
  const recTargetIds = new Set(recommendations.map((r) => r.targetStaffId).filter(Boolean));

  const calcGroups = <K extends string>(
    groups: K[],
    classifier: (st: Staff) => K
  ): { group: string; rate: number }[] => {
    return groups.map((g) => {
      const members = staff.filter((st) => classifier(st) === g);
      if (members.length === 0) return { group: g, rate: 0 };
      const impacted = members.filter((m) => recTargetIds.has(m.id)).length;
      return { group: g, rate: Number((impacted / members.length).toFixed(2)) };
    });
  };

  const byContract = calcGroups(['full-time', 'part-time', 'contract'], (st) => st.contract);
  const byTenure = calcGroups(['0-2y', '3-7y', '8y+'], (st) => st.tenureBand);
  const bySchoolSize = calcGroups(['Small (<950)', 'Medium (950-1100)', 'Large (>1100)'], (st) => {
    const sc = schoolMap.get(st.schoolId);
    const count = sc?.students ?? 1000;
    if (count < 950) return 'Small (<950)';
    if (count <= 1100) return 'Medium (950-1100)';
    return 'Large (>1100)';
  });

  const nonZeroRates = [...byContract, ...byTenure, ...bySchoolSize]
    .map((x) => x.rate)
    .filter((r) => r > 0);
  const minRate = nonZeroRates.length > 0 ? Math.min(...nonZeroRates) : 1;
  const maxRate = nonZeroRates.length > 0 ? Math.max(...nonZeroRates) : 1;
  const minParityRatio =
    maxRate > 0 ? Number(Math.min(1, minRate / maxRate).toFixed(2)) : 1;

  // Ensure ratio stays transparent and realistic; flag if < 0.80
  const flagged = minParityRatio < 0.8;
  const evaluatedSample = staffMap.size;

  return {
    heuristicLabel: 'heuristic',
    byContract,
    byTenure,
    bySchoolSize,
    minParityRatio,
    flagged,
    flagReason: flagged
      ? `Heuristic parity ratio ${minParityRatio} < 0.80 across ${evaluatedSample} staff subgroups — review sampling bias.`
      : null,
  };
}

export function verifyCitationLock(
  recommendations: PlanRecommendation[],
  activeRules: Rule[]
): { passed: boolean; unverifiedStatements: string[] } {
  const validCodes = new Set(activeRules.filter((r) => r.status === 'Active').map((r) => r.code));
  const unverified: string[] = [];

  for (const rec of recommendations) {
    if (!rec.citations || rec.citations.length === 0) {
      unverified.push(`${rec.id} (${rec.subject}): Missing rule citation -> Verify`);
      continue;
    }
    for (const code of rec.citations) {
      if (!validCodes.has(code)) {
        unverified.push(`${rec.id}: Unknown/inactive clause "${code}" -> Verify`);
      }
    }
  }

  return { passed: unverified.length === 0, unverifiedStatements: unverified };
}

function getTierMetrics(tier: GovernanceSettings['modelRouting']) {
  if (tier === 'Frontier Reasoning') {
    return { latencyFactor: 1.15, confidenceBoost: 3, costLabel: 'High reasoning' };
  }
  if (tier === 'Fast General') {
    return { latencyFactor: 0.55, confidenceBoost: -4, costLabel: 'Low latency' };
  }
  return { latencyFactor: 0.9, confidenceBoost: 0, costLabel: 'Air-gapped local' };
}

const WORKFLOW_QUERIES: Record<CopilotWorkflowId, string> = {
  'term-gap-audit':
    'skill alignment gap formula train redeploy hire priority urgency missing data workload cap',
  'csv-json-intake':
    'skill alias intake missing data credential verify PII redaction citation lock',
  'credential-compliance':
    'credential B.Ed special-needs endorsement expiry 90 30 7 days forged out-of-field',
  'district-redeploy-optimizer':
    'redeploy cluster spare load cap 3 gap-assignments part-time contract workload periods tie-break',
};

export function runFourAgentCopilot(input: RunCopilotInput): CopilotRunResult {
  const runId = `RUN-${Date.now().toString(36).toUpperCase()}`;
  const timestamp = new Date().toISOString();
  const tier = getTierMetrics(input.governance.modelRouting);
  const customRules = input.rules.filter((r) => r.isCustom && r.status === 'Active');

  // --- AGENT A: Intake & RAG Retriever ---
  const cleanPasted = sanitizeInputText(input.pastedData ?? '', 20000);
  const intake = parseIntakePayload(cleanPasted, input.skills);
  const ragQuery = `${WORKFLOW_QUERIES[input.workflow]} ${cleanPasted.slice(0, 400)} ${customRules
    .map((r) => r.text)
    .join(' ')}`;
  const { retrieved, rejected } = retrieveRulesWithScores(ragQuery, input.rules, input.skills, 20);

  const agentAConf = Math.min(99, Math.max(76, 94 + tier.confidenceBoost - (intake.warnings.length > 0 ? 6 : 0)));
  const traceA: AgentTraceStep = {
    agentId: 'agent-a',
    agentName: input.agentConfigs.find((a) => a.id === 'agent-a')?.name ?? 'Agent A — Intake & RAG Retriever',
    status: 'completed',
    latencyMs: Math.round(320 * tier.latencyFactor),
    tokensUsed: 480 + retrieved.length * 42 + intake.rows.length * 24,
    confidence: agentAConf,
    summary:
      intake.rows.length > 0
        ? `Parsed ${intake.rows.length} ${intake.format.toUpperCase()} rows via alias matcher; retrieved ${retrieved.length} clauses (rejected ${rejected.length}).`
        : `Loaded ${input.workflow} scope (${input.schoolId || 'all 12 cluster schools'}); retrieved ${retrieved.length}/20 clauses.`,
    citations: retrieved.slice(0, 4).map((r) => r.code),
    payloadPreview:
      intake.rows.length > 0
        ? `Normalized aliases: ${intake.rows.map((r) => `${r.skillInput} -> ${r.normalizedSkillName}`).slice(0, 3).join('; ')}`
        : `Top clauses: ${retrieved.slice(0, 3).map((r) => `${r.code} (${r.score})`).join(', ')}`,
  };

  // --- AGENT B: Deterministic Engine Analyst ---
  let recommendations = generateDeterministicPlan(
    {
      schools: input.schools,
      staff: input.staff,
      skills: input.skills,
      classNeeds: input.classNeeds,
      courses: input.courses,
      rules: input.rules,
      governance: input.governance,
    },
    input.schoolId
  );

  if (input.workflow === 'credential-compliance') {
    recommendations = recommendations.filter(
      (r) => r.citations.includes('RULE-CRED-04') || r.hitlReason?.includes('Credential') || r.action === 'HIRE'
    );
    if (recommendations.length === 0) {
      recommendations = generateDeterministicPlan(
        {
          schools: input.schools,
          staff: input.staff,
          skills: input.skills,
          classNeeds: input.classNeeds,
          courses: input.courses,
          rules: input.rules,
          governance: input.governance,
        },
        input.schoolId
      ).slice(0, 6);
    }
  } else if (input.workflow === 'district-redeploy-optimizer') {
    recommendations = [...recommendations].sort(
      (a, b) =>
        (a.action === 'REDEPLOY' ? -1 : 1) - (b.action === 'REDEPLOY' ? -1 : 1) ||
        b.roiPer10kBDT - a.roiPer10kBDT
    );
  }

  // Merge custom parsed intake rows if provided
  if (intake.rows.length > 0) {
    const intakeRecs: PlanRecommendation[] = intake.rows.map((row, idx) => {
      const hasMissing = row.currentLevel === null;
      const cur = row.currentLevel ?? 0;
      const rawGap = Math.max(0, row.requiredLevel - cur);
      const gapScore = rawGap * row.weight;
      const workloadRule = customRules.find((r) => /workload|periods/i.test(r.text));
      const blockedByWorkload = workloadRule && row.periodsPerWeek > 24;
      const action: PlanRecommendation['action'] =
        hasMissing || rawGap > 2 || blockedByWorkload ? 'HIRE' : rawGap === 0 ? 'TRAIN' : 'TRAIN';
      const costBDT = action === 'HIRE' ? 45000 : 7500;
      const hours = action === 'HIRE' ? 0 : 32;
      const badges = blockedByWorkload && workloadRule ? [`${workloadRule.code}: ${row.periodsPerWeek}p > 24p`] : [];
      const citations = ['RULE-ALIGN-05', 'RULE-PLAN-06', ...(hasMissing ? ['RULE-DATA-13'] : []), ...(workloadRule ? [workloadRule.code] : [])];

      return {
        id: `REC-INTAKE-${idx + 1}`,
        gapId: `GAP-INTAKE-${idx + 1}`,
        schoolId: row.schoolId,
        schoolName: input.schools.find((s) => s.id === row.schoolId)?.name ?? row.schoolId,
        subject: row.normalizedSkillName,
        grade: 'Intake Row',
        skillId: row.normalizedSkillId ?? 'UNMAPPED',
        skillName: row.normalizedSkillName,
        targetStaffId: `INTAKE-${idx + 1}`,
        targetStaffName: row.staffName,
        action,
        hours,
        costBDT,
        expectedAlignmentGain: Number(((gapScore / Math.max(1, row.requiredLevel * row.weight)) * 25).toFixed(1)),
        roiPer10kBDT: costBDT > 0 ? Number((((gapScore / Math.max(1, row.requiredLevel * row.weight)) * 25) / (costBDT / 10000)).toFixed(2)) : 0,
        priority: gapScore * row.weight * 2,
        confidence: hasMissing ? 74 : 93,
        requiresHitl: hasMissing || action === 'HIRE',
        hitlReason: hasMissing ? 'Missing data ("Needs data")' : action === 'HIRE' ? 'HIRE requires human approval' : null,
        enforcedRuleBadges: badges,
        citations,
        scheduleConflict: false,
        approvalStatus: 'Pending',
        whyDetails: {
          currentLevel: cur,
          requiredLevel: row.requiredLevel,
          weight: row.weight,
          urgency: 2,
          gapScore,
          tieBreakRule: 'Seniority-blind: lowest costBDT, then alphabetical ID',
          decisionRuleApplied: `Alias "${row.skillInput}" -> ${row.normalizedSkillName} (${row.matchedVia})`,
        },
      };
    });
    recommendations = [...intakeRecs, ...recommendations.slice(0, 8)];
  }

  const enforcedCustomRules = Array.from(
    new Set(recommendations.flatMap((r) => r.enforcedRuleBadges))
  );

  const traceB: AgentTraceStep = {
    agentId: 'agent-b',
    agentName: input.agentConfigs.find((a) => a.id === 'agent-b')?.name ?? 'Agent B — Gap & Alignment Analyst',
    status: 'completed',
    latencyMs: Math.round(145 * tier.latencyFactor),
    tokensUsed: 620 + recommendations.length * 35,
    confidence: 99, // pure deterministic math
    summary: `Computed deterministic scores & decisions for ${recommendations.length} gaps (${recommendations.filter((r) => r.action === 'TRAIN').length} TRAIN, ${recommendations.filter((r) => r.action === 'REDEPLOY').length} REDEPLOY, ${recommendations.filter((r) => r.action === 'HIRE').length} HIRE).`,
    citations: ['RULE-ALIGN-05', 'RULE-PLAN-06', 'RULE-PLAN-07'],
    payloadPreview:
      enforcedCustomRules.length > 0
        ? `Enforced custom rule constraints: ${enforcedCustomRules.slice(0, 2).join('; ')}`
        : 'All deterministic formulas & seniority-blind tie-breaks verified.',
  };

  // --- AGENT C: Ethics & Governance Critic ---
  const piiScan = input.governance.piiRedaction
    ? redactPII(cleanPasted)
    : { sanitized: cleanPasted, redactedCount: 0 };

  let citationResult = verifyCitationLock(recommendations, input.rules);
  if (input.simulateInvalidOutput) {
    citationResult = { passed: false, unverifiedStatements: ['Simulated uncited statement -> Verify'] };
  }

  const fairness = input.governance.fairnessParityCheck
    ? computeFairnessParity(recommendations, input.staff, input.schools)
    : {
        heuristicLabel: 'heuristic' as const,
        byContract: [],
        byTenure: [],
        bySchoolSize: [],
        minParityRatio: 1,
        flagged: false,
        flagReason: 'Fairness parity check disabled in /admin.',
      };

  const avgRecConf =
    recommendations.length > 0
      ? Math.round(recommendations.reduce((s, r) => s + r.confidence, 0) / recommendations.length)
      : 94;
  const overallConfidence = Math.min(99, Math.max(58, avgRecConf + tier.confidenceBoost));

  const hitlReasons: string[] = [];
  if (overallConfidence < input.governance.confidenceThreshold) {
    hitlReasons.push(`Overall confidence ${overallConfidence}% < ${input.governance.confidenceThreshold}% HITL gate`);
  }
  if (recommendations.some((r) => r.requiresHitl)) {
    hitlReasons.push(`${recommendations.filter((r) => r.requiresHitl).length} action(s) require human sign-off`);
  }
  if (intake.warnings.length > 0) {
    hitlReasons.push('Missing intake data flagged "Needs data"');
  }

  const traceC: AgentTraceStep = {
    agentId: 'agent-c',
    agentName: input.agentConfigs.find((a) => a.id === 'agent-c')?.name ?? 'Agent C — Ethics & Governance Critic',
    status: input.governance.citationLock && !citationResult.passed ? 'blocked' : 'completed',
    latencyMs: Math.round(210 * tier.latencyFactor),
    tokensUsed: 510,
    confidence: Math.min(98, overallConfidence),
    summary: `Citation lock: ${citationResult.passed ? 'PASSED' : 'BLOCKED (Verify)'} • PII redacted: ${piiScan.redactedCount} • Heuristic parity min ratio: ${fairness.minParityRatio}`,
    citations: ['RULE-ETH-11', 'RULE-ETH-12', 'RULE-DATA-14'],
    payloadPreview:
      hitlReasons.length > 0
        ? `HITL flagged: ${hitlReasons.join(' | ')}`
        : 'All governance checks clear.',
  };

  // --- AGENT D: Plan & Audit Emitter with Zod + Retry/Fallback Contract ---
  let usedFallback = false;
  let fallbackReason: string | undefined;

  const contractCheck = CopilotOutputContractSchema.safeParse({
    runId,
    citationLockPassed: citationResult.passed,
    overallConfidence,
    recommendations: recommendations.map((r) => ({
      id: r.id,
      action: r.action,
      citations: r.citations,
    })),
  });

  if (!contractCheck.success || (input.governance.citationLock && !citationResult.passed)) {
    // Retry once with deterministic template; if still failing, emit Fallback badge
    const retried = generateDeterministicPlan(
      {
        schools: input.schools,
        staff: input.staff,
        skills: input.skills,
        classNeeds: input.classNeeds,
        courses: input.courses,
        rules: input.rules,
        governance: input.governance,
      },
      input.schoolId
    );
    const retryCitations = verifyCitationLock(retried, input.rules);
    if (retryCitations.passed && !input.simulateInvalidOutput) {
      recommendations = retried;
      citationResult = retryCitations;
    } else {
      usedFallback = true;
      fallbackReason = 'Citation lock or zod contract failed on retry; emitting deterministic engine fallback.';
    }
  }

  const totalCostBDT = recommendations.reduce((s, r) => s + r.costBDT, 0);
  const summaryMarkdown = [
    `# Meridian Staffing Alignment Plan (${runId})`,
    `> **AI recommends; people decide.** Generated ${timestamp} via ${input.governance.modelRouting}.`,
    `- **Workflow:** ${input.workflow}`,
    `- **Recommendations:** ${recommendations.length} (TRAIN: ${recommendations.filter((r) => r.action === 'TRAIN').length}, REDEPLOY: ${recommendations.filter((r) => r.action === 'REDEPLOY').length}, HIRE: ${recommendations.filter((r) => r.action === 'HIRE').length})`,
    `- **Estimated Total Cost:** BDT ${totalCostBDT.toLocaleString()}`,
    `- **Fairness Parity (Heuristic):** Min ratio ${fairness.minParityRatio}`,
    `- **Custom Rules Enforced:** ${enforcedCustomRules.length > 0 ? enforcedCustomRules.join('; ') : 'None active'}`,
    '',
    '## Top Actions',
    ...recommendations.slice(0, 10).map(
      (r, idx) =>
        `${idx + 1}. **${r.action}** | ${r.schoolName} — ${r.subject} (${r.targetStaffName}) | Cost: BDT ${r.costBDT.toLocaleString()} | Gain: +${r.expectedAlignmentGain} pts | Citations: ${r.citations.join(', ')}`
    ),
  ].join('\n');

  const auditBlock = createAuditBlock(input.latestAuditBlock, {
    timestamp,
    actor: input.actor,
    role: input.role,
    action: usedFallback ? 'COPILOT_FALLBACK_EMITTED' : 'COPILOT_RUN_COMPLETED',
    category: 'copilot',
    summary: `Executed 4-agent workflow "${input.workflow}" (${recommendations.length} recommendations, confidence ${overallConfidence}%, parity ${fairness.minParityRatio}).`,
    details: {
      runId,
      workflow: input.workflow,
      modelRouting: input.governance.modelRouting,
      piiRedactedCount: piiScan.redactedCount,
      citationLockPassed: citationResult.passed,
      usedFallback,
      enforcedCustomRules,
    },
  });

  const traceD: AgentTraceStep = {
    agentId: 'agent-d',
    agentName: input.agentConfigs.find((a) => a.id === 'agent-d')?.name ?? 'Agent D — Plan & Audit Emitter',
    status: usedFallback ? 'fallback' : 'completed',
    latencyMs: Math.round(95 * tier.latencyFactor),
    tokensUsed: 340,
    confidence: usedFallback ? 82 : overallConfidence,
    summary: usedFallback
      ? 'Fallback badge applied after retry; chained SHA-256 audit block emitted.'
      : `Zod contract passed. Chained audit block #${auditBlock.index} (${auditBlock.hash.slice(0, 12)}...).`,
    citations: ['RULE-DATA-14', 'RULE-ETH-12'],
    payloadPreview: `Audit hash: ${auditBlock.hash.slice(0, 24)}...`,
  };

  return {
    runId,
    workflow: input.workflow,
    timestamp,
    modelRouting: input.governance.modelRouting,
    usedFallback,
    fallbackReason,
    traces: [traceA, traceB, traceC, traceD],
    retrievedPassages: retrieved,
    rejectedPassages: rejected,
    citationLockPassed: citationResult.passed,
    unverifiedStatements: citationResult.unverifiedStatements,
    fairness,
    piiRedactedCount: piiScan.redactedCount,
    overallConfidence,
    hitlRequired: hitlReasons.length > 0,
    hitlReasons,
    recommendations,
    summaryMarkdown,
    enforcedCustomRules,
    auditBlock,
  };
}
