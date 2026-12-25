import React, { useState } from 'react';
import { Check, Image as ImageIcon, Maximize2, X } from 'lucide-react';
import { WALLPAPERS } from '../../data/osData';
import type { PhotoSnapshot } from '../../types/os';

interface PhotosAppProps {
  activeWallpaperId: string;
  snapshots: PhotoSnapshot[];
  onSetWallpaper: (wallpaperId: string) => void;
}

export function PhotosApp({
  activeWallpaperId,
  snapshots,
  onSetWallpaper,
}: PhotosAppProps) {
  const [previewId, setPreviewId] = useState<string | null>(null);

  const allItems: Array<{
    id: string;
    name: string;
    subtitle: string;
    src?: string;
    gradientCss?: string;
    isWallpaper: boolean;
    wallpaperId?: string;
  }> = [
    ...WALLPAPERS.map((w) => ({
      id: `wp-${w.id}`,
      name: w.name,
      subtitle: w.subtitle,
      src: w.src,
      gradientCss: w.gradientCss,
      isWallpaper: true,
      wallpaperId: w.id,
    })),
    ...snapshots.map((s) => ({
      id: s.id,
      name: s.name,
      subtitle: `Snapshot · ${s.capturedAt}`,
      src: s.src,
      gradientCss: s.gradientCss,
      isWallpaper: false,
    })),
  ];

  const previewItem = allItems.find((item) => item.id === previewId) ?? null;

  return (
    <div className="relative flex flex-col h-full bg-white/95 dark:bg-neutral-950/90 text-neutral-900 dark:text-neutral-100 select-none">
      {/* Header */}
      <div className="h-12 px-4 border-b border-black/10 dark:border-white/10 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <ImageIcon className="w-4 h-4 text-blue-500" />
          <h3 className="text-sm font-semibold">Library</h3>
        </div>
        <span className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
          {WALLPAPERS.length} Wallpapers · {snapshots.length} Snapshots
        </span>
      </div>

      {/* Gallery Grid */}
      <div className="flex-1 overflow-y-auto p-4 mac-scroll">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
          {allItems.map((item) => {
            const isCurrent = item.wallpaperId === activeWallpaperId;
            return (
              <div
                key={item.id}
                className="group relative rounded-xl overflow-hidden border border-black/10 dark:border-white/10 bg-neutral-100 dark:bg-neutral-900 shadow-sm"
              >
                <button
                  type="button"
                  onClick={() => setPreviewId(item.id)}
                  aria-label={`Preview ${item.name}`}
                  className="block w-full aspect-[16/10] relative overflow-hidden"
                >
                  {item.src ? (
                    <img
                      src={item.src}
                      alt={item.name}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div
                      className="w-full h-full transition-transform duration-300 group-hover:scale-105"
                      style={{ backgroundImage: item.gradientCss }}
                    />
                  )}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center">
                    <Maximize2 className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow" />
                  </div>
                </button>
                <div className="px-2.5 py-2 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold truncate">{item.name}</p>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
                      {item.subtitle}
                    </p>
                  </div>
                  {item.isWallpaper && item.wallpaperId && (
                    <button
                      type="button"
                      onClick={() => onSetWallpaper(item.wallpaperId!)}
                      className={`px-2 py-1 rounded-md text-[11px] font-medium shrink-0 transition-colors ${
                        isCurrent
                          ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center gap-1'
                          : 'bg-blue-500 hover:bg-blue-600 text-white'
                      }`}
                    >
                      {isCurrent ? (
                        <>
                          <Check className="w-3 h-3" />
                          Active
                        </>
                      ) : (
                        'Set'
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Fullscreen Preview Lightbox */}
      {previewItem && (
        <div
          role="dialog"
          aria-label={previewItem.name}
          data-testid="photos-lightbox"
          className="absolute inset-0 z-30 bg-black/90 backdrop-blur-xl flex flex-col p-4"
        >
          <div className="flex items-center justify-between text-white mb-3 shrink-0">
            <div>
              <h4 className="text-sm font-semibold">{previewItem.name}</h4>
              <p className="text-xs text-white/65">{previewItem.subtitle}</p>
            </div>
            <div className="flex items-center gap-2">
              {previewItem.isWallpaper && previewItem.wallpaperId && (
                <button
                  type="button"
                  onClick={() => onSetWallpaper(previewItem.wallpaperId!)}
                  className="px-3 py-1.5 rounded-lg bg-blue-500 hover:bg-blue-600 text-white text-xs font-medium transition-colors"
                >
                  Set as Wallpaper
                </button>
              )}
              <button
                type="button"
                aria-label="Close preview"
                onClick={() => setPreviewId(null)}
                className="p-1.5 rounded-full bg-white/15 hover:bg-white/25 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="flex-1 min-h-0 flex items-center justify-center">
            {previewItem.src ? (
              <img
                src={previewItem.src}
                alt={previewItem.name}
                className="max-w-full max-h-full rounded-xl shadow-2xl object-contain"
              />
            ) : (
              <div
                className="w-full h-full max-w-2xl max-h-96 rounded-xl shadow-2xl"
                style={{ backgroundImage: previewItem.gradientCss }}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
