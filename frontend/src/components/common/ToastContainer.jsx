import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useApp();

  if (!toasts.length) return null;

  return (
    <div className="no-print fixed top-16 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((toast) => {
        const Icon =
          toast.type === 'error'
            ? AlertCircle
            : toast.type === 'info'
              ? Info
              : CheckCircle2;
        const accent =
          toast.type === 'error'
            ? 'border-rose-500/40 text-rose-200'
            : toast.type === 'info'
              ? 'border-cyan-500/40 text-cyan-100'
              : 'border-emerald-500/40 text-emerald-100';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto glass-card flex items-center gap-3 rounded-xl border px-4 py-3 text-sm shadow-glass animate-[fadeIn_0.2s_ease-out] ${accent}`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span className="flex-1 font-medium">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white transition"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
