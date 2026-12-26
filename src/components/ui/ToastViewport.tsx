import React from 'react';
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from 'lucide-react';
import { useMeridian } from '@/store/MeridianContext';

export const ToastViewport: React.FC = () => {
  const { toasts, dismissToast } = useMeridian();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-3 max-w-sm w-full px-4 sm:px-0 pointer-events-none"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.variant === 'success'
            ? CheckCircle2
            : toast.variant === 'warning'
            ? AlertTriangle
            : toast.variant === 'error'
            ? XCircle
            : Info;
        const borderTone =
          toast.variant === 'success'
            ? 'border-emerald-500/40 text-emerald-300'
            : toast.variant === 'warning'
            ? 'border-amber-500/40 text-amber-300'
            : toast.variant === 'error'
            ? 'border-rose-500/40 text-rose-300'
            : 'border-cyan-500/40 text-cyan-300';

        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto glass-card p-4 border ${borderTone} shadow-2xl flex items-start gap-3`}
          >
            <Icon className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="flex-1 min-w-0">
              <p className="text-base font-semibold text-slate-900 dark:text-slate-50 leading-snug">
                {toast.title}
              </p>
              {toast.description && (
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 leading-snug">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="p-1 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
