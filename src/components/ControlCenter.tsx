import React, { useEffect, useRef } from 'react';
import {
  Bluetooth,
  Disc3,
  Moon,
  Pause,
  Play,
  Radio,
  SkipForward,
  Sun,
  Volume2,
  Wifi,
} from 'lucide-react';
import type { ControlCenterState, ThemeMode } from '../types/os';
import { musicEngine, type MusicSnapshot } from '../utils/musicEngine';

interface ControlCenterProps {
  open: boolean;
  onClose: () => void;
  state: ControlCenterState;
  theme: ThemeMode;
  musicSnapshot: MusicSnapshot;
  onToggleTheme: () => void;
  onToggleDnd: () => void;
  onUpdateState: (patch: Partial<ControlCenterState>) => void;
  onOpenMusic: () => void;
}

export function ControlCenter({
  open,
  onClose,
  state,
  theme,
  musicSnapshot,
  onToggleTheme,
  onToggleDnd,
  onUpdateState,
  onOpenMusic,
}: ControlCenterProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('[aria-label="Control Center"]')) return;
      if (panelRef.current && !panelRef.current.contains(target)) {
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
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      ref={panelRef}
      data-testid="control-center"
      role="dialog"
      aria-label="Control Center"
      className="fixed top-9 right-3 w-[312px] p-3 rounded-2xl bg-white/75 dark:bg-neutral-900/75 backdrop-blur-2xl border border-black/10 dark:border-white/15 shadow-2xl z-[8000] text-neutral-900 dark:text-white select-none animate-mac-popover"
    >
      <div className="grid grid-cols-2 gap-2.5">
        {/* Connectivity Cluster */}
        <div className="p-2.5 rounded-xl bg-white/60 dark:bg-white/10 border border-black/5 dark:border-white/10 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => onUpdateState({ wifi: !state.wifi })}
            className="flex items-center gap-2.5 text-left group"
          >
            <span
              className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors shrink-0 ${
                state.wifi
                  ? 'bg-blue-500 text-white'
                  : 'bg-black/10 dark:bg-white/15 text-neutral-600 dark:text-neutral-300'
              }`}
            >
              <Wifi className="w-3.5 h-3.5" />
            </span>
            <span className="min-w-0">
              <span className="block text-xs font-semibold leading-tight">Wi-Fi</span>
              <span className="block text-[11px] opacity-65 truncate">
                {state.wifi ? 'Home-5G' : 'Off'}
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => onUpdateState({ bluetooth: !state.bluetooth })}
            className="flex items-center gap-2.5 text-left group"
          >
            <span
              className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors shrink-0 ${
                state.bluetooth
                  ? 'bg-blue-500 text-white'
                  : 'bg-black/10 dark:bg-white/15 text-neutral-600 dark:text-neutral-300'
              }`}
            >
              <Bluetooth className="w-3.5 h-3.5" />
            </span>
            <span className="min-w-0">
              <span className="block text-xs font-semibold leading-tight">Bluetooth</span>
              <span className="block text-[11px] opacity-65 truncate">
                {state.bluetooth ? 'On' : 'Off'}
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => onUpdateState({ airdrop: !state.airdrop })}
            className="flex items-center gap-2.5 text-left group"
          >
            <span
              className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors shrink-0 ${
                state.airdrop
                  ? 'bg-blue-500 text-white'
                  : 'bg-black/10 dark:bg-white/15 text-neutral-600 dark:text-neutral-300'
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
            </span>
            <span className="min-w-0">
              <span className="block text-xs font-semibold leading-tight">AirDrop</span>
              <span className="block text-[11px] opacity-65 truncate">
                {state.airdrop ? 'Contacts Only' : 'Receiving Off'}
              </span>
            </span>
          </button>
        </div>

        {/* Appearance Toggle Card */}
        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onToggleTheme}
            className="flex-1 p-3 rounded-xl bg-white/60 dark:bg-white/10 hover:bg-white/80 dark:hover:bg-white/15 border border-black/5 dark:border-white/10 flex items-center gap-2.5 text-left transition-colors"
          >
            <span
              className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                theme === 'dark'
                  ? 'bg-indigo-500 text-white'
                  : 'bg-amber-400 text-neutral-900'
              }`}
            >
              {theme === 'dark' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </span>
            <span className="min-w-0">
              <span className="block text-xs font-semibold leading-tight">
                {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
              </span>
              <span className="block text-[11px] opacity-65 mt-0.5">
                Switch to {theme === 'dark' ? 'Light' : 'Dark'}
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleDnd}
            className="p-3 rounded-xl bg-white/60 dark:bg-white/10 hover:bg-white/80 dark:hover:bg-white/15 border border-black/5 dark:border-white/10 flex items-center gap-2.5 text-left transition-colors"
          >
            <span
              className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                state.dnd
                  ? 'bg-indigo-500 text-white'
                  : 'bg-black/10 dark:bg-white/15 text-neutral-600 dark:text-neutral-300'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
            </span>
            <span className="min-w-0">
              <span className="block text-xs font-semibold leading-tight">Focus</span>
              <span className="block text-[11px] opacity-65 truncate">
                {state.dnd ? 'Do Not Disturb' : 'Off'}
              </span>
            </span>
          </button>
        </div>
      </div>

      {/* Brightness Slider */}
      <div className="mt-2.5 p-3 rounded-xl bg-white/60 dark:bg-white/10 border border-black/5 dark:border-white/10">
        <div className="flex items-center justify-between text-xs font-semibold mb-2">
          <label htmlFor="cc-brightness" className="flex items-center gap-1.5">
            <Sun className="w-3.5 h-3.5 opacity-80" />
            Display
          </label>
          <span className="text-[11px] opacity-70 tabular-nums">{state.brightness}%</span>
        </div>
        <input
          id="cc-brightness"
          type="range"
          min={30}
          max={100}
          value={state.brightness}
          onChange={(e) => onUpdateState({ brightness: Number(e.target.value) })}
          className="w-full h-2 rounded-full appearance-none bg-black/15 dark:bg-white/20 accent-white cursor-pointer"
        />
      </div>

      {/* Sound Slider */}
      <div className="mt-2.5 p-3 rounded-xl bg-white/60 dark:bg-white/10 border border-black/5 dark:border-white/10">
        <div className="flex items-center justify-between text-xs font-semibold mb-2">
          <label htmlFor="cc-volume" className="flex items-center gap-1.5">
            <Volume2 className="w-3.5 h-3.5 opacity-80" />
            Sound
          </label>
          <span className="text-[11px] opacity-70 tabular-nums">{state.volume}%</span>
        </div>
        <input
          id="cc-volume"
          type="range"
          min={0}
          max={100}
          value={state.volume}
          onChange={(e) => onUpdateState({ volume: Number(e.target.value) })}
          className="w-full h-2 rounded-full appearance-none bg-black/15 dark:bg-white/20 accent-white cursor-pointer"
        />
      </div>
      {/* Now Playing Mini-Widget */}
      <div
        data-testid="cc-now-playing"
        className="mt-2.5 p-2.5 rounded-xl bg-white/60 dark:bg-white/10 border border-black/5 dark:border-white/10 flex items-center gap-2.5"
      >
        <button
          type="button"
          onClick={onOpenMusic}
          aria-label="Open Music app"
          className="w-10 h-10 rounded-lg shrink-0 flex items-center justify-center shadow-sm"
          style={{
            background: `linear-gradient(135deg, ${musicSnapshot.track.accent}, #1e1b4b)`,
          }}
        >
          <Disc3 className={`w-5 h-5 text-white ${musicSnapshot.isPlaying ? 'animate-spin' : ''}`} />
        </button>
        <button type="button" onClick={onOpenMusic} className="flex-1 min-w-0 text-left">
          <span className="block text-xs font-semibold truncate">{musicSnapshot.track.title}</span>
          <span className="block text-[11px] opacity-65 truncate">{musicSnapshot.track.artist}</span>
        </button>
        <button
          type="button"
          aria-label={musicSnapshot.isPlaying ? 'Pause' : 'Play'}
          onClick={() => musicEngine.toggle()}
          className="p-1.5 rounded-full hover:bg-black/10 dark:hover:bg-white/15 transition-colors"
        >
          {musicSnapshot.isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
        </button>
        <button
          type="button"
          aria-label="Next track"
          onClick={() => musicEngine.nextTrack()}
          className="p-1.5 rounded-full hover:bg-black/10 dark:hover:bg-white/15 transition-colors"
        >
          <SkipForward className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
