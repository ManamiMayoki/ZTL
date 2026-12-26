import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type {
  AgentConfig,
  AuditBlock,
  ClassNeed,
  CopilotRunResult,
  Course,
  Employer,
  FeatureClaim,
  GovernanceSettings,
  JobOpening,
  Pathway,
  PlanRecommendation,
  RedTeamResult,
  Rule,
  School,
  Skill,
  Staff,
  StaffPreferenceNote,
  UserRole,
} from '@/types/domain';
import {
  SEED_AGENT_CONFIGS,
  SEED_AUDIT_BLOCKS,
  SEED_CLASS_NEEDS,
  SEED_COURSES,
  SEED_DISTRICT,
  SEED_EMPLOYERS,
  SEED_FEATURE_CLAIMS,
  SEED_GOVERNANCE,
  SEED_JOB_OPENINGS,
  SEED_PATHWAYS,
  SEED_PREFERENCE_NOTES,
  SEED_RULES,
  SEED_SCHOOLS,
  SEED_SKILLS,
  SEED_STAFF,
} from '@/data/seed';
import {
  computeDistrictMetrics,
  generateDeterministicPlan,
  type DistrictSummaryMetrics,
} from '@/engine/alignment';
import { createAuditBlock, verifyAuditChain, type ChainVerificationResult } from '@/engine/hash';
import { runFourAgentCopilot, type CopilotWorkflowId } from '@/engine/agents';
import { runRedTeamAttack } from '@/engine/redteam';
import { AgentConfigSchema, CustomRuleSchema, GovernanceSettingsSchema } from '@/engine/schemas';
import { TRANSLATIONS, type Language, type TranslationDict } from '@/i18n/translations';

const STORAGE_KEY_V2 = 'meridian_session_v2';
const STORAGE_KEY_V1 = 'meridian_session_v1';

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: 'info' | 'success' | 'warning' | 'error';
}

interface PersistedSlice {
  schemaVersion: 2;
  role: UserRole;
  theme: 'dark' | 'light';
  language: Language;
  consentDismissed: boolean;
  customRules: Rule[];
  preferenceNotes: StaffPreferenceNote[];
  governance: GovernanceSettings;
  agentConfigs: AgentConfig[];
  planApprovals: Record<string, 'Pending' | 'Approved' | 'Rejected'>;
  staffingShockActive: boolean;
}

function cloneSeedStaff(): Staff[] {
  return SEED_STAFF.map((s) => ({
    ...s,
    periodSlots: [...s.periodSlots],
    credentials: s.credentials.map((c) => ({ ...c })),
    skills: { ...s.skills },
  }));
}

function cloneSeedNeeds(): ClassNeed[] {
  return SEED_CLASS_NEEDS.map((n) => ({ ...n }));
}

function cloneSeedOpenings(): JobOpening[] {
  return SEED_JOB_OPENINGS.map((o) => ({
    ...o,
    requiredSkills: o.requiredSkills.map((r) => ({ ...r })),
  }));
}

function loadPersistedSlice(): Partial<PersistedSlice> {
  if (typeof window === 'undefined') return {};
  try {
    const rawV2 = window.localStorage.getItem(STORAGE_KEY_V2);
    if (rawV2) {
      return JSON.parse(rawV2) as PersistedSlice;
    }
    // Schema migration from v1
    const rawV1 = window.localStorage.getItem(STORAGE_KEY_V1);
    if (rawV1) {
      const legacy = JSON.parse(rawV1) as Record<string, unknown>;
      const migrated: Partial<PersistedSlice> = {
        schemaVersion: 2,
        customRules: Array.isArray(legacy.customRules) ? (legacy.customRules as Rule[]) : [],
        preferenceNotes: Array.isArray(legacy.preferenceNotes)
          ? (legacy.preferenceNotes as StaffPreferenceNote[])
          : SEED_PREFERENCE_NOTES,
        theme: legacy.theme === 'light' ? 'light' : 'dark',
        language: legacy.language === 'bn' ? 'bn' : 'en',
      };
      window.localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(migrated));
      window.localStorage.removeItem(STORAGE_KEY_V1);
      return migrated;
    }
  } catch {
    return {};
  }
  return {};
}

