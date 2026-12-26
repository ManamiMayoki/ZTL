import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Globe, Layers, ShieldCheck, TrendingUp } from 'lucide-react';

const PROJECTION_ROWS = [
  {
    year: 'Y1 (Projection)',
    schools: 60,
    price: 2400,
    revenue: 144000,
    cost: 54000,
    margin: 90000,
    marginPct: '62.5%',
    assumption: 'Dhaka 12-school pilot cluster expands to 5 school groups across Metro Dhaka.',
  },
  {
    year: 'Y2 (Projection)',
    schools: 600,
    price: 3000,
    revenue: 1800000,
    cost: 540000,
    margin: 1260000,
    marginPct: '70.0%',
    assumption: 'District officer rollouts across Dhaka & Chattogram + PD marketplace attach.',
  },
  {
    year: 'Y3 (Projection)',
    schools: 3000,
    price: 4000,
    revenue: 12000000,
    cost: 2700000,
    margin: 9300000,
    marginPct: '77.5%',
    assumption: 'National Bangladesh NCTB district packs + hiring-brief automation tier.',
  },
  {
    year: 'Y4 (Projection)',
    schools: 8500,
    price: 5000,
    revenue: 42500000,
    cost: 7650000,
    margin: 34850000,
    marginPct: '82.0%',
    assumption: 'Regional state contracts in India (West Bengal/Assam) & Nepal.',
  },
  {
    year: 'Y5 (Projection)',
    schools: 16700,
    price: 6000,
    revenue: 100200000,
    cost: 15030000,
    margin: 85170000,
    marginPct: '85.0%',
    assumption: 'Enterprise multi-country mix across Bangladesh, India, Nepal & Vietnam.',
  },
];

