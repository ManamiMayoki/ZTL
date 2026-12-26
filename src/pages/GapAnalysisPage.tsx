import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, Calculator, ShieldAlert } from 'lucide-react';
import { useMeridian } from '@/store/MeridianContext';
import { analyzeGaps } from '@/engine/alignment';

export const GapAnalysisPage: React.FC = () => {
  const { schools, staff, skills, classNeeds, courses, rules, governance, metrics } = useMeridian();
  const [schoolId, setSchoolId] = useState<string>('SCH-01');
  const [term, setTerm] = useState<string>('2027 Term 1 (Jan–Jun)');

  const schoolMetric = useMemo(
    () => metrics.schoolMetrics.find((m) => m.schoolId === schoolId),
    [metrics.schoolMetrics, schoolId]
  );

  const gaps = useMemo(
    () => analyzeGaps({ schools, staff, skills, classNeeds, courses, rules, governance }, schoolId),
    [classNeeds, courses, governance, rules, schoolId, schools, skills, staff]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            F2. Deterministic Gap Analysis
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 mt-1">
            Inspect headcount-weighted alignment, ranked subject gaps, exact formulas, and per-factor bars.
          </p>
        </div>

        <Link
          to="/app/planner"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-base font-semibold"
        >
          Plan Actions <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* School + Term Selectors */}
      <div className="glass-card p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="gap-school" className="block text-sm font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
            Select School
          </label>
          <select
            id="gap-school"
            value={schoolId}
            onChange={(e) => setSchoolId(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-slate-100 dark:bg-[#070B1A] border border-slate-300 dark:border-white/15 text-base"
          >
            {schools.map((s) => (
              <option key={s.id} value={s.id}>
                {s.id} — {s.name} ({s.group})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="gap-term" className="block text-sm font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
            Academic Term
          </label>
          <select
            id="gap-term"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-slate-100 dark:bg-[#070B1A] border border-slate-300 dark:border-white/15 text-base"
          >
            <option value="2027 Term 1 (Jan–Jun)">2027 Term 1 (Jan–Jun)</option>
            <option value="2027 Term 2 (Jul–Dec)">2027 Term 2 (Jul–Dec)</option>
          </select>
        </div>
      </div>

      {/* Score + Visible Formula */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 glass-card p-6 space-y-2">
          <p className="text-sm font-semibold uppercase tracking-wider text-cyan-500">
            {term} Alignment Score
          </p>
          <p className="text-5xl font-extrabold text-slate-900 dark:text-white">
            {schoolMetric?.alignmentScore ?? 0}%
          </p>
          <p className="text-base text-slate-600 dark:text-slate-300">
            {schoolMetric?.staffCount ?? 0} staff • {schoolMetric?.criticalGaps ?? 0} critical gaps • Cluster avg {metrics.districtAlignmentScore}%
          </p>
        </div>

        <div className="lg:col-span-8 glass-card p-6 space-y-3">
          <div className="flex items-center gap-2 text-indigo-400 font-semibold text-base">
            <Calculator className="w-5 h-5" />
            <span>Transparent Formulas (Scale 0 = none, 3 = competent, 5 = expert)</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm font-mono">
            <div className="p-3 rounded-xl bg-slate-100 dark:bg-white/5">
              Staff Alignment = 100 × Σ(min(current, required) × weight) / Σ(required × weight)
            </div>
            <div className="p-3 rounded-xl bg-slate-100 dark:bg-white/5">
              Gap = max(0, required - current) × weight • Priority = Gap × weight × urgency
            </div>
          </div>
        </div>
      </div>

      {/* Ranked Gaps with Per-Factor Bars */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          Ranked Class Gaps ({gaps.length})
        </h2>

        {gaps.length === 0 ? (
          <div className="glass-card p-8 text-center text-base text-emerald-400">
            Zero unresolved skill gaps for {schoolMetric?.schoolName}.
          </div>
        ) : (
          gaps.map((gap) => {
            const pctCovered = Math.min(100, Math.round((gap.currentLevel / Math.max(1, gap.requiredLevel)) * 100));
            return (
              <div key={gap.gapId} className="glass-card p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 text-sm font-mono font-semibold">
                        {gap.gapId}
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-rose-500/15 text-rose-400 text-sm font-semibold">
                        Priority {gap.priority} (Urgency {gap.urgency}/3)
                      </span>
                      {gap.hasMissingData && (
                        <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 text-sm font-semibold">
                          Needs data
                        </span>
                      )}
                      {gap.outOfField && (
                        <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 text-sm font-semibold">
                          Out-of-field
                        </span>
                      )}
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-2">
                      {gap.subject} ({gap.grade}) — {gap.skillName}
                    </h3>
                    <p className="text-base text-slate-600 dark:text-slate-300">
                      Assigned: <strong>{gap.staffName}</strong> ({gap.staffId ?? 'Vacant'}) • Slot {gap.periodSlot}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-sm text-slate-500 dark:text-slate-400">Weighted Gap</p>
                    <p className="text-3xl font-extrabold text-amber-400">{gap.gapScore}</p>
                  </div>
                </div>

                {gap.credentialWarning && (
                  <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-sm font-medium text-rose-300">
                    <ShieldAlert className="w-4 h-4 shrink-0" />
                    <span>{gap.credentialWarning}</span>
                  </div>
                )}

                {/* Per-Factor Bars */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Proficiency Coverage</span>
                      <span className="font-mono font-semibold">
                        {gap.hasMissingData ? 'Needs data' : `${gap.currentLevel} / ${gap.requiredLevel}`}
                      </span>
                    </div>
                    <div className="h-3 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          pctCovered >= 80 ? 'bg-emerald-500' : pctCovered >= 50 ? 'bg-amber-400' : 'bg-rose-500'
                        }`}
                        style={{ width: `${pctCovered}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Subject Weight</span>
                      <span className="font-mono font-semibold">{gap.weight} / 3</span>
                    </div>
                    <div className="h-3 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-indigo-500"
                        style={{ width: `${(gap.weight / 3) * 100}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Term Urgency</span>
                      <span className="font-mono font-semibold">{gap.urgency} / 3</span>
                    </div>
                    <div className="h-3 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-cyan-400"
                        style={{ width: `${(gap.urgency / 3) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>

                <p className="text-sm font-mono text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-white/5 px-3.5 py-2 rounded-xl flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>{gap.formulaText}</span>
                </p>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
