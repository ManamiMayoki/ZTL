import React, { Suspense, lazy, useMemo, useState } from 'react';
import { Database, Download, Globe, Lock } from 'lucide-react';
import { useMeridian } from '@/store/MeridianContext';
import type { GovernanceSettings } from '@/types/domain';
import {
  WebGLErrorBoundary,
  shouldUseReducedOrFallbackWebGL,
} from '@/components/three/WebGLErrorBoundary';
import { GenericNetworkSvgFallback } from '@/components/three/SvgFallbacks';

const LazyResidencyScene = lazy(() => import('@/components/three/ResidencyScene'));

export const DataExplorerPage: React.FC = () => {
  const { rules, staff, skills, auditBlocks, governance, updateGovernance, showToast } =
    useMeridian();

  const [tab, setTab] = useState<'rules' | 'staff' | 'audit' | 'schema'>('rules');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [useFallback2D] = useState(() => shouldUseReducedOrFallbackWebGL());

  const pageSize = 10;

  const filteredData = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (tab === 'rules') {
      return rules.filter(
        (r) =>
          !q ||
          r.code.toLowerCase().includes(q) ||
          r.title.toLowerCase().includes(q) ||
          r.text.toLowerCase().includes(q)
      );
    }
    if (tab === 'staff') {
      return staff.filter(
        (s) =>
          !q ||
          s.id.toLowerCase().includes(q) ||
          s.name.toLowerCase().includes(q) ||
          s.schoolId.toLowerCase().includes(q)
      );
    }
    return auditBlocks.filter(
      (b) =>
        !q ||
        b.action.toLowerCase().includes(q) ||
        b.summary.toLowerCase().includes(q) ||
        b.actor.toLowerCase().includes(q)
    );
  }, [auditBlocks, rules, search, staff, tab]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / pageSize));
  const paged = filteredData.slice((page - 1) * pageSize, page * pageSize);

  const exportDataset = (format: 'json' | 'csv') => {
    let content = '';
    let mime = 'application/json';
    if (format === 'json') {
      content = JSON.stringify({ rules, skills, staffCount: staff.length, staff: staff.slice(0, 50), auditBlocks }, null, 2);
    } else {
      mime = 'text/csv';
      const header = 'id,schoolId,name,role,contract,periodsPerWeek,cpdHoursYear';
      const rows = staff.map(
        (s) => `${s.id},${s.schoolId},"${s.name}","${s.role}",${s.contract},${s.periodsPerWeek},${s.cpdHoursYear}`
      );
      content = [header, ...rows].join('\n');
    }
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `meridian-datastore.${format}`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${format.toUpperCase()}`, `Saved meridian-datastore.${format}`, 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
            <Database className="w-7 h-7 text-cyan-400" />
            Data Store &amp; Sovereign Residency Topology
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 mt-1">
            Explore the synthetic rule corpus, 180-staff store, audit memory, schemas, and 3D data-residency enclave controls.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => exportDataset('json')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold"
          >
            <Download className="w-4 h-4" /> Export JSON
          </button>
          <button
            type="button"
            onClick={() => exportDataset('csv')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-semibold"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
        </div>
      </div>

      {/* 3D Data Residency Nodes + Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 glass-card p-3 h-[340px]">
          <WebGLErrorBoundary
            fallback={
              <GenericNetworkSvgFallback
                title="Data Residency Topology"
                nodes={[
                  { id: 'bd', label: 'Bangladesh Region', color: '#10B981' },
                  { id: 'dst', label: 'District Store', color: '#22D3EE' },
                  { id: 'zdr', label: 'Zero-Retention LLM', color: '#6366F1' },
                ]}
              />
            }
          >
            {useFallback2D ? (
              <GenericNetworkSvgFallback
                title="Data Residency Topology"
                nodes={[
                  { id: 'bd', label: 'Bangladesh Region', color: '#10B981' },
                  { id: 'dst', label: 'District Store', color: '#22D3EE' },
                  { id: 'zdr', label: 'Zero-Retention LLM', color: '#6366F1' },
                ]}
              />
            ) : (
              <Suspense fallback={<div className="p-8 text-center">Loading 3D Residency Nodes...</div>}>
                <LazyResidencyScene
                  residency={governance.dataResidency}
                  zeroDataRetention={governance.zeroDataRetention}
                />
              </Suspense>
            )}
          </WebGLErrorBoundary>
        </div>

        <div className="lg:col-span-5 glass-card p-6 space-y-5 flex flex-col justify-center">
          <div>
            <label htmlFor="residency-select" className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white mb-2">
              <Globe className="w-5 h-5 text-cyan-400" />
              Data Residency Jurisdiction
            </label>
            <select
              id="residency-select"
              value={governance.dataResidency}
              onChange={(e) =>
                updateGovernance({
                  dataResidency: e.target.value as GovernanceSettings['dataResidency'],
                })
              }
              className="w-full px-4 py-3 rounded-xl bg-slate-100 dark:bg-[#070B1A] border border-slate-300 dark:border-white/15 text-base"
            >
              <option value="bd-dhaka-local">Bangladesh Region (Dhaka Cluster Node)</option>
              <option value="bd-national-cloud">District Store (National Education Cloud)</option>
              <option value="sovereign-enclave">Sovereign Air-Gapped Enclave</option>
            </select>
          </div>

          <div className="p-4 rounded-xl bg-slate-100 dark:bg-white/5 border border-white/10 flex items-center justify-between gap-4">
            <div>
              <p className="text-base font-bold flex items-center gap-2">
                <Lock className="w-4 h-4 text-emerald-400" /> Zero-Data-Retention (ZDR)
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Prompts &amp; staff slices never retained by inference hosts; 30-day synthetic local retention policy.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={governance.zeroDataRetention}
              onClick={() => updateGovernance({ zeroDataRetention: !governance.zeroDataRetention })}
              className={`px-4 py-2 rounded-xl text-sm font-bold ${
                governance.zeroDataRetention ? 'bg-emerald-600 text-white' : 'bg-amber-600 text-white'
              }`}
            >
              {governance.zeroDataRetention ? 'ZDR ON' : 'ZDR OFF'}
            </button>
          </div>
        </div>
      </div>

      {/* Store Explorer */}
      <div className="glass-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['rules', `Rule Corpus (${rules.length})`],
                ['staff', `Staff / Skill Store (${staff.length})`],
                ['audit', `Audit Memory (${auditBlocks.length})`],
                ['schema', 'Schema Viewer'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setTab(key);
                  setPage(1);
                }}
                className={`px-4 py-2 rounded-xl text-sm font-semibold ${
                  tab === key
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {tab !== 'schema' && (
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search records..."
              className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-[#070B1A] border border-slate-300 dark:border-white/15 text-base"
            />
          )}
        </div>

        {tab === 'schema' ? (
          <pre className="p-5 rounded-xl bg-slate-100 dark:bg-[#070B1A] text-sm font-mono overflow-x-auto text-slate-800 dark:text-cyan-200">
{`School(id, name, type, group, students, location, headTeacher, lat, lng)
Staff(id, schoolId, name, role, contract, tenureBand, periodsPerWeek, maxPeriods, credentials[], skills{skillId: level | null})
Skill(id, name, aliases[], category, description)
ClassNeed(id, schoolId, schoolGroup, subject, grade, skillId, requiredLevel, weight, termStart, urgency)
Course(id, title, provider, skillId, hours, costBDT, seatsLeft, schedule, periodSlot, mode)
Rule(id, code, title, text, category, status, versionDate, isCustom?)
AuditBlock(index, timestamp, actor, role, action, category, summary, details, prevHash, hash)`}
          </pre>
        ) : (
          <>
            <div className="space-y-2">
              {paged.map((row: any, idx: number) => (
                <div key={idx} className="p-4 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10">
                  {tab === 'rules' && (
                    <>
                      <p className="font-mono text-sm font-bold text-cyan-400">
                        {row.code} — {row.title} ({row.category})
                      </p>
                      <p className="text-base mt-1">{row.text}</p>
                    </>
                  )}
                  {tab === 'staff' && (
                    <div className="flex flex-wrap justify-between gap-2">
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">
                          {row.id} — {row.name} ({row.schoolId})
                        </p>
                        <p className="text-sm text-slate-400">
                          {row.role} • {row.contract} • {row.periodsPerWeek}/{row.maxPeriods}p
                        </p>
                      </div>
                      <span className="font-mono text-sm text-cyan-400">
                        {Object.keys(row.skills).length} assessed skills
                      </span>
                    </div>
                  )}
                  {tab === 'audit' && (
                    <div>
                      <p className="font-mono text-sm font-bold text-indigo-400">
                        Block #{row.index} • {row.action} • {row.hash.slice(0, 18)}...
                      </p>
                      <p className="text-base mt-1">{row.summary}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-sm text-slate-400">
                Page {page} of {totalPages} ({filteredData.length} items)
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 rounded-lg border border-white/15 text-sm disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3 py-1.5 rounded-lg border border-white/15 text-sm disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
