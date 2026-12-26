import React, { Suspense, lazy, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, ShieldAlert, User, Sparkles } from 'lucide-react';
import { useMeridian } from '@/store/MeridianContext';
import { analyzeGaps, getPrimaryCredentialStatus } from '@/engine/alignment';
import {
  WebGLErrorBoundary,
  shouldUseReducedOrFallbackWebGL,
} from '@/components/three/WebGLErrorBoundary';
import { GenericNetworkSvgFallback } from '@/components/three/SvgFallbacks';
import type { GraphEdge3D, GraphNode3D } from '@/components/three/SkillsGraphScene';

const LazySkillsGraphScene = lazy(() => import('@/components/three/SkillsGraphScene'));

export const SkillsGraphPage: React.FC = () => {
  const { schools, staff, skills, classNeeds, courses, rules, governance } = useMeridian();
  const [schoolId, setSchoolId] = useState<string>('SCH-01');
  const [selectedNodeId, setSelectedNodeId] = useState<string>('STF-007');
  const [useFallback2D] = useState<boolean>(() => shouldUseReducedOrFallbackWebGL());

  const { nodes, edges, schoolStaff, schoolSkills } = useMemo(() => {
    const filteredStaff = staff.filter((s) => s.schoolId === schoolId).slice(0, 12);
    const schoolNeeds = classNeeds.filter((n) => n.schoolId === schoolId);
    const needSkillIds = new Set(schoolNeeds.map((n) => n.skillId));
    const filteredSkills = skills.filter(
      (sk) => needSkillIds.has(sk.id) || filteredStaff.some((st) => st.skills[sk.id] !== undefined)
    ).slice(0, 10);

    const gNodes: GraphNode3D[] = [];
    const gEdges: GraphEdge3D[] = [];
    const posMap = new Map<string, [number, number, number]>();

    filteredStaff.forEach((st, idx) => {
      const angle = (idx / Math.max(1, filteredStaff.length)) * Math.PI * 2;
      const pos: [number, number, number] = [
        Math.cos(angle) * 4.8,
        1.2 + Math.sin(idx * 1.3) * 0.9,
        Math.sin(angle) * 4.8,
      ];
      posMap.set(st.id, pos);
      const cred = getPrimaryCredentialStatus(st);
      const color =
        cred === 'forged' || cred === 'expired'
          ? '#EF4444'
          : cred !== 'valid' || st.outOfField
          ? '#F59E0B'
          : '#22D3EE';

      gNodes.push({
        id: st.id,
        kind: 'staff',
        label: `${st.id} ${st.name.split(' ')[0]}`,
        subtitle: st.role,
        color,
        position: pos,
        hasAlert: cred !== 'valid' || st.outOfField,
      });
    });

    filteredSkills.forEach((sk, idx) => {
      const angle = (idx / Math.max(1, filteredSkills.length)) * Math.PI * 2 + 0.3;
      const pos: [number, number, number] = [
        Math.cos(angle) * 2.1,
        -1.3 + Math.cos(idx) * 0.6,
        Math.sin(angle) * 2.1,
      ];
      posMap.set(sk.id, pos);
      gNodes.push({
        id: sk.id,
        kind: 'skill',
        label: sk.name.split('&')[0].trim(),
        subtitle: sk.category,
        color: '#6366F1',
        position: pos,
      });
    });

    for (const st of filteredStaff) {
      const pA = posMap.get(st.id);
      if (!pA) continue;
      for (const sk of filteredSkills) {
        const lvl = st.skills[sk.id];
        if (lvl !== undefined) {
          const pB = posMap.get(sk.id);
          if (pB) {
            gEdges.push({
              from: pA,
              to: pB,
              color: lvl === null ? '#F59E0B' : lvl >= 4 ? '#10B981' : '#6366F1',
            });
          }
        }
      }
    }

    return { nodes: gNodes, edges: gEdges, schoolStaff: filteredStaff, schoolSkills: filteredSkills };
  }, [classNeeds, schoolId, skills, staff]);

  const schoolGaps = useMemo(
    () => analyzeGaps({ schools, staff, skills, classNeeds, courses, rules, governance }, schoolId),
    [classNeeds, courses, governance, rules, schoolId, schools, skills, staff]
  );

  const selectedStaff = useMemo(
    () => staff.find((s) => s.id === selectedNodeId) ?? null,
    [selectedNodeId, staff]
  );
  const selectedSkill = useMemo(
    () => skills.find((sk) => sk.id === selectedNodeId) ?? null,
    [selectedNodeId, skills]
  );

  const selectedStaffGaps = useMemo(
    () => (selectedStaff ? schoolGaps.filter((g) => g.staffId === selectedStaff.id) : []),
    [schoolGaps, selectedStaff]
  );
  const selectedSkillGaps = useMemo(
    () => (selectedSkill ? schoolGaps.filter((g) => g.skillId === selectedSkill.id) : []),
    [schoolGaps, selectedSkill]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            F1. Interactive 3D Skills Graph
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 mt-1">
            Click any staff sphere or skill octahedron in the 3D graph to inspect proficiency, credential status, and active gaps.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <label htmlFor="graph-school-select" className="text-sm font-semibold text-slate-500 dark:text-slate-300">
            School:
          </label>
          <select
            id="graph-school-select"
            value={schoolId}
            onChange={(e) => {
              const nextSchool = e.target.value;
              setSchoolId(nextSchool);
              const firstStaff = staff.find((s) => s.schoolId === nextSchool);
              if (firstStaff) setSelectedNodeId(firstStaff.id);
            }}
            className="w-full sm:w-auto max-w-full px-4 py-2.5 rounded-xl bg-white dark:bg-[#0E1530] border border-slate-300 dark:border-white/15 text-base font-medium"
          >
            {schools.map((sc) => (
              <option key={sc.id} value={sc.id}>
                {sc.id} — {sc.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main 3D Canvas + Floating Inspector Card */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        <div className="xl:col-span-8 glass-card p-3 h-[460px] sm:h-[520px] relative overflow-hidden">
          <div className="absolute top-4 left-4 z-10 flex flex-wrap gap-2 pointer-events-none">
            <span className="px-3 py-1 rounded-full bg-[#070B1A]/90 border border-white/15 text-sm text-cyan-300 font-medium">
              Spheres: Staff • Octahedrons: Skills • Orbit &amp; Click Nodes
            </span>
          </div>

          <WebGLErrorBoundary
            fallback={
              <GenericNetworkSvgFallback
                title="3D Skills Graph"
                nodes={nodes}
                onSelect={(id) => setSelectedNodeId(id)}
              />
            }
          >
            {useFallback2D ? (
              <GenericNetworkSvgFallback
                title="3D Skills Graph"
                nodes={nodes}
                onSelect={(id) => setSelectedNodeId(id)}
              />
            ) : (
              <Suspense
                fallback={
                  <GenericNetworkSvgFallback
                    title="Loading 3D Skills Graph"
                    nodes={nodes}
                    onSelect={(id) => setSelectedNodeId(id)}
                  />
                }
              >
                <LazySkillsGraphScene
                  nodes={nodes}
                  edges={edges}
                  selectedId={selectedNodeId}
                  onSelectNode={(n) => setSelectedNodeId(n.id)}
                />
              </Suspense>
            )}
          </WebGLErrorBoundary>
        </div>

        {/* Floating Inspector Card */}
        <div className="xl:col-span-4 glass-card p-6 border border-cyan-500/30 flex flex-col justify-between gap-4">
          {selectedStaff ? (
            <div className="space-y-4" data-testid="graph-floating-card">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-cyan-500/15 text-cyan-400 text-sm font-mono font-semibold">
                    <User className="w-4 h-4" /> {selectedStaff.id}
                  </span>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
                    {selectedStaff.name}
                  </h2>
                  <p className="text-base text-slate-600 dark:text-slate-300">
                    {selectedStaff.role} • {selectedStaff.contract} ({selectedStaff.periodsPerWeek}/{selectedStaff.maxPeriods} periods)
                  </p>
                </div>
              </div>

              {/* Credential Status */}
              {(() => {
                const status = getPrimaryCredentialStatus(selectedStaff);
                const bad = status === 'forged' || status === 'expired';
                const warn = status.startsWith('expiring');
                return (
                  <div
                    className={`p-4 rounded-xl border ${
                      bad
                        ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                        : warn
                        ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                        : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-semibold text-base">
                      {bad ? (
                        <ShieldAlert className="w-5 h-5" />
                      ) : warn ? (
                        <AlertTriangle className="w-5 h-5" />
                      ) : (
                        <CheckCircle2 className="w-5 h-5" />
                      )}
                      <span>Credential Status: {status.toUpperCase()}</span>
                    </div>
                    <p className="text-sm mt-1">
                      {selectedStaff.credentials[0]?.name} (Expires: {selectedStaff.credentials[0]?.expiresAt})
                    </p>
                  </div>
                );
              })()}

              {/* Skill Levels */}
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  Verified Skill Levels (0–5)
                </h3>
                <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                  {Object.entries(selectedStaff.skills).map(([skId, lvl]) => {
                    const sk = skills.find((s) => s.id === skId);
                    return (
                      <div key={skId} className="flex items-center justify-between text-base bg-slate-100 dark:bg-white/5 px-3 py-2 rounded-lg">
                        <span className="truncate mr-2">{sk?.name ?? skId}</span>
                        {lvl === null ? (
                          <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-sm font-semibold">
                            Needs data
                          </span>
                        ) : (
                          <span className="font-mono font-bold text-cyan-400">{lvl}/5</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Gaps */}
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  Assigned Class Gaps ({selectedStaffGaps.length})
                </h3>
                {selectedStaffGaps.length === 0 ? (
                  <p className="text-base text-emerald-400">No unresolved class gaps on assigned schedule.</p>
                ) : (
                  <div className="space-y-2">
                    {selectedStaffGaps.map((g) => (
                      <div key={g.gapId} className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30">
                        <p className="text-base font-semibold text-amber-300">
                          {g.subject}: Level {g.currentLevel} vs Required {g.requiredLevel}
                        </p>
                        <p className="text-sm text-slate-300">
                          Gap score: {g.gapScore} (weight {g.weight}) • Priority {g.priority}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : selectedSkill ? (
            <div className="space-y-4" data-testid="graph-floating-card">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 text-sm font-mono font-semibold">
                <Sparkles className="w-4 h-4" /> {selectedSkill.id}
              </span>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                {selectedSkill.name}
              </h2>
              <p className="text-base text-slate-600 dark:text-slate-300">
                {selectedSkill.description}
              </p>
              <div>
                <p className="text-sm font-semibold text-slate-400 mb-1.5">Alias Table Matches:</p>
                <div className="flex flex-wrap gap-2">
                  {selectedSkill.aliases.map((al) => (
                    <span key={al} className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-sm">
                      {al}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-400 mb-1.5">
                  School Gaps Involving This Skill ({selectedSkillGaps.length}):
                </p>
                {selectedSkillGaps.length === 0 ? (
                  <p className="text-base text-emerald-400">Covered cleanly in {schoolId}.</p>
                ) : (
                  selectedSkillGaps.map((g) => (
                    <div key={g.gapId} className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 mt-2">
                      <p className="text-base font-semibold text-rose-300">
                        {g.staffName} — Current {g.currentLevel} / Req {g.requiredLevel}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Quick Node Picker Pills (accessible & keyboard-friendly mirror of 3D nodes) */}
      <div className="glass-card p-6 space-y-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Node Directory (Click to focus node &amp; inspect)
        </h2>
        <div className="flex flex-wrap gap-2">
          {schoolStaff.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setSelectedNodeId(st.id)}
              className={`max-w-full truncate px-3 py-1.5 rounded-xl text-sm font-medium border transition-colors ${
                selectedNodeId === st.id
                  ? 'bg-cyan-500 text-slate-950 border-cyan-300 font-semibold'
                  : 'bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/10 hover:border-cyan-400/50'
              }`}
            >
              {st.id}: {st.name}
            </button>
          ))}
          {schoolSkills.map((sk) => (
            <button
              key={sk.id}
              type="button"
              onClick={() => setSelectedNodeId(sk.id)}
              className={`max-w-full truncate px-3 py-1.5 rounded-xl text-sm font-medium border transition-colors ${
                selectedNodeId === sk.id
                  ? 'bg-indigo-600 text-white border-indigo-400 font-semibold'
                  : 'bg-indigo-500/10 border-indigo-500/20 text-indigo-700 dark:text-indigo-300 hover:border-indigo-400'
              }`}
            >
              {sk.id}: {sk.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
