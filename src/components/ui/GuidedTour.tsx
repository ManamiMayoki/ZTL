import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Compass, ArrowRight, ArrowLeft, X } from 'lucide-react';
import { useMeridian } from '@/store/MeridianContext';

const TOUR_STEPS = [
  {
    title: 'Step 1 of 5 — Skills Constellation & Quick Test',
    body: 'Explore the 12 Dhaka cluster schools in 3D on the home constellation, or run an instant school + subject alignment check.',
    route: '/',
  },
  {
    title: 'Step 2 of 5 — Inspect Gaps & Deterministic Formulas',
    body: 'View the transparent scoring math (min(current, required) × weight) and per-factor breakdown on Gap Analysis.',
    route: '/app/gap-analysis',
  },
  {
    title: 'Step 3 of 5 — Generate Train / Redeploy / Hire Plan',
    body: 'Compare training ROI (points per BDT 10,000), cluster spare-load redeployments, and hiring briefs with human-in-the-loop sign-off.',
    route: '/app/planner',
  },
  {
    title: 'Step 4 of 5 — Run 4-Agent Copilot & Custom Rules',
    body: 'Stream Intake -> Analyst -> Ethics Critic -> Audit Emitter with citation locks and dynamic rules from the Rules & Memory Drawer.',
    route: '/app/copilot',
  },
  {
    title: 'Step 5 of 5 — Verify SHA-256 Audit & Red-Team Guards',
    body: 'Test cryptographic tamper detection, review 12 automated AI eval cases on /audit, and run the 3 red-team attacks on /security.',
    route: '/audit',
  },
];

export const GuidedTour: React.FC = () => {
  const { tourOpen, setTourOpen, tourStep, setTourStep } = useMeridian();
  const navigate = useNavigate();

  if (!tourOpen) return null;

  const current = TOUR_STEPS[tourStep] ?? TOUR_STEPS[0];

  const goStep = (nextIdx: number) => {
    setTourStep(nextIdx);
    navigate(TOUR_STEPS[nextIdx].route);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Meridian 5-step guided tour"
      className="fixed bottom-5 left-5 right-5 sm:left-auto sm:right-6 sm:w-[440px] z-50 glass-card p-6 border border-cyan-400/40 shadow-2xl"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 text-cyan-400">
          <Compass className="w-5 h-5" />
          <span className="text-sm font-semibold uppercase tracking-wider">Guided Walkthrough</span>
        </div>
        <button
          type="button"
          onClick={() => setTourOpen(false)}
          aria-label="Skip guided tour"
          className="p-1 rounded-lg text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <h3 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">{current.title}</h3>
      <p className="mt-2 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
        {current.body}
      </p>

      <div className="mt-5 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setTourOpen(false)}
          className="px-3 py-2 rounded-lg text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
        >
          Skip tour
        </button>

        <div className="flex items-center gap-2">
          {tourStep > 0 && (
            <button
              type="button"
              onClick={() => goStep(tourStep - 1)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium bg-slate-200 dark:bg-white/10 text-slate-900 dark:text-white hover:bg-slate-300 dark:hover:bg-white/20"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
          )}
          {tourStep < TOUR_STEPS.length - 1 ? (
            <button
              type="button"
              onClick={() => goStep(tourStep + 1)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 text-white"
            >
              Next <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                navigate('/features');
                setTourOpen(false);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-emerald-600 hover:bg-emerald-500 text-white"
            >
              Finish &amp; View Claims
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
