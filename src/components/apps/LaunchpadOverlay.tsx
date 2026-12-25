import React, { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { APP_REGISTRY } from '../../data/osData';
import type { AppId } from '../../types/os';
import { AppIcon } from '../icons/MacIcons';

interface LaunchpadOverlayProps {
  open: boolean;
  onClose: () => void;
  onLaunchApp: (appId: AppId) => void;
}

export function LaunchpadOverlay({ open, onClose, onLaunchApp }: LaunchpadOverlayProps) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) return;
    setQuery('');
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const apps = APP_REGISTRY.filter((app) => app.inLaunchpad).filter((app) =>
    app.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div
      data-testid="launchpad-overlay"
      role="dialog"
      aria-label="Launchpad"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[8200] bg-black/45 backdrop-blur-3xl flex flex-col items-center pt-14 px-8 select-none animate-mac-popover"
    >
      {/* Search Bar */}
      <div className="relative w-64 mb-12">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-white/60" />
        <label htmlFor="launchpad-search" className="sr-only">
          Search applications
        </label>
        <input
          id="launchpad-search"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search"
          autoFocus
          className="w-full h-9 pl-9 pr-3 rounded-lg bg-white/15 border border-white/25 text-white placeholder:text-white/60 text-sm focus:outline-none focus:ring-2 focus:ring-white/50"
        />
      </div>

      {/* App Grid */}
      {apps.length === 0 ? (
        <div className="text-white/70 text-sm mt-12">No applications found</div>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-x-10 gap-y-8 max-w-4xl">
          {apps.map((app) => (
            <button
              key={app.id}
              type="button"
              onClick={() => {
                onLaunchApp(app.id);
                onClose();
              }}
              className="group flex flex-col items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 rounded-xl p-2"
            >
              <AppIcon
                appId={app.id}
                className="w-16 h-16 drop-shadow-xl group-hover:scale-105 transition-transform duration-150"
              />
              <span className="text-xs font-medium text-white drop-shadow">
                {app.name}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
