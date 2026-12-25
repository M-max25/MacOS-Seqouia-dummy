import React, { useState } from 'react';
import { FileText, Folder, RotateCcw, Trash2 } from 'lucide-react';
import type { VirtualFileItem } from '../../types/os';

interface TrashAppProps {
  files: VirtualFileItem[];
  onRestoreItem: (fileId: string) => void;
  onEmptyTrash: () => void;
}

export function TrashApp({ files, onRestoreItem, onEmptyTrash }: TrashAppProps) {
  const [confirmEmpty, setConfirmEmpty] = useState(false);
  const trashedItems = files.filter((f) => f.parentId === 'trash');

  return (
    <div className="h-full flex flex-col bg-white/95 dark:bg-neutral-950/90 text-neutral-900 dark:text-neutral-100 select-none">
      {/* Toolbar */}
      <div className="h-11 px-4 border-b border-black/10 dark:border-white/10 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Trash2 className="w-4 h-4 text-neutral-500" />
          <span>Trash</span>
          <span className="text-xs font-normal text-neutral-500 tabular-nums">
            ({trashedItems.length} {trashedItems.length === 1 ? 'item' : 'items'})
          </span>
        </div>

        {trashedItems.length > 0 && !confirmEmpty && (
          <button
            type="button"
            onClick={() => setConfirmEmpty(true)}
            className="px-3 py-1 rounded-md bg-rose-500 hover:bg-rose-600 text-white text-xs font-medium transition-colors"
          >
            Empty Trash
          </button>
        )}
      </div>

      {/* Inline Confirmation Banner */}
      {confirmEmpty && (
        <div className="px-4 py-2.5 bg-rose-500/10 border-b border-rose-500/25 flex items-center justify-between gap-3 text-xs">
          <span className="font-medium text-rose-700 dark:text-rose-300">
            Permanently erase all {trashedItems.length} item(s) in Trash?
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setConfirmEmpty(false)}
              className="px-2.5 py-1 rounded-md bg-black/10 dark:bg-white/10 font-medium"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                onEmptyTrash();
                setConfirmEmpty(false);
              }}
              className="px-2.5 py-1 rounded-md bg-rose-600 hover:bg-rose-700 text-white font-medium"
            >
              Confirm Empty
            </button>
          </div>
        </div>
      )}

      {/* Trashed Items List */}
      <div className="flex-1 overflow-y-auto p-4 mac-scroll">
        {trashedItems.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center text-neutral-500 dark:text-neutral-400">
            <Trash2 className="w-10 h-10 opacity-35 mb-2" />
            <p className="text-sm font-medium">Trash is empty</p>
            <p className="text-xs opacity-75 mt-0.5">
              Items deleted from Finder or Terminal appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {trashedItems.map((item) => (
              <div
                key={item.id}
                className="p-3 rounded-xl bg-neutral-100/80 dark:bg-neutral-900/75 border border-black/5 dark:border-white/10 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-white dark:bg-neutral-800 border border-black/10 dark:border-white/10 flex items-center justify-center shrink-0">
                    {item.kind === 'folder' ? (
                      <Folder className="w-5 h-5 text-blue-500" />
                    ) : (
                      <FileText className="w-5 h-5 text-neutral-500" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">{item.name}</div>
                    <div className="text-[11px] text-neutral-500 dark:text-neutral-400">
                      Original location: {item.trashedFrom ?? 'desktop'} · {item.size}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onRestoreItem(item.id)}
                  aria-label={`Put Back ${item.name}`}
                  className="px-2.5 py-1 rounded-md bg-blue-500/15 hover:bg-blue-500/25 text-blue-600 dark:text-blue-400 text-xs font-medium flex items-center gap-1.5 shrink-0 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Put Back</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