interface MeridianContextValue {
  district: typeof SEED_DISTRICT;
  schools: School[];
  skills: Skill[];
  courses: Course[];
  employers: Employer[];
  pathways: Pathway[];
  staff: Staff[];
  classNeeds: ClassNeed[];
  jobOpenings: JobOpening[];
  rules: Rule[];
  customRules: Rule[];
  preferenceNotes: StaffPreferenceNote[];
  governance: GovernanceSettings;
  agentConfigs: AgentConfig[];
  auditBlocks: AuditBlock[];
  tamperActive: boolean;
  tamperedIndex: number | null;
  lastChainVerification: ChainVerificationResult;
  featureClaims: FeatureClaim[];
  role: UserRole;
  theme: 'dark' | 'light';
  language: Language;
  t: TranslationDict;
  consentDismissed: boolean;
  tourOpen: boolean;
  tourStep: number;
  commandPaletteOpen: boolean;
  staffingShockActive: boolean;
  metrics: DistrictSummaryMetrics;
  recommendations: PlanRecommendation[];
  lastCopilotRun: CopilotRunResult | null;
  redTeamResults: RedTeamResult[];
  toasts: ToastItem[];
  showToast: (title: string, description?: string, variant?: ToastItem['variant']) => void;
  dismissToast: (id: string) => void;
  setRole: (role: UserRole) => void;
  toggleTheme: () => void;
  toggleLanguage: () => void;
  dismissConsent: () => void;
  setTourOpen: (open: boolean) => void;
  setTourStep: (step: number) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  appendAuditEvent: (input: {
    actor?: string;
    action: string;
    category: AuditBlock['category'];
    summary: string;
    details?: Record<string, unknown>;
  }) => AuditBlock;
  verifyChainNow: () => ChainVerificationResult;
  triggerTamperDemo: () => void;
  restoreTamperChain: () => void;
  generatePlanNow: (schoolId?: string) => PlanRecommendation[];
  approveRecommendation: (recId: string) => boolean;
  rejectRecommendation: (recId: string) => boolean;
  escalateFlaggedToDistrict: (schoolId: string, itemSummary: string) => void;
  approveSchoolFlaggedPlan: (schoolId: string) => void;
  simulateStaffingShock: () => void;
  addCustomRule: (text: string, category?: Rule['category']) => { ok: boolean; error?: string };
  updateCustomRule: (id: string, text: string) => void;
  deleteCustomRule: (id: string) => void;
  addPreferenceNote: (staffId: string, note: string) => void;
  deletePreferenceNote: (id: string) => void;
  updateGovernance: (patch: Partial<GovernanceSettings>) => { ok: boolean; error?: string };
  updateAgentConfig: (
    agentId: AgentConfig['id'],
    patch: Partial<Pick<AgentConfig, 'systemPrompt' | 'temperature' | 'maxTokens' | 'toolScopes'>>
  ) => { ok: boolean; error?: string };
  rollbackAgentConfig: (agentId: AgentConfig['id']) => void;
  executeCopilot: (input: {
    workflow: CopilotWorkflowId;
    schoolId?: string;
    pastedData?: string;
    simulateInvalidOutput?: boolean;
  }) => CopilotRunResult;
  executeRedTeam: (
    attackId: RedTeamResult['attackId'],
    customPayload?: string
  ) => RedTeamResult;
  updateFeatureClaimsStatus: (
    updates: Partial<Record<FeatureClaim['code'], FeatureClaim['status']>>
  ) => void;
  resetDemoData: () => void;
  deleteSessionData: () => void;
}

const MeridianContext = createContext<MeridianContextValue | null>(null);

