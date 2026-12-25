import React, { useEffect, useRef, useState } from 'react';
import {
  Copy,
  ExternalLink,
  Info,
  Minimize2,
  Pencil,
  Power,
  Trash2,
  X,
} from 'lucide-react';
import type { AppId, VirtualFileItem } from '../types/os';

interface FileContextMenuProps {
  item: VirtualFileItem | null;
  position: { x: number; y: number } | null;
  onClose: () => void;
  onOpen: (item: VirtualFileItem) => void;
  onRename: (item: VirtualFileItem) => void;
  onDuplicate: (item: VirtualFileItem) => void;
  onGetInfo: (item: VirtualFileItem) => void;
  onMoveToTrash: (item: VirtualFileItem) => void;
}

export function FileContextMenu({
  item,
  position,
  onClose,
  onOpen,
  onRename,
  onDuplicate,
  onGetInfo,
  onMoveToTrash,
}: FileContextMenuProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!position) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [position, onClose]);

  if (!item || !position) return null;

  const left = Math.min(position.x, (typeof window !== 'undefined' ? window.innerWidth : 1440) - 200);
  const top = Math.max(32, Math.min(position.y, (typeof window !== 'undefined' ? window.innerHeight : 900) - 210));
  const rowCls =
    'w-full px-3 py-1.5 rounded-[5px] text-left flex items-center gap-2.5 text-[13px] hover:bg-blue-500 hover:text-white transition-colors';

  return (
    <div
      ref={ref}
      role="menu"
      aria-label="File context menu"
      data-testid="file-context-menu"
      style={{ top, left }}
      className="fixed w-44 p-1.5 rounded-xl bg-white/88 dark:bg-neutral-900/88 backdrop-blur-2xl border border-black/15 dark:border-white/15 shadow-2xl text-neutral-900 dark:text-neutral-100 z-[8150] select-none animate-mac-popover"
    >
      <button type="button" role="menuitem" className={rowCls} onClick={() => { onOpen(item); onClose(); }}>
        <ExternalLink className="w-3.5 h-3.5" />
        <span>Open</span>
      </button>
      {item.kind !== 'app' && (
        <>
          <button type="button" role="menuitem" className={rowCls} onClick={() => { onRename(item); onClose(); }}>
            <Pencil className="w-3.5 h-3.5" />
            <span>Rename</span>
          </button>
          <button type="button" role="menuitem" className={rowCls} onClick={() => { onDuplicate(item); onClose(); }}>
            <Copy className="w-3.5 h-3.5" />
            <span>Duplicate</span>
          </button>
        </>
      )}
      <button type="button" role="menuitem" className={rowCls} onClick={() => { onGetInfo(item); onClose(); }}>
        <Info className="w-3.5 h-3.5" />
        <span>Get Info</span>
      </button>
      {item.kind !== 'app' && item.parentId !== 'trash' && (
        <>
          <div className="my-1 border-t border-black/10 dark:border-white/10" />
          <button
            type="button"
            role="menuitem"
            className="w-full px-3 py-1.5 rounded-[5px] text-left flex items-center gap-2.5 text-[13px] text-rose-600 dark:text-rose-400 hover:bg-rose-500 hover:text-white transition-colors"
            onClick={() => { onMoveToTrash(item); onClose(); }}
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Move to Trash</span>
          </button>
        </>
      )}
    </div>
  );
}

interface DockContextMenuProps {
  appId: AppId | null;
  appName: string;
  isOpen: boolean;
  isMinimized: boolean;
  trashedCount: number;
  position: { x: number; y: number } | null;
  onClose: () => void;
  onOpen: (appId: AppId) => void;
  onToggleMinimize: (appId: AppId) => void;
  onQuit: (appId: AppId) => void;
  onEmptyTrash: () => void;
}

