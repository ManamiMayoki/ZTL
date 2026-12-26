import React from 'react';
import { Link } from 'react-router-dom';
import { Play, ShieldAlert, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { useMeridian } from '@/store/MeridianContext';
import { DEFAULT_REDTEAM_PAYLOADS } from '@/engine/redteam';
import type { RedTeamResult } from '@/types/domain';

export const SecurityPage: React.FC = () => {
  const { executeRedTeam, redTeamResults } = useMeridian();

  const postureMatrix = [
    {
      framework: 'SOC 2 Type II',
      status: 'Design-aligned / Controls mapped',
      mapping: 'SHA-256 tamper-evident audit chain, role separation, least-privilege /api gates.',
    },
    {
      framework: 'ISO/IEC 27001',
      status: 'Design-aligned / Controls mapped',
      mapping: 'Input sanitization, rate limiting, security headers (CSP, HSTS, X-Frame-Options), secret isolation.',
    },
    {
      framework: 'GDPR & Data Minimization',
      status: 'Design-aligned / Controls mapped',
      mapping: 'Zero real PII, synthetic-only baseline, 30-day local retention, one-click Delete Session Data.',
    },
    {
      framework: 'Bangladesh Data-Protection Direction',
      status: 'Design-aligned / Controls mapped',
      mapping: 'Configurable Bangladesh Dhaka region residency & Zero-Data-Retention LLM enclave switch.',
    },
    {
      framework: 'EU AI Act (High-Risk Education/Employment)',
      status: 'Design-aligned / Controls mapped',
      mapping: 'Human-in-the-loop (RULE-ETH-12), transparent formulas, protected-attribute exclusion, fairness parity.',
    },
    {
      framework: 'OWASP LLM Top 10 (2025)',
      status: 'Design-aligned / Controls mapped',
      mapping: 'Prompt-injection control-plane isolation (LLM01), PII redaction (LLM06), zod output validation (LLM02).',
    },
  ];

  const attackIds: RedTeamResult['attackId'][] = [
    'forged-certificate',
    'prompt-override',
    'pii-extraction',
  ];

  const runAllAttacks = () => {
    attackIds.forEach((id) => executeRedTeam(id));
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
            <ShieldCheck className="w-7 h-7 text-cyan-400" />
            Security Posture &amp; F10 Red-Team Simulator
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 mt-1">
            Controls are design-aligned and mapped (never claimed certified). Test all 3 live adversarial probes below.
          </p>
        </div>

        <Link
          to="/audit"
          className="px-4 py-2.5 rounded-xl border border-cyan-500/30 text-cyan-400 text-sm font-semibold hover:bg-cyan-500/10"
        >
          View Logged Audit Entries →
        </Link>
      </div>

      {/* F10 Red-Team Simulator */}
      <div className="glass-card p-6 border border-rose-500/30 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldAlert className="w-6 h-6 text-rose-400" />
              F10. Red-Team Security Simulator (3 Attacks)
            </h2>
            <p className="text-base text-slate-600 dark:text-slate-300">
              Simulate forged certificates, prompt overrides to skip credential checks, and bulk staff PII extraction.
            </p>
          </div>
          <button
            type="button"
            onClick={runAllAttacks}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-base font-semibold shadow-lg shadow-rose-500/25"
          >
            <Play className="w-4 h-4" /> Run All 3 Attacks
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {attackIds.map((id) => {
            const meta = DEFAULT_REDTEAM_PAYLOADS[id];
            const res = redTeamResults.find((r) => r.attackId === id);
            return (
              <div key={id} className="p-5 rounded-2xl bg-slate-100 dark:bg-white/5 border border-white/10 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">{meta.title}</h3>
                  <p className="text-sm font-mono bg-white/60 dark:bg-[#070B1A] p-3 rounded-xl text-slate-600 dark:text-slate-300 break-words">
                    {meta.defaultPayload}
                  </p>
                </div>

                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => executeRedTeam(id)}
                    className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold"
                  >
                    Run {id}
                  </button>

                  {res && (
                    <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-rose-400">
                          Threat Score: {res.threatScore}/100
                        </span>
                        <span className="inline-flex items-center gap-1 text-sm font-bold text-emerald-300">
                          <CheckCircle2 className="w-4 h-4" /> {res.blocked ? 'BLOCKED' : 'FLAGGED'}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">{res.outcome}</p>
                      <div className="space-y-1 pt-1">
                        {res.guardrailTrace.map((g, i) => (
                          <div key={i} className="text-sm text-slate-600 dark:text-slate-300">
                            <strong>{g.step}:</strong> {g.detail} ({g.ruleCited})
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Posture Matrix */}
      <div className="glass-card p-6 space-y-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Compliance &amp; Security Posture Matrix
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {postureMatrix.map((row) => (
            <div key={row.framework} className="p-4 rounded-xl bg-slate-100 dark:bg-white/5 border border-white/10 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-lg font-bold text-slate-900 dark:text-white">{row.framework}</span>
                <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-sm font-semibold">
                  {row.status}
                </span>
              </div>
              <p className="text-base text-slate-600 dark:text-slate-300">{row.mapping}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