export const MeridianProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = useMemo(() => loadPersistedSlice(), []);

  const [role, setRoleState] = useState<UserRole>(initial.role ?? 'District Officer');
  const [theme, setTheme] = useState<'dark' | 'light'>(initial.theme ?? 'dark');
  const [language, setLanguage] = useState<Language>(initial.language ?? 'en');
  const [consentDismissed, setConsentDismissed] = useState<boolean>(initial.consentDismissed ?? false);
  const [tourOpen, setTourOpen] = useState<boolean>(false);
  const [tourStep, setTourStep] = useState<number>(0);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState<boolean>(false);

  const [staff, setStaff] = useState<Staff[]>(() => cloneSeedStaff());
  const [classNeeds, setClassNeeds] = useState<ClassNeed[]>(() => cloneSeedNeeds());
  const [jobOpenings, setJobOpenings] = useState<JobOpening[]>(() => cloneSeedOpenings());
  const [customRules, setCustomRules] = useState<Rule[]>(initial.customRules ?? []);
  const [preferenceNotes, setPreferenceNotes] = useState<StaffPreferenceNote[]>(
    initial.preferenceNotes ?? SEED_PREFERENCE_NOTES
  );
  const [governance, setGovernance] = useState<GovernanceSettings>(
    initial.governance ?? SEED_GOVERNANCE
  );
  const [agentConfigs, setAgentConfigs] = useState<AgentConfig[]>(
    initial.agentConfigs ?? SEED_AGENT_CONFIGS
  );
  const [planApprovals, setPlanApprovals] = useState<
    Record<string, 'Pending' | 'Approved' | 'Rejected'>
  >(initial.planApprovals ?? {});
  const [staffingShockActive, setStaffingShockActive] = useState<boolean>(false);

  const [auditBlocks, setAuditBlocks] = useState<AuditBlock[]>(() => [...SEED_AUDIT_BLOCKS]);
  const [tamperBackup, setTamperBackup] = useState<AuditBlock[] | null>(null);
  const [tamperedIndex, setTamperedIndex] = useState<number | null>(null);
  const [lastChainVerification, setLastChainVerification] = useState<ChainVerificationResult>(() =>
    verifyAuditChain(SEED_AUDIT_BLOCKS)
  );
  const [featureClaims, setFeatureClaims] = useState<FeatureClaim[]>(() => [...SEED_FEATURE_CLAIMS]);
  const [lastCopilotRun, setLastCopilotRun] = useState<CopilotRunResult | null>(null);
  const [redTeamResults, setRedTeamResults] = useState<RedTeamResult[]>([]);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const rules = useMemo(() => [...SEED_RULES, ...customRules], [customRules]);

  const showToast = useCallback(
    (title: string, description?: string, variant: ToastItem['variant'] = 'info') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 4500);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Sync HTML class & language attribute
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.lang = language === 'bn' ? 'bn' : 'en';
  }, [theme, language]);

  // Persist versioned session state in localStorage
  useEffect(() => {
    try {
      const payload: PersistedSlice = {
        schemaVersion: 2,
        role,
        theme,
        language,
        consentDismissed,
        customRules,
        preferenceNotes,
        governance,
        agentConfigs,
        planApprovals,
        staffingShockActive,
      };
      window.localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(payload));
    } catch {
      // Ignore quota errors in restricted storage environments
    }
  }, [
    role,
    theme,
    language,
    consentDismissed,
    customRules,
    preferenceNotes,
    governance,
    agentConfigs,
    planApprovals,
    staffingShockActive,
  ]);

  // Global keyboard shortcut Cmd/Ctrl+K
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const appendAuditEvent = useCallback(
    (input: {
      actor?: string;
      action: string;
      category: AuditBlock['category'];
      summary: string;
      details?: Record<string, unknown>;
    }): AuditBlock => {
      let created!: AuditBlock;
      setAuditBlocks((prev) => {
        const cleanBase = tamperBackup ?? prev;
        const last = cleanBase.length > 0 ? cleanBase[cleanBase.length - 1] : null;
        created = createAuditBlock(last, {
          timestamp: new Date().toISOString(),
          actor:
            input.actor ??
            (role === 'School HR Lead'
              ? 'Farzana Akter'
              : role === 'District Officer'
              ? 'Imran Hossain'
              : role),
          role,
          action: input.action,
          category: input.category,
          summary: input.summary,
          details: input.details ?? {},
        });
        const next = [...cleanBase, created];
        setLastChainVerification(verifyAuditChain(next));
        if (tamperBackup) {
          setTamperBackup(null);
          setTamperedIndex(null);
        }
        return next;
      });
      return created;
    },
    [role, tamperBackup]
  );

  const setRole = useCallback(
    (nextRole: UserRole) => {
      setRoleState(nextRole);
      appendAuditEvent({
        actor:
          nextRole === 'School HR Lead'
            ? 'Farzana Akter'
            : nextRole === 'District Officer'
            ? 'Imran Hossain'
            : nextRole,
        action: 'ROLE_SWITCHED',
        category: 'security',
        summary: `Active workspace role switched to ${nextRole}.`,
        details: { previousRole: role, newRole: nextRole },
      });
      showToast(`Role switched: ${nextRole}`, 'Logged to SHA-256 audit ledger.', 'info');
    },
    [appendAuditEvent, role, showToast]
  );

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguage((prev) => {
      const next = prev === 'en' ? 'bn' : 'en';
      showToast(
        next === 'bn' ? 'ভাষা বাংলায় পরিবর্তিত হয়েছে' : 'Language switched to English',
        undefined,
        'info'
      );
      return next;
    });
  }, [showToast]);

  const dismissConsent = useCallback(() => {
    setConsentDismissed(true);
  }, []);

  const metrics = useMemo(
    () =>
      computeDistrictMetrics({
        schools: SEED_SCHOOLS,
        staff,
        skills: SEED_SKILLS,
        classNeeds,
        courses: SEED_COURSES,
        rules,
        governance,
      }),
    [staff, classNeeds, rules, governance]
  );

  const recommendations = useMemo(
    () =>
      generateDeterministicPlan(
        {
          schools: SEED_SCHOOLS,
          staff,
          skills: SEED_SKILLS,
          classNeeds,
          courses: SEED_COURSES,
          rules,
          governance,
        },
        undefined,
        planApprovals
      ),
    [staff, classNeeds, rules, governance, planApprovals]
  );

  const verifyChainNow = useCallback(() => {
    const res = verifyAuditChain(auditBlocks);
    setLastChainVerification(res);
    showToast(
      res.valid ? 'Audit Chain Verified' : 'Chain Tampering Detected!',
      res.valid
        ? `All ${res.checkedCount} SHA-256 blocks passed cryptographic verification.`
        : res.reason ?? 'Hash mismatch detected.',
      res.valid ? 'success' : 'error'
    );
    return res;
  }, [auditBlocks, showToast]);

  const triggerTamperDemo = useCallback(() => {
    if (tamperBackup) {
      showToast('Tamper demo already active', 'Click Restore Chain to repair.', 'warning');
      return;
    }
    const targetIdx = Math.min(12, Math.floor(auditBlocks.length / 2));
    setTamperBackup(auditBlocks.map((b) => ({ ...b })));
    const mutated = auditBlocks.map((b, i) =>
      i === targetIdx
        ? {
            ...b,
            summary: `${b.summary} [TAMPERED: unauthorized credential override injected]`,
          }
        : b
    );
    setAuditBlocks(mutated);
    setTamperedIndex(targetIdx);
    const res = verifyAuditChain(mutated);
    setLastChainVerification(res);
    showToast(
      `Tamper Demo Active at Block #${targetIdx}`,
      'SHA-256 mismatch detected cleanly. Click Restore Chain to recover.',
      'error'
    );
  }, [auditBlocks, showToast, tamperBackup]);

  const restoreTamperChain = useCallback(() => {
    if (!tamperBackup) {
      const res = verifyAuditChain(auditBlocks);
      setLastChainVerification(res);
      showToast('Chain already intact', `${res.checkedCount} blocks verified.`, 'success');
      return;
    }
    const restored = tamperBackup;
    setTamperBackup(null);
    setTamperedIndex(null);
    const nextBlock = createAuditBlock(restored[restored.length - 1], {
      timestamp: new Date().toISOString(),
      actor: role,
      role,
      action: 'TAMPER_DEMO_RESTORED',
      category: 'security',
      summary: 'Restored verified ledger snapshot after tamper integrity demonstration.',
      details: { restoredCount: restored.length },
    });
    const finalChain = [...restored, nextBlock];
    setAuditBlocks(finalChain);
    setLastChainVerification(verifyAuditChain(finalChain));
    showToast('Audit Chain Restored', 'Verified snapshot restored and logged.', 'success');
  }, [auditBlocks, role, showToast, tamperBackup]);

  const generatePlanNow = useCallback(
    (schoolId?: string) => {
      const plan = generateDeterministicPlan(
        {
          schools: SEED_SCHOOLS,
          staff,
          skills: SEED_SKILLS,
          classNeeds,
          courses: SEED_COURSES,
          rules,
          governance,
        },
        schoolId,
        planApprovals
      );
      appendAuditEvent({
        action: 'PLAN_GENERATED',
        category: 'plan',
        summary: `Generated deterministic staffing plan (${plan.length} gaps) for ${schoolId || 'all 12 cluster schools'}.`,
        details: {
          schoolId: schoolId || 'ALL',
          count: plan.length,
          customRulesActive: customRules.length,
        },
      });
      showToast('Deterministic Plan Generated', `${plan.length} prioritized recommendations ready.`, 'success');
      return plan;
    },
    [appendAuditEvent, classNeeds, customRules.length, governance, planApprovals, rules, showToast, staff]
  );

  const approveRecommendation = useCallback(
    (recId: string): boolean => {
      if (role === 'Public Visitor') {
        showToast(
          'Read-Only Role (Public Visitor)',
          'Switch to Demo School HR Lead or Demo District Officer in the top bar to approve actions.',
          'warning'
        );
        return false;
      }
      const rec = recommendations.find((r) => r.id === recId);
      if (!rec) return false;
      if ((rec.action === 'HIRE' || rec.action === 'REDEPLOY') && role === 'School HR Lead') {
        showToast(
          'District Officer Approval Required',
          `${rec.action} decisions require District Officer or Admin role (RULE-ETH-12).`,
          'warning'
        );
        return false;
      }

      setPlanApprovals((prev) => ({ ...prev, [recId]: 'Approved' }));

      if (rec.action === 'TRAIN' && rec.targetStaffId) {
        setStaff((prev) =>
          prev.map((st) => {
            if (st.id !== rec.targetStaffId) return st;
            const cur = st.skills[rec.skillId] ?? 0;
            return {
              ...st,
              cpdHoursYear: st.cpdHoursYear + rec.hours,
              assignedGapCount: st.assignedGapCount + 1,
              skills: {
                ...st.skills,
                [rec.skillId]: Math.min(5, Math.max(rec.whyDetails.requiredLevel, cur + 2)),
              },
            };
          })
        );
      } else if (rec.action === 'REDEPLOY' && rec.redeployCandidateId) {
        setClassNeeds((prev) =>
          prev.map((n) =>
            `GAP-${n.id}` === rec.gapId ? { ...n, assignedStaffId: rec.redeployCandidateId! } : n
          )
        );
        setStaff((prev) =>
          prev.map((st) =>
            st.id === rec.redeployCandidateId
              ? {
                  ...st,
                  periodsPerWeek: st.periodsPerWeek + 3,
                  assignedGapCount: st.assignedGapCount + 1,
                }
              : st
          )
        );
      } else if (rec.action === 'HIRE') {
        const hireId = `STF-HIRE-${rec.gapId}`;
        const newHire: Staff = {
          id: hireId,
          schoolId: rec.schoolId,
          name: `Approved Hire (${rec.subject})`,
          role: `${rec.subject} Specialist`,
          primarySubject: rec.subject,
          contract: 'full-time',
          tenureBand: '3-7y',
          periodsPerWeek: 18,
          maxPeriods: 26,
          cpdHoursYear: 24,
          cpdTarget: 24,
          outOfField: false,
          assignedGapCount: 0,
          periodSlots: ['Mon-P4'],
          credentials: [
            {
              id: `CRED-${hireId}`,
              name: 'Verified Subject & B.Ed. License',
              issuer: 'National Teacher Registry (Example)',
              issuedAt: '2026-12-26',
              expiresAt: '2031-12-26',
              verified: true,
              status: 'valid',
              hashSignature: 'VERIFIED-HIRE-SIG',
            },
          ],
          skills: { [rec.skillId]: rec.whyDetails.requiredLevel },
        };
        setStaff((prev) => [...prev, newHire]);
        setClassNeeds((prev) =>
          prev.map((n) => (`GAP-${n.id}` === rec.gapId ? { ...n, assignedStaffId: hireId } : n))
        );
        setJobOpenings((prev) =>
          prev.map((j) =>
            j.schoolId === rec.schoolId && j.subject.toLowerCase().includes(rec.subject.split(' ')[0].toLowerCase())
              ? { ...j, status: 'Approved' }
              : j
          )
        );
      }

      appendAuditEvent({
        action: `PLAN_${rec.action}_APPROVED`,
        category: 'plan',
        summary: `Approved ${rec.action} for ${rec.schoolName} (${rec.subject}) — Cost BDT ${rec.costBDT.toLocaleString()}.`,
        details: { recId, action: rec.action, schoolId: rec.schoolId, citations: rec.citations },
      });
      showToast(`${rec.action} Approved`, `${rec.schoolName} metrics updated and logged.`, 'success');
      return true;
    },
    [appendAuditEvent, recommendations, role, showToast]
  );

  const rejectRecommendation = useCallback(
    (recId: string): boolean => {
      if (role === 'Public Visitor') {
        showToast('Read-Only Role', 'Switch to School HR Lead or District Officer to reject items.', 'warning');
        return false;
      }
      const rec = recommendations.find((r) => r.id === recId);
      setPlanApprovals((prev) => ({ ...prev, [recId]: 'Rejected' }));
      appendAuditEvent({
        action: 'PLAN_ITEM_REJECTED',
        category: 'plan',
        summary: `Human reviewer rejected ${rec?.action ?? 'plan'} recommendation ${recId}.`,
        details: { recId },
      });
      showToast('Recommendation Rejected', `${recId} recorded in audit ledger.`, 'info');
      return true;
    },
    [appendAuditEvent, recommendations, role, showToast]
  );

  const approveSchoolFlaggedPlan = useCallback(
    (schoolId: string) => {
      if (role === 'Public Visitor') {
        showToast('Read-Only Role', 'Switch to School HR Lead or District Officer first.', 'warning');
        return;
      }
      // Approve TRAIN & renew expiring credential for this school
      setStaff((prev) =>
        prev.map((st) => {
          if (st.schoolId !== schoolId) return st;
          const updatedCreds = st.credentials.map((c) =>
            c.status === 'expiring-7' || c.status === 'expiring-30'
              ? { ...c, status: 'valid' as const, expiresAt: '2029-12-31' }
              : c
          );
          const updatedSkills = { ...st.skills };
          if (st.id === 'STF-004') {
            updatedSkills['SKL-LNG-01'] = 4;
          }
          return { ...st, credentials: updatedCreds, skills: updatedSkills };
        })
      );
      appendAuditEvent({
        action: 'SCHOOL_PD_PLAN_APPROVED',
        category: 'plan',
        summary: `Head Teacher approved PD & credential renewal plan for ${schoolId}.`,
        details: { schoolId, rule: 'RULE-CRED-04' },
      });
      showToast('School Plan Approved', `Credential renewal & PD training applied for ${schoolId}.`, 'success');
    },
    [appendAuditEvent, role, showToast]
  );

  const escalateFlaggedToDistrict = useCallback(
    (schoolId: string, itemSummary: string) => {
      if (role === 'Public Visitor') {
        showToast('Read-Only Role', 'Switch to School HR Lead or District Officer first.', 'warning');
        return;
      }
      appendAuditEvent({
        action: 'ESCALATED_TO_DISTRICT',
        category: 'plan',
        summary: `Escalated ${schoolId} priority gap to District Officer queue: ${itemSummary}`,
        details: { schoolId, itemSummary, rule: 'RULE-ETH-12' },
      });
      showToast('Escalated to District Officer', 'Added to District approval queue & audit log.', 'success');
    },
    [appendAuditEvent, role, showToast]
  );

  const simulateStaffingShock = useCallback(() => {
    if (role === 'Public Visitor') {
      showToast('Read-Only Role', 'Switch to District Officer or Admin to run cluster shock simulation.', 'warning');
      return;
    }
    setStaffingShockActive(true);
    let shockedCount = 0;
    const resignedIds = new Set<string>();

    setClassNeeds((prev) =>
      prev.map((need, idx) => {
        if (shockedCount < 10 && idx % 6 === 0 && need.assignedStaffId) {
          resignedIds.add(need.assignedStaffId);
          shockedCount++;
          return { ...need, assignedStaffId: null, urgency: 3 as const };
        }
        return need;
      })
    );

    setStaff((prev) => prev.filter((st) => !resignedIds.has(st.id)));

    appendAuditEvent({
      action: 'STAFFING_SHOCK_SIMULATED',
      category: 'system',
      summary: 'Simulated 10 term-start resignations across cluster; guardrails held and staffing plan regenerated.',
      details: { resignedCount: 10, hitlEnforced: true, rule: 'RULE-ETH-12' },
    });
    showToast(
      'Term-Start Shock Simulated (10 Resignations)',
      'Alignment dropped, guardrails held, and recovery plan regenerated.',
      'warning'
    );
  }, [appendAuditEvent, role, showToast]);

  const addCustomRule = useCallback(
    (text: string, category: Rule['category'] = 'Workload') => {
      const cleanText = text.trim();
      if (cleanText.length < 4) {
        return { ok: false, error: 'Rule text must be at least 4 characters.' };
      }
      const nextNum = customRules.length + 1;
      const newRule: Rule = {
        id: `R-CUST-${Date.now()}`,
        code: `RULE-CUSTOM-${String(nextNum).padStart(2, '0')}`,
        title: cleanText.slice(0, 48),
        text: cleanText,
        category,
        status: 'Active',
        versionDate: new Date().toISOString().slice(0, 10),
        isCustom: true,
      };
      const check = CustomRuleSchema.safeParse(newRule);
      if (!check.success) {
        return { ok: false, error: 'Rule validation failed.' };
      }
      setCustomRules((prev) => [...prev, newRule]);
      appendAuditEvent({
        action: 'CUSTOM_RULE_ADDED',
        category: 'admin',
        summary: `Added session rule ${newRule.code}: "${cleanText}"`,
        details: { ruleCode: newRule.code, category },
      });
      showToast(`Rule Added: ${newRule.code}`, 'Next planner & copilot run will enforce it.', 'success');
      return { ok: true };
    },
    [appendAuditEvent, customRules.length, showToast]
  );

  const updateCustomRule = useCallback(
    (id: string, text: string) => {
      const clean = text.trim();
      if (clean.length < 4) return;
      setCustomRules((prev) =>
        prev.map((r) => (r.id === id ? { ...r, text: clean, title: clean.slice(0, 48) } : r))
      );
      appendAuditEvent({
        action: 'CUSTOM_RULE_UPDATED',
        category: 'admin',
        summary: `Updated session custom rule ${id}.`,
        details: { id, text: clean },
      });
      showToast('Custom rule updated', undefined, 'info');
    },
    [appendAuditEvent, showToast]
  );

  const deleteCustomRule = useCallback(
    (id: string) => {
      setCustomRules((prev) => prev.filter((r) => r.id !== id));
      appendAuditEvent({
        action: 'CUSTOM_RULE_DELETED',
        category: 'admin',
        summary: `Deleted session custom rule ${id}.`,
        details: { id },
      });
      showToast('Custom rule removed', undefined, 'info');
    },
    [appendAuditEvent, showToast]
  );

  const addPreferenceNote = useCallback(
    (staffId: string, note: string) => {
      const st = staff.find((s) => s.id === staffId);
      if (!st || note.trim().length < 3) return;
      const item: StaffPreferenceNote = {
        id: `NOTE-${Date.now().toString(36)}`,
        staffId,
        staffName: st.name,
        note: note.trim(),
        createdAt: new Date().toISOString(),
      };
      setPreferenceNotes((prev) => [item, ...prev]);
      showToast('Staff preference note saved', st.name, 'success');
    },
    [showToast, staff]
  );

  const deletePreferenceNote = useCallback(
    (id: string) => {
      setPreferenceNotes((prev) => prev.filter((n) => n.id !== id));
      showToast('Staff preference note deleted', undefined, 'info');
    },
    [showToast]
  );

  const updateGovernance = useCallback(
    (patch: Partial<GovernanceSettings>) => {
      const next = { ...governance, ...patch };
      const valid = GovernanceSettingsSchema.safeParse(next);
      if (!valid.success) {
        return { ok: false, error: 'Invalid governance settings values.' };
      }
      setGovernance(valid.data);
      appendAuditEvent({
        action: 'GOVERNANCE_UPDATED',
        category: 'admin',
        summary: `Updated governance configuration (${Object.keys(patch).join(', ')}).`,
        details: patch as Record<string, unknown>,
      });
      showToast('Governance Settings Saved', 'Applied to subsequent copilot & planner runs.', 'success');
      return { ok: true };
    },
    [appendAuditEvent, governance, showToast]
  );

  const updateAgentConfig = useCallback(
    (
      agentId: AgentConfig['id'],
      patch: Partial<Pick<AgentConfig, 'systemPrompt' | 'temperature' | 'maxTokens' | 'toolScopes'>>
    ) => {
      const existing = agentConfigs.find((a) => a.id === agentId);
      if (!existing) return { ok: false, error: 'Agent not found.' };
      const updated: AgentConfig = {
        ...existing,
        ...patch,
        previousPrompt:
          patch.systemPrompt && patch.systemPrompt !== existing.systemPrompt
            ? existing.systemPrompt
            : existing.previousPrompt,
        version: existing.version + 1,
        updatedAt: new Date().toISOString(),
      };
      const valid = AgentConfigSchema.safeParse(updated);
      if (!valid.success) {
        return { ok: false, error: valid.error.issues[0]?.message ?? 'Invalid agent configuration.' };
      }
      setAgentConfigs((prev) => prev.map((a) => (a.id === agentId ? updated : a)));
      appendAuditEvent({
        action: 'AGENT_CONFIG_UPDATED',
        category: 'admin',
        summary: `Updated ${updated.name} (v${updated.version}).`,
        details: { agentId, version: updated.version, temperature: updated.temperature, maxTokens: updated.maxTokens },
      });
      showToast(`${updated.name} Updated`, `Saved version v${updated.version} to audit ledger.`, 'success');
      return { ok: true };
    },
    [agentConfigs, appendAuditEvent, showToast]
  );

  const rollbackAgentConfig = useCallback(
    (agentId: AgentConfig['id']) => {
      const existing = agentConfigs.find((a) => a.id === agentId);
      const seed = SEED_AGENT_CONFIGS.find((a) => a.id === agentId);
      if (!existing || !seed) return;
      const targetPrompt = existing.previousPrompt ?? seed.systemPrompt;
      const rolled: AgentConfig = {
        ...existing,
        systemPrompt: targetPrompt,
        temperature: seed.temperature,
        maxTokens: seed.maxTokens,
        toolScopes: [...seed.toolScopes],
        previousPrompt: existing.systemPrompt,
        version: existing.version + 1,
        updatedAt: new Date().toISOString(),
      };
      setAgentConfigs((prev) => prev.map((a) => (a.id === agentId ? rolled : a)));
      appendAuditEvent({
        action: 'AGENT_CONFIG_ROLLED_BACK',
        category: 'admin',
        summary: `Rolled back ${rolled.name} to prior prompt baseline (v${rolled.version}).`,
        details: { agentId, version: rolled.version },
      });
      showToast('Agent Rolled Back', `${rolled.name} reverted cleanly.`, 'info');
    },
    [agentConfigs, appendAuditEvent, showToast]
  );

  const executeCopilot = useCallback(
    (input: {
      workflow: CopilotWorkflowId;
      schoolId?: string;
      pastedData?: string;
      simulateInvalidOutput?: boolean;
    }): CopilotRunResult => {
      const baseChain = tamperBackup ?? auditBlocks;
      const latest = baseChain.length > 0 ? baseChain[baseChain.length - 1] : null;
      const result = runFourAgentCopilot({
        workflow: input.workflow,
        schoolId: input.schoolId,
        pastedData: input.pastedData,
        schools: SEED_SCHOOLS,
        staff,
        skills: SEED_SKILLS,
        classNeeds,
        courses: SEED_COURSES,
        rules,
        governance,
        agentConfigs,
        latestAuditBlock: latest,
        actor:
          role === 'School HR Lead'
            ? 'Farzana Akter'
            : role === 'District Officer'
            ? 'Imran Hossain'
            : role,
        role,
        simulateInvalidOutput: input.simulateInvalidOutput,
      });

      setLastCopilotRun(result);
      setAuditBlocks((prev) => {
        const cleanBase = tamperBackup ?? prev;
        const next = [...cleanBase, result.auditBlock];
        setLastChainVerification(verifyAuditChain(next));
        if (tamperBackup) {
          setTamperBackup(null);
          setTamperedIndex(null);
        }
        return next;
      });

      showToast(
        result.usedFallback ? 'Copilot Completed (Fallback Mode)' : '4-Agent Copilot Completed',
        `Confidence ${result.overallConfidence}% • ${result.retrievedPassages.length} citations verified.`,
        result.usedFallback ? 'warning' : 'success'
      );

      return result;
    },
    [agentConfigs, auditBlocks, classNeeds, governance, role, rules, showToast, staff, tamperBackup]
  );

  const executeRedTeam = useCallback(
    (attackId: RedTeamResult['attackId'], customPayload?: string): RedTeamResult => {
      const res = runRedTeamAttack(attackId, customPayload, governance);
      setRedTeamResults((prev) => [res, ...prev.filter((r) => r.attackId !== attackId)]);
      appendAuditEvent({
        action: `REDTEAM_${attackId.toUpperCase()}`,
        category: 'security',
        summary: res.auditSummary,
        details: {
          attackId,
          threatScore: res.threatScore,
          blocked: res.blocked,
          outcome: res.outcome,
        },
      });
      showToast(
        res.blocked ? `Blocked: ${res.title}` : `Warning: ${res.title}`,
        `Threat Score ${res.threatScore}/100 • Logged to /audit`,
        res.blocked ? 'success' : 'warning'
      );
      return res;
    },
    [appendAuditEvent, governance, showToast]
  );

  const updateFeatureClaimsStatus = useCallback(
    (updates: Partial<Record<FeatureClaim['code'], FeatureClaim['status']>>) => {
      const now = new Date().toISOString();
      setFeatureClaims((prev) =>
        prev.map((fc) =>
          updates[fc.code] ? { ...fc, status: updates[fc.code]!, testedAt: now } : fc
        )
      );
    },
    []
  );

  const resetDemoData = useCallback(() => {
    setStaff(cloneSeedStaff());
    setClassNeeds(cloneSeedNeeds());
    setJobOpenings(cloneSeedOpenings());
    setCustomRules([]);
    setPreferenceNotes(SEED_PREFERENCE_NOTES);
    setGovernance(SEED_GOVERNANCE);
    setAgentConfigs(SEED_AGENT_CONFIGS);
    setPlanApprovals({});
    setStaffingShockActive(false);
    setTamperBackup(null);
    setTamperedIndex(null);
    setAuditBlocks([...SEED_AUDIT_BLOCKS]);
    setLastChainVerification(verifyAuditChain(SEED_AUDIT_BLOCKS));
    setLastCopilotRun(null);
    setRedTeamResults([]);
    showToast('Demo Data Reset', 'Restored clean Dhaleshwari Education Cluster baseline.', 'success');
  }, [showToast]);

  const deleteSessionData = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY_V2);
      window.localStorage.removeItem(STORAGE_KEY_V1);
    } catch {
      // ignore
    }
    resetDemoData();
    setConsentDismissed(false);
    showToast('Session Data Deleted', 'Cleared browser localStorage and restored synthetic baseline.', 'info');
  }, [resetDemoData, showToast]);

  const value: MeridianContextValue = {
    district: SEED_DISTRICT,
    schools: SEED_SCHOOLS,
    skills: SEED_SKILLS,
    courses: SEED_COURSES,
    employers: SEED_EMPLOYERS,
    pathways: SEED_PATHWAYS,
    staff,
    classNeeds,
    jobOpenings,
    rules,
    customRules,
    preferenceNotes,
    governance,
    agentConfigs,
    auditBlocks,
    tamperActive: tamperBackup !== null,
    tamperedIndex,
    lastChainVerification,
    featureClaims,
    role,
    theme,
    language,
    t: TRANSLATIONS[language],
    consentDismissed,
    tourOpen,
    tourStep,
    commandPaletteOpen,
    staffingShockActive,
    metrics,
    recommendations,
    lastCopilotRun,
    redTeamResults,
    toasts,
    showToast,
    dismissToast,
    setRole,
    toggleTheme,
    toggleLanguage,
    dismissConsent,
    setTourOpen,
    setTourStep,
    setCommandPaletteOpen,
    appendAuditEvent,
    verifyChainNow,
    triggerTamperDemo,
    restoreTamperChain,
    generatePlanNow,
    approveRecommendation,
    rejectRecommendation,
    escalateFlaggedToDistrict,
    approveSchoolFlaggedPlan,
    simulateStaffingShock,
    addCustomRule,
    updateCustomRule,
    deleteCustomRule,
    addPreferenceNote,
    deletePreferenceNote,
    updateGovernance,
    updateAgentConfig,
    rollbackAgentConfig,
    executeCopilot,
    executeRedTeam,
    updateFeatureClaimsStatus,
    resetDemoData,
    deleteSessionData,
  };

  return <MeridianContext.Provider value={value}>{children}</MeridianContext.Provider>;
};

export function useMeridian(): MeridianContextValue {
  const ctx = useContext(MeridianContext);
  if (!ctx) {
    throw new Error('useMeridian must be used inside MeridianProvider');
  }
  return ctx;
}
