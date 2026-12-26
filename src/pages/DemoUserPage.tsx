import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpDown,
  CheckCircle2,
  Download,
  Send,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';
import { useMeridian } from '@/store/MeridianContext';
import { computeStaffAlignment, getPrimaryCredentialStatus } from '@/engine/alignment';

export const DemoUserPage: React.FC = () => {
  const {
    schools,
    staff,
    classNeeds,
    metrics,
    role,
    setRole,
    approveSchoolFlaggedPlan,
    escalateFlaggedToDistrict,
    showToast,
  } = useMeridian();

  const school = schools.find((s) => s.id === 'SCH-01') ?? schools[0];
  const schoolMetric = metrics.schoolMetrics.find((m) => m.schoolId === 'SCH-01');
  const schoolStaff = useMemo(() => staff.filter((s) => s.schoolId === 'SCH-01'), [staff]);
  const schoolNeeds = useMemo(() => classNeeds.filter((n) => n.schoolId === 'SCH-01'), [classNeeds]);

  const [search, setSearch] = useState('');
  const [contractFilter, setContractFilter] = useState<'all' | 'full-time' | 'part-time' | 'contract'>('all');
  const [sortBy, setSortBy] = useState<'name' | 'alignment' | 'periods'>('alignment');
  const [sortAsc, setSortAsc] = useState<boolean>(true);

  const enrichedStaff = useMemo(() => {
    return schoolStaff
      .map((st) => {
        const align = computeStaffAlignment(st, schoolNeeds, schoolNeeds);
        const credStatus = getPrimaryCredentialStatus(st);
        return { staff: st, align, credStatus };
      })
      .filter(({ staff: st }) => {
        if (contractFilter !== 'all' && st.contract !== contractFilter) return false;
        const q = search.trim().toLowerCase();
        if (!q) return true;
        return (
          st.name.toLowerCase().includes(q) ||
          st.id.toLowerCase().includes(q) ||
          st.role.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const mul = sortAsc ? 1 : -1;
        if (sortBy === 'name') return a.staff.name.localeCompare(b.staff.name) * mul;
        if (sortBy === 'periods') return (a.staff.periodsPerWeek - b.staff.periodsPerWeek) * mul;
        return (a.align.alignmentScore - b.align.alignmentScore) * mul;
      });
  }, [contractFilter, schoolNeeds, schoolStaff, search, sortAsc, sortBy]);

  const expiringStaff = schoolStaff.find((s) => s.id === 'STF-004');
  const ictStaff = schoolStaff.find((s) => s.id === 'STF-007');

  const downloadReport = (title: string, content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Downloaded ${title}`, filename, 'success');
  };

  const ensureHrRole = () => {
    if (role === 'Public Visitor') {
      setRole('School HR Lead');
    }
  };

  return (
    <div className="space-y-6">
      {/* Persona Header */}
      <div className="glass-card p-6 border border-indigo-500/30 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white font-bold text-lg">
            FA
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                Farzana Akter — Head Teacher
              </h1>
              <span className="px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-sm font-semibold">
                {school.name} (Synthetic)
              </span>
            </div>
            <p className="text-base text-slate-600 dark:text-slate-300 mt-1">
              {school.location} • {school.students} students • Active Role: <strong>{role}</strong>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {role === 'Public Visitor' && (
            <button
              type="button"
              onClick={() => setRole('School HR Lead')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-semibold"
            >
              <UserCheck className="w-4 h-4" /> Act as School HR Lead
            </button>
          )}
          <button
            type="button"
            onClick={() =>
              downloadReport(
                'Greenfield Staffing Report',
                `Meridian School Alignment Report\nSchool: ${school.name} (${school.id})\nHead Teacher: Farzana Akter\nAlignment Score: ${schoolMetric?.alignmentScore}%\nStaff Count: ${schoolStaff.length}\nCritical Gaps: ${schoolMetric?.criticalGaps}\n`,
                'greenfield-alignment-report.txt'
              )
            }
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-white/15 text-sm font-semibold hover:bg-slate-200 dark:hover:bg-white/10"
          >
            <Download className="w-4 h-4" /> Download School Report
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-card p-6">
          <p className="text-sm text-slate-500 dark:text-slate-400">School Alignment</p>
          <p className="text-4xl font-extrabold text-cyan-400 mt-1">
            {schoolMetric?.alignmentScore ?? 0}%
          </p>
        </div>
        <div className="glass-card p-6">
          <p className="text-sm text-slate-500 dark:text-slate-400">School Staff</p>
          <p className="text-4xl font-extrabold text-slate-900 dark:text-white mt-1">
            {schoolStaff.length}
          </p>
        </div>
        <div className="glass-card p-6">
          <p className="text-sm text-slate-500 dark:text-slate-400">ICT Max Gap</p>
          <p className="text-4xl font-extrabold text-rose-400 mt-1">
            {schoolMetric?.ictMaxGap ?? 0} levels
          </p>
        </div>
        <div className="glass-card p-6">
          <p className="text-sm text-slate-500 dark:text-slate-400">Expiring Credentials</p>
          <p className="text-4xl font-extrabold text-amber-400 mt-1">
            {schoolMetric?.expiringCredentials ?? 0}
          </p>
        </div>
      </div>

      {/* 2 Flagged Items */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6 border border-amber-500/40 space-y-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-sm font-bold">
              <AlertTriangle className="w-4 h-4" /> Flagged Item 1 • 7-Day Credential Alert
            </span>
            <span className="font-mono text-sm text-slate-400">RULE-CRED-04</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            {expiringStaff?.name ?? 'Tariqul Islam'} ({expiringStaff?.id}) — B.Ed. License Expiring
          </h2>
          <p className="text-base text-slate-600 dark:text-slate-300">
            Status: <strong>{expiringStaff ? getPrimaryCredentialStatus(expiringStaff) : 'valid'}</strong> •
            English Lvl {expiringStaff?.skills['SKL-LNG-01'] ?? 3}/4 (closable via 30h PD course).
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                ensureHrRole();
                approveSchoolFlaggedPlan('SCH-01');
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold"
            >
              <CheckCircle2 className="w-4 h-4" /> Approve Plan
            </button>
            <button
              type="button"
              onClick={() =>
                downloadReport(
                  'Credential Verification Slip',
                  `Meridian Credential Record\nStaff: ${expiringStaff?.name} (${expiringStaff?.id})\nCredential: ${expiringStaff?.credentials[0]?.name}\nExpires: ${expiringStaff?.credentials[0]?.expiresAt}\n`,
                  'stf-004-credential.txt'
                )
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/15 text-sm font-semibold hover:bg-white/10"
            >
              <Download className="w-4 h-4" /> Certificate Record
            </button>
          </div>
        </div>

        <div className="glass-card p-6 border border-rose-500/40 space-y-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 text-sm font-bold">
              <ShieldAlert className="w-4 h-4" /> Flagged Item 2 • 3-Level ICT Gap (HIRE)
            </span>
            <span className="font-mono text-sm text-slate-400">RULE-ETH-12</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            ICT &amp; Computational Thinking (Grade 9–10) — Needs Level 5 Specialist
          </h2>
          <p className="text-base text-slate-600 dark:text-slate-300">
            Assigned teacher {ictStaff?.name ?? 'Rasheda Begum'} is out-of-field at Level{' '}
            {ictStaff?.skills['SKL-ICT-01'] ?? 2}/5. Exceeds 40h PD cap; HIRE approval required by District Officer.
          </p>
          <button
            type="button"
            onClick={() => {
              ensureHrRole();
              escalateFlaggedToDistrict(
                'SCH-01',
                'ICT 3-level gap (Grade 9-10) requiring HIRE approval'
              );
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold"
          >
            <Send className="w-4 h-4" /> Escalate to District
          </button>
        </div>
      </div>

      {/* Staff Table (Search / Filter / Sort) */}
      <div className="glass-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Greenfield Model School Roster ({enrichedStaff.length})
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search staff name, ID, role..."
              className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-[#070B1A] border border-slate-300 dark:border-white/15 text-base"
            />
            <select
              aria-label="Filter by contract type"
              value={contractFilter}
              onChange={(e) => setContractFilter(e.target.value as typeof contractFilter)}
              className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-[#070B1A] border border-slate-300 dark:border-white/15 text-base"
            >
              <option value="all">All Contracts</option>
              <option value="full-time">Full-time</option>
              <option value="part-time">Part-time</option>
              <option value="contract">Contract</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-white/10 text-sm uppercase text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4">
                  <button
                    type="button"
                    onClick={() => {
                      if (sortBy === 'name') setSortAsc(!sortAsc);
                      else {
                        setSortBy('name');
                        setSortAsc(true);
                      }
                    }}
                    className="inline-flex items-center gap-1 font-semibold"
                  >
                    Staff <ArrowUpDown className="w-4 h-4" />
                  </button>
                </th>
                <th className="py-3 px-4">Role &amp; Contract</th>
                <th className="py-3 px-4">
                  <button
                    type="button"
                    onClick={() => {
                      if (sortBy === 'periods') setSortAsc(!sortAsc);
                      else {
                        setSortBy('periods');
                        setSortAsc(false);
                      }
                    }}
                    className="inline-flex items-center gap-1 font-semibold"
                  >
                    Periods/Wk <ArrowUpDown className="w-4 h-4" />
                  </button>
                </th>
                <th className="py-3 px-4">Credential</th>
                <th className="py-3 px-4">
                  <button
                    type="button"
                    onClick={() => {
                      if (sortBy === 'alignment') setSortAsc(!sortAsc);
                      else {
                        setSortBy('alignment');
                        setSortAsc(true);
                      }
                    }}
                    className="inline-flex items-center gap-1 font-semibold"
                  >
                    Alignment <ArrowUpDown className="w-4 h-4" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-white/5 text-base">
              {enrichedStaff.map(({ staff: st, align, credStatus }) => (
                <tr key={st.id} className="hover:bg-slate-100/50 dark:hover:bg-white/5">
                  <td className="py-3 px-4">
                    <p className="font-bold text-slate-900 dark:text-white">{st.name}</p>
                    <p className="text-sm font-mono text-slate-400">{st.id}</p>
                  </td>
                  <td className="py-3 px-4">
                    <p>{st.role}</p>
                    <p className="text-sm text-slate-400">{st.contract}</p>
                  </td>
                  <td className="py-3 px-4 font-mono">
                    {st.periodsPerWeek}/{st.maxPeriods}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2.5 py-1 rounded-lg text-sm font-semibold ${
                        credStatus === 'valid'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : credStatus.startsWith('expiring')
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-rose-500/20 text-rose-300'
                      }`}
                    >
                      {credStatus}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-cyan-400">{align.alignmentScore}%</span>
                      {align.hasMissingData && (
                        <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-sm font-semibold">
                          Needs data
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
