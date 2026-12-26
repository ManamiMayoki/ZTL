import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ArrowLeft, ArrowRight, Home, Pause, Play, RotateCcw, Timer } from 'lucide-react';
import { useMeridian } from '@/store/MeridianContext';

export const PresentationPage: React.FC = () => {
  const { metrics, featureClaims } = useMeridian();
  const [slideIdx, setSlideIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(3600); // 60-minute timer
  const [running, setRunning] = useState(true);
  const slideRef = useRef<HTMLDivElement>(null);

  const slides = [
    {
      title: '1. Meridian — Right people. Right skills. Right classroom.',
      subtitle: 'AI School Workforce & Skills Alignment Platform for Dhaka-Area Schools',
      bullets: [
        'Target Users: Head teachers, school HR leads, and district education officers.',
        'Core Promise: Find every skills gap in a day, not a term.',
        `Live Baseline: ${metrics.districtAlignmentScore}% cluster alignment across 12 schools & 180 staff.`,
      ],
      link: { to: '/', label: 'Open 3D Constellation' },
    },
    {
      title: '2. The Staffing & Skills Gap Crisis',
      subtitle: 'About 1 in 3 classrooms taught out-of-skill due to late spreadsheet audits',
      bullets: [
        'Skills gaps discovered weeks late, 3–4 times per year, via manual CV/certificate checks.',
        'PD training budgets wasted on poorly matched courses with timetable conflicts.',
        'Hiring begins after term starts, disrupting ICT, English, science, and inclusive classrooms.',
      ],
      link: { to: '/app/gap-analysis', label: 'Inspect Live Gap Analysis' },
    },
    {
      title: '3. Deterministic Engine + Formulas',
      subtitle: '100% transparent math — zero black-box scoring',
      bullets: [
        'Alignment = 100 × Σ(min(current, required) × weight) / Σ(required × weight)',
        'Decision Rule: TRAIN (≤40h & gap ≤2) → REDEPLOY (cluster spare load) → HIRE.',
        'Edge cases handled explicitly: missing data ("Needs data"), 3-gap cap, seniority-blind tie-breaks.',
      ],
      link: { to: '/app/planner', label: 'Open Train/Redeploy/Hire Planner' },
    },
    {
      title: '4. 4-Agent Citation-Locked AI Copilot',
      subtitle: 'Intake & RAG → Deterministic Analyst → Ethics Critic → SHA-256 Emitter',
      bullets: [
        'Keyword + alias retrieval across 40 skills and 14 rule clauses (show retrieved vs rejected).',
        'Citation lock blocks uncited claims as "Verify"; PII redactor masks NID/phone/email.',
        'Rules & Memory Drawer lets officers add live rules like workload > 24 periods.',
      ],
      link: { to: '/app/copilot', label: 'Run 4-Agent Copilot' },
    },
    {
      title: '5. Live Persona Walkthroughs',
      subtitle: 'Farzana Akter (Head Teacher) & Imran Hossain (District Officer)',
      bullets: [
        'School HR (/demo-user): Resolve 7-day expiring credential & escalate 3-level ICT HIRE gap.',
        'District Hub (/demo-admin): 12-school heatmap, model routing, confidence slider, 10-resignation shock.',
        'Career Pathways (/app/pathways): 6 student tracks linked to 20 Dhaka employers.',
      ],
      link: { to: '/demo-admin', label: 'Open District Hub Demo' },
    },
    {
      title: '6. Tamper-Evident Audit & Red-Team Defense',
      subtitle: 'Cryptographic integrity & OWASP LLM guardrails',
      bullets: [
        '45+ SHA-256 pre-chained audit blocks with live Verify, Tamper Demo, and Restore.',
        '12 automated AI evaluation test cases scored live at /audit.',
        '3 adversarial red-team probes blocked at /security (forged cert, prompt override, PII extraction).',
      ],
      link: { to: '/security', label: 'Run Red-Team Simulator' },
    },
    {
      title: '7. Commercial & Scale Path (Projection)',
      subtitle: 'Path to US$100.2M ARR at 16,700 schools by Year 5',
      bullets: [
        'Year 1: 60 schools × $2,400 = $144,000 | Year 3: 3,000 × $4,000 = $12,000,000 (Projection).',
        'Year 5: 16,700 schools × $6,000 = $100,200,000 (Cost to serve ~$900/school/yr) (Projection).',
        'Expansion: Dhaka cluster → Bangladesh NCTB packs → India, Nepal & Vietnam.',
      ],
      link: { to: '/pitchdeck', label: 'View Full Pitch Deck' },
    },
    {
      title: '8. Verified Feature Claims (F1–F10)',
      subtitle: `${featureClaims.filter((c) => c.status === 'Passed').length}/10 claims verified in live browser session`,
      bullets: [
        'Success KPIs: Aligned classrooms rise 62% → 85%; gap-planning drops 3 weeks → 1 day.',
        'Human-in-the-loop guarantee: "AI recommends; people decide."',
        'Ready for judge inspection across all 23 public routes.',
      ],
      link: { to: '/features', label: 'Inspect F1–F10 Table' },
    },
  ];

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') setSlideIdx((i) => Math.min(slides.length - 1, i + 1));
      if (e.key === 'ArrowLeft') setSlideIdx((i) => Math.max(0, i - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [slides.length]);

  useEffect(() => {
    if (!slideRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.slide-animate', {
        y: 18,
        opacity: 0,
        duration: 0.45,
        stagger: 0.08,
        ease: 'power2.out',
      });
    }, slideRef);
    return () => ctx.revert();
  }, [slideIdx]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const slide = slides[slideIdx];

  return (
    <div className="min-h-screen bg-[#070B1A] text-slate-50 flex flex-col justify-between p-6 sm:p-10">
      {/* Top Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sm font-semibold"
        >
          <Home className="w-4 h-4" /> Exit Presentation
        </Link>

        <div className="flex items-center gap-3">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-500/20 border border-indigo-400/30 font-mono text-base font-bold text-cyan-300">
            <Timer className="w-4 h-4" />
            <span>
              {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            aria-label="Toggle 60 minute timer"
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20"
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => setSecondsLeft(3600)}
            aria-label="Reset 60 minute timer"
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Slide */}
      <div ref={slideRef} className="max-w-4xl mx-auto w-full my-8 glass-card p-8 sm:p-12 space-y-6 border border-cyan-500/30">
        <p className="slide-animate text-sm font-mono uppercase tracking-widest text-cyan-400">
          Slide {slideIdx + 1} of {slides.length} • Judge Walkthrough
        </p>
        <h1 className="slide-animate text-3xl sm:text-5xl font-extrabold leading-tight text-white">
          {slide.title}
        </h1>
        <p className="slide-animate text-xl text-indigo-200">{slide.subtitle}</p>

        <ul className="slide-animate space-y-3 pt-2">
          {slide.bullets.map((b, i) => (
            <li key={i} className="flex items-start gap-3 text-lg text-slate-200">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 mt-2.5 shrink-0" />
              <span>{b}</span>
            </li>
          ))}
        </ul>

        <div className="slide-animate pt-4">
          <Link
            to={slide.link.to}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-base font-semibold"
          >
            {slide.link.label} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Bottom Slide Dots & Prev/Next */}
      <div className="flex flex-wrap items-center justify-between gap-4 max-w-4xl mx-auto w-full">
        <button
          type="button"
          disabled={slideIdx === 0}
          onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40 text-base font-semibold"
        >
          <ArrowLeft className="w-4 h-4" /> Previous
        </button>

        <div className="flex items-center gap-2">
          {slides.map((_, idx) => (
            <button
              key={idx}
              type="button"
              aria-label={`Go to slide ${idx + 1}`}
              onClick={() => setSlideIdx(idx)}
              className={`h-3 rounded-full transition-all ${
                idx === slideIdx ? 'w-8 bg-cyan-400' : 'w-3 bg-white/25 hover:bg-white/40'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          disabled={slideIdx === slides.length - 1}
          onClick={() => setSlideIdx((i) => Math.min(slides.length - 1, i + 1))}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-base font-semibold"
        >
          Next <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
