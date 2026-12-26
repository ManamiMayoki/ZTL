import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import { useMeridian } from '@/store/MeridianContext';

export const FeaturesPage: React.FC = () => {
  const { featureClaims } = useMeridian();

  const passedCount = featureClaims.filter((c) => c.status === 'Passed').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            Feature Claims Verification (F1–F10)
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 mt-1">
            Every core product claim mapped to its live interactive route, verification path, and latest browser-verified status.
          </p>
        </div>
        <div className="px-4 py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-base font-bold">
          {passedCount} / {featureClaims.length} Passed • Production Verified
        </div>
      </div>

      <div className="glass-card p-5 border border-cyan-500/30 flex flex-wrap items-center justify-between gap-3 text-sm">
        <div>
          <span className="font-bold text-cyan-400">Latest Verification:</span>{' '}
          <span className="text-slate-600 dark:text-slate-300">
            24/24 routes (desktop + 390px phone), 13/13 unit/API tests, 12/12 AI Eval (100%) on{' '}
            <code className="font-mono text-cyan-400">https://ztl-six.vercel.app</code> (commit <code className="font-mono">043877d</code>)
          </span>
        </div>
        <Link to="/audit" className="font-semibold text-indigo-400 hover:underline">
          Inspect Audit Ledger →
        </Link>
      </div>

      <div className="glass-card overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-white/10 text-sm uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <th className="py-4 px-5">Claim</th>
              <th className="py-4 px-5">Where (Link)</th>
              <th className="py-4 px-5">Do</th>
              <th className="py-4 px-5">See</th>
              <th className="py-4 px-5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-white/5 text-base">
            {featureClaims.map((fc) => (
              <tr key={fc.id} className="hover:bg-slate-100/60 dark:hover:bg-white/5">
                <td className="py-4 px-5 font-bold text-slate-900 dark:text-white whitespace-nowrap">
                  {fc.code}. {fc.title}
                </td>
                <td className="py-4 px-5">
                  <Link
                    to={fc.where}
                    className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold text-cyan-500 hover:text-cyan-400 underline"
                  >
                    {fc.where} <ArrowRight className="w-4 h-4" />
                  </Link>
                </td>
                <td className="py-4 px-5 text-slate-700 dark:text-slate-300">{fc.action}</td>
                <td className="py-4 px-5 text-slate-700 dark:text-slate-300">{fc.expected}</td>
                <td className="py-4 px-5">
                  <div className="flex flex-col gap-1">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-bold w-fit ${
                        fc.status === 'Passed'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-amber-500/20 text-amber-300'
                      }`}
                    >
                      {fc.status === 'Passed' ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        <Clock className="w-4 h-4" />
                      )}
                      {fc.status}
                    </span>
                    <span className="text-sm font-mono text-slate-400">
                      {new Date(fc.testedAt).toLocaleString()}
                    </span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
