import React, { useEffect, useRef, useState } from 'react';
import { FileText, Folder, HardDrive } from 'lucide-react';
import type { AppId, VirtualFileItem } from '../types/os';
import {
  normalizeSelectionRect,
  rectsIntersect,
  type SelectionRect,
} from '../utils/cursorPhysics';

interface DesktopIconsProps {
  files: VirtualFileItem[];
  sortedAlphabetically: boolean;
  cleanUpTick?: number;
  onOpenIcon: (appId: AppId, payload?: { folderId?: string; fileId?: string }) => void;
  onContextMenuDesktop: (pos: { x: number; y: number }) => void;
  onContextMenuFile: (item: VirtualFileItem, pos: { x: number; y: number }) => void;
}

interface DragGhostState {
  id: string;
  name: string;
  kind: 'drive' | 'folder' | 'text';
  x: number;
  y: number;
}

export function DesktopIcons({
  files,
  sortedAlphabetically,
  cleanUpTick = 0,
  onOpenIcon,
  onContextMenuDesktop,
  onContextMenuFile,
}: DesktopIconsProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [marquee, setMarquee] = useState<SelectionRect | null>(null);
  const [iconOffsets, setIconOffsets] = useState<Record<string, { x: number; y: number }>>({});
  const [dragGhost, setDragGhost] = useState<DragGhostState | null>(null);
  const iconRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const dragSuppressClickRef = useRef(false);

  useEffect(() => {
    if (cleanUpTick > 0) {
      setIconOffsets({});
      setSelectedIds([]);
    }
  }, [cleanUpTick]);

  const desktopFiles = files.filter((f) => f.parentId === 'desktop');
  const orderedFiles = sortedAlphabetically
    ? [...desktopFiles].sort((a, b) => a.name.localeCompare(b.name))
    : desktopFiles;

  const items: Array<{
    id: string;
    name: string;
    kind: 'drive' | 'folder' | 'text';
    targetApp: AppId;
    folderId?: string;
    fileId?: string;
  }> = [
    {
      id: 'icon-hd',
      name: 'Macintosh HD',
      kind: 'drive',
      targetApp: 'finder',
      folderId: 'macintosh_hd',
    },
    ...orderedFiles.map((f) => ({
      id: f.id,
      name: f.name,
      kind: (f.kind === 'folder' ? 'folder' : 'text') as 'folder' | 'text',
      targetApp: (f.kind === 'folder' ? 'finder' : 'textedit') as AppId,
      folderId: f.targetFolder,
      fileId: f.id,
    })),
  ];

  const renderGlyph = (kind: 'drive' | 'folder' | 'text') => {
    switch (kind) {
      case 'drive':
        return (
          <div className="w-12 h-12 rounded-xl bg-gradient-to-b from-slate-100 to-slate-300 border border-white/60 shadow-lg flex items-center justify-center">
            <HardDrive className="w-7 h-7 text-slate-700" />
          </div>
        );
      case 'folder':
        return (
          <div className="w-12 h-12 rounded-xl bg-gradient-to-b from-sky-300 to-blue-500 border border-white/40 shadow-lg flex items-center justify-center">
            <Folder className="w-7 h-7 text-white fill-white/25" />
          </div>
        );
      case 'text':
        return (
          <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 shadow-lg flex items-center justify-center">
            <FileText className="w-7 h-7 text-slate-600" />
          </div>
        );
    }
  };

  const handleDesktopPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || e.target !== e.currentTarget) return;
    const startX = e.clientX;
    const startY = e.clientY;
    setSelectedIds([]);

    const handleMove = (moveEvent: PointerEvent) => {
      const rect = normalizeSelectionRect(
        startX,
        startY,
        moveEvent.clientX,
        moveEvent.clientY
      );
      if (rect.width < 4 && rect.height < 4) return;

      setMarquee(rect);
      const hitIds: string[] = [];
      iconRefs.current.forEach((btn, id) => {
        const box = btn.getBoundingClientRect();
        if (
          rectsIntersect(rect, {
            left: box.left,
            top: box.top,
            width: box.width,
            height: box.height,
          })
        ) {
          hitIds.push(id);
        }
      });
      setSelectedIds(hitIds);
    };

    const handleUp = () => {
      setMarquee(null);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  const handleIconPointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    icon: (typeof items)[number]
  ) => {
    if (e.button !== 0) return;
    const startX = e.clientX;
    const startY = e.clientY;
    const currentOffset = iconOffsets[icon.id] ?? { x: 0, y: 0 };
    let dragging = false;

    const handleMove = (moveEvent: PointerEvent) => {
      const dx = moveEvent.clientX - startX;
      const dy = moveEvent.clientY - startY;
      if (!dragging && Math.hypot(dx, dy) > 8) {
        dragging = true;
        dragSuppressClickRef.current = true;
        setSelectedIds((prev) => (prev.includes(icon.id) ? prev : [icon.id]));
      }
      if (dragging) {
        setDragGhost({
          id: icon.id,
          name: icon.name,
          kind: icon.kind,
          x: moveEvent.clientX,
          y: moveEvent.clientY,
        });
      }
    };

    const handleUp = (upEvent: PointerEvent) => {
      if (dragging) {
        const dx = upEvent.clientX - startX;
        const dy = upEvent.clientY - startY;
        setIconOffsets((prev) => ({
          ...prev,
          [icon.id]: {
            x: currentOffset.x + dx,
            y: currentOffset.y + dy,
          },
        }));
        setDragGhost(null);
        window.setTimeout(() => {
          dragSuppressClickRef.current = false;
        }, 0);
      }
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  return (
    <div
      className="fixed inset-0 top-7 bottom-20 z-[1] p-4 flex flex-col flex-wrap-reverse content-start items-end gap-3 select-none"
      data-testid="desktop-icons"
      onContextMenu={(e) => {
        if ((e.target as HTMLElement).closest('button')) return;
        e.preventDefault();
        onContextMenuDesktop({ x: e.clientX, y: e.clientY });
      }}
      onPointerDown={handleDesktopPointerDown}
    >
      {items.map((icon) => {
        const selected = selectedIds.includes(icon.id);
        const isBeingDragged = dragGhost?.id === icon.id;
        const offset = iconOffsets[icon.id];
        return (
          <button
            key={icon.id}
            ref={(el) => {
              if (el) {
                iconRefs.current.set(icon.id, el);
              } else {
                iconRefs.current.delete(icon.id);
              }
            }}
            type="button"
            data-selected={selected ? 'true' : 'false'}
            onPointerDown={(e) => handleIconPointerDown(e, icon)}
            onClick={(e) => {
              if (dragSuppressClickRef.current) return;
              if (e.metaKey || e.ctrlKey) {
                setSelectedIds((prev) =>
                  prev.includes(icon.id)
                    ? prev.filter((id) => id !== icon.id)
                    : [...prev, icon.id]
                );
              } else {
                setSelectedIds([icon.id]);
              }
            }}
            onDoubleClick={() =>
              onOpenIcon(icon.targetApp, {
                folderId: icon.folderId,
                fileId: icon.fileId,
              })
            }
            onContextMenu={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (!icon.fileId) return;
              const vfsItem = files.find((f) => f.id === icon.fileId);
              if (vfsItem) {
                setSelectedIds([icon.id]);
                onContextMenuFile(vfsItem, { x: e.clientX, y: e.clientY });
              }
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                onOpenIcon(icon.targetApp, {
                  folderId: icon.folderId,
                  fileId: icon.fileId,
                });
              }
            }}
            aria-label={icon.name}
            style={
              offset
                ? { transform: `translate3d(${offset.x}px, ${offset.y}px, 0)` }
                : undefined
            }
            className={`w-28 py-1.5 px-1 rounded-lg flex flex-col items-center gap-1.5 transition-[opacity,background-color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 ${
              isBeingDragged ? 'opacity-40' : 'hover:bg-white/10'
            }`}
          >
            <div
              className={`p-1 rounded-xl transition-colors duration-150 ${
                selected ? 'bg-black/25 ring-1 ring-white/40' : ''
              }`}
            >
              {renderGlyph(icon.kind)}
            </div>
            <span
              className={`px-1.5 py-0.5 rounded text-xs font-medium text-white text-center leading-tight drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)] line-clamp-2 transition-colors duration-150 ${
                selected ? 'bg-blue-600' : ''
              }`}
            >
              {icon.name}
            </span>
          </button>
        );
      })}

      {/* Translucent macOS Marquee Selection Box */}
      {marquee && (
        <div
          aria-hidden="true"
          data-testid="desktop-marquee"
          className="fixed z-[15] bg-blue-500/20 border border-blue-400/80 rounded-[2px] pointer-events-none"
          style={{
            left: marquee.left,
            top: marquee.top,
            width: marquee.width,
            height: marquee.height,
          }}
        />
      )}

      {/* Translucent Drag Ghost when moving desktop icons */}
      {dragGhost && (
        <div
          aria-hidden="true"
          data-testid="desktop-drag-ghost"
          className="fixed z-[6800] w-28 py-1.5 px-1 rounded-lg flex flex-col items-center gap-1.5 pointer-events-none opacity-80 scale-95 drop-shadow-2xl"
          style={{
            left: dragGhost.x - 56,
            top: dragGhost.y - 36,
          }}
        >
          <div className="p-1 rounded-xl bg-black/20 ring-1 ring-white/30">
            {renderGlyph(dragGhost.kind)}
          </div>
          <span className="px-1.5 py-0.5 rounded text-xs font-medium text-white bg-blue-600/90 text-center leading-tight line-clamp-2">
            {dragGhost.name}
          </span>
        </div>
      )}
    </div>
  );
}
