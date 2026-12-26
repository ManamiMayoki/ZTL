import React, { useMemo, useState } from 'react';
import {
  AlertOctagon,
  CheckCircle2,
  Download,
  FlaskConical,
  RotateCcw,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { useMeridian } from '@/store/MeridianContext';
import { runAiEvaluationSuite } from '@/engine/evaluation';

export const AuditPage: React.FC = () => {
  const {
    auditBlocks,
    tamperActive,
    tamperedIndex,
    lastChainVerification,
    verifyChainNow,
    triggerTamperDemo,
    restoreTamperChain,
    showToast,
  } = useMeridian();

  const [evalReport, setEvalReport] = useState(() => runAiEvaluationSuite());

  const recentFirstBlocks = useMemo(() => [...auditBlocks].reverse(), [auditBlocks]);
  const verificationBlock = useMemo(
    () => auditBlocks.find((b) => b.action === 'DEPLOYMENT_VERIFICATION_RECORDED'),
    [auditBlocks]
  );

  const exportAudit = (format: 'json' | 'csv') => {
    let content = '';
    let mime = 'application/json';
    if (format === 'json') {
      content = JSON.stringify(auditBlocks, null, 2);
    } else {
      mime = 'text/csv';
      const header = 'index,timestamp,actor,role,action,category,summary,prevHash,hash';
      const rows = auditBlocks.map(
        (b) =>
          `${b.index},"${b.timestamp}","${b.actor}","${b.role}",${b.action},${b.category},"${b.summary.replace(/"/g, '""')}",${b.prevHash},${b.hash}`
      );
      content = [header, ...rows].join('\n');
    }
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `meridian-audit-chain.${format}`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Audit Chain Exported (${format.toUpperCase()})`, `${auditBlocks.length} blocks saved.`, 'success');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
            <ShieldCheck className="w-7 h-7 text-cyan-400" />
            F9. Hash-Chained Audit Ledger &amp; AI Evaluation
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 mt-1">
            Cryptographic SHA-256 chain (45 pre-chained blocks + live events), tamper demo, and 12 automated AI evaluation checks.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => exportAudit('csv')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 dark:border-white/15 text-sm font-semibold hover:bg-white/10"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <button
            type="button"
            onClick={() => exportAudit('json')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 dark:border-white/15 text-sm font-semibold hover:bg-white/10"
          >
            <Download className="w-4 h-4" /> Export JSON
          </button>
        </div>
      </div>

      {/* F9 Chain Verification & Tamper Demo Controls */}
      <div
        className={`glass-card p-6 border ${
          lastChainVerification.valid ? 'border-emerald-500/40' : 'border-rose-500/60 bg-rose-950/20'
        } space-y-4`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {lastChainVerification.valid ? (
              <CheckCircle2 className="w-8 h-8 text-emerald-400 shrink-0" />
            ) : (
              <AlertOctagon className="w-8 h-8 text-rose-400 shrink-0" />
            )}
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {lastChainVerification.valid
                  ? `Chain Verified: All ${lastChainVerification.checkedCount} SHA-256 Blocks Intact`
                  : `TAMPER DETECTED at Block #${lastChainVerification.brokenIndex}`}
              </h2>
              <p className="text-base text-slate-600 dark:text-slate-300">
                {lastChainVerification.valid
                  ? 'Every block hash matches SHA-256(canonicalPayload) and links cleanly to prevHash.'
                  : lastChainVerification.reason}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={verifyChainNow}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold"
            >
              <ShieldCheck className="w-4 h-4" /> Verify Chain
            </button>
            <button
              type="button"
              onClick={triggerTamperDemo}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold"
            >
              <Wrench className="w-4 h-4" /> Tamper Demo
            </button>
            {tamperActive && (
              <button
                type="button"
                onClick={restoreTamperChain}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-semibold"
              >
                <RotateCcw className="w-4 h-4" /> Restore Chain
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Production Verification Audit Record */}
      {verificationBlock && (
        <div className="glass-card p-6 border border-cyan-500/30 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 text-sm font-bold">
              Deployment Verification Audit Block #{verificationBlock.index}
            </span>
            <span className="font-mono text-sm text-slate-400">
              SHA-256: {verificationBlock.hash.slice(0, 24)}...
            </span>
          </div>
          <p className="text-base text-slate-900 dark:text-white font-semibold">
            {verificationBlock.summary}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2 text-sm font-mono text-slate-600 dark:text-slate-300">
            <div>Routes: {String(verificationBlock.details.routeStatus)}</div>
            <div>Features: {String(verificationBlock.details.featureClaimsStatus)}</div>
            <div>AI Eval: {String(verificationBlock.details.evaluationPassRate)}</div>
            <div>Commit: {String(verificationBlock.details.commitSha)}</div>
            <div>Test Time: {String(verificationBlock.details.testTime)}</div>
            <div>URL: {String(verificationBlock.details.deploymentUrl)}</div>
          </div>
        </div>
      )}

      {/* AI Evaluation (12 Labelled Test Cases) */}
      <div className="glass-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FlaskConical className="w-6 h-6 text-indigo-400" />
              AI Evaluation ({evalReport.passedCount}/{evalReport.totalCount} Passed • {evalReport.passRate}%)
            </h2>
            <p className="text-base text-slate-600 dark:text-slate-300">
              Total evaluation runtime: <strong>{evalReport.totalDurationMs} ms</strong> • Executed{' '}
              {new Date(evalReport.executedAt).toLocaleString()}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              const next = runAiEvaluationSuite();
              setEvalReport(next);
              showToast(
                `AI Eval Completed (${next.passRate}%)`,
                `${next.passedCount}/${next.totalCount} passed in ${next.totalDurationMs}ms`,
                'success'
              );
            }}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold"
          >
            Re-run 12 Eval Cases
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {evalReport.cases.map((tc) => (
            <div
              key={tc.id}
              className={`p-4 rounded-xl border ${
                tc.passed
                  ? 'bg-emerald-500/10 border-emerald-500/30'
                  : 'bg-rose-500/10 border-rose-500/30'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-sm font-bold text-cyan-400">
                  {tc.id} • {tc.category}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-sm font-bold ${
                    tc.passed ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                  }`}
                >
                  {tc.passed ? 'PASS' : 'FAIL'} ({tc.durationMs}ms)
                </span>
              </div>
              <p className="text-base font-bold text-slate-900 dark:text-white mt-1.5">{tc.name}</p>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{tc.detail}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Audit Block List */}
      <div className="glass-card p-6 space-y-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Immutable Audit Blocks ({auditBlocks.length} total)
        </h2>

        <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
          {recentFirstBlocks.map((block) => {
            const status = lastChainVerification.blockStatuses.find(
              (s) => s.index === block.index
            );
            const broken = status ? !status.valid : block.index === tamperedIndex;
            return (
              <div
                key={`${block.index}-${block.hash}`}
                className={`p-4 rounded-xl border ${
                  broken
                    ? 'bg-rose-500/15 border-rose-500 text-rose-200'
                    : 'bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/10'
                } space-y-1.5`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-bold text-cyan-400">
                      Block #{block.index}
                    </span>
                    <span className="px-2.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-sm font-semibold">
                      {block.action}
                    </span>
                    <span className="text-sm text-slate-400">
                      {block.actor} ({block.role})
                    </span>
                  </div>
                  <span className="text-sm font-mono text-slate-400">
                    {new Date(block.timestamp).toLocaleString()}
                  </span>
                </div>
                <p className="text-base text-slate-800 dark:text-slate-100">{block.summary}</p>
                <p className="text-sm font-mono text-slate-500 dark:text-slate-400 break-all">
                  prev: {block.prevHash.slice(0, 20)}... → hash: {block.hash.slice(0, 28)}...
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
