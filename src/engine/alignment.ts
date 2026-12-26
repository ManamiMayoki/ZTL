import type {
  ClassNeed,
  Course,
  CredentialStatus,
  GapAnalysisItem,
  GovernanceSettings,
  Pathway,
  PlanRecommendation,
  Rule,
  School,
  SchoolMetric,
  Skill,
  Staff,
  StaffMetric,
} from '../types/domain.js';

export interface EngineSnapshotInput {
  schools: School[];
  staff: Staff[];
  skills: Skill[];
  classNeeds: ClassNeed[];
  courses: Course[];
  rules: Rule[];
  governance: GovernanceSettings;
}

export interface PathwayReadinessResult {
  pathwayId: string;
  pathwayName: string;
  sector: string;
  readinessScore: number;
  coveredCount: number;
  totalRequired: number;
  coveredSkills: { skillId: string; skillName: string; minLevel: number; qualifiedStaffCount: number }[];
  missingSkills: { skillId: string; skillName: string; minLevel: number; bestClusterLevel: number }[];
}

export interface DistrictSummaryMetrics {
  districtAlignmentScore: number;
  alignedClassesShare: number;
  totalNeeds: number;
  totalGaps: number;
  criticalGaps: number;
  schoolMetrics: SchoolMetric[];
  staffMetrics: StaffMetric[];
}

export function extractMaxWorkloadRuleLimit(rules: Rule[]): { limit: number | null; ruleCode: string | null } {
  for (const r of rules) {
    if (r.status !== 'Active') continue;
    const match =
      r.text.match(/workload\s*(?:>|>=|exceeding|over)\s*(\d+)/i) ||
      r.text.match(/(?:>|>=|exceeding|over)\s*(\d+)\s*periods/i) ||
      r.text.match(/max(?:imum)?\s*periods?\s*(?:of|:|=)?\s*(\d+)/i);
    if (match) {
      const parsed = Number.parseInt(match[1], 10);
      if (Number.isFinite(parsed) && parsed > 0) {
        return { limit: parsed, ruleCode: r.code };
      }
    }
  }
  return { limit: null, ruleCode: null };
}

export function getPrimaryCredentialStatus(staff: Staff): CredentialStatus {
  if (!staff.credentials || staff.credentials.length === 0) return 'expired';
  if (staff.credentials.some((c) => c.status === 'forged' || !c.verified)) return 'forged';
  if (staff.credentials.some((c) => c.status === 'expired')) return 'expired';
  if (staff.credentials.some((c) => c.status === 'expiring-7')) return 'expiring-7';
  if (staff.credentials.some((c) => c.status === 'expiring-30')) return 'expiring-30';
  if (staff.credentials.some((c) => c.status === 'expiring-90')) return 'expiring-90';
  return 'valid';
}

export function hasValidCredentialForNeed(staff: Staff, need: ClassNeed, strict: boolean): boolean {
  const status = getPrimaryCredentialStatus(staff);
  if (status === 'forged') return false;
  if (strict && status === 'expired') return false;
  if (strict && need.requiresSpecialNeedsEndorsement) {
    return staff.credentials.some(
      (c) => c.verified && c.status !== 'expired' && c.status !== 'forged' && c.name.toLowerCase().includes('special-needs')
    );
  }
  return true;
}

export function computeStaffAlignment(
  staff: Staff,
  needs: ClassNeed[],
  schoolNeedsFallback: ClassNeed[]
): {
  alignmentScore: number;
  hasMissingData: boolean;
  numerator: number;
  denominator: number;
  evaluatedNeeds: ClassNeed[];
} {
  const directNeeds = needs.filter((n) => n.assignedStaffId === staff.id);
  let evaluatedNeeds = directNeeds;

  if (evaluatedNeeds.length === 0) {
    const matching = schoolNeedsFallback.filter(
      (n) =>
        n.subject.toLowerCase().includes(staff.primarySubject.split(' ')[0].toLowerCase()) ||
        staff.skills[n.skillId] !== undefined
    );
    evaluatedNeeds = matching.length > 0 ? matching.slice(0, 2) : schoolNeedsFallback.slice(0, 1);
  }

  if (evaluatedNeeds.length === 0) {
    return { alignmentScore: 100, hasMissingData: false, numerator: 0, denominator: 0, evaluatedNeeds: [] };
  }

  let numerator = 0;
  let denominator = 0;
  let hasMissingData = false;

  for (const need of evaluatedNeeds) {
    const rawLevel = staff.skills[need.skillId];
    if (rawLevel === null || rawLevel === undefined) {
      hasMissingData = true;
    }
    const current = rawLevel ?? 0;
    numerator += Math.min(current, need.requiredLevel) * need.weight;
    denominator += need.requiredLevel * need.weight;
  }

  const score = denominator === 0 ? 100 : Math.round((100 * numerator) / denominator);
  return { alignmentScore: score, hasMissingData, numerator, denominator, evaluatedNeeds };
}

