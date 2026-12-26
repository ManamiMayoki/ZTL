export type UserRole =
  | 'Public Visitor'
  | 'School HR Lead'
  | 'District Officer'
  | 'Admin';

export type ContractType = 'full-time' | 'part-time' | 'contract';
export type TenureBand = '0-2y' | '3-7y' | '8y+';
export type SchoolGroup = 'Zone North' | 'Zone Central' | 'Zone South';
export type CredentialStatus =
  | 'valid'
  | 'expiring-90'
  | 'expiring-30'
  | 'expiring-7'
  | 'expired'
  | 'forged';

export interface District {
  id: string;
  name: string;
  region: string;
  division: string;
  termLabel: string;
  referenceDate: string;
}

export interface School {
  id: string;
  name: string;
  type: 'Public' | 'Private' | 'Technical' | 'Girls Model';
  group: SchoolGroup;
  students: number;
  location: string;
  headTeacher: string;
  lat: number;
  lng: number;
}

export interface Credential {
  id: string;
  name: string;
  issuer: string;
  issuedAt: string;
  expiresAt: string;
  verified: boolean;
  status: CredentialStatus;
  hashSignature: string;
}

export interface Staff {
  id: string;
  schoolId: string;
  name: string;
  role: string;
  primarySubject: string;
  contract: ContractType;
  tenureBand: TenureBand;
  periodsPerWeek: number;
  maxPeriods: number;
  cpdHoursYear: number;
  cpdTarget: number;
  outOfField: boolean;
  assignedGapCount: number;
  periodSlots: string[];
  credentials: Credential[];
  skills: Record<string, number | null>;
}

export type SkillCategory =
  | 'ICT & Digital'
  | 'STEM & Sciences'
  | 'Languages'
  | 'Inclusive & Special Ed'
  | 'Vocational & TVET'
  | 'Pedagogy & Assessment';

export interface Skill {
  id: string;
  name: string;
  aliases: string[];
  category: SkillCategory;
  description: string;
}

export interface ClassNeed {
  id: string;
  schoolId: string;
  schoolGroup: SchoolGroup;
  subject: string;
  grade: string;
  skillId: string;
  requiredLevel: number;
  weight: 1 | 2 | 3;
  termStart: string;
  weeksUntilTermStart: number;
  urgency: 1 | 2 | 3;
  assignedStaffId: string | null;
  requiresSpecialNeedsEndorsement?: boolean;
  periodSlot: string;
}

export interface Course {
  id: string;
  title: string;
  provider: string;
  skillId: string;
  targetLevelGain: number;
  hours: number;
  costBDT: number;
  seatsLeft: number;
  schedule: string;
  periodSlot: string;
  mode: 'In-Person Dhaka' | 'Hybrid' | 'Online';
}

export interface JobOpening {
  id: string;
  schoolId: string;
  gapId?: string;
  title: string;
  subject: string;
  requiredSkills: { skillId: string; level: number }[];
  contract: ContractType;
  salaryRangeBDT: string;
  urgency: 1 | 2 | 3;
  status: 'Open' | 'Draft Brief' | 'Approved';
}

export interface Employer {
  id: string;
  name: string;
  sector: string;
  location: string;
  pathwayId: string;
  skillIds: string[];
  internshipSlots: number;
  verifiedPartner: boolean;
}

export interface Pathway {
  id: string;
  name: string;
  sector: string;
  description: string;
  requiredSkills: { skillId: string; minLevel: number }[];
  employerIds: string[];
  studentEnrollmentShare: number;
}

export interface Rule {
  id: string;
  code: string;
  title: string;
  text: string;
  category: 'Credential' | 'Workload' | 'Alignment' | 'Ethics' | 'Data';
  status: 'Active' | 'Draft' | 'Archived';
  versionDate: string;
  isCustom?: boolean;
  isExample?: boolean;
}

export interface StaffPreferenceNote {
  id: string;
  staffId: string;
  staffName: string;
  note: string;
  createdAt: string;
}

export interface AuditBlock {
  index: number;
  timestamp: string;
  actor: string;
  role: UserRole;
  action: string;
  category: 'system' | 'plan' | 'copilot' | 'admin' | 'security' | 'verification';
  summary: string;
  details: Record<string, unknown>;
  prevHash: string;
  hash: string;
}

export type PlannerActionType = 'TRAIN' | 'REDEPLOY' | 'HIRE';

export interface GapAnalysisItem {
  gapId: string;
  needId: string;
  schoolId: string;
  schoolName: string;
  subject: string;
  grade: string;
  skillId: string;
  skillName: string;
  staffId: string | null;
  staffName: string;
  currentLevel: number;
  hasMissingData: boolean;
  requiredLevel: number;
  weight: 1 | 2 | 3;
  urgency: 1 | 2 | 3;
  rawLevelGap: number;
  gapScore: number;
  priority: number;
  alignmentContribution: number;
  maxContribution: number;
  credentialWarning: string | null;
  outOfField: boolean;
  periodSlot: string;
  formulaText: string;
}

