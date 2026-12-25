import React from 'react';
import { AppleLogo } from '../icons/MacIcons';
import type { AppId } from '../../types/os';

interface AboutMacAppProps {
  onOpenSettings: (appId: AppId) => void;
}

export function AboutMacApp({ onOpenSettings }: AboutMacAppProps) {
  return (
    <div className="h-full flex flex-col items-center justify-center px-6 py-6 text-center bg-white/95 dark:bg-neutral-900/95 text-neutral-900 dark:text-neutral-100 select-none">
      <div className="w-24 h-24 rounded-3xl bg-gradient-to-b from-slate-100 to-slate-300 dark:from-slate-700 dark:to-slate-900 border border-black/10 dark:border-white/15 flex items-center justify-center shadow-lg mb-5">
        <AppleLogo className="w-12 h-12 text-neutral-900 dark:text-white" />
      </div>

      <h3 className="text-xl font-bold tracking-tight">MacBook Pro</h3>
      <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-5">
        16-inch, Nov 2024
      </p>

      <div className="w-full space-y-2 text-xs mb-6">
        <div className="flex justify-between px-3 py-1.5 rounded-lg bg-black/5 dark:bg-white/5">
          <span className="text-neutral-500 dark:text-neutral-400">Chip</span>
          <span className="font-medium">Apple M3 Max</span>
        </div>
        <div className="flex justify-between px-3 py-1.5 rounded-lg bg-black/5 dark:bg-white/5">
          <span className="text-neutral-500 dark:text-neutral-400">Memory</span>
          <span className="font-medium tabular-nums">64 GB</span>
        </div>
        <div className="flex justify-between px-3 py-1.5 rounded-lg bg-black/5 dark:bg-white/5">
          <span className="text-neutral-500 dark:text-neutral-400">macOS</span>
          <span className="font-medium tabular-nums">Sequoia 15.2</span>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onOpenSettings('settings')}
        className="px-4 py-1.5 rounded-lg bg-black/10 dark:bg-white/15 hover:bg-black/15 dark:hover:bg-white/25 text-xs font-medium transition-colors"
      >
        More Info...
      </button>
    </div>
  );
}
