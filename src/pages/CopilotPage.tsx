import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  AlertTriangle,
  BookOpen,
  Bot,
  Download,
  Play,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Trash2,
  X,
} from 'lucide-react';
import { useMeridian } from '@/store/MeridianContext';
import type { CopilotWorkflowId } from '@/engine/agents';

const SAMPLE_CSV = `staffName,skill,currentLevel,requiredLevel,weight,schoolId,periodsPerWeek
Anisur Rahman,Python Coding,2,5,3,SCH-02,28
Farzana Test,Comp Sci,3,5,3,SCH-01,18
Nadia Karim,Inclusive Ed,,4,3,SCH-04,16`;

export const CopilotPage: React.FC = () => {
  const {
    schools,
    staff,
    customRules,
    preferenceNotes,
    governance,
    lastCopilotRun,
    executeCopilot,
    addCustomRule,
    updateCustomRule,
    deleteCustomRule,
    addPreferenceNote,
    deletePreferenceNote,
    showToast,
  } = useMeridian();

  const [workflow, setWorkflow] = useState<CopilotWorkflowId>('term-gap-audit');
  const [schoolId, setSchoolId] = useState<string>('ALL');
  const [pastedData, setPastedData] = useState<string>('');
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [newRuleText, setNewRuleText] = useState<string>('');
  const [editingRuleId, setEditingRuleId] = useState<string | null>(null);
  const [editingRuleText, setEditingRuleText] = useState<string>('');
  const [noteStaffId, setNoteStaffId] = useState<string>('STF-004');
  const [noteText, setNoteText] = useState<string>('');
  const [visibleTraceCount, setVisibleTraceCount] = useState<number>(4);

  const traceContainerRef = useRef<HTMLDivElement>(null);

  const handleRun = (simulateInvalid = false) => {
    setVisibleTraceCount(0);
    const res = executeCopilot({
      workflow,
      schoolId: schoolId === 'ALL' ? undefined : schoolId,
      pastedData,
      simulateInvalidOutput: simulateInvalid,
    });
    // Streamed visual reveal of the 4 agents
    [1, 2, 3, 4].forEach((step) => {
      window.setTimeout(() => setVisibleTraceCount(step), step * 160);
    });
    return res;
  };

  useEffect(() => {
    if (!lastCopilotRun || !traceContainerRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.copilot-trace-step', {
        y: 12,
        opacity: 0,
        duration: 0.35,
        stagger: 0.08,
        ease: 'power2.out',
      });
    }, traceContainerRef);
    return () => ctx.revert();
  }, [lastCopilotRun?.runId]);

  const downloadExport = (format: 'json' | 'md' | 'html') => {
    if (!lastCopilotRun) return;
    let content = '';
    let mime = 'text/plain';
    if (format === 'json') {
      content = JSON.stringify(lastCopilotRun, null, 2);
      mime = 'application/json';
    } else if (format === 'md') {
      content = lastCopilotRun.summaryMarkdown;
      mime = 'text/markdown';
    } else {
      content = `<!doctype html><html><head><meta charset="utf-8"><title>${lastCopilotRun.runId}</title></head><body style="font-family:sans-serif;max-width:800px;margin:40px auto;line-height:1.6"><pre style="white-space:pre-wrap">${lastCopilotRun.summaryMarkdown.replace(/</g, '&lt;')}</pre></body></html>`;
      mime = 'text/html';
    }
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `meridian-copilot-${lastCopilotRun.runId}.${format}`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${format.toUpperCase()}`, `Saved meridian-copilot-${lastCopilotRun.runId}.${format}`, 'success');
  };

  return (
    <div className="space-y-6 relative">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            F7 &amp; F8. 4-Agent AI Copilot + Rules &amp; Memory Drawer
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 mt-1">
            Streamed Intake → Deterministic Analyst → Ethics Critic → SHA-256 Plan Emitter with citation lock and persistent custom rules.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-500/15 border border-cyan-400/40 text-cyan-700 dark:text-cyan-300 text-base font-semibold hover:bg-cyan-500/25"
        >
          <Sliders className="w-4 h-4" />
          Rules &amp; Memory Drawer ({customRules.length})
        </button>
      </div>

      {/* Controls */}
      <div className="glass-card p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="copilot-workflow" className="block text-sm font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Select 1 of 4 Workflows
            </label>
            <select
              id="copilot-workflow"
              value={workflow}
              onChange={(e) => setWorkflow(e.target.value as CopilotWorkflowId)}
              className="w-full px-4 py-3 rounded-xl bg-slate-100 dark:bg-[#070B1A] border border-slate-300 dark:border-white/15 text-base"
            >
              <option value="term-gap-audit">1. Term Staffing Gap Audit</option>
              <option value="csv-json-intake">2. CSV / JSON Staff &amp; Need Intake</option>
              <option value="credential-compliance">3. Credential &amp; Out-of-Field Scan</option>
              <option value="district-redeploy-optimizer">4. District Redeployment Optimizer</option>
            </select>
          </div>

          <div>
            <label htmlFor="copilot-school" className="block text-sm font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Scope (Cluster or School)
            </label>
            <select
              id="copilot-school"
              value={schoolId}
              onChange={(e) => setSchoolId(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-100 dark:bg-[#070B1A] border border-slate-300 dark:border-white/15 text-base"
            >
              <option value="ALL">All 12 Cluster Schools</option>
              {schools.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.id} — {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
            <label htmlFor="copilot-paste" className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              Optional CSV / JSON Intake (Aliases &amp; PII auto-checked)
            </label>
            <button
              type="button"
              onClick={() => {
                setWorkflow('csv-json-intake');
                setPastedData(SAMPLE_CSV);
              }}
              className="text-sm font-semibold text-cyan-500 hover:text-cyan-400"
            >
              Load Sample CSV (with alias + missing data)
            </button>
          </div>
          <textarea
            id="copilot-paste"
            rows={4}
            value={pastedData}
            onChange={(e) => setPastedData(e.target.value)}
            placeholder='Paste CSV rows (staffName,skill,currentLevel,requiredLevel,weight,schoolId,periodsPerWeek) or JSON array...'
            className="w-full px-4 py-3 rounded-xl bg-slate-100 dark:bg-[#070B1A] border border-slate-300 dark:border-white/15 text-sm font-mono"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500 dark:text-slate-300">
            <span className="px-3 py-1 rounded-lg bg-indigo-500/15 text-indigo-300 font-semibold">
              Model: {governance.modelRouting}
            </span>
            <span className="px-3 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 font-semibold">
              Citation Lock: {governance.citationLock ? 'ON' : 'OFF'}
            </span>
            {customRules.map((r) => (
              <span key={r.id} className="px-3 py-1 rounded-lg bg-cyan-500/20 text-cyan-300 font-semibold">
                {r.code}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => handleRun(false)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-base font-semibold shadow-lg shadow-indigo-500/25"
            >
              <Play className="w-4 h-4" /> Run 4-Agent Copilot
            </button>
            <button
              type="button"
              onClick={() => handleRun(true)}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-amber-500/40 text-amber-400 text-sm font-semibold hover:bg-amber-500/10"
            >
              Test Citation Fallback
            </button>
          </div>
        </div>
      </div>

      {/* Results View */}
      {lastCopilotRun && (
        <div ref={traceContainerRef} className="space-y-6">
          {/* Status & Export Bar */}
          <div className="glass-card p-6 flex flex-wrap items-center justify-between gap-4 border border-cyan-500/30">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-lg font-bold text-slate-900 dark:text-white">
                  Run {lastCopilotRun.runId}
                </span>
                {lastCopilotRun.usedFallback && (
                  <span className="px-3 py-1 rounded-lg bg-amber-500/20 text-amber-300 text-sm font-bold">
                    Fallback
                  </span>
                )}
                <span className="px-3 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 text-sm font-semibold">
                  Confidence {lastCopilotRun.overallConfidence}%
                </span>
                {lastCopilotRun.hitlRequired && (
                  <span className="px-3 py-1 rounded-lg bg-rose-500/20 text-rose-300 text-sm font-semibold">
                    HITL Gate Active
                  </span>
                )}
                {lastCopilotRun.enforcedCustomRules.map((badge) => (
                  <span key={badge} className="px-3 py-1 rounded-lg bg-cyan-500/25 text-cyan-200 text-sm font-bold">
                    Rule Enforced: {badge}
                  </span>
                ))}
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                PII Redacted: {lastCopilotRun.piiRedactedCount} • Heuristic Fairness Min Parity Ratio:{' '}
                {lastCopilotRun.fairness.minParityRatio} • Audit Block #{lastCopilotRun.auditBlock.index}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => downloadExport('json')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sm font-semibold"
              >
                <Download className="w-4 h-4" /> JSON
              </button>
              <button
                type="button"
                onClick={() => downloadExport('md')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold"
              >
                <Download className="w-4 h-4" /> Markdown
              </button>
              <button
                type="button"
                onClick={() => downloadExport('html')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-semibold"
              >
                <Download className="w-4 h-4" /> Printable HTML
              </button>
            </div>
          </div>

          {/* 4-Agent Streamed Trace Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {lastCopilotRun.traces.slice(0, visibleTraceCount).map((trace) => (
              <div key={trace.agentId} className="copilot-trace-step glass-card p-5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Bot className="w-5 h-5 text-cyan-400" />
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {trace.agentName}
                    </h3>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-sm font-semibold ${
                      trace.status === 'completed'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : trace.status === 'fallback'
                        ? 'bg-amber-500/20 text-amber-300'
                        : 'bg-rose-500/20 text-rose-300'
                    }`}
                  >
                    {trace.status}
                  </span>
                </div>
                <p className="text-base text-slate-600 dark:text-slate-300">{trace.summary}</p>
                <p className="text-sm font-mono text-slate-400">
                  {trace.latencyMs}ms • {trace.tokensUsed} tokens • Conf {trace.confidence}%
                </p>
                <p className="text-sm text-cyan-400">{trace.payloadPreview}</p>
                <div className="flex flex-wrap gap-1.5">
                  {trace.citations.map((c) => (
                    <span key={c} className="px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-300 text-sm font-mono">
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Retrieved vs Rejected Passages + Fairness Parity */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 glass-card p-6 space-y-4">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-indigo-400" />
                RAG Rule Retrieval ({lastCopilotRun.retrievedPassages.length} Retrieved / {lastCopilotRun.rejectedPassages.length} Rejected)
              </h2>
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {lastCopilotRun.retrievedPassages.map((p) => (
                  <div key={p.ruleId} className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-sm font-bold text-emerald-300">
                        {p.code} — {p.title}
                      </span>
                      <span className="text-sm font-mono text-cyan-300">Score {p.score}</span>
                    </div>
                    <p className="text-sm text-slate-300 mt-1">{p.text}</p>
                  </div>
                ))}
                {lastCopilotRun.rejectedPassages.map((p) => (
                  <div key={p.ruleId} className="p-3 rounded-xl bg-slate-200/50 dark:bg-white/5 border border-white/10 opacity-75">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-sm font-semibold text-slate-400">
                        [REJECTED] {p.code}
                      </span>
                      <span className="text-sm font-mono text-slate-400">Score {p.score}</span>
                    </div>
                    <p className="text-sm text-slate-400 mt-1">{p.reason}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 glass-card p-6 space-y-4">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-cyan-400" />
                Fairness Parity ({lastCopilotRun.fairness.heuristicLabel})
              </h2>
              <p className="text-base text-slate-600 dark:text-slate-300">
                Minimum Subgroup Parity Ratio:{' '}
                <strong className={lastCopilotRun.fairness.flagged ? 'text-amber-400' : 'text-emerald-400'}>
                  {lastCopilotRun.fairness.minParityRatio}
                </strong>{' '}
                (flag threshold &lt; 0.80)
              </p>
              {lastCopilotRun.fairness.flagged && (
                <p className="text-sm text-amber-300 bg-amber-500/15 p-3 rounded-xl flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  {lastCopilotRun.fairness.flagReason}
                </p>
              )}
              <div className="space-y-2 text-sm">
                {[...lastCopilotRun.fairness.byContract, ...lastCopilotRun.fairness.byTenure].map((grp) => (
                  <div key={grp.group} className="space-y-1">
                    <div className="flex justify-between">
                      <span>{grp.group}</span>
                      <span className="font-mono">{Math.round(grp.rate * 100)}% rec rate</span>
                    </div>
                    <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                      <div className="h-full bg-cyan-400" style={{ width: `${Math.min(100, grp.rate * 100)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {!lastCopilotRun.citationLockPassed && (
            <div className="glass-card p-5 border border-rose-500/40 bg-rose-500/10 flex items-start gap-3">
              <ShieldAlert className="w-6 h-6 text-rose-400 shrink-0" />
              <div>
                <p className="text-base font-bold text-rose-300">Citation Lock Triggered — Marked "Verify"</p>
                <p className="text-sm text-slate-200 mt-1">
                  {lastCopilotRun.unverifiedStatements.join(' • ')}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* F8: Rules & Memory Drawer */}
      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Rules and Memory Drawer"
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex justify-end"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="w-full max-w-lg h-full bg-white dark:bg-[#0B1126] border-l border-slate-200 dark:border-white/10 p-6 overflow-y-auto space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                F8. Rules &amp; Memory Drawer
              </h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close drawer"
                className="p-2 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-base text-slate-600 dark:text-slate-300">
              Custom session rules and staff preference notes persist in versioned localStorage and are enforced on every subsequent Copilot &amp; Planner run.
            </p>

            {/* Add Custom Rule */}
            <div className="space-y-3 p-4 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10">
              <label htmlFor="custom-rule-input" className="block text-sm font-bold text-slate-800 dark:text-slate-200">
                Add Custom Governance Rule
              </label>
              <button
                type="button"
                onClick={() => setNewRuleText('Never assign a gap to staff with workload > 24 periods')}
                className="text-sm text-cyan-500 hover:text-cyan-400 underline text-left"
              >
                Use example: "Never assign a gap to staff with workload &gt; 24 periods"
              </button>
              <textarea
                id="custom-rule-input"
                rows={2}
                value={newRuleText}
                onChange={(e) => setNewRuleText(e.target.value)}
                placeholder="Enter custom rule..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#070B1A] border border-slate-300 dark:border-white/15 text-base"
              />
              <button
                type="button"
                onClick={() => {
                  const res = addCustomRule(newRuleText, 'Workload');
                  if (res.ok) setNewRuleText('');
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold"
              >
                <Plus className="w-4 h-4" /> Save Custom Rule
              </button>
            </div>

            {/* Active Custom Rules */}
            <div className="space-y-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Active Custom Rules ({customRules.length})
              </h3>
              {customRules.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  No custom session rules yet. Add one above and run the Copilot to see its enforced rule badge.
                </p>
              ) : (
                customRules.map((r) => (
                  <div key={r.id} className="p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/30 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-sm font-bold text-cyan-400">{r.code}</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingRuleId(r.id);
                            setEditingRuleText(r.text);
                          }}
                          className="text-sm text-indigo-400 hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteCustomRule(r.id)}
                          aria-label={`Delete ${r.code}`}
                          className="text-rose-400 hover:text-rose-300"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    {editingRuleId === r.id ? (
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={editingRuleText}
                          onChange={(e) => setEditingRuleText(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-[#070B1A] border border-white/15 text-sm"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            updateCustomRule(r.id, editingRuleText);
                            setEditingRuleId(null);
                          }}
                          className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-sm font-semibold"
                        >
                          Update
                        </button>
                      </div>
                    ) : (
                      <p className="text-base text-slate-800 dark:text-slate-100">{r.text}</p>
                    )}
                  </div>
                ))
              )}
            </div>

            {/* Staff Preference Notes */}
            <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-white/10">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Staff Preference Memory ({preferenceNotes.length})
              </h3>
              <div className="flex flex-col gap-2">
                <select
                  aria-label="Select staff for preference note"
                  value={noteStaffId}
                  onChange={(e) => setNoteStaffId(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-[#070B1A] border border-white/15 text-sm"
                >
                  {staff.slice(0, 30).map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.id} — {s.name}
                    </option>
                  ))}
                </select>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder="Preference or schedule note..."
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-100 dark:bg-[#070B1A] border border-white/15 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      addPreferenceNote(noteStaffId, noteText);
                      setNoteText('');
                    }}
                    className="px-4 py-2 rounded-xl bg-cyan-600 text-white text-sm font-semibold"
                  >
                    Save
                  </button>
                </div>
              </div>

              {preferenceNotes.map((n) => (
                <div key={n.id} className="p-3 rounded-xl bg-slate-100 dark:bg-white/5 flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-cyan-400">
                      {n.staffName} ({n.staffId})
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-300">{n.note}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deletePreferenceNote(n.id)}
                    aria-label="Delete preference note"
                    className="text-rose-400 hover:text-rose-300 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