export function DockContextMenu({
  appId,
  appName,
  isOpen,
  isMinimized,
  trashedCount,
  position,
  onClose,
  onOpen,
  onToggleMinimize,
  onQuit,
  onEmptyTrash,
}: DockContextMenuProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!position) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [position, onClose]);

  if (!appId || !position) return null;

  const left = Math.max(8, Math.min(position.x - 80, (typeof window !== 'undefined' ? window.innerWidth : 1440) - 180));
  const bottom = Math.max(84, (typeof window !== 'undefined' ? window.innerHeight : 900) - position.y + 10);
  const rowCls =
    'w-full px-3 py-1.5 rounded-[5px] text-left flex items-center gap-2 text-[13px] hover:bg-blue-500 hover:text-white transition-colors';

  return (
    <div
      ref={ref}
      role="menu"
      aria-label={`${appName} dock menu`}
      data-testid="dock-context-menu"
      style={{ left, bottom }}
      className="fixed w-44 p-1.5 rounded-xl bg-white/88 dark:bg-neutral-900/88 backdrop-blur-2xl border border-black/15 dark:border-white/15 shadow-2xl text-neutral-900 dark:text-neutral-100 z-[8150] select-none animate-mac-popover"
    >
      <div className="px-3 py-1 text-[11px] font-semibold text-neutral-500 dark:text-neutral-400 truncate">
        {appName}
      </div>
      <button type="button" role="menuitem" className={rowCls} onClick={() => { onOpen(appId); onClose(); }}>
        <ExternalLink className="w-3.5 h-3.5" />
        <span>Open</span>
      </button>
      {appId === 'trash' && (
        <button
          type="button"
          role="menuitem"
          disabled={trashedCount === 0}
          className="w-full px-3 py-1.5 rounded-[5px] text-left flex items-center gap-2 text-[13px] text-rose-600 dark:text-rose-400 hover:bg-rose-500 hover:text-white disabled:opacity-40 transition-colors"
          onClick={() => { onEmptyTrash(); onClose(); }}
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Empty Trash</span>
        </button>
      )}
      {isOpen && appId !== 'launchpad' && (
        <>
          <button type="button" role="menuitem" className={rowCls} onClick={() => { onToggleMinimize(appId); onClose(); }}>
            <Minimize2 className="w-3.5 h-3.5" />
            <span>{isMinimized ? 'Show' : 'Minimize'}</span>
          </button>
          <div className="my-1 border-t border-black/10 dark:border-white/10" />
          <button
            type="button"
            role="menuitem"
            className="w-full px-3 py-1.5 rounded-[5px] text-left flex items-center gap-2 text-[13px] text-rose-600 dark:text-rose-400 hover:bg-rose-500 hover:text-white transition-colors"
            onClick={() => { onQuit(appId); onClose(); }}
          >
            <Power className="w-3.5 h-3.5" />
            <span>Quit</span>
          </button>
        </>
      )}
    </div>
  );
}

interface RenameItemModalProps {
  item: VirtualFileItem | null;
  onClose: () => void;
  onConfirm: (fileId: string, newName: string) => string | undefined;
}

export function RenameItemModal({ item, onClose, onConfirm }: RenameItemModalProps) {
  const [name, setName] = useState(item?.name ?? '');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setName(item?.name ?? '');
    setError(null);
  }, [item]);

  if (!item) return null;

  return (
    <div
      className="fixed inset-0 z-[8450] flex items-center justify-center bg-black/30 px-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        role="dialog"
        aria-label="Rename Item"
        data-testid="rename-modal"
        onSubmit={(e) => {
          e.preventDefault();
          const err = onConfirm(item.id, name);
          if (err) setError(err);
          else onClose();
        }}
        className="w-80 rounded-2xl bg-white/92 dark:bg-neutral-900/92 backdrop-blur-2xl border border-black/15 dark:border-white/15 shadow-2xl p-4 text-neutral-900 dark:text-neutral-100 animate-mac-popover"
      >
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold">Rename Item</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cancel rename"
            className="p-1 rounded-full hover:bg-black/10 dark:hover:bg-white/10"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
        <input
          type="text"
          value={name}
          autoFocus
          onChange={(e) => {
            setName(e.target.value);
            setError(null);
          }}
          aria-label="New name"
          className="w-full h-9 px-3 rounded-lg bg-black/5 dark:bg-white/10 border border-black/10 dark:border-white/15 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/60"
        />
        {error && <p className="text-xs text-rose-500 mt-1.5">{error}</p>}
        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-500 hover:bg-blue-600 text-white"
          >
            Rename
          </button>
        </div>
      </form>
    </div>
  );
}

interface FileInfoModalProps {
  item: VirtualFileItem | null;
  onClose: () => void;
}

export function FileInfoModal({ item, onClose }: FileInfoModalProps) {
  if (!item) return null;

  return (
    <div
      className="fixed inset-0 z-[8450] flex items-center justify-center bg-black/30 px-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-label="Item Info"
        data-testid="file-info-modal"
        className="w-72 rounded-2xl bg-white/92 dark:bg-neutral-900/92 backdrop-blur-2xl border border-black/15 dark:border-white/15 shadow-2xl p-4 text-neutral-900 dark:text-neutral-100 select-none animate-mac-popover"
      >
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold truncate pr-2">{item.name}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Item Info"
            className="p-1 rounded-full hover:bg-black/10 dark:hover:bg-white/10"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="space-y-2 text-xs">
          <div className="flex justify-between py-1 border-b border-black/5 dark:border-white/5">
            <span className="text-neutral-500 dark:text-neutral-400">Kind</span>
            <span className="font-medium capitalize">{item.kind}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-black/5 dark:border-white/5">
            <span className="text-neutral-500 dark:text-neutral-400">Size</span>
            <span className="font-medium tabular-nums">{item.size}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-black/5 dark:border-white/5">
            <span className="text-neutral-500 dark:text-neutral-400">Location</span>
            <span className="font-medium capitalize">{item.parentId.replace('_', ' ')}</span>
          </div>
          <div className="flex justify-between py-1">
            <span className="text-neutral-500 dark:text-neutral-400">Modified</span>
            <span className="font-medium">{item.modified}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