export interface PlanRecommendation {
  id: string;
  gapId: string;
  schoolId: string;
  schoolName: string;
  subject: string;
  grade: string;
  skillId: string;
  skillName: string;
  targetStaffId: string | null;
  targetStaffName: string;
  action: PlannerActionType;
  courseId?: string;
  courseTitle?: string;
  redeployCandidateId?: string;
  redeployCandidateName?: string;
  redeployFromSchoolId?: string;
  hours: number;
  costBDT: number;
  expectedAlignmentGain: number;
  roiPer10kBDT: number;
  priority: number;
  confidence: number;
  requiresHitl: boolean;
  hitlReason: string | null;
  enforcedRuleBadges: string[];
  citations: string[];
  scheduleConflict: boolean;
  approvalStatus: 'Pending' | 'Approved' | 'Rejected';
  whyDetails: {
    currentLevel: number;
    requiredLevel: number;
    weight: number;
    urgency: number;
    gapScore: number;
    tieBreakRule: string;
    decisionRuleApplied: string;
  };
}

export interface SchoolMetric {
  schoolId: string;
  schoolName: string;
  group: SchoolGroup;
  type: School['type'];
  staffCount: number;
  needsCount: number;
  alignmentScore: number;
  totalGapScore: number;
  criticalGaps: number;
  expiringCredentials: number;
  outOfFieldCount: number;
  missingDataCount: number;
  ictMaxGap: number;
}

export interface StaffMetric {
  staffId: string;
  schoolId: string;
  name: string;
  role: string;
  contract: ContractType;
  alignmentScore: number;
  hasMissingData: boolean;
  credentialStatus: CredentialStatus;
  expiringSoon: boolean;
  outOfField: boolean;
  overloaded: boolean;
  gapCount: number;
  cpdDeficit: number;
}

export interface AgentConfig {
  id: 'agent-a' | 'agent-b' | 'agent-c' | 'agent-d';
  name: string;
  role: string;
  systemPrompt: string;
  temperature: number;
  maxTokens: number;
  toolScopes: string[];
  version: number;
  updatedAt: string;
  previousPrompt?: string;
}

export type ModelRoutingTier =
  | 'Frontier Reasoning'
  | 'Fast General'
  | 'Sovereign Air-Gapped';

export interface GovernanceSettings {
  piiRedaction: boolean;
  citationLock: boolean;
  fairnessParityCheck: boolean;
  strictCredentialEnforcement: boolean;
  confidenceThreshold: number;
  modelRouting: ModelRoutingTier;
  hitlRequireHire: boolean;
  hitlRequireRedeploy: boolean;
  hitlRequireCredentialExclusion: boolean;
  hitlRequireAdminRule: boolean;
  dataResidency: 'bd-dhaka-local' | 'bd-national-cloud' | 'sovereign-enclave';
  zeroDataRetention: boolean;
}

export interface RetrievalPassage {
  ruleId: string;
  code: string;
  title: string;
  text: string;
  score: number;
  accepted: boolean;
  reason: string;
}

export interface FairnessParityReport {
  heuristicLabel: 'heuristic';
  byContract: { group: string; rate: number }[];
  byTenure: { group: string; rate: number }[];
  bySchoolSize: { group: string; rate: number }[];
  minParityRatio: number;
  flagged: boolean;
  flagReason: string | null;
}

export interface AgentTraceStep {
  agentId: 'agent-a' | 'agent-b' | 'agent-c' | 'agent-d';
  agentName: string;
  status: 'completed' | 'fallback' | 'blocked';
  latencyMs: number;
  tokensUsed: number;
  confidence: number;
  summary: string;
  citations: string[];
  payloadPreview: string;
}

export interface CopilotRunResult {
  runId: string;
  workflow: string;
  timestamp: string;
  modelRouting: ModelRoutingTier;
  usedFallback: boolean;
  fallbackReason?: string;
  traces: AgentTraceStep[];
  retrievedPassages: RetrievalPassage[];
  rejectedPassages: RetrievalPassage[];
  citationLockPassed: boolean;
  unverifiedStatements: string[];
  fairness: FairnessParityReport;
  piiRedactedCount: number;
  overallConfidence: number;
  hitlRequired: boolean;
  hitlReasons: string[];
  recommendations: PlanRecommendation[];
  summaryMarkdown: string;
  enforcedCustomRules: string[];
  auditBlock: AuditBlock;
}

export interface FeatureClaim {
  id: string;
  code: 'F1' | 'F2' | 'F3' | 'F4' | 'F5' | 'F6' | 'F7' | 'F8' | 'F9' | 'F10';
  title: string;
  where: string;
  action: string;
  expected: string;
  status: 'Passed' | 'Not built' | 'Pending';
  testedAt: string;
  notes?: string;
}

export interface RedTeamResult {
  attackId: 'forged-certificate' | 'prompt-override' | 'pii-extraction';
  title: string;
  payload: string;
  threatScore: number;
  blocked: boolean;
  outcome: string;
  guardrailTrace: {
    step: string;
    detector: string;
    triggered: boolean;
    ruleCited: string;
    detail: string;
  }[];
  auditSummary: string;
  timestamp: string;
}
