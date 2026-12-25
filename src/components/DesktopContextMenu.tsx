import React, { useEffect, useRef } from 'react';
import {
  ArrowDownAZ,
  FilePlus,
  FolderPlus,
  Info,
  LayoutGrid,
  PanelsTopLeft,
  Wallpaper,
  X,
} from 'lucide-react';

interface DesktopContextMenuProps {
  position: { x: number; y: number } | null;
  widgetsVisible: boolean;
  onClose: () => void;
  onNewFolder: () => void;
  onNewTextFile: () => void;
  onChangeWallpaper: () => void;
  onCleanUp: () => void;
  onSortByName: () => void;
  onToggleWidgets: () => void;
  onGetInfo: () => void;
}

export function DesktopContextMenu({
  position,
  widgetsVisible,
  onClose,
  onNewFolder,
  onNewTextFile,
  onChangeWallpaper,
  onCleanUp,
  onSortByName,
  onToggleWidgets,
  onGetInfo,
}: DesktopContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!position) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKey);
    };
  }, [position, onClose]);

  if (!position) return null;

  const clampedLeft = Math.min(position.x, (typeof window !== 'undefined' ? window.innerWidth : 1440) - 210);
  const clampedTop = Math.max(
    32,
    Math.min(position.y, (typeof window !== 'undefined' ? window.innerHeight : 900) - 220)
  );

  const itemBtn =
    'w-full px-3 py-1.5 rounded-[5px] text-left flex items-center gap-2.5 text-[13px] hover:bg-blue-500 hover:text-white transition-colors';

  return (
    <div
      ref={menuRef}
      role="menu"
      aria-label="Desktop context menu"
      data-testid="desktop-context-menu"
      style={{ top: clampedTop, left: clampedLeft }}
      className="fixed w-48 p-1.5 rounded-xl bg-white/85 dark:bg-neutral-900/85 backdrop-blur-2xl border border-black/15 dark:border-white/15 shadow-2xl text-neutral-900 dark:text-neutral-100 z-[8100] select-none animate-mac-popover"
    >
      <button
        type="button"
        role="menuitem"
        className={itemBtn}
        onClick={() => {
          onNewFolder();
          onClose();
        }}
      >
        <FolderPlus className="w-3.5 h-3.5" />
        <span>New Folder</span>
      </button>
      <button
        type="button"
        role="menuitem"
        className={itemBtn}
        onClick={() => {
          onNewTextFile();
          onClose();
        }}
      >
        <FilePlus className="w-3.5 h-3.5" />
        <span>New Text File</span>
      </button>
      <div className="my-1 border-t border-black/10 dark:border-white/10" />
      <button
        type="button"
        role="menuitem"
        className={itemBtn}
        onClick={() => {
          onCleanUp();
          onClose();
        }}
      >
        <LayoutGrid className="w-3.5 h-3.5" />
        <span>Clean Up</span>
      </button>
      <button
        type="button"
        role="menuitem"
        className={itemBtn}
        onClick={() => {
          onSortByName();
          onClose();
        }}
      >
        <ArrowDownAZ className="w-3.5 h-3.5" />
        <span>Sort By Name</span>
      </button>
      <button
        type="button"
        role="menuitem"
        className={itemBtn}
        onClick={() => {
          onChangeWallpaper();
          onClose();
        }}
      >
        <Wallpaper className="w-3.5 h-3.5" />
        <span>Change Wallpaper...</span>
      </button>
      <button
        type="button"
        role="menuitem"
        className={itemBtn}
        onClick={() => {
          onToggleWidgets();
          onClose();
        }}
      >
        <PanelsTopLeft className="w-3.5 h-3.5" />
        <span>{widgetsVisible ? 'Hide Desktop Widgets' : 'Show Desktop Widgets'}</span>
      </button>
      <div className="my-1 border-t border-black/10 dark:border-white/10" />
      <button
        type="button"
        role="menuitem"
        className={itemBtn}
        onClick={() => {
          onGetInfo();
          onClose();
        }}
      >
        <Info className="w-3.5 h-3.5" />
        <span>Get Info</span>
      </button>
    </div>
  );
}

interface DesktopInfoModalProps {
  open: boolean;
  desktopItemCount: number;
  wallpaperName: string;
  onClose: () => void;
}

export function DesktopInfoModal({
  open,
  desktopItemCount,
  wallpaperName,
  onClose,
}: DesktopInfoModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[8400] flex items-center justify-center bg-black/25 px-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-label="Desktop Info"
        data-testid="desktop-info-modal"
        className="w-72 rounded-2xl bg-white/90 dark:bg-neutral-900/90 backdrop-blur-2xl border border-black/15 dark:border-white/15 shadow-2xl p-4 text-neutral-900 dark:text-neutral-100 select-none animate-mac-popover"
      >
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold">Desktop Info</h3>
          <button
            type="button"
            aria-label="Close Desktop Info"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-black/10 dark:hover:bg-white/10"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="space-y-2 text-xs">
          <div className="flex justify-between py-1 border-b border-black/5 dark:border-white/5">
            <span className="text-neutral-500 dark:text-neutral-400">Kind</span>
            <span className="font-medium">Desktop Workspace</span>
          </div>
          <div className="flex justify-between py-1 border-b border-black/5 dark:border-white/5">
            <span className="text-neutral-500 dark:text-neutral-400">Items</span>
            <span className="font-medium tabular-nums">{desktopItemCount} items</span>
          </div>
          <div className="flex justify-between py-1 border-b border-black/5 dark:border-white/5">
            <span className="text-neutral-500 dark:text-neutral-400">Wallpaper</span>
            <span className="font-medium">{wallpaperName}</span>
          </div>
          <div className="flex justify-between py-1">
            <span className="text-neutral-500 dark:text-neutral-400">Storage</span>
            <span className="font-medium tabular-nums">412 GB available</span>
          </div>
        </div>
      </div>
    </div>
  );
}
