import React from 'react';
import { Link } from 'react-router-dom';
import { Copy, Megaphone, Rocket, Target, Users } from 'lucide-react';
import { useMeridian } from '@/store/MeridianContext';

const LAUNCH_POST = `Introducing Meridian — "Right people. Right skills. Right classroom."

Find every skills gap in a day, not a term.

Across Dhaka-area schools, roughly 1 in 3 classes is taught without the needed subject skill because CV checks and spreadsheet audits happen too late. Meridian combines deterministic alignment scoring (62% -> 85% target), Train/Redeploy/Hire ROI planning, credential expiry alerts (90/30/7d), and a citation-locked 4-agent AI copilot—built with strict human-in-the-loop governance.

Try the live 12-school Dhaleshwari Education Cluster sandbox today.`;

export const LaunchPage: React.FC = () => {
  const { showToast } = useMeridian();

  const channels = [
    { channel: 'LinkedIn', goal: 'Target Dhaka school owners, EdTech founders & HR directors with 3-min walkthrough clips.' },
    { channel: 'Education Facebook Groups', goal: 'Engage Bangladeshi head teacher & MPO/private educator communities in Bangla.' },
    { channel: 'District Education Workshops', goal: 'Live 1-day gap-audit clinics with Thana/District Education Officers.' },
    { channel: 'Teacher-Trainer Networks', goal: 'Co-bundle B.Ed. & CPD course providers directly inside the PD Course Matcher.' },
    { channel: 'EdTech & Public Sector Events', goal: 'Showcase sovereign Bangladesh data residency & SHA-256 audit transparency.' },
  ];

  const first100 = [
    { cohort: '30 Pilot Schools via District Officers', weeks: 'Weeks 1–4', target: '3 cluster districts × 10 schools; 1-day baseline gap audit workshop.' },
    { cohort: '40 Schools via School-Group Owners', weeks: 'Weeks 5–8', target: '6 multi-campus private/model groups; cluster redeployment ROI proof.' },
    { cohort: '30 Schools via Teacher-Training Institutes', weeks: 'Weeks 9–12', target: 'Partner B.Ed. & CPD hubs onboarding alumni schools with PD tracking.' },
  ];

  return (
    <div className="space-y-8 pb-10">
      {/* Launch Hero */}
      <div className="glass-card p-8 border border-cyan-500/30 space-y-4">
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-sm font-bold">
          <Rocket className="w-4 h-4" /> Public Launch &amp; Go-to-Market
        </span>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 dark:text-white">
          Find every skills gap in a day, not a term.
        </h1>
        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-[62ch]">
          Right people. Right skills. Right classroom. Ready-to-run launch messaging, distribution channels, and 12-week first-100-schools acquisition roadmap.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            to="/app/copilot"
            className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-base font-semibold"
          >
            Launch Live Demo
          </Link>
          <Link
            to="/pitchdeck"
            className="px-5 py-3 rounded-xl border border-white/15 text-base font-semibold hover:bg-white/10"
          >
            View Commercial Model
          </Link>
        </div>
      </div>

      {/* Launch Post Copy */}
      <div className="glass-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-cyan-400" />
            Launch Announcement Copy
          </h2>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(LAUNCH_POST);
              showToast('Launch Post Copied', undefined, 'success');
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-semibold"
          >
            <Copy className="w-4 h-4" /> Copy Launch Text
          </button>
        </div>
        <pre className="whitespace-pre-wrap font-sans text-base bg-slate-100 dark:bg-[#070B1A] p-5 rounded-xl border border-white/10 text-slate-800 dark:text-slate-200">
          {LAUNCH_POST}
        </pre>
      </div>

      {/* Channel Plan & First 100 Customers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6 space-y-4">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Target className="w-5 h-5 text-indigo-400" />
            5-Channel Distribution Plan
          </h2>
          <div className="space-y-3">
            {channels.map((c) => (
              <div key={c.channel} className="p-4 rounded-xl bg-slate-100 dark:bg-white/5 border border-white/10">
                <p className="text-base font-bold text-cyan-400">{c.channel}</p>
                <p className="text-base text-slate-600 dark:text-slate-300 mt-1">{c.goal}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card p-6 space-y-4">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-400" />
            First-100-Customers Plan (12-Week Targets)
          </h2>
          <div className="space-y-3">
            {first100.map((row) => (
              <div key={row.cohort} className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/25 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-base font-bold text-slate-900 dark:text-white">{row.cohort}</p>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-sm font-semibold">
                    {row.weeks}
                  </span>
                </div>
                <p className="text-base text-slate-600 dark:text-slate-300">{row.target}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