export const PitchDeckPage: React.FC = () => {
  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            Meridian Pitch Deck (8 Slides)
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 mt-1">
            All financial figures below are explicitly labelled <strong>Projection</strong>.
          </p>
        </div>
        <Link
          to="/presentation"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold"
        >
          Open Fullscreen Timer Walkthrough <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Slides 1–5 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-card p-6 space-y-2 border border-indigo-500/30">
          <span className="text-sm font-mono text-cyan-400 font-bold">SLIDE 1 • TITLE</span>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            Meridian — Right people. Right skills. Right classroom.
          </h2>
          <p className="text-base text-slate-600 dark:text-slate-300">
            AI School Workforce &amp; Skills Alignment Platform built for Dhaka head teachers, school HR leads, and district officers.
          </p>
        </div>

        <div className="glass-card p-6 space-y-2">
          <span className="text-sm font-mono text-rose-400 font-bold">SLIDE 2 • THE PROBLEM</span>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            1 in 3 Classrooms Mismatched
          </h2>
          <p className="text-base text-slate-600 dark:text-slate-300">
            Manual spreadsheet audits run 3–4×/year take 3 weeks. ICT, English, science, and special-needs gaps appear after term start, wasting PD funds and delaying hiring.
          </p>
        </div>

        <div className="glass-card p-6 space-y-2">
          <span className="text-sm font-mono text-emerald-400 font-bold">SLIDE 3 • THE SOLUTION</span>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            62% → 85% Aligned • 3 Weeks → 1 Day
          </h2>
          <p className="text-base text-slate-600 dark:text-slate-300">
            Deterministic proficiency scoring (`0–5` scale) paired with Train (`≤40h`) / Redeploy / Hire decision logic, credential alerts (`90/30/7d`), and career pathway mapping.
          </p>
        </div>

        <div className="glass-card p-6 space-y-3">
          <span className="text-sm font-mono text-cyan-400 font-bold">SLIDE 4 • LIVE PRODUCT PROOF</span>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            10 Verified Interactive Modules
          </h2>
          <div className="flex flex-wrap gap-2">
            {[
              ['/app/skills-graph', '3D Graph'],
              ['/app/gap-analysis', 'Gap Formulas'],
              ['/app/planner', 'Planner'],
              ['/app/copilot', '4-Agent AI'],
              ['/audit', 'SHA-256 Audit'],
              ['/security', 'Red-Team'],
            ].map(([to, label]) => (
              <Link
                key={to}
                to={to}
                className="px-3 py-1.5 rounded-lg bg-indigo-500/20 text-indigo-300 text-sm font-semibold hover:bg-indigo-500/30"
              >
                {label} →
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Slide 5: Moat */}
      <div className="glass-card p-6 space-y-3 border border-cyan-500/30">
        <span className="text-sm font-mono text-cyan-400 font-bold">SLIDE 5 • AGENTS + MEMORY + SOVEREIGNTY MOAT</span>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-emerald-400" />
          Citation-Locked AI &amp; In-Country Data Residency
        </h2>
        <p className="text-base text-slate-600 dark:text-slate-300">
          4 specialized agents separated by a deterministic math core, persistent district policy memory (Rules Drawer), zero protected attributes, and toggleable Bangladesh-local Zero-Data-Retention enclaves.
        </p>
      </div>

      {/* Slide 6: Business Model (Exact Section 9 Numbers) */}
      <div className="glass-card p-6 sm:p-8 space-y-6 border border-indigo-500/40">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-sm font-mono text-amber-400 font-bold">
              SLIDE 6 • BUSINESS MODEL (PROJECTION)
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2 mt-1">
              <TrendingUp className="w-6 h-6 text-emerald-400" />
              Unit Economics &amp; 5-Year Path to US$100M+ (Projection)
            </h2>
          </div>
          <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-sm font-bold">
            Cost to serve: ~US$900 / school / yr (Projection)
          </span>
        </div>

        <p className="text-base text-slate-600 dark:text-slate-300">
          <strong>Who pays:</strong> School owners, school groups, and district/education authorities (B2B/B2G) via BDT-equivalent annual SaaS subscriptions (Starter/District/Enterprise mix + training-marketplace &amp; hiring-brief fees).
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-white/10 text-sm uppercase text-slate-400">
                <th className="py-3 px-4">Year</th>
                <th className="py-3 px-4">Schools (Proj.)</th>
                <th className="py-3 px-4">ARPU / Yr (Proj.)</th>
                <th className="py-3 px-4">Revenue (Proj.)</th>
                <th className="py-3 px-4">Cost to Serve (Proj.)</th>
                <th className="py-3 px-4">Gross Margin (Proj.)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-white/5 text-base">
              {PROJECTION_ROWS.map((row) => (
                <React.Fragment key={row.year}>
                  <tr className="font-semibold">
                    <td className="py-3 px-4 text-cyan-400">{row.year}</td>
                    <td className="py-3 px-4 font-mono">{row.schools.toLocaleString()}</td>
                    <td className="py-3 px-4 font-mono">${row.price.toLocaleString()}</td>
                    <td className="py-3 px-4 font-mono text-emerald-400">
                      ${row.revenue.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-400">
                      ${row.cost.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 font-mono text-white">
                      ${row.margin.toLocaleString()} ({row.marginPct})
                    </td>
                  </tr>
                  <tr className="bg-slate-100/50 dark:bg-white/[0.03]">
                    <td colSpan={6} className="py-2 px-4 text-sm text-slate-500 dark:text-slate-400">
                      <em>Assumption (Projection):</em> {row.assumption}
                    </td>
                  </tr>
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>

        {/* Cost of a bad staffing term vs Meridian */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="p-5 rounded-2xl bg-rose-500/10 border border-rose-500/30 space-y-2">
            <h3 className="text-lg font-bold text-rose-300">
              Cost of a Bad Staffing Term (Projection)
            </h3>
            <p className="text-base text-slate-200">
              ~US$18,500+ equivalent per school/year in misallocated PD courses, emergency mid-term contractor fees, administrative rework (3 weeks × 4 cycles), and student learning loss.
            </p>
          </div>
          <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-2">
            <h3 className="text-lg font-bold text-emerald-300">
              With Meridian (Projection)
            </h3>
            <p className="text-base text-slate-200">
              US$2,400/school/year (Year 1) identifies gaps in 1 day, routes PD to high-ROI courses, and reuses qualified cluster staff before external hiring.
            </p>
          </div>
        </div>
      </div>

      {/* Slides 7 & 8 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-card p-6 space-y-3">
          <span className="text-sm font-mono text-indigo-400 font-bold">SLIDE 7 • SCALE PLAN</span>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Globe className="w-6 h-6 text-cyan-400" />
            Local → National → Global
          </h2>
          <ul className="space-y-2 text-base text-slate-600 dark:text-slate-300">
            <li><strong>Local:</strong> Dhaka cluster pilot (12 schools) → Dhaka Division rollout.</li>
            <li><strong>National:</strong> Bangladesh district packs, Bangla-first UX, NCTB curriculum mapping, Ministry reporting formats.</li>
            <li><strong>Global (First 3 Countries):</strong> India (Hindi/Bengali, INR), Nepal (Nepali, NPR), Vietnam (Vietnamese, VND) with country credential &amp; data-residency packs + in-country hosting.</li>
          </ul>
        </div>

        <div className="glass-card p-6 space-y-3">
          <span className="text-sm font-mono text-emerald-400 font-bold">SLIDE 8 • IMPACT</span>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Layers className="w-6 h-6 text-emerald-400" />
            Right Teacher, Every Classroom
          </h2>
          <ul className="space-y-2 text-base text-slate-600 dark:text-slate-300">
            <li>Classrooms taught by skills-aligned teachers rise from <strong>62% → 85%</strong> (simulated target).</li>
            <li>Workforce planning cycle compresses from <strong>3 weeks → 1 day</strong>.</li>
            <li>Every career pathway links directly to local employers &amp; inclusive education standards.</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