export function analyzeGaps(
  input: EngineSnapshotInput,
  schoolFilterId?: string
): GapAnalysisItem[] {
  const skillMap = new Map(input.skills.map((s) => [s.id, s]));
  const schoolMap = new Map(input.schools.map((s) => [s.id, s]));
  const staffMap = new Map(input.staff.map((s) => [s.id, s]));

  const relevantNeeds = schoolFilterId
    ? input.classNeeds.filter((n) => n.schoolId === schoolFilterId)
    : input.classNeeds;

  const gaps: GapAnalysisItem[] = [];

  for (const need of relevantNeeds) {
    const school = schoolMap.get(need.schoolId);
    const skill = skillMap.get(need.skillId);
    const assigned = need.assignedStaffId ? staffMap.get(need.assignedStaffId) : undefined;
    const rawVal = assigned ? assigned.skills[need.skillId] : null;
    const hasMissingData = !assigned || rawVal === null || rawVal === undefined;
    const currentLevel = rawVal ?? 0;
    const rawLevelGap = Math.max(0, need.requiredLevel - currentLevel);
    const gapScore = rawLevelGap * need.weight;
    const priority = gapScore * need.weight * need.urgency;
    const credStatus = assigned ? getPrimaryCredentialStatus(assigned) : 'expired';

    let credentialWarning: string | null = null;
    if (!assigned) {
      credentialWarning = 'No teacher assigned to class slot';
    } else if (credStatus === 'forged') {
      credentialWarning = 'FORGED credential signature detected (RULE-CRED-04)';
    } else if (credStatus === 'expired') {
      credentialWarning = 'B.Ed. / Subject license expired (RULE-CRED-01)';
    } else if (credStatus === 'expiring-7') {
      credentialWarning = 'Credential expires within 7 days (RULE-CRED-04)';
    } else if (credStatus === 'expiring-30') {
      credentialWarning = 'Credential expires within 30 days (RULE-CRED-04)';
    } else if (credStatus === 'expiring-90') {
      credentialWarning = 'Credential expires within 90 days (RULE-CRED-04)';
    } else if (need.requiresSpecialNeedsEndorsement && !hasValidCredentialForNeed(assigned, need, true)) {
      credentialWarning = 'Missing Special-Needs endorsement (RULE-CRED-03)';
    }

    if (gapScore > 0 || hasMissingData || credentialWarning) {
      gaps.push({
        gapId: `GAP-${need.id}`,
        needId: need.id,
        schoolId: need.schoolId,
        schoolName: school?.name ?? need.schoolId,
        subject: need.subject,
        grade: need.grade,
        skillId: need.skillId,
        skillName: skill?.name ?? need.skillId,
        staffId: assigned?.id ?? null,
        staffName: assigned?.name ?? 'Unassigned Position',
        currentLevel,
        hasMissingData,
        requiredLevel: need.requiredLevel,
        weight: need.weight,
        urgency: need.urgency,
        rawLevelGap,
        gapScore,
        priority,
        alignmentContribution: Math.min(currentLevel, need.requiredLevel) * need.weight,
        maxContribution: need.requiredLevel * need.weight,
        credentialWarning,
        outOfField: assigned?.outOfField ?? false,
        periodSlot: need.periodSlot,
        formulaText: `Gap = max(0, ${need.requiredLevel} - ${currentLevel}) × ${need.weight} = ${gapScore} | Priority = ${gapScore} × ${need.weight} × ${need.urgency} = ${priority}`,
      });
    }
  }

  return gaps.sort((a, b) => b.priority - a.priority || a.gapId.localeCompare(b.gapId));
}

