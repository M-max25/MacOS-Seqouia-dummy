import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  FileText,
  Folder,
  FolderOpen,
  FolderPlus,
  HardDrive,
  LayoutGrid,
  List,
  Monitor,
  Search,
  Trash2,
} from 'lucide-react';
import type { AppId, FinderLocationId, VirtualFileItem } from '../../types/os';
import { AppIcon } from '../icons/MacIcons';

interface FinderAppProps {
  initialLocation?: FinderLocationId;
  files: VirtualFileItem[];
  onOpenApp: (appId: AppId, payload?: { fileId?: string }) => void;
  onCreateFolder: (parentId: FinderLocationId) => void;
  onMoveToTrash: (fileId: string) => void;
  onContextMenuFile: (item: VirtualFileItem, pos: { x: number; y: number }) => void;
}

const SIDEBAR_LOCATIONS: Array<{
  id: FinderLocationId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'recents', label: 'Recents', icon: Clock },
  { id: 'desktop', label: 'Desktop', icon: Monitor },
  { id: 'applications', label: 'Applications', icon: FolderOpen },
  { id: 'documents', label: 'Documents', icon: FileText },
  { id: 'downloads', label: 'Downloads', icon: Download },
  { id: 'macintosh_hd', label: 'Macintosh HD', icon: HardDrive },
  { id: 'trash', label: 'Trash', icon: Trash2 },
];

