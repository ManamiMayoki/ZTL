import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ArrowRight, X, Sparkles } from 'lucide-react';
import { useMeridian } from '@/store/MeridianContext';

interface CommandItem {
  label: string;
  route: string;
  group: string;
  keywords: string;
}

const COMMAND_ITEMS: CommandItem[] = [
  { label: 'Landing & Skills Constellation (3D)', route: '/', group: 'Overview', keywords: 'home hero constellation' },
  { label: 'Workspace Command Hub', route: '/app', group: 'Workspace', keywords: 'app dashboard' },
  { label: 'F1: 3D Skills Graph', route: '/app/skills-graph', group: 'Features', keywords: 'graph 3d nodes' },
  { label: 'F2: Gap Analysis & Formulas', route: '/app/gap-analysis', group: 'Features', keywords: 'gap score weight' },
  { label: 'F3: Train / Redeploy / Hire Planner', route: '/app/planner', group: 'Features', keywords: 'planner roi cost' },
  { label: 'F4: PD Course Matcher', route: '/app/training', group: 'Features', keywords: 'courses training conflicts' },
  { label: 'F5: Hiring Brief Generator', route: '/app/hiring', group: 'Features', keywords: 'hire markdown printable' },
  { label: 'F6: Career Pathway Alignment', route: '/app/pathways', group: 'Features', keywords: 'career employers readiness' },
  { label: 'F7 & F8: 4-Agent AI Copilot + Rules Drawer', route: '/app/copilot', group: 'Features', keywords: 'copilot agents rag rules' },
  { label: 'F9: Hash-Chained Audit Ledger & AI Eval', route: '/audit', group: 'Governance', keywords: 'audit sha256 tamper eval' },
  { label: 'F10: Security & Red-Team Simulator', route: '/security', group: 'Governance', keywords: 'security attack owasp' },
  { label: 'Demo User: Farzana Akter (Head Teacher)', route: '/demo-user', group: 'Personas', keywords: 'greenfield farzana hr' },
  { label: 'Demo Admin: Imran Hossain (District Officer)', route: '/demo-admin', group: 'Personas', keywords: 'imran cluster shock' },
  { label: 'Admin: Agent Prompts & Guardrails', route: '/admin', group: 'Governance', keywords: 'admin prompt temperature' },
  { label: 'Data Store & 3D Residency Nodes', route: '/data', group: 'Platform', keywords: 'data csv json residency' },
  { label: '3D System Architecture', route: '/architecture', group: 'Platform', keywords: 'architecture 3d api' },
  { label: 'Feature Claims Matrix (F1–F10)', route: '/features', group: 'Platform', keywords: 'features passed status' },
  { label: '8-Slide Judge Walkthrough', route: '/presentation', group: 'Story', keywords: 'presentation slides timer' },
  { label: 'Investor & Business Pitch Deck', route: '/pitchdeck', group: 'Story', keywords: 'pitch business 100m' },
  { label: 'Launch & Go-to-Market Plan', route: '/launch', group: 'Story', keywords: 'launch marketing 100 customers' },
  { label: 'Documentation & REST API Reference', route: '/docs', group: 'Reference', keywords: 'docs api quickstart' },
  { label: 'Master Prompt & Word Count', route: '/prompt', group: 'Reference', keywords: 'prompt copy' },
];

export const CommandPalette: React.FC = () => {
  const { commandPaletteOpen, setCommandPaletteOpen, setRole, resetDemoData } = useMeridian();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COMMAND_ITEMS;
    return COMMAND_ITEMS.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.route.toLowerCase().includes(q) ||
        c.keywords.toLowerCase().includes(q)
    );
  }, [query]);

  if (!commandPaletteOpen) return null;

  const go = (route: string) => {
    setCommandPaletteOpen(false);
    setQuery('');
    navigate(route);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-slate-950/70 backdrop-blur-sm"
      onClick={() => setCommandPaletteOpen(false)}
    >
      <div
        className="w-full max-w-2xl glass-card p-6 border border-indigo-500/30 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 pb-4 border-b border-slate-200 dark:border-white/10">
          <Search className="w-5 h-5 text-cyan-400 shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to route, feature F1–F10, persona, or action..."
            className="w-full bg-transparent text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setCommandPaletteOpen(false)}
            aria-label="Close command palette"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setRole('School HR Lead');
              go('/demo-user');
            }}
            className="px-3 py-1.5 rounded-lg text-sm font-medium bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 hover:bg-indigo-500/30"
          >
            Switch: Demo School HR Lead
          </button>
          <button
            type="button"
            onClick={() => {
              setRole('District Officer');
              go('/demo-admin');
            }}
            className="px-3 py-1.5 rounded-lg text-sm font-medium bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-500/30"
          >
            Switch: Demo District Officer
          </button>
          <button
            type="button"
            onClick={() => {
              resetDemoData();
              setCommandPaletteOpen(false);
            }}
            className="px-3 py-1.5 rounded-lg text-sm font-medium bg-slate-800 text-slate-200 border border-white/10 hover:bg-slate-700"
          >
            Reset Demo Data
          </button>
        </div>

        <div className="mt-4 max-h-80 overflow-y-auto divide-y divide-slate-200/70 dark:divide-white/5">
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-base text-slate-400">No matching routes or actions.</p>
          ) : (
            filtered.map((item) => (
              <button
                key={item.route}
                type="button"
                onClick={() => go(item.route)}
                className="w-full py-3 px-3 flex items-center justify-between text-left hover:bg-indigo-500/10 rounded-xl transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Sparkles className="w-4 h-4 text-indigo-400 shrink-0" />
                  <div>
                    <p className="text-base font-medium text-slate-900 dark:text-slate-100">
                      {item.label}
                    </p>
                    <p className="text-sm text-slate-500 dark:text-slate-400 font-mono">
                      {item.route}
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
