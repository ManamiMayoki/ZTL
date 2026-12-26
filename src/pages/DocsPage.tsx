import React, { useState } from 'react';
import { BookOpen, Copy } from 'lucide-react';
import { useMeridian } from '@/store/MeridianContext';

export const DocsPage: React.FC = () => {
  const { showToast } = useMeridian();
  const [tab, setTab] = useState<'quickstart' | 'specs' | 'api' | 'responsible' | 'deploy'>(
    'quickstart'
  );

  const apiExamples = [
    {
      title: 'GET /api/health',
      cmd: 'curl -s https://YOUR_DEPLOYMENT_URL/api/health',
    },
    {
      title: 'POST /api/analyze',
      cmd: `curl -s -X POST https://YOUR_DEPLOYMENT_URL/api/analyze -H "Content-Type: application/json" -d '{"schoolId":"SCH-01","term":"2027 Term 1"}'`,
    },
    {
      title: 'POST /api/plan',
      cmd: `curl -s -X POST https://YOUR_DEPLOYMENT_URL/api/plan -H "Content-Type: application/json" -d '{"schoolId":"SCH-01","role":"District Officer"}'`,
    },
    {
      title: 'POST /api/copilot (4-Agent Pipeline)',
      cmd: `curl -s -X POST https://YOUR_DEPLOYMENT_URL/api/copilot -H "Content-Type: application/json" -d '{"workflow":"term-gap-audit","schoolId":"SCH-01"}'`,
    },
    {
      title: 'POST /api/security/redteam',
      cmd: `curl -s -X POST https://YOUR_DEPLOYMENT_URL/api/security/redteam -H "Content-Type: application/json" -d '{"attackId":"prompt-override"}'`,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
          <BookOpen className="w-7 h-7 text-cyan-400" />
          Meridian Documentation
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-300 mt-1">
          Quickstart guide, Agent/RAG/Three.js architecture, REST API examples, Responsible AI policy, and deployment guide.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            ['quickstart', 'Quickstart (3-Min Judge Path)'],
            ['specs', 'Agents / RAG / Three.js Specs'],
            ['api', 'REST API & Examples'],
            ['responsible', 'Responsible AI & Data Policy'],
            ['deploy', 'Deployment Guide'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`px-4 py-2.5 rounded-xl text-sm font-semibold ${
              tab === key
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 border border-white/10'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="glass-card p-6 sm:p-8 space-y-4">
        {tab === 'quickstart' && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">3-Minute Judge Click Path</h2>
            <ol className="list-decimal list-inside space-y-2.5 text-base text-slate-700 dark:text-slate-200">
              <li>On <strong>/</strong>: Click a school node in the 3D Skills Constellation and test a school + subject in Instant Quick Test.</li>
              <li>On <strong>/app/skills-graph</strong> (F1): Click any staff or skill node to view the floating card with level, credential status, and gaps.</li>
              <li>On <strong>/app/gap-analysis</strong> (F2) &amp; <strong>/app/planner</strong> (F3): Inspect exact formulas and click <em>Generate plan</em>, then inspect <em>Why this?</em>.</li>
              <li>On <strong>/app/copilot</strong> (F7/F8): Open <em>Rules &amp; Memory Drawer</em>, add <code>Never assign a gap to staff with workload &gt; 24 periods</code>, and run the 4-Agent Copilot to see the enforced rule badge.</li>
              <li>On <strong>/audit</strong> (F9) &amp; <strong>/security</strong> (F10): Click <em>Verify Chain → Tamper Demo → Restore Chain</em>, inspect the 12 AI Eval cases, and run all 3 Red-Team attacks.</li>
            </ol>
          </div>
        )}

        {tab === 'specs' && (
          <div className="space-y-4 text-base text-slate-700 dark:text-slate-200">
            <h2 className="text-2xl font-bold">Agents, RAG &amp; Three.js Specs</h2>
            <p><strong>Agent A (Intake &amp; RAG):</strong> Normalizes CSV/JSON against 40 skills &amp; aliases; retrieves up to 20 rule clauses in &le;5s with transparent keyword+alias scores.</p>
            <p><strong>Agent B (Deterministic Analyst):</strong> Pure functions compute Alignment, Gap, Priority, ROI, and Train/Redeploy/Hire decisions identically on every run.</p>
            <p><strong>Agent C (Ethics &amp; Governance Critic):</strong> Citation lock verifier, regex PII redactor, heuristic parity calculator, and HITL gate (&lt;90% confidence or missing data).</p>
            <p><strong>Agent D (Emitter):</strong> Zod output schema check with single-retry deterministic fallback and SHA-256 hash-chained audit block generation.</p>
            <p><strong>Three.js Scenes:</strong> Lazy-loaded R3F canvases wrapped in <code>WebGLErrorBoundary</code> with `dpr=[1,2]`, `OrbitControls` damping, geometry disposal on unmount, and 2D SVG fallback for reduced-motion/no-WebGL.</p>
          </div>
        )}

        {tab === 'api' && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">REST API Endpoints (`/api/*.ts` with zod validation &amp; rate limiting)</h2>
            {apiExamples.map((ex) => (
              <div key={ex.title} className="p-4 rounded-xl bg-slate-100 dark:bg-[#070B1A] border border-white/10 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-sm font-bold text-cyan-400">{ex.title}</span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(ex.cmd);
                      showToast('Copied API curl command', ex.title, 'success');
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-sm"
                  >
                    <Copy className="w-3.5 h-3.5" /> Copy
                  </button>
                </div>
                <pre className="text-sm font-mono overflow-x-auto text-slate-800 dark:text-slate-200">{ex.cmd}</pre>
              </div>
            ))}
          </div>
        )}

        {tab === 'responsible' && (
          <div className="space-y-4 text-base text-slate-700 dark:text-slate-200">
            <h2 className="text-2xl font-bold">Responsible AI &amp; Data Policy</h2>
            <p><strong>Synthetic-Only Data:</strong> All 12 schools, 180 staff, credentials, and 20 employers are 100% synthetic. No real personal data is stored or transmitted.</p>
            <p><strong>Protected Attributes:</strong> Gender, religion, ethnicity, age, and disability status are never collected or used in any score.</p>
            <p><strong>Known Limits:</strong> Example credential rules must be verified against current NCTB/Ministry circulars; proficiency scores are assessor/self-reported; scores are decision support only ("AI recommends; people decide").</p>
            <p><strong>Retention &amp; Deletion:</strong> Session edits stay in local browser storage under a 30-day policy and can be erased anytime via <em>Delete Session Data</em>.</p>
          </div>
        )}

        {tab === 'deploy' && (
          <div className="space-y-4 text-base text-slate-700 dark:text-slate-200">
            <h2 className="text-2xl font-bold">Deployment Guide</h2>
            <p>1. Install dependencies: <code>npm install</code></p>
            <p>2. Run unit &amp; engine verification tests: <code>npm test</code></p>
            <p>3. Build frontend &amp; verify TypeScript: <code>npm run build</code></p>
            <p>4. Deploy to Vercel production: <code>vercel --prod --yes</code> (uses <code>vercel.json</code> SPA rewrites &amp; security headers).</p>
          </div>
        )}
      </div>
    </div>
  );
};