export function FinderApp({
  initialLocation = 'desktop',
  files,
  onOpenApp,
  onCreateFolder,
  onMoveToTrash,
  onContextMenuFile,
}: FinderAppProps) {
  const [history, setHistory] = useState<FinderLocationId[]>([initialLocation]);
  const [historyIdx, setHistoryIdx] = useState(0);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [search, setSearch] = useState('');
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);

  useEffect(() => {
    setHistory([initialLocation]);
    setHistoryIdx(0);
    setSelectedFileId(null);
  }, [initialLocation]);

  const currentLocation = history[historyIdx];

  const navigateTo = (loc: FinderLocationId) => {
    if (loc === 'trash') {
      onOpenApp('trash');
      return;
    }
    if (loc === currentLocation) return;
    const nextHistory = [...history.slice(0, historyIdx + 1), loc];
    setHistory(nextHistory);
    setHistoryIdx(nextHistory.length - 1);
    setSelectedFileId(null);
  };

  const canGoBack = historyIdx > 0;
  const canGoForward = historyIdx < history.length - 1;

  const items = files
    .filter((file) => {
      if (currentLocation === 'recents') {
        return (file.kind === 'text' || file.kind === 'pdf') && file.parentId !== 'trash';
      }
      return file.parentId === currentLocation;
    })
    .filter((file) => file.name.toLowerCase().includes(search.trim().toLowerCase()));

  const selectedItem = items.find((f) => f.id === selectedFileId);
  const locationLabel =
    SIDEBAR_LOCATIONS.find((s) => s.id === currentLocation)?.label ?? 'Finder';

  const handleOpenItem = (item: VirtualFileItem) => {
    if (item.kind === 'folder' && item.targetFolder) {
      navigateTo(item.targetFolder);
    } else if (item.kind === 'app' && item.targetApp) {
      onOpenApp(item.targetApp);
    } else if (item.kind === 'text' || item.content !== undefined) {
      onOpenApp('textedit', { fileId: item.id });
    }
  };

  const renderItemIcon = (item: VirtualFileItem, sizeClass = 'w-12 h-12') => {
    if (item.kind === 'app' && item.targetApp) {
      return <AppIcon appId={item.targetApp} className={sizeClass} />;
    }
    if (item.kind === 'folder') {
      return (
        <div
          className={`${sizeClass} rounded-xl bg-gradient-to-b from-sky-300 to-blue-500 flex items-center justify-center shadow-sm`}
        >
          <Folder className="w-6 h-6 text-white fill-white/25" />
        </div>
      );
    }
    return (
      <div
        className={`${sizeClass} rounded-xl bg-white dark:bg-neutral-800 border border-black/10 dark:border-white/15 flex items-center justify-center shadow-sm`}
      >
        <FileText className="w-6 h-6 text-slate-600 dark:text-slate-300" />
      </div>
    );
  };

  const canCreateHere =
    currentLocation === 'desktop' ||
    currentLocation === 'documents' ||
    currentLocation === 'downloads';

  return (
    <div className="flex h-full text-neutral-900 dark:text-neutral-100 select-none">
      {/* Sidebar */}
      <aside className="w-44 shrink-0 bg-neutral-100/75 dark:bg-neutral-900/60 border-r border-black/10 dark:border-white/10 p-2.5 flex flex-col gap-1 overflow-y-auto mac-scroll">
        <div className="px-2 py-1 text-[11px] font-semibold text-neutral-500 dark:text-neutral-400">
          Favorites
        </div>
        {SIDEBAR_LOCATIONS.map((loc) => {
          const Icon = loc.icon;
          const active = currentLocation === loc.id;
          return (
            <button
              key={loc.id}
              type="button"
              onClick={() => navigateTo(loc.id)}
              className={`w-full px-2.5 py-1.5 rounded-lg flex items-center gap-2 text-[13px] font-medium transition-colors text-left ${
                active
                  ? 'bg-blue-500 text-white'
                  : 'text-neutral-700 dark:text-neutral-200 hover:bg-black/5 dark:hover:bg-white/10'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{loc.label}</span>
            </button>
          );
        })}
      </aside>

      {/* Main Finder Pane */}
      <div className="flex-1 flex flex-col min-w-0 bg-white/90 dark:bg-neutral-950/75">
        {/* Toolbar */}
        <div className="h-11 px-3 border-b border-black/10 dark:border-white/10 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Back"
                disabled={!canGoBack}
                onClick={() => setHistoryIdx((i) => Math.max(0, i - 1))}
                className="p-1 rounded-md hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-30 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Forward"
                disabled={!canGoForward}
                onClick={() => setHistoryIdx((i) => Math.min(history.length - 1, i + 1))}
                className="p-1 rounded-md hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-30 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <span className="text-sm font-semibold truncate">{locationLabel}</span>
          </div>

          <div className="flex items-center gap-1.5">
            {canCreateHere && (
              <button
                type="button"
                aria-label="New Folder"
                onClick={() => onCreateFolder(currentLocation)}
                className="p-1.5 rounded-md hover:bg-black/5 dark:hover:bg-white/10 text-neutral-600 dark:text-neutral-300 transition-colors"
              >
                <FolderPlus className="w-4 h-4" />
              </button>
            )}

            {selectedItem && selectedItem.kind !== 'app' && (
              <button
                type="button"
                aria-label={`Move ${selectedItem.name} to Trash`}
                onClick={() => {
                  onMoveToTrash(selectedItem.id);
                  setSelectedFileId(null);
                }}
                className="px-2 py-1 rounded-md bg-rose-500/15 hover:bg-rose-500/25 text-rose-600 dark:text-rose-400 text-xs font-medium flex items-center gap-1 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Trash</span>
              </button>
            )}

            <div className="flex items-center p-0.5 rounded-lg bg-black/5 dark:bg-white/10">
              <button
                type="button"
                aria-label="Icon view"
                onClick={() => setViewMode('grid')}
                className={`p-1 rounded-md transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-white dark:bg-neutral-700 shadow-sm'
                    : 'opacity-60 hover:opacity-100'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                aria-label="List view"
                onClick={() => setViewMode('list')}
                className={`p-1 rounded-md transition-colors ${
                  viewMode === 'list'
                    ? 'bg-white dark:bg-neutral-700 shadow-sm'
                    : 'opacity-60 hover:opacity-100'
                }`}
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="relative w-32 sm:w-40">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search"
                aria-label="Search files"
                className="w-full h-7 pl-7 pr-2 rounded-md bg-black/5 dark:bg-white/10 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/60"
              />
            </div>
          </div>
        </div>

        {/* File Area */}
        <div
          className="flex-1 overflow-y-auto p-4 mac-scroll"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSelectedFileId(null);
          }}
        >
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-sm text-neutral-500 dark:text-neutral-400">
              No items found in {locationLabel}
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
              {items.map((item) => {
                const selected = selectedFileId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedFileId(item.id)}
                    onDoubleClick={() => handleOpenItem(item)}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setSelectedFileId(item.id);
                      onContextMenuFile(item, { x: e.clientX, y: e.clientY });
                    }}
                    className={`p-2.5 rounded-xl flex flex-col items-center gap-2 text-center transition-colors ${
                      selected
                        ? 'bg-blue-500/15 ring-1 ring-blue-500/60'
                        : 'hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                  >
                    {renderItemIcon(item)}
                    <span className="text-xs font-medium leading-tight line-clamp-2 break-words">
                      {item.name}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-black/10 dark:border-white/10 text-neutral-500 dark:text-neutral-400">
                  <th className="py-1.5 px-2 font-medium">Name</th>
                  <th className="py-1.5 px-2 font-medium">Date Modified</th>
                  <th className="py-1.5 px-2 font-medium text-right">Size</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => {
                  const selected = selectedFileId === item.id;
                  return (
                    <tr
                      key={item.id}
                      onClick={() => setSelectedFileId(item.id)}
                      onDoubleClick={() => handleOpenItem(item)}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setSelectedFileId(item.id);
                        onContextMenuFile(item, { x: e.clientX, y: e.clientY });
                      }}
                      className={`cursor-pointer border-b border-black/5 dark:border-white/5 transition-colors duration-150 ${
                        selected
                          ? 'bg-blue-500 text-white'
                          : 'hover:bg-black/5 dark:hover:bg-white/5'
                      }`}
                    >
                      <td className="py-2 px-2 flex items-center gap-2 font-medium">
                        {renderItemIcon(item, 'w-5 h-5')}
                        <span>{item.name}</span>
                      </td>
                      <td className="py-2 px-2 opacity-75">{item.modified}</td>
                      <td className="py-2 px-2 text-right tabular-nums opacity-75">{item.size}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Bottom Status Strip */}
        <div className="h-7 px-3 border-t border-black/10 dark:border-white/10 flex items-center justify-between text-[11px] text-neutral-500 dark:text-neutral-400 shrink-0">
          <span className="truncate font-mono-mac text-[10.5px]">
            {currentLocation === 'macintosh_hd'
              ? '/'
              : currentLocation === 'applications'
              ? '/Applications'
              : `/Users/alex/${locationLabel}`}
          </span>
          <span className="tabular-nums shrink-0">{items.length} items</span>
        </div>
      </div>
    </div>
  );
}
