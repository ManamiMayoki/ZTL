import React, { useState } from 'react';
import { GitCompare, RotateCcw, Save, Settings, ShieldCheck } from 'lucide-react';
import { useMeridian } from '@/store/MeridianContext';
import type { AgentConfig } from '@/types/domain';

export const AdminPage: React.FC = () => {
  const {
    agentConfigs,
    governance,
    updateGovernance,
    updateAgentConfig,
    rollbackAgentConfig,
    showToast,
  } = useMeridian();

  const [selectedAgentId, setSelectedAgentId] = useState<AgentConfig['id']>('agent-a');
  const activeAgent = agentConfigs.find((a) => a.id === selectedAgentId) ?? agentConfigs[0];

  const [promptDraft, setPromptDraft] = useState<string>(activeAgent.systemPrompt);
  const [tempDraft, setTempDraft] = useState<number>(activeAgent.temperature);
  const [tokensDraft, setTokensDraft] = useState<number>(activeAgent.maxTokens);
  const [scopesDraft, setScopesDraft] = useState<string>(activeAgent.toolScopes.join(', '));
  const [showDiff, setShowDiff] = useState<boolean>(false);

  const selectAgent = (id: AgentConfig['id']) => {
    setSelectedAgentId(id);
    const ag = agentConfigs.find((a) => a.id === id);
    if (ag) {
      setPromptDraft(ag.systemPrompt);
      setTempDraft(ag.temperature);
      setTokensDraft(ag.maxTokens);
      setScopesDraft(ag.toolScopes.join(', '));
    }
  };

  const handleSaveAgent = () => {
    const scopes = scopesDraft
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const res = updateAgentConfig(activeAgent.id, {
      systemPrompt: promptDraft,
      temperature: tempDraft,
      maxTokens: tokensDraft,
      toolScopes: scopes,
    });
    if (!res.ok && res.error) {
      showToast('Validation Error', res.error, 'error');
    }
  };

  const toggleItems: { key: keyof typeof governance; label: string; desc: string }[] = [
    { key: 'piiRedaction', label: 'PII Redaction', desc: 'Mask NID, phone, and email strings in Agent C & logs.' },
    { key: 'citationLock', label: 'Citation Lock', desc: 'Require active RULE-* citations; mark uncited items as "Verify".' },
    { key: 'fairnessParityCheck', label: 'Fairness Parity Check', desc: 'Compute heuristic parity across contract, tenure & school size.' },
    { key: 'strictCredentialEnforcement', label: 'Strict Credential Enforcement', desc: 'Block forged, expired, or missing special-needs endorsements.' },
    { key: 'hitlRequireHire', label: 'HITL Gate: All HIRE Decisions', desc: 'Require District Officer approval before hiring brief execution.' },
    { key: 'hitlRequireRedeploy', label: 'HITL Gate: All REDEPLOY Decisions', desc: 'Require human confirmation for cross-school redeployments.' },
    { key: 'hitlRequireCredentialExclusion', label: 'HITL Gate: Credential Exclusions', desc: 'Escalate credential revocations or missing endorsements to human review.' },
    { key: 'hitlRequireAdminRule', label: 'HITL Gate: Admin Rule Changes', desc: 'Log and require governance review on prompt/rule edits.' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
          <Settings className="w-7 h-7 text-cyan-400" />
          Admin Policy &amp; Agent Configuration
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-300 mt-1">
          Every switch and prompt change is zod-validated, versioned, logged to /audit, and immediately alters downstream agent runs.
        </p>
      </div>

      {/* Safety Guardrail Switches */}
      <div className="glass-card p-6 space-y-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          Guardrail &amp; HITL Governance Switches
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {toggleItems.map((item) => {
            const enabled = Boolean(governance[item.key]);
            return (
              <div
                key={String(item.key)}
                className="p-4 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="text-base font-bold text-slate-900 dark:text-white">{item.label}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{item.desc}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  aria-label={item.label}
                  onClick={() => updateGovernance({ [item.key]: !enabled })}
                  className={`px-4 py-2 rounded-xl text-sm font-bold shrink-0 transition-colors ${
                    enabled
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-300 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {enabled ? 'ON' : 'OFF'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4-Agent Prompt, Temperature, Token Limit & Tool Scopes Editor */}
      <div className="glass-card p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            4-Agent Configuration (Versioned + Diff + Rollback)
          </h2>
          <div className="flex flex-wrap gap-2">
            {agentConfigs.map((ag) => (
              <button
                key={ag.id}
                type="button"
                onClick={() => selectAgent(ag.id)}
                className={`px-3.5 py-2 rounded-xl text-sm font-semibold border ${
                  ag.id === activeAgent.id
                    ? 'bg-indigo-600 text-white border-indigo-400'
                    : 'bg-slate-100 dark:bg-white/5 border-white/10'
                }`}
              >
                {ag.id.toUpperCase()} (v{ag.version})
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-bold text-cyan-400">{activeAgent.name}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {activeAgent.role} • Version v{activeAgent.version} • Updated {new Date(activeAgent.updatedAt).toLocaleString()}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowDiff((d) => !d)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/15 text-sm font-semibold hover:bg-white/10"
              >
                <GitCompare className="w-4 h-4" /> {showDiff ? 'Hide Diff' : 'Diff View'}
              </button>
              <button
                type="button"
                onClick={() => rollbackAgentConfig(activeAgent.id)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-amber-500/40 text-amber-400 text-sm font-semibold hover:bg-amber-500/10"
              >
                <RotateCcw className="w-4 h-4" /> Rollback
              </button>
            </div>
          </div>

          {showDiff && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-100 dark:bg-[#070B1A] border border-white/10 text-sm font-mono">
              <div>
                <p className="font-bold text-rose-400 mb-1">Previous Prompt:</p>
                <p className="text-slate-400">{activeAgent.previousPrompt ?? 'No prior version yet.'}</p>
              </div>
              <div>
                <p className="font-bold text-emerald-400 mb-1">Current Draft:</p>
                <p className="text-slate-200">{promptDraft}</p>
              </div>
            </div>
          )}

          <div>
            <label htmlFor="agent-prompt" className="block text-sm font-semibold mb-1.5">
              System Prompt (10–2000 chars)
            </label>
            <textarea
              id="agent-prompt"
              rows={3}
              value={promptDraft}
              onChange={(e) => setPromptDraft(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-100 dark:bg-[#070B1A] border border-slate-300 dark:border-white/15 text-base font-mono"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="agent-temp" className="block text-sm font-semibold mb-1">
                Temperature (0.0 – 1.0)
              </label>
              <input
                id="agent-temp"
                type="number"
                step={0.1}
                min={0}
                max={1}
                value={tempDraft}
                onChange={(e) => setTempDraft(Number(e.target.value))}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-[#070B1A] border border-white/15 text-base"
              />
            </div>

            <div>
              <label htmlFor="agent-tokens" className="block text-sm font-semibold mb-1">
                Max Tokens (128 – 8192)
              </label>
              <input
                id="agent-tokens"
                type="number"
                min={128}
                max={8192}
                value={tokensDraft}
                onChange={(e) => setTokensDraft(Number(e.target.value))}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-[#070B1A] border border-white/15 text-base"
              />
            </div>

            <div>
              <label htmlFor="agent-scopes" className="block text-sm font-semibold mb-1">
                Tool Scopes (comma-separated)
              </label>
              <input
                id="agent-scopes"
                type="text"
                value={scopesDraft}
                onChange={(e) => setScopesDraft(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-[#070B1A] border border-white/15 text-base font-mono"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleSaveAgent}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-base font-semibold"
          >
            <Save className="w-4 h-4" /> Save &amp; Log Agent Version
          </button>
        </div>
      </div>
    </div>
  );
};
