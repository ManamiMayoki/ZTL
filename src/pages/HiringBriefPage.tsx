import React, { useMemo, useState } from 'react';
import { Briefcase, Copy, Download, Printer } from 'lucide-react';
import { useMeridian } from '@/store/MeridianContext';

export const HiringBriefPage: React.FC = () => {
  const { recommendations, schools, skills, showToast, appendAuditEvent } = useMeridian();

  const hireGaps = useMemo(
    () => recommendations.filter((r) => r.action === 'HIRE'),
    [recommendations]
  );

  const [selectedGapId, setSelectedGapId] = useState<string>(
    hireGaps[0]?.gapId ?? recommendations[0]?.gapId ?? ''
  );

  const selected = useMemo(
    () =>
      hireGaps.find((g) => g.gapId === selectedGapId) ??
      hireGaps[0] ??
      recommendations[0],
    [hireGaps, recommendations, selectedGapId]
  );

  const school = useMemo(
    () => schools.find((s) => s.id === selected?.schoolId),
    [schools, selected]
  );

  const skill = useMemo(
    () => skills.find((sk) => sk.id === selected?.skillId),
    [skills, selected]
  );

  const markdownBrief = useMemo(() => {
    if (!selected) return '';
    return [
      `# Hiring Brief: ${selected.subject} Specialist`,
      `**School:** ${selected.schoolName} (${school?.location ?? 'Dhaka'})`,
      `**Cluster:** Dhaleshwari Education Cluster`,
      `**Grade Level:** ${selected.grade} | **Urgency:** ${selected.whyDetails.urgency}/3`,
      `**Status:** Draft for Human Approval (*AI recommends; people decide — RULE-ETH-12*)`,
      '',
      '## Role Overview',
      `Recruit a qualified ${selected.subject} educator to close a priority skills gap (current level ${selected.whyDetails.currentLevel}/5 vs required ${selected.whyDetails.requiredLevel}/5, weight ${selected.whyDetails.weight}).`,
      '',
      '## Required Skills & Proficiency Targets',
      `- **${selected.skillName} (${selected.skillId}):** Minimum Level ${selected.whyDetails.requiredLevel}/5`,
      skill?.aliases.length ? `- **Recognized Equivalents:** ${skill.aliases.join(', ')}` : '',
      `- **Weekly Teaching Load Cap:** Full-time <= 26 periods/week (RULE-WORK-09)`,
      '',
      '## Credential Requirements (Example rules — verify with current NCTB/Ministry circulars)',
      '- Valid B.Ed. or Ministry-recognized equivalent subject teaching license (RULE-CRED-01)',
      '- Commitment to 24 CPD hours per academic year (RULE-CRED-02)',
      '- Zero protected-attribute screening; merit and verified competencies only (RULE-ETH-11)',
      '',
      '## Estimated Budget & Alignment Impact',
      `- **Estimated Term Onboarding Cost:** BDT ${selected.costBDT.toLocaleString()}`,
      `- **Expected School Alignment Gain:** +${selected.expectedAlignmentGain} points`,
      `- **Policy Citations:** ${selected.citations.join(', ')}`,
    ]
      .filter(Boolean)
      .join('\n');
  }, [school?.location, selected, skill?.aliases]);

  const printableHtml = useMemo(() => {
    if (!selected) return '';
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Meridian Hiring Brief - ${selected.schoolName}</title>
<style>
  body { font-family: Inter, system-ui, sans-serif; max-width: 780px; margin: 40px auto; color: #0f172a; line-height: 1.6; padding: 0 20px; }
  h1 { font-size: 28px; margin-bottom: 6px; }
  .badge { display: inline-block; background: #e0e7ff; color: #3730a3; padding: 4px 10px; border-radius: 6px; font-weight: 600; font-size: 13px; }
  .box { border: 1px solid #cbd5e1; border-radius: 10px; padding: 16px; margin: 16px 0; background: #f8fafc; }
</style>
</head>
<body>
  <span class="badge">Meridian Hiring Brief • AI recommends; people decide</span>
  <h1>${selected.subject} Specialist — ${selected.schoolName}</h1>
  <p><strong>Location:</strong> ${school?.location ?? 'Dhaka'} &bull; <strong>Grade:</strong> ${selected.grade} &bull; <strong>Gap ID:</strong> ${selected.gapId}</p>
  <div class="box">
    <h3>Required Skill Targets</h3>
    <p><strong>${selected.skillName} (${selected.skillId}):</strong> Minimum Level ${selected.whyDetails.requiredLevel}/5 (Current gap: ${selected.whyDetails.requiredLevel - selected.whyDetails.currentLevel} levels)</p>
    <p><strong>Workload Cap:</strong> Full-time &le; 26 periods/week (RULE-WORK-09)</p>
  </div>
  <div class="box">
    <h3>Credential Verification (Example rules, verify with current NCTB/Ministry circulars)</h3>
    <ul>
      <li>Valid B.Ed. or equivalent subject credential (RULE-CRED-01)</li>
      <li>24 CPD hours annual target (RULE-CRED-02)</li>
      <li>Citations: ${selected.citations.join(', ')}</li>
    </ul>
  </div>
  <p><strong>Estimated Onboarding Cost:</strong> BDT ${selected.costBDT.toLocaleString()} &bull; <strong>Alignment Gain:</strong> +${selected.expectedAlignmentGain} pts</p>
</body>
</html>`;
  }, [school?.location, selected]);

  const downloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    appendAuditEvent({
      action: 'HIRING_BRIEF_EXPORTED',
      category: 'plan',
      summary: `Exported hiring brief ${filename} for ${selected?.schoolName}.`,
      details: { gapId: selected?.gapId, filename },
    });
    showToast('Hiring Brief Downloaded', filename, 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            F5. Hiring Brief Generator
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 mt-1">
            Select a HIRE-flagged skills gap to generate a citation-locked job brief in Markdown or printable HTML.
          </p>
        </div>
      </div>

      <div className="glass-card p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
        <div className="lg:col-span-6">
          <label htmlFor="hire-gap-select" className="block text-sm font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
            Select HIRE Gap ({hireGaps.length} active)
          </label>
          <select
            id="hire-gap-select"
            value={selected?.gapId ?? ''}
            onChange={(e) => setSelectedGapId(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-slate-100 dark:bg-[#070B1A] border border-slate-300 dark:border-white/15 text-base"
          >
            {hireGaps.map((g) => (
              <option key={g.gapId} value={g.gapId}>
                {g.gapId} — {g.schoolName}: {g.subject} (Req Lvl {g.whyDetails.requiredLevel})
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() =>
              downloadFile(markdownBrief, `meridian-brief-${selected?.gapId}.md`, 'text/markdown')
            }
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold"
          >
            <Download className="w-4 h-4" /> Download Markdown
          </button>

          <button
            type="button"
            onClick={() =>
              downloadFile(printableHtml, `meridian-brief-${selected?.gapId}.html`, 'text/html')
            }
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-semibold"
          >
            <Download className="w-4 h-4" /> Printable HTML
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-white/15 text-sm font-semibold hover:bg-slate-200 dark:hover:bg-white/10"
          >
            <Printer className="w-4 h-4" /> Print Page
          </button>

          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(markdownBrief);
              showToast('Copied Markdown Brief', undefined, 'success');
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-white/15 text-sm font-semibold hover:bg-slate-200 dark:hover:bg-white/10"
          >
            <Copy className="w-4 h-4" /> Copy
          </button>
        </div>
      </div>

      {selected && (
        <div className="glass-card p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-white/10 pb-4">
            <div className="flex items-center gap-3">
              <Briefcase className="w-6 h-6 text-amber-400" />
              <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                  {selected.subject} Specialist — {selected.schoolName}
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {school?.location} • {selected.grade} • Est. BDT {selected.costBDT.toLocaleString()}
                </p>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-sm font-semibold">
              Requires District Officer Approval (RULE-ETH-12)
            </span>
          </div>

          <pre className="whitespace-pre-wrap font-mono text-sm bg-slate-100 dark:bg-[#070B1A] p-5 rounded-xl border border-slate-200 dark:border-white/10 text-slate-800 dark:text-slate-200 overflow-x-auto">
            {markdownBrief}
          </pre>
        </div>
      )}
    </div>
  );
};
