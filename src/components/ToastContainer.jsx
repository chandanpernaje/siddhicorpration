import React from 'react';
import { CheckCircle2, Info, AlertCircle, X, FileText } from 'lucide-react';

export default function ToastContainer({ toasts = [], onDismiss, onOpenQuotation }) {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-20 right-4 z-[90] flex flex-col gap-2 max-w-[360px] w-[calc(100vw-2rem)] pointer-events-none no-print"
    >
      {toasts.map((toast) => {
        const isError = toast.type === 'error';
        const isInfo = toast.type === 'info';
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto rounded-xl px-4 py-3 shadow-xl border flex items-start gap-2.5 text-xs animate-fadeIn ${
              isError
                ? 'bg-red-950 text-white border-red-700'
                : isInfo
                  ? 'bg-slate-900 text-white border-slate-700'
                  : 'bg-slate-900 text-white border-emerald-500/40'
            }`}
          >
            {isError ? (
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            ) : isInfo ? (
              <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            )}
            <div className="flex-1 min-w-0">
              <p className="font-semibold leading-snug">{toast.text}</p>
              {toast.actionLabel && onOpenQuotation && (
                <button
                  type="button"
                  onClick={() => {
                    onOpenQuotation();
                    onDismiss?.(toast.id);
                  }}
                  className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-amber-300 hover:text-amber-200 underline cursor-pointer"
                >
                  <FileText className="w-3 h-3" />
                  <span>{toast.actionLabel}</span>
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss?.(toast.id)}
              className="text-slate-400 hover:text-white p-0.5 cursor-pointer shrink-0"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
