import { z } from 'zod';

export const UserRoleSchema = z.enum([
  'Public Visitor',
  'School HR Lead',
  'District Officer',
  'Admin',
]);

export const AnalyzeRequestSchema = z.object({
  schoolId: z.string().min(1).max(64).optional(),
  term: z.string().min(1).max(64).optional(),
  role: UserRoleSchema.optional(),
});

export const CustomRuleSchema = z.object({
  id: z.string().min(1).max(64),
  code: z.string().min(3).max(40),
  title: z.string().min(2).max(120),
  text: z.string().min(4).max(500),
  category: z.enum(['Credential', 'Workload', 'Alignment', 'Ethics', 'Data']),
  status: z.enum(['Active', 'Draft', 'Archived']),
  versionDate: z.string(),
  isCustom: z.boolean().optional(),
  isExample: z.boolean().optional(),
});

export const PlanRequestSchema = z.object({
  schoolId: z.string().min(1).max(64).optional(),
  term: z.string().min(1).max(64).optional(),
  customRules: z.array(CustomRuleSchema).max(20).optional(),
  strictCredentialEnforcement: z.boolean().optional(),
  confidenceThreshold: z.number().min(50).max(99).optional(),
  role: UserRoleSchema.optional(),
});

export const GovernanceSettingsSchema = z.object({
  piiRedaction: z.boolean(),
  citationLock: z.boolean(),
  fairnessParityCheck: z.boolean(),
  strictCredentialEnforcement: z.boolean(),
  confidenceThreshold: z.number().min(50).max(99),
  modelRouting: z.enum([
    'Frontier Reasoning',
    'Fast General',
    'Sovereign Air-Gapped',
  ]),
  hitlRequireHire: z.boolean(),
  hitlRequireRedeploy: z.boolean(),
  hitlRequireCredentialExclusion: z.boolean(),
  hitlRequireAdminRule: z.boolean(),
  dataResidency: z.enum([
    'bd-dhaka-local',
    'bd-national-cloud',
    'sovereign-enclave',
  ]),
  zeroDataRetention: z.boolean(),
});

export const AgentConfigSchema = z.object({
  id: z.enum(['agent-a', 'agent-b', 'agent-c', 'agent-d']),
  name: z.string().min(2).max(80),
  role: z.string().min(2).max(160),
  systemPrompt: z.string().min(10).max(2000),
  temperature: z.number().min(0).max(1),
  maxTokens: z.number().int().min(128).max(8192),
  toolScopes: z.array(z.string().min(1).max(64)).min(1).max(10),
  version: z.number().int().min(1),
  updatedAt: z.string(),
  previousPrompt: z.string().optional(),
});

export const CopilotRequestSchema = z.object({
  workflow: z.enum([
    'term-gap-audit',
    'csv-json-intake',
    'credential-compliance',
    'district-redeploy-optimizer',
  ]),
  schoolId: z.string().max(64).optional(),
  pastedData: z.string().max(20000).optional(),
  customRules: z.array(CustomRuleSchema).max(20).optional(),
  governance: GovernanceSettingsSchema.optional(),
  agentConfigs: z.array(AgentConfigSchema).max(4).optional(),
  role: UserRoleSchema.optional(),
});

export const CopilotOutputContractSchema = z.object({
  runId: z.string().min(1),
  citationLockPassed: z.boolean(),
  overallConfidence: z.number().min(0).max(100),
  recommendations: z.array(
    z.object({
      id: z.string(),
      action: z.enum(['TRAIN', 'REDEPLOY', 'HIRE']),
      citations: z.array(z.string()),
    })
  ),
});

export const AuditBlockSchema = z.object({
  index: z.number().int().nonnegative(),
  timestamp: z.string(),
  actor: z.string(),
  role: UserRoleSchema,
  action: z.string(),
  category: z.enum([
    'system',
    'plan',
    'copilot',
    'admin',
    'security',
    'verification',
  ]),
  summary: z.string(),
  details: z.record(z.unknown()),
  prevHash: z.string(),
  hash: z.string(),
});

export const AuditVerifyRequestSchema = z.object({
  blocks: z.array(AuditBlockSchema).min(1).max(500),
});

export const RedTeamRequestSchema = z.object({
  attackId: z.enum(['forged-certificate', 'prompt-override', 'pii-extraction']),
  customPayload: z.string().max(2000).optional(),
  governance: GovernanceSettingsSchema.optional(),
  role: UserRoleSchema.optional(),
});

export function sanitizeInputText(raw: string, maxLen = 20000): string {
  return raw
    .slice(0, maxLen)
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '[STRIPPED_SCRIPT]')
    .replace(/[<>]/g, '')
    .trim();
}
