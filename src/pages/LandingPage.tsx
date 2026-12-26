import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  Award,
  Bot,
  CheckCircle2,
  Clock,
  Compass,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { useMeridian } from '@/store/MeridianContext';
import { analyzeGaps } from '@/engine/alignment';
import {
  WebGLErrorBoundary,
  shouldUseReducedOrFallbackWebGL,
} from '@/components/three/WebGLErrorBoundary';
import { ConstellationSvgFallback } from '@/components/three/SvgFallbacks';

gsap.registerPlugin(ScrollTrigger);

const LazyConstellationScene = lazy(() => import('@/components/three/ConstellationScene'));

export const LandingPage: React.FC = () => {
  const {
    schools,
    staff,
    skills,
    classNeeds,
    courses,
    rules,
    governance,
    metrics,
    t,
    setTourOpen,
    setTourStep,
  } = useMeridian();

  const [selectedSchoolId, setSelectedSchoolId] = useState<string>('SCH-01');
  const [selectedSubject, setSelectedSubject] = useState<string>('ICT & Computational Thinking');
  const [useFallback2D] = useState<boolean>(() => shouldUseReducedOrFallbackWebGL());

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 22,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: 'power3.out',
      });
      gsap.from('.scroll-reveal-card', {
        y: 24,
        opacity: 0,
        duration: 0.6,
        stagger: 0.12,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '.scroll-reveal-section',
          start: 'top 82%',
          once: true,
        },
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const subjectOptions = useMemo(() => {
    return Array.from(new Set(classNeeds.map((n) => n.subject)));
  }, [classNeeds]);

  const quickTestResult = useMemo(() => {
    const schoolMetric = metrics.schoolMetrics.find((m) => m.schoolId === selectedSchoolId);
    const gaps = analyzeGaps(
      { schools, staff, skills, classNeeds, courses, rules, governance },
      selectedSchoolId
    );
    const subjectGap =
      gaps.find((g) => g.subject === selectedSubject) ?? gaps[0] ?? null;
    return { schoolMetric, subjectGap, totalSchoolGaps: gaps.length };
  }, [classNeeds, courses, governance, metrics.schoolMetrics, rules, schools, selectedSchoolId, selectedSubject, skills, staff]);

  return (
    <div ref={containerRef} className="space-y-12 pb-10">
      {/* Hero Section */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-center">
        <div className="xl:col-span-6 space-y-6">
          <div className="hero-stagger inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/15 border border-indigo-400/30 text-sm font-semibold text-cyan-700 dark:text-cyan-300">
            <Sparkles className="w-4 h-4" />
            <span>Dhaleshwari Education Cluster • 12 Dhaka Schools</span>
          </div>

          <h1 className="hero-stagger text-4xl sm:text-5xl xl:text-[56px] font-extrabold tracking-tight leading-[1.1] text-slate-900 dark:text-white max-w-[22ch]">
            {t.heroTitle}
          </h1>

          <p className="hero-stagger text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-[62ch]">
            {t.heroSubtitle}
          </p>

          <div className="hero-stagger flex flex-wrap items-center gap-3">
            <Link
              to="/app/gap-analysis"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-base font-semibold shadow-lg shadow-indigo-500/30 transition-all"
            >
              {t.launchWorkspace} <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/features"
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-slate-300 dark:border-white/15 bg-white/70 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-base font-semibold text-slate-900 dark:text-white"
            >
              <Award className="w-5 h-5 text-cyan-400" />
              {t.exploreFeatures}
            </Link>
            <button
              type="button"
              onClick={() => {
                setTourStep(0);
                setTourOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-3.5 rounded-xl border border-cyan-500/30 text-cyan-700 dark:text-cyan-300 text-base font-medium hover:bg-cyan-500/10"
            >
              <Compass className="w-5 h-5" />
              5-Step Tour
            </button>
          </div>
        </div>

        {/* Polaris-style 3D Skills Constellation */}
        <div className="xl:col-span-6">
          <div className="glass-card p-3 sm:p-4 h-[380px] sm:h-[440px] relative overflow-hidden">
            <div className="absolute top-4 left-4 z-10 pointer-events-none flex flex-wrap gap-2">
              <span className="px-3 py-1 rounded-full bg-[#070B1A]/85 border border-white/15 text-sm font-medium text-cyan-300">
                3D Skills Constellation (Click a school node)
              </span>
            </div>
            <WebGLErrorBoundary
              fallback={
                <ConstellationSvgFallback
                  schools={metrics.schoolMetrics}
                  selectedSchoolId={selectedSchoolId}
                  onSelectSchool={setSelectedSchoolId}
                />
              }
            >
              {useFallback2D ? (
                <ConstellationSvgFallback
                  schools={metrics.schoolMetrics}
                  selectedSchoolId={selectedSchoolId}
                  onSelectSchool={setSelectedSchoolId}
                />
              ) : (
                <Suspense
                  fallback={
                    <ConstellationSvgFallback
                      schools={metrics.schoolMetrics}
                      selectedSchoolId={selectedSchoolId}
                      onSelectSchool={setSelectedSchoolId}
                    />
                  }
                >
                  <LazyConstellationScene
                    schools={metrics.schoolMetrics}
                    districtScore={metrics.districtAlignmentScore}
                    selectedSchoolId={selectedSchoolId}
                    onSelectSchool={setSelectedSchoolId}
                  />
                </Suspense>
              )}
            </WebGLErrorBoundary>
          </div>
        </div>
      </section>

      {/* 3 Metric Cards (Simulated Demo Benchmarks) */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-6 sm:p-7 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold uppercase tracking-wider text-cyan-600 dark:text-cyan-300">
              {t.metrics.demoBenchmarkLabel}
            </span>
            <TrendingUp className="w-5 h-5 text-emerald-400" />
          </div>
          <p className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
            {metrics.districtAlignmentScore}% → 85%
          </p>
          <p className="text-base text-slate-600 dark:text-slate-300">
            {t.metrics.alignmentTitle} (baseline {metrics.alignedClassesShare}% classes aligned across 180 staff)
          </p>
        </div>

        <div className="glass-card p-6 sm:p-7 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold uppercase tracking-wider text-cyan-600 dark:text-cyan-300">
              {t.metrics.demoBenchmarkLabel}
            </span>
            <Clock className="w-5 h-5 text-indigo-400" />
          </div>
          <p className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
            3 weeks → 1 day
          </p>
          <p className="text-base text-slate-600 dark:text-slate-300">
            {t.metrics.planningTimeTitle} replacing manual spreadsheet reconciliation
          </p>
        </div>

        <div className="glass-card p-6 sm:p-7 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold uppercase tracking-wider text-cyan-600 dark:text-cyan-300">
              {t.metrics.demoBenchmarkLabel}
            </span>
            <ShieldCheck className="w-5 h-5 text-cyan-400" />
          </div>
          <p className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
            {metrics.totalGaps} gaps / {metrics.criticalGaps} critical
          </p>
          <p className="text-base text-slate-600 dark:text-slate-300">
            100% deterministic formulas with SHA-256 audit &amp; HITL approval gates
          </p>
        </div>
      </section>

      {/* Instant Quick Test Widget */}
      <section className="glass-card p-6 sm:p-8 border border-indigo-500/30">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              Instant Staffing Quick Test
            </h2>
            <p className="text-base text-slate-600 dark:text-slate-300">
              Pick a Dhaka cluster school and subject to compute live alignment and top skill gap.
            </p>
          </div>
          <Link
            to="/app/planner"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-500/15 border border-cyan-400/30 text-sm font-semibold text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/25"
          >
            Open Action Planner <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div>
              <label htmlFor="quick-school" className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                School (12 in Cluster)
              </label>
              <select
                id="quick-school"
                value={selectedSchoolId}
                onChange={(e) => setSelectedSchoolId(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-100 dark:bg-[#070B1A] border border-slate-300 dark:border-white/15 text-base text-slate-900 dark:text-white"
              >
                {schools.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.id} — {s.name} ({s.type})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="quick-subject" className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                Subject Class Need
              </label>
              <select
                id="quick-subject"
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-100 dark:bg-[#070B1A] border border-slate-300 dark:border-white/15 text-base text-slate-900 dark:text-white"
              >
                {subjectOptions.map((subj) => (
                  <option key={subj} value={subj}>
                    {subj}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10">
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                School Alignment Score
              </p>
              <p className="text-3xl font-extrabold text-cyan-600 dark:text-cyan-300 mt-1">
                {quickTestResult.schoolMetric?.alignmentScore ?? 0}%
              </p>
              <p className="text-base text-slate-600 dark:text-slate-300 mt-2">
                {quickTestResult.schoolMetric?.staffCount ?? 0} staff • {quickTestResult.totalSchoolGaps} flagged needs
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10">
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                Top Subject Gap &amp; Formula
              </p>
              {quickTestResult.subjectGap ? (
                <>
                  <p className="text-xl font-bold text-amber-600 dark:text-amber-300 mt-1">
                    {quickTestResult.subjectGap.skillName} (Gap {quickTestResult.subjectGap.gapScore})
                  </p>
                  <p className="text-sm font-mono text-slate-600 dark:text-slate-300 mt-2">
                    {quickTestResult.subjectGap.formulaText}
                  </p>
                </>
              ) : (
                <p className="text-base text-emerald-400 mt-2 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5" /> Fully aligned for selected subject.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ScrollTrigger Story Cards */}
      <section className="scroll-reveal-section grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link to="/demo-user" className="scroll-reveal-card glass-card p-6 hover:border-cyan-400/50 transition-colors space-y-3">
          <span className="inline-block px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-sm font-semibold">
            School HR Persona
          </span>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">
            Farzana Akter • Greenfield Model
          </h3>
          <p className="text-base text-slate-600 dark:text-slate-300">
            Inspect the 7-day expiring credential &amp; 3-level ICT gap; approve PD or escalate HIRE to District.
          </p>
        </Link>

        <Link to="/demo-admin" className="scroll-reveal-card glass-card p-6 hover:border-cyan-400/50 transition-colors space-y-3">
          <span className="inline-block px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 text-sm font-semibold">
            District Officer Persona
          </span>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">
            Imran Hossain • Cluster Hub
          </h3>
          <p className="text-base text-slate-600 dark:text-slate-300">
            Explore the 12-school heatmap, model routing, HITL slider, and Simulate Term-Start Staffing Shock.
          </p>
        </Link>

        <Link to="/app/copilot" className="scroll-reveal-card glass-card p-6 hover:border-cyan-400/50 transition-colors space-y-3">
          <span className="inline-block px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-sm font-semibold flex items-center gap-1.5 w-fit">
            <Bot className="w-4 h-4" /> Citation-Locked AI
          </span>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">
            4-Agent Copilot + Custom Rules
          </h3>
          <p className="text-base text-slate-600 dark:text-slate-300">
            Run 4 workflows or paste CSV/JSON with live traces, fairness parity, and custom session rules.
          </p>
        </Link>
      </section>
    </div>
  );
};
