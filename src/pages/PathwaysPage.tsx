import React, { useMemo, useState } from 'react';
import { Building2, CheckCircle2, Compass, MapPin, XCircle } from 'lucide-react';
import { useMeridian } from '@/store/MeridianContext';
import { computePathwayReadiness } from '@/engine/alignment';

export const PathwaysPage: React.FC = () => {
  const { pathways, staff, skills, employers, schools } = useMeridian();
  const [selectedPathwayId, setSelectedPathwayId] = useState<string>(pathways[0].id);
  const [schoolFilter, setSchoolFilter] = useState<string>('ALL');

  const readinessList = useMemo(
    () =>
      computePathwayReadiness(
        pathways,
        staff,
        skills,
        schoolFilter === 'ALL' ? undefined : schoolFilter
      ),
    [pathways, schoolFilter, skills, staff]
  );

  const selectedPathway = useMemo(
    () => pathways.find((p) => p.id === selectedPathwayId) ?? pathways[0],
    [pathways, selectedPathwayId]
  );

  const selectedReadiness = useMemo(
    () => readinessList.find((r) => r.pathwayId === selectedPathway.id) ?? readinessList[0],
    [readinessList, selectedPathway.id]
  );

  const linkedEmployers = useMemo(
    () => employers.filter((e) => e.pathwayId === selectedPathway.id),
    [employers, selectedPathway.id]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            F6. Career Pathway Alignment
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 mt-1">
            Map 6 Dhaka-aligned student career pathways to verified school teacher skills and local employer demand.
          </p>
        </div>

        <select
          aria-label="Filter pathway readiness by school"
          value={schoolFilter}
          onChange={(e) => setSchoolFilter(e.target.value)}
          className="px-4 py-2.5 rounded-xl bg-white dark:bg-[#0E1530] border border-slate-300 dark:border-white/15 text-base"
        >
          <option value="ALL">Cluster-Wide (All 12 Schools)</option>
          {schools.map((s) => (
            <option key={s.id} value={s.id}>
              {s.id} — {s.name}
            </option>
          ))}
        </select>
      </div>

      {/* 6 Pathway Selector Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {pathways.map((pw) => {
          const stat = readinessList.find((r) => r.pathwayId === pw.id);
          const active = pw.id === selectedPathway.id;
          return (
            <button
              key={pw.id}
              type="button"
              onClick={() => setSelectedPathwayId(pw.id)}
              className={`text-left glass-card p-5 transition-all border ${
                active
                  ? 'border-cyan-400 ring-2 ring-cyan-400/30'
                  : 'border-white/10 hover:border-indigo-400/50'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-mono text-indigo-400 font-semibold">{pw.id}</span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-sm font-bold ${
                    (stat?.readinessScore ?? 0) >= 80
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : (stat?.readinessScore ?? 0) >= 50
                      ? 'bg-amber-500/20 text-amber-300'
                      : 'bg-rose-500/20 text-rose-300'
                  }`}
                >
                  {stat?.readinessScore ?? 0}% Ready
                </span>
              </div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mt-2">{pw.name}</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                {pw.sector} • {pw.studentEnrollmentShare}% student track share
              </p>
            </button>
          );
        })}
      </div>

      {/* Detailed Selected Pathway */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 glass-card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-cyan-400 text-sm font-semibold">
                <Compass className="w-4 h-4" />
                <span>{selectedPathway.sector}</span>
              </div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
                {selectedPathway.name}
              </h2>
            </div>
            <div className="text-right">
              <p className="text-sm text-slate-400">Pathway Readiness</p>
              <p className="text-4xl font-extrabold text-cyan-400">
                {selectedReadiness.readinessScore}%
              </p>
            </div>
          </div>

          <p className="text-base text-slate-600 dark:text-slate-300">
            {selectedPathway.description}
          </p>

          <p className="text-sm font-mono bg-slate-100 dark:bg-white/5 p-3 rounded-xl">
            Readiness = coveredSkills ({selectedReadiness.coveredCount}) / requiredSkills (
            {selectedReadiness.totalRequired}) = {selectedReadiness.readinessScore}%
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <h3 className="text-base font-bold text-emerald-400 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5" /> Covered Skills ({selectedReadiness.coveredSkills.length})
              </h3>
              {selectedReadiness.coveredSkills.length === 0 ? (
                <p className="text-sm text-slate-400">None covered at required level in current filter.</p>
              ) : (
                selectedReadiness.coveredSkills.map((sk) => (
                  <div key={sk.skillId} className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                    <p className="text-base font-semibold text-slate-900 dark:text-white">{sk.skillName}</p>
                    <p className="text-sm text-emerald-300">
                      Req ≥ {sk.minLevel} • {sk.qualifiedStaffCount} qualified staff
                    </p>
                  </div>
                ))
              )}
            </div>

            <div className="space-y-2">
              <h3 className="text-base font-bold text-rose-400 flex items-center gap-2">
                <XCircle className="w-5 h-5" /> Missing Skills ({selectedReadiness.missingSkills.length})
              </h3>
              {selectedReadiness.missingSkills.length === 0 ? (
                <p className="text-sm text-emerald-400">All pathway skills covered!</p>
              ) : (
                selectedReadiness.missingSkills.map((sk) => (
                  <div key={sk.skillId} className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30">
                    <p className="text-base font-semibold text-slate-900 dark:text-white">{sk.skillName}</p>
                    <p className="text-sm text-rose-300">
                      Req ≥ {sk.minLevel} • Best available: Lvl {sk.bestClusterLevel}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Linked Local Employers */}
        <div className="lg:col-span-5 glass-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Building2 className="w-5 h-5 text-indigo-400" />
              Linked Dhaka Employers ({linkedEmployers.length})
            </h2>
          </div>
          <div className="space-y-3">
            {linkedEmployers.map((emp) => (
              <div key={emp.id} className="p-4 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-base font-bold text-slate-900 dark:text-white">{emp.name}</p>
                  <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-sm font-semibold">
                    {emp.internshipSlots} slots
                  </span>
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4" /> {emp.location} • {emp.sector}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