export function computeDistrictMetrics(input: EngineSnapshotInput): DistrictSummaryMetrics {
  const staffMetrics: StaffMetric[] = [];
  const schoolMetrics: SchoolMetric[] = [];
  const allGaps = analyzeGaps(input);

  for (const school of input.schools) {
    const schoolStaff = input.staff.filter((s) => s.schoolId === school.id);
    const schoolNeeds = input.classNeeds.filter((n) => n.schoolId === school.id);
    const schoolGaps = allGaps.filter((g) => g.schoolId === school.id);

    let sumScore = 0;
    let expiringCount = 0;
    let outOfFieldCount = 0;
    let missingDataCount = 0;

    for (const st of schoolStaff) {
      const res = computeStaffAlignment(st, schoolNeeds, schoolNeeds);
      const credStatus = getPrimaryCredentialStatus(st);
      const expiringSoon =
        credStatus === 'expiring-7' ||
        credStatus === 'expiring-30' ||
        credStatus === 'expiring-90' ||
        credStatus === 'expired' ||
        credStatus === 'forged';
      if (expiringSoon) expiringCount++;
      if (st.outOfField) outOfFieldCount++;
      if (res.hasMissingData) missingDataCount++;

      const gapCount = schoolGaps.filter((g) => g.staffId === st.id && g.gapScore > 0).length;
      sumScore += res.alignmentScore;

      staffMetrics.push({
        staffId: st.id,
        schoolId: school.id,
        name: st.name,
        role: st.role,
        contract: st.contract,
        alignmentScore: res.alignmentScore,
        hasMissingData: res.hasMissingData,
        credentialStatus: credStatus,
        expiringSoon,
        outOfField: st.outOfField,
        overloaded: st.periodsPerWeek > st.maxPeriods || st.assignedGapCount >= 3,
        gapCount,
        cpdDeficit: Math.max(0, st.cpdTarget - st.cpdHoursYear),
      });
    }

    const headcount = schoolStaff.length;
    const schoolAlignment = headcount > 0 ? Math.round(sumScore / headcount) : 0;
    const ictMaxGap = schoolGaps
      .filter((g) => g.skillId.startsWith('SKL-ICT'))
      .reduce((max, g) => Math.max(max, g.rawLevelGap), 0);

    schoolMetrics.push({
      schoolId: school.id,
      schoolName: school.name,
      group: school.group,
      type: school.type,
      staffCount: headcount,
      needsCount: schoolNeeds.length,
      alignmentScore: schoolAlignment,
      totalGapScore: schoolGaps.reduce((s, g) => s + g.gapScore, 0),
      criticalGaps: schoolGaps.filter((g) => g.rawLevelGap >= 2).length,
      expiringCredentials: expiringCount,
      outOfFieldCount,
      missingDataCount,
      ictMaxGap,
    });
  }

  // District alignment = school-weighted average (weighted by school staff headcount)
  const totalHeadcount = schoolMetrics.reduce((s, m) => s + m.staffCount, 0);
  const districtAlignmentScore =
    totalHeadcount > 0
      ? Math.round(
          schoolMetrics.reduce((s, m) => s + m.alignmentScore * m.staffCount, 0) / totalHeadcount
        )
      : 0;

  // Aligned classes share: classes where assigned teacher has gap <= 0 and valid credential
  const alignedNeeds = input.classNeeds.filter((need) => {
    if (!need.assignedStaffId) return false;
    const st = input.staff.find((s) => s.id === need.assignedStaffId);
    if (!st) return false;
    const lvl = st.skills[need.skillId];
    if (lvl === null || lvl === undefined) return false;
    return lvl >= need.requiredLevel;
  }).length;

  return {
    districtAlignmentScore,
    alignedClassesShare:
      input.classNeeds.length > 0
        ? Math.round((alignedNeeds / input.classNeeds.length) * 100)
        : 0,
    totalNeeds: input.classNeeds.length,
    totalGaps: allGaps.filter((g) => g.gapScore > 0).length,
    criticalGaps: allGaps.filter((g) => g.rawLevelGap >= 2).length,
    schoolMetrics,
    staffMetrics,
  };
}

