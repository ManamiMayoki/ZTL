import React, { useMemo } from 'react';
import { Check, Cpu, Flame, ShieldAlert, X, Zap } from 'lucide-react';
import { useMeridian } from '@/store/MeridianContext';
import type { ModelRoutingTier } from '@/types/domain';

export const DemoAdminPage: React.FC = () => {
  const {
    metrics,
    recommendations,
    governance,
    updateGovernance,
    approveRecommendation,
    rejectRecommendation,
    simulateStaffingShock,
    staffingShockActive,
    role,
    setRole,
  } = useMeridian();

  const sortedSchools = useMemo(
    () => [...metrics.schoolMetrics].sort((a, b) => a.alignmentScore - b.alignmentScore),
    [metrics.schoolMetrics]
  );

  const approvalQueue = useMemo(
    () =>
      recommendations.filter(
        (r) =>
          r.approvalStatus === 'Pending' &&
          (r.requiresHitl || r.confidence < governance.confidenceThreshold)
      ),
    [governance.confidenceThreshold, recommendations]
  );

  const tierInfo: Record<ModelRoutingTier, { latency: string; cost: string; conf: string }> = {
    'Frontier Reasoning': { latency: '~770ms', cost: 'BDT 18 / run', conf: '95% avg' },
    'Fast General': { latency: '~370ms', cost: 'BDT 6 / run', conf: '89% avg' },
    'Sovereign Air-Gapped': { latency: '~610ms', cost: 'BDT 12 / run', conf: '92% avg' },
  };

  return (
    <div className="space-y-6">
      {/* Persona Header */}
      <div className="glass-card p-6 border border-cyan-500/30 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-cyan-600 flex items-center justify-center text-white font-bold text-lg">
            IH
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                Imran Hossain — District Education Officer
              </h1>
              <span className="px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 text-sm font-semibold">
                Dhaleshwari Education Cluster (Synthetic)
              </span>
            </div>
            <p className="text-base text-slate-600 dark:text-slate-300 mt-1">
              Cluster Alignment: <strong>{metrics.districtAlignmentScore}%</strong> • Open HITL Queue:{' '}
              <strong>{approvalQueue.length}</strong> • Active Role: <strong>{role}</strong>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {role !== 'District Officer' && role !== 'Admin' && (
            <button
              type="button"
              onClick={() => setRole('District Officer')}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold"
            >
              Switch to District Officer
            </button>
          )}
          <button
            type="button"
            onClick={simulateStaffingShock}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-base font-semibold shadow-lg shadow-rose-500/25"
          >
            <Zap className="w-4 h-4" />
            {staffingShockActive
              ? 'Simulate Another Staffing Shock'
              : 'Simulate Term-Start Staffing Shock'}
          </button>
        </div>
      </div>

      {/* Model Routing + Confidence Slider */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 glass-card p-6 space-y-4">
          <div className="flex items-center gap-2 text-indigo-400 font-bold text-lg">
            <Cpu className="w-5 h-5" />
            <span>Model-Routing Selector (Live Telemetry)</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {(['Frontier Reasoning', 'Fast General', 'Sovereign Air-Gapped'] as ModelRoutingTier[]).map(
              (tier) => {
                const active = governance.modelRouting === tier;
                return (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => updateGovernance({ modelRouting: tier })}
                    className={`p-4 rounded-xl border text-left transition-all ${
                      active
                        ? 'bg-indigo-600/25 border-cyan-400 ring-2 ring-cyan-400/20'
                        : 'bg-slate-100 dark:bg-white/5 border-white/10 hover:border-indigo-400/40'
                    }`}
                  >
                    <p className="text-base font-bold text-slate-900 dark:text-white">{tier}</p>
                    <p className="text-sm text-cyan-400 mt-1">{tierInfo[tier].latency}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      {tierInfo[tier].cost} • {tierInfo[tier].conf}
                    </p>
                  </button>
                );
              }
            )}
          </div>
        </div>

        <div className="lg:col-span-5 glass-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <label htmlFor="hitl-slider" className="text-lg font-bold text-slate-900 dark:text-white">
              Confidence HITL Gate
            </label>
            <span className="text-2xl font-extrabold text-cyan-400">
              {governance.confidenceThreshold}%
            </span>
          </div>
          <input
            id="hitl-slider"
            type="range"
            min={55}
            max={98}
            value={governance.confidenceThreshold}
            onChange={(e) => updateGovernance({ confidenceThreshold: Number(e.target.value) })}
            className="w-full accent-cyan-400 cursor-pointer"
          />
          <p className="text-base text-slate-600 dark:text-slate-300">
            Items requiring human sign-off at &ge; {governance.confidenceThreshold}% gate:{' '}
            <strong className="text-amber-400">{approvalQueue.length} items</strong>
          </p>
        </div>
      </div>

      {/* 12-School Cluster Heatmap */}
      <div className="glass-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Flame className="w-5 h-5 text-amber-400" />
            12-School Alignment Heat-Map (Ranked Lowest to Highest)
          </h2>
          <span className="text-sm text-slate-400">Cluster Avg: {metrics.districtAlignmentScore}%</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {sortedSchools.map((sc) => {
            const tone =
              sc.alignmentScore >= 72
                ? 'border-emerald-500/40 bg-emerald-500/10'
                : sc.alignmentScore >= 58
                ? 'border-amber-500/40 bg-amber-500/10'
                : 'border-rose-500/40 bg-rose-500/10';
            return (
              <div key={sc.schoolId} className={`p-4 rounded-2xl border ${tone} space-y-1.5`}>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-bold">{sc.schoolId}</span>
                  <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
                    {sc.alignmentScore}%
                  </span>
                </div>
                <p className="text-base font-bold truncate text-slate-900 dark:text-white">
                  {sc.schoolName}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  {sc.group} • {sc.criticalGaps} critical gaps • {sc.expiringCredentials} cred alerts
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* District Approval Queue */}
      <div className="glass-card p-6 space-y-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-cyan-400" />
          Cluster Approval Queue ({approvalQueue.length} pending HITL review)
        </h2>

        <div className="space-y-3">
          {approvalQueue.slice(0, 8).map((rec) => (
            <div
              key={rec.id}
              className="p-4 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-4"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-sm font-bold">
                    {rec.action}
                  </span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {rec.schoolName} — {rec.subject}
                  </span>
                  <span className="text-sm text-amber-400">Conf {rec.confidence}%</span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                  {rec.hitlReason ?? `Below ${governance.confidenceThreshold}% confidence threshold`} • BDT{' '}
                  {rec.costBDT.toLocaleString()}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => approveRecommendation(rec.id)}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold"
                >
                  <Check className="w-4 h-4" /> Approve
                </button>
                <button
                  type="button"
                  onClick={() => rejectRecommendation(rec.id)}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-rose-600/80 hover:bg-rose-500 text-white text-sm font-semibold"
                >
                  <X className="w-4 h-4" /> Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
