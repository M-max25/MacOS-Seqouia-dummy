import React, { useEffect, useMemo, useState } from 'react';
import { Calculator, FileText, Search } from 'lucide-react';
import { APP_REGISTRY } from '../data/osData';
import type { AppId, NoteItem, VirtualFileItem } from '../types/os';
import { evaluateSpotlightMath } from '../utils/calculator';
import { AppIcon } from './icons/MacIcons';

interface SpotlightModalProps {
  open: boolean;
  onClose: () => void;
  notes: NoteItem[];
  files: VirtualFileItem[];
  onLaunchApp: (appId: AppId, payload?: { fileId?: string; folderId?: string }) => void;
}

interface SpotlightItem {
  id: string;
  label: string;
  subtitle: string;
  kind: 'math' | 'app' | 'file' | 'note';
  appId: AppId;
  fileId?: string;
}

export function SpotlightModal({
  open,
  onClose,
  notes,
  files,
  onLaunchApp,
}: SpotlightModalProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIndex(0);
    }
  }, [open]);

  const results = useMemo<SpotlightItem[]>(() => {
    const q = query.trim();
    const ql = q.toLowerCase();

    const mathVal = evaluateSpotlightMath(q);
    const mathItem: SpotlightItem[] = mathVal
      ? [
          {
            id: 'math-result',
            label: `${q} = ${mathVal}`,
            subtitle: 'Instant Calculation · Open Calculator',
            kind: 'math',
            appId: 'calculator',
          },
        ]
      : [];

    const appItems: SpotlightItem[] = APP_REGISTRY.filter((a) => a.id !== 'about').map(
      (app) => ({
        id: `app-${app.id}`,
        label: app.name,
        subtitle: app.description,
        kind: 'app',
        appId: app.id,
      })
    );

    const fileItems: SpotlightItem[] = files
      .filter((f) => f.kind === 'text' && f.parentId !== 'trash')
      .map((f) => ({
        id: `file-${f.id}`,
        label: f.name,
        subtitle: `Document · ${f.size}`,
        kind: 'file',
        appId: 'textedit',
        fileId: f.id,
      }));

    const noteItems: SpotlightItem[] = notes.map((n) => ({
      id: `note-${n.id}`,
      label: n.title || 'Untitled Note',
      subtitle: `Note · ${n.updatedAt}`,
      kind: 'note',
      appId: 'notes',
    }));

    const all = [...appItems, ...fileItems, ...noteItems];
    if (!ql) return appItems.slice(0, 6);

    const filtered = all.filter(
      (item) =>
        item.label.toLowerCase().includes(ql) ||
        item.subtitle.toLowerCase().includes(ql)
    );
    return [...mathItem, ...filtered].slice(0, 8);
  }, [query, notes, files]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  if (!open) return null;

  const activateItem = (item: SpotlightItem) => {
    onLaunchApp(item.appId, item.fileId ? { fileId: item.fileId } : undefined);
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        results.length > 0 ? (prev - 1 + results.length) % results.length : 0
      );
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      e.preventDefault();
      activateItem(results[selectedIndex]);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[8500] flex items-start justify-center pt-[16vh] px-4 bg-black/20"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        data-testid="spotlight-modal"
        role="dialog"
        aria-label="Spotlight Search"
        onKeyDown={handleKeyDown}
        className="w-full max-w-[580px] rounded-2xl bg-white/80 dark:bg-neutral-900/80 backdrop-blur-2xl border border-black/15 dark:border-white/20 shadow-2xl overflow-hidden text-neutral-900 dark:text-white animate-mac-popover"
      >
        <div className="flex items-center gap-3 px-4 h-14 border-b border-black/10 dark:border-white/10">
          <Search className="w-5 h-5 text-neutral-500 dark:text-neutral-400 shrink-0" />
          <label htmlFor="spotlight-input" className="sr-only">
            Search apps, files, and notes
          </label>
          <input
            id="spotlight-input"
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Spotlight Search or Math (e.g. 24 * 15)"
            className="w-full bg-transparent text-lg font-normal placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:outline-none"
          />
        </div>

        <div className="p-2 max-h-[340px] overflow-y-auto mac-scroll">
          {results.length === 0 ? (
            <div className="py-8 text-center text-sm text-neutral-500 dark:text-neutral-400">
              No results for &ldquo;{query}&rdquo;
            </div>
          ) : (
            results.map((item, idx) => {
              const active = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => activateItem(item)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`w-full px-3 py-2 rounded-xl flex items-center justify-between gap-3 text-left transition-colors ${
                    active
                      ? 'bg-blue-500 text-white'
                      : 'hover:bg-black/5 dark:hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {item.kind === 'math' ? (
                      <div className="w-8 h-8 rounded-lg bg-amber-500 text-white flex items-center justify-center shrink-0">
                        <Calculator className="w-4 h-4" />
                      </div>
                    ) : item.kind === 'file' ? (
                      <div className="w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-700 flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4 text-slate-700 dark:text-slate-200" />
                      </div>
                    ) : (
                      <AppIcon appId={item.appId} className="w-8 h-8 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate tabular-nums">
                        {item.label}
                      </div>
                      <div
                        className={`text-xs truncate ${
                          active ? 'text-white/80' : 'text-neutral-500 dark:text-neutral-400'
                        }`}
                      >
                        {item.subtitle}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`text-[11px] uppercase tracking-wider shrink-0 ${
                      active ? 'text-white/85' : 'text-neutral-400'
                    }`}
                  >
                    {item.kind}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