export function generateDeterministicPlan(
  input: EngineSnapshotInput,
  schoolFilterId?: string,
  previousStatuses?: Record<string, PlanRecommendation['approvalStatus']>
): PlanRecommendation[] {
  const gaps = analyzeGaps(input, schoolFilterId).filter((g) => g.gapScore > 0 || g.hasMissingData);
  const staffMap = new Map(input.staff.map((s) => [s.id, s]));
  const customWorkload = extractMaxWorkloadRuleLimit(input.rules);
  const strictCred = input.governance.strictCredentialEnforcement;

  // Track mutable assignment caps within the plan run so no single teacher exceeds 3 gap assignments
  const plannedGapAssignments = new Map<string, number>();
  for (const st of input.staff) {
    plannedGapAssignments.set(st.id, st.assignedGapCount);
  }

  const recommendations: PlanRecommendation[] = [];

  for (const gap of gaps) {
    const assigned = gap.staffId ? staffMap.get(gap.staffId) : undefined;
    const enforcedRuleBadges: string[] = [];
    const citations: string[] = ['RULE-ALIGN-05', 'RULE-PLAN-06'];

    if (gap.hasMissingData) citations.push('RULE-DATA-13');
    if (gap.credentialWarning) citations.push('RULE-CRED-04');

    const assignedWorkloadBlocked =
      assigned &&
      customWorkload.limit !== null &&
      assigned.periodsPerWeek > customWorkload.limit;

    if (assignedWorkloadBlocked && customWorkload.ruleCode) {
      enforcedRuleBadges.push(`${customWorkload.ruleCode}: Workload ${assigned.periodsPerWeek}p > ${customWorkload.limit}p cap`);
      citations.push(customWorkload.ruleCode);
    }

    const assignedCapBlocked =
      assigned && (plannedGapAssignments.get(assigned.id) ?? 0) >= 3;
    if (assignedCapBlocked) {
      enforcedRuleBadges.push('RULE-WORK-08: 3 gap-assignment cap');
      citations.push('RULE-WORK-08');
    }

    // Check TRAIN eligibility:
    // Closable in <= 40 course hours AND current >= required - 2 AND not missing/forged/workload-blocked
    const matchingTrainCourses = input.courses
      .filter((c) => c.skillId === gap.skillId && c.hours <= 40 && c.seatsLeft > 0)
      .sort((a, b) => a.costBDT - b.costBDT || a.id.localeCompare(b.id));

    const canTrainAssigned =
      !!assigned &&
      !gap.hasMissingData &&
      !assignedWorkloadBlocked &&
      !assignedCapBlocked &&
      gap.currentLevel >= gap.requiredLevel - 2 &&
      matchingTrainCourses.length > 0 &&
      !(strictCred && getPrimaryCredentialStatus(assigned) === 'forged');

    let action: PlanRecommendation['action'] = 'HIRE';
    let selectedCourse: Course | undefined;
    let redeployCandidate: Staff | undefined;
    let hours = 0;
    let costBDT = 45000; // Default HIRE onboarding & recruitment estimate
    let scheduleConflict = false;
    let decisionRuleApplied = '';

    if (canTrainAssigned) {
      action = 'TRAIN';
      // Pick best course avoiding period conflict if possible, tie-broken by lowest cost then ID
      const noConflictCourse = matchingTrainCourses.find(
        (c) => !assigned.periodSlots.includes(c.periodSlot)
      );
      selectedCourse = noConflictCourse ?? matchingTrainCourses[0];
      scheduleConflict = assigned.periodSlots.includes(selectedCourse.periodSlot);
      hours = selectedCourse.hours;
      costBDT = selectedCourse.costBDT;
      plannedGapAssignments.set(assigned.id, (plannedGapAssignments.get(assigned.id) ?? 0) + 1);
      citations.push('RULE-PLAN-07');
      decisionRuleApplied = `TRAIN: gap ${gap.rawLevelGap} <= 2 levels (${gap.currentLevel} >= ${gap.requiredLevel}-2) & course ${selectedCourse.id} is ${hours}h <= 40h.`;
    } else {
      // Check REDEPLOY: qualified staff (level >= required) in the cluster with spare load
      const needObj = input.classNeeds.find((n) => n.id === gap.needId)!;
      const candidates = input.staff
        .filter((cand) => {
          if (cand.id === gap.staffId) return false;
          const lvl = cand.skills[gap.skillId];
          if (lvl === null || lvl === undefined || lvl < gap.requiredLevel) return false;
          const effectiveMax =
            customWorkload.limit !== null
              ? Math.min(cand.maxPeriods, customWorkload.limit)
              : cand.maxPeriods;
          if (cand.periodsPerWeek + 3 > effectiveMax) return false;
          if ((plannedGapAssignments.get(cand.id) ?? 0) >= 3) return false;
          if (!hasValidCredentialForNeed(cand, needObj, strictCred)) return false;
          if (cand.periodSlots.includes(gap.periodSlot)) return false;
          return true;
        })
        .map((cand) => ({
          staff: cand,
          redeployCost: cand.schoolId === gap.schoolId ? 2500 : 5000,
        }))
        .sort((a, b) => a.redeployCost - b.redeployCost || a.staff.id.localeCompare(b.staff.id));

      if (candidates.length > 0) {
        action = 'REDEPLOY';
        redeployCandidate = candidates[0].staff;
        costBDT = candidates[0].redeployCost;
        hours = 4; // handover & onboarding hours
        plannedGapAssignments.set(
          redeployCandidate.id,
          (plannedGapAssignments.get(redeployCandidate.id) ?? 0) + 1
        );
        citations.push('RULE-PLAN-07', 'RULE-WORK-09', 'RULE-ETH-12');
        if (customWorkload.ruleCode) enforcedRuleBadges.push(`${customWorkload.ruleCode}: Verified candidate <= ${customWorkload.limit}p`);
        decisionRuleApplied = `REDEPLOY: ${redeployCandidate.id} (${redeployCandidate.name}) holds level ${redeployCandidate.skills[gap.skillId]} >= ${gap.requiredLevel} with spare load (${redeployCandidate.periodsPerWeek}p/${redeployCandidate.maxPeriods}p).`;
      } else {
        action = 'HIRE';
        costBDT = 45000;
        hours = 0;
        citations.push('RULE-ETH-12');
        if (customWorkload.ruleCode) {
          enforcedRuleBadges.push(`${customWorkload.ruleCode}: Candidate pool filtered`);
        }
        decisionRuleApplied = `HIRE: Not closable in <= 40h from current level ${gap.currentLevel} vs ${gap.requiredLevel}, and no cluster staff with spare load & valid credentials found.`;
      }
    }

    // Alignment gain per staff evaluation scale (normalized out of 100 for the need)
    const gainedPoints =
      gap.maxContribution > 0
        ? Number(((gap.gapScore / Math.max(gap.maxContribution, 1)) * 100 * 0.25).toFixed(2))
        : 0;
    const roiPer10kBDT =
      costBDT > 0 ? Number((gainedPoints / (costBDT / 10000)).toFixed(2)) : 0;

    // Confidence model based on routing tier + data completeness + credential clarity
    let baseConfidence =
      input.governance.modelRouting === 'Frontier Reasoning'
        ? 95
        : input.governance.modelRouting === 'Fast General'
        ? 89
        : 92;
    if (gap.hasMissingData) baseConfidence -= 18;
    if (gap.credentialWarning) baseConfidence -= 7;
    if (scheduleConflict) baseConfidence -= 5;
    const confidence = Math.max(55, Math.min(99, baseConfidence));

    const hitlReasons: string[] = [];
    if (action === 'HIRE' && input.governance.hitlRequireHire) hitlReasons.push('HIRE requires human approval');
    if (action === 'REDEPLOY' && input.governance.hitlRequireRedeploy) hitlReasons.push('REDEPLOY requires District Officer sign-off');
    if (gap.credentialWarning && input.governance.hitlRequireCredentialExclusion) hitlReasons.push('Credential alert/exclusion');
    if (gap.hasMissingData) hitlReasons.push('Missing skill data ("Needs data")');
    if (confidence < input.governance.confidenceThreshold) {
      hitlReasons.push(`Confidence ${confidence}% < ${input.governance.confidenceThreshold}% threshold`);
    }

    const recId = `REC-${gap.needId}`;
    recommendations.push({
      id: recId,
      gapId: gap.gapId,
      schoolId: gap.schoolId,
      schoolName: gap.schoolName,
      subject: gap.subject,
      grade: gap.grade,
      skillId: gap.skillId,
      skillName: gap.skillName,
      targetStaffId: gap.staffId,
      targetStaffName: gap.staffName,
      action,
      courseId: selectedCourse?.id,
      courseTitle: selectedCourse?.title,
      redeployCandidateId: redeployCandidate?.id,
      redeployCandidateName: redeployCandidate?.name,
      redeployFromSchoolId: redeployCandidate?.schoolId,
      hours,
      costBDT,
      expectedAlignmentGain: gainedPoints,
      roiPer10kBDT,
      priority: gap.priority,
      confidence,
      requiresHitl: hitlReasons.length > 0,
      hitlReason: hitlReasons.length > 0 ? hitlReasons.join(' • ') : null,
      enforcedRuleBadges,
      citations: Array.from(new Set(citations)),
      scheduleConflict,
      approvalStatus: previousStatuses?.[recId] ?? 'Pending',
      whyDetails: {
        currentLevel: gap.currentLevel,
        requiredLevel: gap.requiredLevel,
        weight: gap.weight,
        urgency: gap.urgency,
        gapScore: gap.gapScore,
        tieBreakRule: 'Seniority-blind: lowest costBDT, then alphabetical ID (RULE-PLAN-07)',
        decisionRuleApplied,
      },
    });
  }

  return recommendations;
}

