import React from 'react';
import { Bell, X } from 'lucide-react';
import type { ToastItem } from '../types/os';

interface ToastContainerProps {
  toasts: ToastItem[];
  shiftLeft?: boolean;
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, shiftLeft = false, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      data-testid="toast-container"
      className={`fixed top-9 z-[8500] flex flex-col gap-2 w-72 pointer-events-none select-none transition-all duration-200 ${
        shiftLeft ? 'right-[364px]' : 'right-3'
      }`}
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto rounded-2xl bg-white/88 dark:bg-neutral-900/88 backdrop-blur-2xl border border-black/10 dark:border-white/15 shadow-2xl p-3 text-neutral-900 dark:text-neutral-100 animate-mac-toast"
        >
          <div className="flex items-start gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-blue-500/15 text-blue-500 flex items-center justify-center shrink-0 mt-0.5">
              <Bell className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                  {toast.app}
                </span>
                <button
                  type="button"
                  aria-label="Dismiss toast"
                  onClick={() => onDismiss(toast.id)}
                  className="p-0.5 rounded hover:bg-black/10 dark:hover:bg-white/10"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
              <p className="text-xs font-semibold leading-tight mt-0.5">{toast.title}</p>
              <p className="text-[11px] text-neutral-600 dark:text-neutral-300 leading-snug mt-0.5">
                {toast.body}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
