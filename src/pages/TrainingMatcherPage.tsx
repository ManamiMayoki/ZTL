import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock, GraduationCap } from 'lucide-react';
import { useMeridian } from '@/store/MeridianContext';
import { matchCoursesForStaff } from '@/engine/alignment';

export const TrainingMatcherPage: React.FC = () => {
  const { staff, courses, skills, classNeeds, schools, showToast, appendAuditEvent } = useMeridian();
  const [selectedStaffId, setSelectedStaffId] = useState<string>('STF-007');

  const selectedStaff = useMemo(
    () => staff.find((s) => s.id === selectedStaffId) ?? staff[0],
    [selectedStaffId, staff]
  );

  const staffSchool = useMemo(
    () => schools.find((sc) => sc.id === selectedStaff.schoolId),
    [schools, selectedStaff]
  );

  const rankedCourses = useMemo(
    () => matchCoursesForStaff(selectedStaff, courses, skills, classNeeds),
    [classNeeds, courses, selectedStaff, skills]
  );

  const handleReserveSeat = (courseId: string, courseTitle: string, hasConflict: boolean) => {
    appendAuditEvent({
      action: 'PD_COURSE_RESERVED',
      category: 'plan',
      summary: `Queued PD nomination for ${selectedStaff.name} (${selectedStaff.id}) into ${courseId}: ${courseTitle}${hasConflict ? ' [Schedule conflict flagged]' : ''}.`,
      details: { staffId: selectedStaff.id, courseId, hasConflict },
    });
    showToast(
      hasConflict ? 'Queued with Schedule Conflict Notice' : 'PD Seat Reserved',
      `${selectedStaff.name} → ${courseTitle}`,
      hasConflict ? 'warning' : 'success'
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            F4. PD Course Matcher
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 mt-1">
            Select a staff member to view ranked training courses, expected alignment gain, Training ROI, and period schedule conflicts.
          </p>
        </div>
      </div>

      {/* Staff Selector Card */}
      <div className="glass-card p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-6">
          <label htmlFor="training-staff-select" className="block text-sm font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
            Choose Staff Member (180 in Cluster)
          </label>
          <select
            id="training-staff-select"
            value={selectedStaff.id}
            onChange={(e) => setSelectedStaffId(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-slate-100 dark:bg-[#070B1A] border border-slate-300 dark:border-white/15 text-base"
          >
            {staff.map((st) => (
              <option key={st.id} value={st.id}>
                {st.id} — {st.name} ({st.schoolId} • {st.role})
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-slate-100 dark:bg-white/5">
            <p className="text-sm text-slate-500 dark:text-slate-400">School</p>
            <p className="text-base font-bold text-slate-900 dark:text-white truncate">
              {staffSchool?.name}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-100 dark:bg-white/5">
            <p className="text-sm text-slate-500 dark:text-slate-400">Teaching Slots</p>
            <p className="text-base font-mono font-bold text-cyan-400">
              {selectedStaff.periodSlots.join(', ')}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-100 dark:bg-white/5">
            <p className="text-sm text-slate-500 dark:text-slate-400">CPD Hours/Yr</p>
            <p className="text-base font-bold text-amber-400">
              {selectedStaff.cpdHoursYear} / {selectedStaff.cpdTarget}h
            </p>
          </div>
        </div>
      </div>

      {/* Ranked Courses */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {rankedCourses.slice(0, 12).map((item, idx) => (
          <div
            key={item.course.id}
            className={`glass-card p-6 flex flex-col justify-between gap-4 border ${
              item.scheduleConflict ? 'border-amber-500/40' : 'border-white/10'
            }`}
          >
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 text-sm font-mono font-semibold">
                  #{idx + 1} • {item.course.id}
                </span>
                {item.scheduleConflict ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 text-sm font-semibold">
                    <AlertTriangle className="w-4 h-4" /> Conflict: {item.conflictSlot}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 text-sm font-semibold">
                    <CheckCircle2 className="w-4 h-4" /> Schedule Clear
                  </span>
                )}
              </div>

              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {item.course.title}
              </h2>
              <p className="text-base text-slate-600 dark:text-slate-300">
                Skill: <strong>{item.skillName}</strong> ({item.currentLevel === null ? 'Needs data' : `Lvl ${item.currentLevel}`} → Lvl {item.targetLevel})
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {item.course.provider} • {item.course.schedule} ({item.course.mode}) • {item.course.seatsLeft} seats left
              </p>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-base font-bold text-cyan-400">
                  +{item.expectedAlignmentGain} pts gain • ROI {item.roiPer10kBDT}
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Clock className="w-4 h-4" /> {item.course.hours}h (≤40h {item.course.hours <= 40 ? 'Eligible' : 'Exceeds'}) • BDT {item.course.costBDT.toLocaleString()}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  handleReserveSeat(item.course.id, item.course.title, item.scheduleConflict)
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold"
              >
                <GraduationCap className="w-4 h-4" /> Nominate
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
