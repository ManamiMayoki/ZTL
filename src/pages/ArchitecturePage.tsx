import React, { Suspense, lazy, useState } from 'react';
import { Cpu, GitBranch, Server } from 'lucide-react';
import type { ArchNodeMeta } from '@/components/three/ArchitectureScene';
import {
  WebGLErrorBoundary,
  shouldUseReducedOrFallbackWebGL,
} from '@/components/three/WebGLErrorBoundary';
import { GenericNetworkSvgFallback } from '@/components/three/SvgFallbacks';

const LazyArchitectureScene = lazy(() => import('@/components/three/ArchitectureScene'));

const ARCH_NODES: ArchNodeMeta[] = [
  {
    id: 'client',
    label: '1. Vercel React Client',
    position: [-5.0, 0.2, 0],
    color: '#22D3EE',
    slo: 'P95 TTFB < 120ms • Lazy 3D Canvas • WCAG AA',
    responsibilities:
      'React 18 + Vite SPA with role switcher, localStorage session rules (v2), EN/বাংলা i18n, GSAP timelines, and R3F WebGL scenes.',
  },
  {
    id: 'gateway',
    label: '2. /api Guardrail Gateway',
    position: [-2.5, 1.1, 0.8],
    color: '#6366F1',
    slo: '120 req/min rate limit • zod schema validation',
    responsibilities:
      'Node/TypeScript Vercel serverless functions enforcing input sanitization, CSP/HSTS headers, role permissions, and rate limiting.',
  },
  {
    id: 'orchestrator',
    label: '3. 4-Agent Orchestrator',
    position: [0, -0.3, -0.5],
    color: '#10B981',
    slo: 'Agent A < 5s • Pure deterministic Agent B',
    responsibilities:
      'Coordinates Agent A (Intake/RAG), Agent B (Alignment/Planner), Agent C (Citation Lock, PII Redaction, Fairness Parity), and Agent D (Emitter).',
  },
  {
    id: 'store',
    label: '4. RAG Rule & Data Store',
    position: [2.5, 1.0, 0.6],
    color: '#F59E0B',
    slo: 'Max 20 clauses • 40-skill alias lookup < 15ms',
    responsibilities:
      'Stores synthetic Dhaleshwari cluster entities (12 schools, 180 staff, 40 skills, 30 courses, 14 rule clauses) plus custom session rules.',
  },
  {
    id: 'audit',
    label: '5. SHA-256 Audit Ledger',
    position: [5.0, 0.1, 0],
    color: '#EC4899',
    slo: '100% hash-chain verification • Zero silent mutations',
    responsibilities:
      'Appends tamper-evident SHA-256 blocks for every role switch, AI run, admin edit, plan approval, and red-team probe.',
  },
];

export const ArchitecturePage: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('orchestrator');
  const [useFallback2D] = useState(() => shouldUseReducedOrFallbackWebGL());

  const activeNode = ARCH_NODES.find((n) => n.id === selectedId) ?? ARCH_NODES[0];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
          <Cpu className="w-7 h-7 text-cyan-400" />
          System Architecture (3D Node-and-Pulse Topology)
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-300 mt-1">
          Click any 3D stage below to inspect responsibilities and SLOs. Honest deployment notes included.
        </p>
      </div>

      {/* 3D Diagram + Selected Node Details */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        <div className="xl:col-span-8 glass-card p-3 h-[420px]">
          <WebGLErrorBoundary
            fallback={
              <GenericNetworkSvgFallback
                title="System Architecture Topology"
                nodes={ARCH_NODES.map((n) => ({ id: n.id, label: n.label, color: n.color }))}
                onSelect={setSelectedId}
              />
            }
          >
            {useFallback2D ? (
              <GenericNetworkSvgFallback
                title="System Architecture Topology"
                nodes={ARCH_NODES.map((n) => ({ id: n.id, label: n.label, color: n.color }))}
                onSelect={setSelectedId}
              />
            ) : (
              <Suspense fallback={<div className="p-8 text-center">Loading 3D Architecture...</div>}>
                <LazyArchitectureScene
                  nodes={ARCH_NODES}
                  selectedId={selectedId}
                  onSelectNode={setSelectedId}
                />
              </Suspense>
            )}
          </WebGLErrorBoundary>
        </div>

        <div className="xl:col-span-4 glass-card p-6 border border-cyan-500/30 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <span className="px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-sm font-semibold">
              Selected Stage
            </span>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              {activeNode.label}
            </h2>
            <p className="text-sm font-mono text-cyan-400">{activeNode.slo}</p>
            <p className="text-base text-slate-600 dark:text-slate-300">
              {activeNode.responsibilities}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 pt-3 border-t border-white/10">
            {ARCH_NODES.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => setSelectedId(n.id)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
                  n.id === selectedId
                    ? 'bg-cyan-500 text-slate-950 font-bold'
                    : 'bg-white/5 border border-white/10'
                }`}
              >
                {n.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Honest Deployment vs Production Reference Path */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-card p-6 space-y-3">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <GitBranch className="w-5 h-5 text-emerald-400" />
            Live Demo Deployment (Vercel CLI + GitHub)
          </h2>
          <p className="text-base text-slate-600 dark:text-slate-300">
            Hosted on Vercel with SPA rewrites (`vercel.json`), Node/TypeScript serverless `/api/*` endpoints, synthetic JSON seed data, and browser `localStorage` session persistence (zero external DB credentials required).
          </p>
        </div>

        <div className="glass-card p-6 space-y-3">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Server className="w-5 h-5 text-indigo-400" />
            Reference Production Path (Docker + MongoDB)
          </h2>
          <p className="text-base text-slate-600 dark:text-slate-300">
            For district-wide production persistence, Meridian replaces the synthetic store with containerized Node microservices (Docker) backed by in-country MongoDB clusters, SSO/OIDC authentication, and an external HSM-signed audit log.
          </p>
        </div>
      </div>
    </div>
  );
};
