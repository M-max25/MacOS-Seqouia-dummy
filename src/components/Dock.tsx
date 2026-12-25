import React, { useEffect, useRef, useState } from 'react';
import { APP_REGISTRY } from '../data/osData';
import type { AppId, WindowState } from '../types/os';
import { AppIcon } from './icons/MacIcons';

interface DockProps {
  windows: Record<AppId, WindowState>;
  magnification: boolean;
  trashedCount: number;
  bouncingAppId?: AppId | null;
  landingAppId?: AppId | null;
  onDockClick: (appId: AppId) => void;
  onDockContextMenu: (appId: AppId, pos: { x: number; y: number }) => void;
}

export function Dock({
  windows,
  magnification,
  trashedCount,
  bouncingAppId,
  landingAppId,
  onDockClick,
  onDockContextMenu,
}: DockProps) {
  const [hoveredId, setHoveredId] = useState<AppId | null>(null);
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const mouseXRef = useRef<number | null>(null);
  const rafRef = useRef<number>(0);

  const mainApps = APP_REGISTRY.filter((app) => app.inDock && app.id !== 'trash').sort(
    (a, b) => (a.dockOrder ?? 0) - (b.dockOrder ?? 0)
  );
  const trashApp = APP_REGISTRY.find((app) => app.id === 'trash');

  const applyMagnification = () => {
    const mx = mouseXRef.current;
    const maxDistance = 132;
    Object.values(itemRefs.current).forEach((el) => {
      if (!el) return;
      if (!magnification || mx === null) {
        el.style.transform = 'scale(1) translateY(0px)';
        return;
      }
      const rect = el.getBoundingClientRect();
      const center = rect.left + rect.width / 2;
      const distance = Math.abs(mx - center);
      if (distance >= maxDistance) {
        el.style.transform = 'scale(1) translateY(0px)';
        return;
      }
      const ratio = Math.cos((distance / maxDistance) * (Math.PI / 2));
      const scale = 1 + ratio * 0.45;
      el.style.transform = `scale(${scale.toFixed(3)}) translateY(${(-(scale - 1) * 18).toFixed(2)}px)`;
    });
    rafRef.current = 0;
  };

  const scheduleMagnification = () => {
    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(applyMagnification);
    }
  };

  useEffect(() => {
    applyMagnification();
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [magnification]);

  const renderDockItem = (app: (typeof APP_REGISTRY)[number]) => {
    const win = windows[app.id];
    const isRunning = app.id === 'finder' || (win && win.isOpen);
    const isMinimized = Boolean(win && win.isOpen && win.isMinimized);
    const isBouncing = bouncingAppId === app.id;
    const isLanding = landingAppId === app.id;

    return (
      <div key={app.id} className="relative flex flex-col items-center">
        {hoveredId === app.id && (
          <div className="absolute -top-14 z-30 px-2.5 py-1 rounded-full bg-white/92 dark:bg-neutral-800/95 backdrop-blur-xl border border-black/10 dark:border-white/15 text-neutral-900 dark:text-white text-xs font-medium shadow-lg whitespace-nowrap pointer-events-none animate-mac-popover">
            {isMinimized ? `${app.name} (Minimized)` : app.name}
            <span
              aria-hidden="true"
              className="absolute left-1/2 -bottom-1 -translate-x-1/2 w-2 h-2 rotate-45 bg-white/92 dark:bg-neutral-800/95 border-r border-b border-black/10 dark:border-white/15"
            />
          </div>
        )}
        <button
          ref={(el) => {
            itemRefs.current[app.id] = el;
          }}
          type="button"
          data-dock-app={app.id}
          data-bouncing={isBouncing ? 'true' : 'false'}
          data-minimized={isMinimized ? 'true' : 'false'}
          aria-label={`Open ${app.name}`}
          onClick={() => onDockClick(app.id)}
          onContextMenu={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onDockContextMenu(app.id, { x: e.clientX, y: e.clientY });
          }}
          onMouseEnter={() => setHoveredId(app.id)}
          onMouseLeave={() => setHoveredId(null)}
          className="relative w-12 h-12 flex items-center justify-center rounded-xl transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] origin-bottom will-change-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
        >
          <span
            className={
              isBouncing
                ? 'animate-dock-bounce inline-flex'
                : isLanding
                ? 'animate-dock-land inline-flex'
                : 'inline-flex'
            }
          >
            <AppIcon
              appId={app.id}
              trashFull={app.id === 'trash' && trashedCount > 0}
              className="w-12 h-12 drop-shadow-md"
            />
          </span>
        </button>
        <span
          data-testid={`dock-indicator-${app.id}`}
          className={`mt-0.5 rounded-full transition-all ${
            isMinimized
              ? 'w-1.5 h-1.5 bg-amber-400 ring-2 ring-amber-400/30 opacity-100'
              : isRunning
              ? 'w-1 h-1 bg-neutral-800 dark:bg-white/90 opacity-100'
              : 'w-1 h-1 opacity-0'
          }`}
          aria-hidden="true"
        />
      </div>
    );
  };

  return (
    <div className="fixed bottom-2.5 left-0 right-0 z-[7000] flex justify-center pointer-events-none select-none px-3">
      <nav
        aria-label="Dock"
        data-testid="dock"
        onMouseMove={(e) => {
          mouseXRef.current = e.clientX;
          scheduleMagnification();
        }}
        onMouseLeave={() => {
          mouseXRef.current = null;
          setHoveredId(null);
          scheduleMagnification();
        }}
        className="pointer-events-auto flex items-end gap-1 sm:gap-1.5 px-3 py-1.5 rounded-2xl bg-white/40 dark:bg-neutral-900/45 backdrop-blur-2xl border border-white/40 dark:border-white/15 shadow-2xl"
      >
        {mainApps.map(renderDockItem)}

        <div
          className="w-px h-10 bg-black/15 dark:bg-white/20 mx-1 self-center"
          aria-hidden="true"
        />

        {trashApp && renderDockItem(trashApp)}
      </nav>
    </div>
  );
}
