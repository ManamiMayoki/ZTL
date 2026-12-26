import React, { useMemo } from 'react';
import { Copy, FileCode2 } from 'lucide-react';
import masterPromptRaw from '../../masterprompt.md?raw';
import { useMeridian } from '@/store/MeridianContext';

export const PromptPage: React.FC = () => {
  const { showToast } = useMeridian();

  const stats = useMemo(() => {
    const trimmed = masterPromptRaw.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const chars = masterPromptRaw.length;
    return { words, chars };
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
            <FileCode2 className="w-7 h-7 text-cyan-400" />
            Master Prompt
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 mt-1">
            Word count: <strong>{stats.words.toLocaleString()} words</strong> • Character count:{' '}
            <strong>{stats.chars.toLocaleString()} chars</strong>
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            navigator.clipboard?.writeText(masterPromptRaw);
            showToast('Master Prompt Copied', `${stats.words} words copied to clipboard.`, 'success');
          }}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold"
        >
          <Copy className="w-4 h-4" /> Copy Master Prompt
        </button>
      </div>

      <div className="glass-card p-6">
        <pre className="whitespace-pre-wrap font-mono text-sm leading-relaxed text-slate-800 dark:text-slate-200 overflow-x-auto">
          {masterPromptRaw}
        </pre>
      </div>
    </div>
  );
};