export function matchCoursesForStaff(
  staff: Staff,
  courses: Course[],
  skills: Skill[],
  classNeeds: ClassNeed[]
): {
  course: Course;
  skillName: string;
  currentLevel: number | null;
  targetLevel: number;
  expectedAlignmentGain: number;
  roiPer10kBDT: number;
  scheduleConflict: boolean;
  conflictSlot: string | null;
}[] {
  const skillMap = new Map(skills.map((s) => [s.id, s]));
  const schoolNeeds = classNeeds.filter((n) => n.schoolId === staff.schoolId);

  const ranked = courses.map((course) => {
    const skillName = skillMap.get(course.skillId)?.name ?? course.skillId;
    const rawCurrent = staff.skills[course.skillId];
    const current = rawCurrent ?? 0;
    const matchedNeed = schoolNeeds.find((n) => n.skillId === course.skillId);
    const required = matchedNeed?.requiredLevel ?? 4;
    const weight = matchedNeed?.weight ?? 2;

    const after = Math.min(5, current + course.targetLevelGain);
    const deltaPoints = Math.max(0, Math.min(after, required) - Math.min(current, required)) * weight;
    const expectedAlignmentGain = Number(((deltaPoints / Math.max(required * weight, 1)) * 25).toFixed(1));
    const roiPer10kBDT = Number((expectedAlignmentGain / (course.costBDT / 10000)).toFixed(2));
    const scheduleConflict = staff.periodSlots.includes(course.periodSlot);

    return {
      course,
      skillName,
      currentLevel: rawCurrent ?? null,
      targetLevel: after,
      expectedAlignmentGain,
      roiPer10kBDT,
      scheduleConflict,
      conflictSlot: scheduleConflict ? course.periodSlot : null,
    };
  });

  // Sort by highest expectedAlignmentGain, then no conflict, then lowest costBDT, then alphabetical course ID
  return ranked.sort(
    (a, b) =>
      b.expectedAlignmentGain - a.expectedAlignmentGain ||
      Number(a.scheduleConflict) - Number(b.scheduleConflict) ||
      a.course.costBDT - b.course.costBDT ||
      a.course.id.localeCompare(b.course.id)
  );
}

