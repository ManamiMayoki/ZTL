import React, { useMemo, useState } from 'react';
import { Check, HelpCircle, Play, ShieldCheck, X } from 'lucide-react';
import { useMeridian } from '@/store/MeridianContext';

export const PlannerPage: React.FC = () => {
  const {
    schools,
    recommendations,
    generatePlanNow,
    approveRecommendation,
    rejectRecommendation,
    customRules,
    role,
    setRole,
  } = useMeridian();

  const [schoolFilter, setSchoolFilter] = useState<string>('ALL');
  const [generatedStamp, setGeneratedStamp] = useState<string | null>(null);
  const [openWhyId, setOpenWhyId] = useState<string | null>(null);

  const visibleRecs = useMemo(() => {
    return schoolFilter === 'ALL'
      ? recommendations
      : recommendations.filter((r) => r.schoolId === schoolFilter);
  }, [recommendations, schoolFilter]);

  const handleGenerate = () => {
    generatePlanNow(schoolFilter === 'ALL' ? undefined : schoolFilter);
    setGeneratedStamp(new Date().toLocaleTimeString());
  };

  const summary = useMemo(() => {
    return {
      train: visibleRecs.filter((r) => r.action === 'TRAIN').length,
      redeploy: visibleRecs.filter((r) => r.action === 'REDEPLOY').length,
      hire: visibleRecs.filter((r) => r.action === 'HIRE').length,
      totalCost: visibleRecs.reduce((s, r) => s + r.costBDT, 0),
    };
  }, [visibleRecs]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            F3. Train / Redeploy / Hire Planner
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 mt-1">
            Deterministic decision tree with BDT cost, course hours, Training ROI, and mandatory human approval gates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Filter planner by school"
            value={schoolFilter}
            onChange={(e) => setSchoolFilter(e.target.value)}
            className="px-4 py-2.5 rounded-xl bg-white dark:bg-[#0E1530] border border-slate-300 dark:border-white/15 text-base"
          >
            <option value="ALL">All 12 Cluster Schools</option>
            {schools.map((s) => (
              <option key={s.id} value={s.id}>
                {s.id} — {s.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleGenerate}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-base font-semibold shadow-lg shadow-indigo-500/25"
          >
            <Play className="w-4 h-4" /> Generate plan
          </button>
        </div>
      </div>

      {/* Banner + Rule Reminder */}
      <div className="glass-card p-5 border border-cyan-500/30 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <ShieldCheck className="w-6 h-6 text-cyan-400 shrink-0" />
          <div>
            <p className="text-base font-bold text-slate-900 dark:text-white">
              AI recommends; people decide.
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Active role: <strong>{role}</strong> • Custom session rules active: {customRules.length}
              {generatedStamp ? ` • Last generated at ${generatedStamp}` : ''}
            </p>
          </div>
        </div>
        {role === 'Public Visitor' && (
          <button
            type="button"
            onClick={() => setRole('District Officer')}
            className="px-4 py-2 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-sm font-semibold text-cyan-300 hover:bg-cyan-500/30"
          >
            Switch to District Officer to Approve
          </button>
        )}
      </div>

      {/* Summary Counts */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-card p-6">
          <p className="text-sm text-slate-500 dark:text-slate-400">TRAIN (≤ 40h)</p>
          <p className="text-3xl font-extrabold text-emerald-400 mt-1">{summary.train}</p>
        </div>
        <div className="glass-card p-6">
          <p className="text-sm text-slate-500 dark:text-slate-400">REDEPLOY (Cluster)</p>
          <p className="text-3xl font-extrabold text-cyan-400 mt-1">{summary.redeploy}</p>
        </div>
        <div className="glass-card p-6">
          <p className="text-sm text-slate-500 dark:text-slate-400">HIRE (Open Brief)</p>
          <p className="text-3xl font-extrabold text-amber-400 mt-1">{summary.hire}</p>
        </div>
        <div className="glass-card p-6">
          <p className="text-sm text-slate-500 dark:text-slate-400">Total Estimated Cost</p>
          <p className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
            BDT {summary.totalCost.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Recommendation List */}
      <div className="space-y-4">
        {visibleRecs.map((rec) => {
          const actionBadge =
            rec.action === 'TRAIN'
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
              : rec.action === 'REDEPLOY'
              ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
              : 'bg-amber-500/20 text-amber-300 border-amber-500/40';

          return (
            <div key={rec.id} className="glass-card p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`px-3 py-1 rounded-lg border text-sm font-bold ${actionBadge}`}>
                      {rec.action}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-sm font-mono">
                      {rec.id}
                    </span>
                    <span className="text-sm font-semibold text-indigo-400">
                      Confidence {rec.confidence}%
                    </span>
                    {rec.requiresHitl && (
                      <span className="px-2.5 py-1 rounded-lg bg-rose-500/15 text-rose-300 text-sm font-semibold">
                        HITL Sign-off Required
                      </span>
                    )}
                    {rec.enforcedRuleBadges.map((b) => (
                      <span key={b} className="px-2.5 py-1 rounded-lg bg-indigo-500/25 text-indigo-200 text-sm font-semibold">
                        {b}
                      </span>
                    ))}
                  </div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    {rec.schoolName} — {rec.subject} ({rec.grade})
                  </h2>
                  <p className="text-base text-slate-600 dark:text-slate-300">
                    Current holder: <strong>{rec.targetStaffName}</strong>
                    {rec.courseTitle ? ` • Course: ${rec.courseTitle}` : ''}
                    {rec.redeployCandidateName
                      ? ` • Redeploy: ${rec.redeployCandidateName} (${rec.redeployFromSchoolId})`
                      : ''}
                  </p>
                </div>

                {/* Metrics & Approval */}
                <div className="flex flex-wrap items-center gap-4">
                  <div className="text-right">
                    <p className="text-sm text-slate-400">Cost / Hours</p>
                    <p className="text-base font-bold text-slate-900 dark:text-white">
                      BDT {rec.costBDT.toLocaleString()} • {rec.hours}h
                    </p>
                    <p className="text-sm text-cyan-400">
                      ROI: {rec.roiPer10kBDT} pts / 10k BDT (+{rec.expectedAlignmentGain} pts)
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {rec.approvalStatus === 'Pending' ? (
                      <>
                        <button
                          type="button"
                          onClick={() => approveRecommendation(rec.id)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold"
                        >
                          <Check className="w-4 h-4" /> Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => rejectRecommendation(rec.id)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600/80 hover:bg-rose-500 text-white text-sm font-semibold"
                        >
                          <X className="w-4 h-4" /> Reject
                        </button>
                      </>
                    ) : (
                      <span
                        className={`px-3.5 py-2 rounded-xl text-sm font-bold ${
                          rec.approvalStatus === 'Approved'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-rose-500/20 text-rose-300'
                        }`}
                      >
                        {rec.approvalStatus}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Citations + Why this? toggle */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-white/10">
                <div className="flex flex-wrap gap-2">
                  {rec.citations.map((c) => (
                    <span key={c} className="px-2.5 py-0.5 rounded bg-slate-200 dark:bg-white/10 text-sm font-mono">
                      {c}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setOpenWhyId(openWhyId === rec.id ? null : rec.id)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-500 hover:text-cyan-400"
                >
                  <HelpCircle className="w-4 h-4" />
                  {openWhyId === rec.id ? 'Hide "Why this?"' : 'Why this?'}
                </button>
              </div>

              {openWhyId === rec.id && (
                <div className="p-4 rounded-xl bg-slate-100 dark:bg-white/5 text-sm space-y-1.5">
                  <p>
                    <strong>Decision Rule:</strong> {rec.whyDetails.decisionRuleApplied}
                  </p>
                  <p>
                    <strong>Inputs:</strong> Current {rec.whyDetails.currentLevel}/5, Required{' '}
                    {rec.whyDetails.requiredLevel}/5, Weight {rec.whyDetails.weight}, Urgency{' '}
                    {rec.whyDetails.urgency}, Gap {rec.whyDetails.gapScore}
                  </p>
                  <p>
                    <strong>Tie-Break:</strong> {rec.whyDetails.tieBreakRule}
                  </p>
                  {rec.hitlReason && (
                    <p className="text-amber-400">
                      <strong>HITL Gate:</strong> {rec.hitlReason}
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
