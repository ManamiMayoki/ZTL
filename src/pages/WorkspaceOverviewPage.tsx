import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Bot,
  Briefcase,
  CheckSquare,
  Compass,
  GraduationCap,
  SlidersHorizontal,
} from 'lucide-react';
import { useMeridian } from '@/store/MeridianContext';

export const WorkspaceOverviewPage: React.FC = () => {
  const { district, metrics, recommendations } = useMeridian();

  const modules = [
    { to: '/app/skills-graph', code: 'F1', title: '3D Skills Graph', desc: 'Click staff or skill nodes to inspect proficiency, credentials, and active gaps.', icon: Activity },
    { to: '/app/gap-analysis', code: 'F2', title: 'Gap Analysis', desc: 'Deterministic school & term scoring with visible formulas and factor bars.', icon: SlidersHorizontal },
    { to: '/app/planner', code: 'F3', title: 'Train / Redeploy / Hire', desc: 'Prioritized staffing plan with BDT cost, hours, ROI, and HITL approvals.', icon: CheckSquare },
    { to: '/app/training', code: 'F4', title: 'PD Course Matcher', desc: 'Ranked training courses per staff member with alignment gain & conflict checks.', icon: GraduationCap },
    { to: '/app/hiring', code: 'F5', title: 'Hiring Brief Generator', desc: 'Downloadable Markdown & printable HTML job briefs for HIRE gaps.', icon: Briefcase },
    { to: '/app/pathways', code: 'F6', title: 'Career Pathways', desc: '6 student pathways mapped to Dhaka employer slots and readiness scores.', icon: Compass },
    { to: '/app/copilot', code: 'F7/F8', title: '4-Agent Copilot & Rules', desc: 'Intake, deterministic analyst, ethics critic, and custom localStorage rules.', icon: Bot },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            {district.name} — Workspace Hub
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 mt-1">
            {district.termLabel} • Deterministic alignment engine reconciled across all 12 schools and 180 staff.
          </p>
        </div>
        <span className="px-4 py-2 rounded-xl bg-indigo-500/15 border border-indigo-400/30 text-sm font-semibold text-indigo-700 dark:text-cyan-300">
          AI recommends; people decide
        </span>
      </div>

      {/* Formula Bar */}
      <div className="glass-card p-6 space-y-2">
        <p className="text-sm font-semibold uppercase tracking-wider text-cyan-600 dark:text-cyan-300">
          Deterministic Scoring Formulas (Live Across Every Route)
        </p>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pt-2 text-base font-mono text-slate-700 dark:text-slate-200">
          <div className="p-3 rounded-xl bg-slate-100 dark:bg-white/5">
            Alignment = 100 × Σ(min(cur, req) × w) / Σ(req × w)
          </div>
          <div className="p-3 rounded-xl bg-slate-100 dark:bg-white/5">
            Gap = max(0, req - cur) × w • Priority = Gap × w × urgency
          </div>
          <div className="p-3 rounded-xl bg-slate-100 dark:bg-white/5">
            Decision: ≤40h &amp; cur≥req-2 → TRAIN | Spare load → REDEPLOY | Else HIRE
          </div>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-card p-6">
          <p className="text-sm text-slate-500 dark:text-slate-400">District Alignment</p>
          <p className="text-3xl font-extrabold text-cyan-500 mt-1">{metrics.districtAlignmentScore}%</p>
        </div>
        <div className="glass-card p-6">
          <p className="text-sm text-slate-500 dark:text-slate-400">Classes Aligned</p>
          <p className="text-3xl font-extrabold text-emerald-500 mt-1">{metrics.alignedClassesShare}%</p>
        </div>
        <div className="glass-card p-6">
          <p className="text-sm text-slate-500 dark:text-slate-400">Active Gaps</p>
          <p className="text-3xl font-extrabold text-amber-500 mt-1">{metrics.totalGaps}</p>
        </div>
        <div className="glass-card p-6">
          <p className="text-sm text-slate-500 dark:text-slate-400">Planned Actions</p>
          <p className="text-3xl font-extrabold text-indigo-400 mt-1">{recommendations.length}</p>
        </div>
      </div>

      {/* Module Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {modules.map((mod) => {
          const Icon = mod.icon;
          return (
            <Link
              key={mod.to}
              to={mod.to}
              className="glass-card p-6 hover:border-cyan-400/50 transition-all flex flex-col justify-between gap-4 group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 text-sm font-mono font-semibold">
                    {mod.code}
                  </span>
                  <Icon className="w-5 h-5 text-cyan-400" />
                </div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-cyan-400 transition-colors">
                  {mod.title}
                </h2>
                <p className="text-base text-slate-600 dark:text-slate-300">{mod.desc}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-500">
                Open module <ArrowRight className="w-4 h-4" />
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};