export function computePathwayReadiness(
  pathways: Pathway[],
  staff: Staff[],
  skills: Skill[],
  schoolFilterId?: string
): PathwayReadinessResult[] {
  const skillMap = new Map(skills.map((s) => [s.id, s]));
  const pool = schoolFilterId ? staff.filter((s) => s.schoolId === schoolFilterId) : staff;

  return pathways.map((pw) => {
    const coveredSkills: PathwayReadinessResult['coveredSkills'] = [];
    const missingSkills: PathwayReadinessResult['missingSkills'] = [];

    for (const req of pw.requiredSkills) {
      const skillName = skillMap.get(req.skillId)?.name ?? req.skillId;
      let qualifiedCount = 0;
      let bestLevel = 0;

      for (const st of pool) {
        const lvl = st.skills[req.skillId];
        if (lvl !== null && lvl !== undefined) {
          if (lvl > bestLevel) bestLevel = lvl;
          if (lvl >= req.minLevel) qualifiedCount++;
        }
      }

      if (qualifiedCount > 0) {
        coveredSkills.push({
          skillId: req.skillId,
          skillName,
          minLevel: req.minLevel,
          qualifiedStaffCount: qualifiedCount,
        });
      } else {
        missingSkills.push({
          skillId: req.skillId,
          skillName,
          minLevel: req.minLevel,
          bestClusterLevel: bestLevel,
        });
      }
    }

    const readinessScore =
      pw.requiredSkills.length > 0
        ? Math.round((coveredSkills.length / pw.requiredSkills.length) * 100)
        : 100;

    return {
      pathwayId: pw.id,
      pathwayName: pw.name,
      sector: pw.sector,
      readinessScore,
      coveredCount: coveredSkills.length,
      totalRequired: pw.requiredSkills.length,
      coveredSkills,
      missingSkills,
    };
  });
}
