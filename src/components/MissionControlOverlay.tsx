import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import type { AppId, WindowState } from '../types/os';
import { AppIcon } from './icons/MacIcons';

interface MissionControlOverlayProps {
  open: boolean;
  windows: Record<AppId, WindowState>;
  activeAppId: AppId;
  onClose: () => void;
  onSelectWindow: (appId: AppId) => void;
  onCloseWindow: (appId: AppId) => void;
}

export function MissionControlOverlay({
  open,
  windows,
  activeAppId,
  onClose,
  onSelectWindow,
  onCloseWindow,
}: MissionControlOverlayProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const openWindows = Object.values(windows).filter((w) => w.isOpen);

  return (
    <div
      data-testid="mission-control"
      role="dialog"
      aria-label="Mission Control"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[8300] bg-black/55 backdrop-blur-2xl flex flex-col items-center pt-14 px-8 pb-24 select-none animate-mac-popover"
    >
      <div className="mb-8 text-center text-white">
        <h2 className="text-base font-semibold tracking-tight">Mission Control</h2>
        <p className="text-xs text-white/65 mt-0.5">
          Click a window to bring it to focus, or press Escape to exit
        </p>
      </div>

      {openWindows.length === 0 ? (
        <div className="flex-1 flex items-center justify-center text-sm text-white/70">
          No open windows
        </div>
      ) : (
        <div className="w-full max-w-5xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 overflow-y-auto mac-scroll p-2">
          {openWindows.map((win) => {
            const isActive = win.id === activeAppId && !win.isMinimized;
            return (
              <div
                key={win.id}
                className={`group relative rounded-xl overflow-hidden bg-white/15 hover:bg-white/25 border backdrop-blur-xl shadow-2xl transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.03] ${
                  isActive
                    ? 'border-blue-400 ring-2 ring-blue-400/50'
                    : 'border-white/25'
                }`}
              >
                <button
                  type="button"
                  aria-label={`Close ${win.title} from Mission Control`}
                  onClick={() => onCloseWindow(win.id)}
                  className="absolute top-2 right-2 z-10 w-5 h-5 rounded-full bg-black/50 hover:bg-rose-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
                >
                  <X className="w-3 h-3" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onSelectWindow(win.id);
                    onClose();
                  }}
                  className="w-full flex flex-col text-left text-white"
                >
                  {/* Mini Title Bar Preview */}
                  <div className="h-6 px-2.5 bg-white/15 border-b border-white/15 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#FF5F57]" />
                    <span className="w-2 h-2 rounded-full bg-[#FEBC2E]" />
                    <span className="w-2 h-2 rounded-full bg-[#28C840]" />
                    <span className="ml-2 text-[11px] font-medium truncate opacity-90">
                      {win.title}
                    </span>
                  </div>
                  {/* Mini Workspace Body */}
                  <div className="h-36 flex flex-col items-center justify-center gap-2.5 bg-gradient-to-b from-white/10 to-black/25 p-4">
                    <AppIcon appId={win.id} className="w-14 h-14 drop-shadow-xl" />
                    <div className="text-[11px] text-white/75 tabular-nums">
                      {win.isMinimized
                        ? 'Minimized in Dock'
                        : win.isMaximized
                        ? 'Full Screen'
                        : `${win.bounds.width} × ${win.bounds.height}`}
                    </div>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
