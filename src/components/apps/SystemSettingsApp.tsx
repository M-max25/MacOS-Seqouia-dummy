import React, { useEffect, useRef, useState } from 'react';
import {
  Accessibility,
  AudioLines,
  Info,
  Laptop,
  Mic,
  Monitor,
  Moon,
  Palette,
  RotateCcw,
  Sparkles,
  Sun,
  Upload,
  Wallpaper,
} from 'lucide-react';
import { USER_PROFILE, WALLPAPERS } from '../../data/osData';
import type {
  ControlCenterState,
  MinimizeEffect,
  SettingsTab,
  ThemeMode,
} from '../../types/os';
import { AlexAvatar } from '../AlexAvatar';

interface SystemSettingsAppProps {
  activeWallpaperId: string;
  onSelectWallpaper: (id: string) => void;
  theme: ThemeMode;
  onSetTheme: (theme: ThemeMode) => void;
  controlCenter: ControlCenterState;
  onUpdateControlCenter: (patch: Partial<ControlCenterState>) => void;
  dockMagnification: boolean;
  onToggleDockMagnification: () => void;
  minimizeEffect: MinimizeEffect;
  onSetMinimizeEffect: (effect: MinimizeEffect) => void;
  customAvatarUrl: string | null;
  onUpdateCustomAvatar: (url: string | null) => void;
  initialTab?: SettingsTab;
  settingsNavNonce?: number;
  heySiriEnabled: boolean;
  heySiriListening: boolean;
  heySiriNeedsPermission: boolean;
  heySiriSupported: boolean;
  heySiriStatusMessage: string | null;
  onToggleHeySiri: () => void;
  onOpenSiri: () => void;
  onResetOS: () => void;
}

const TABS: Array<{
  id: SettingsTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'wallpaper', label: 'Wallpaper', icon: Wallpaper },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'dock', label: 'Desktop & Dock', icon: Laptop },
  { id: 'displays', label: 'Displays', icon: Monitor },
  { id: 'siri', label: 'Siri', icon: Sparkles },
  { id: 'accessibility', label: 'Accessibility', icon: Accessibility },
  { id: 'about', label: 'About', icon: Info },
];

export function SystemSettingsApp({
  activeWallpaperId,
  onSelectWallpaper,
  theme,
  onSetTheme,
  controlCenter,
  onUpdateControlCenter,
  dockMagnification,
  onToggleDockMagnification,
  minimizeEffect,
  onSetMinimizeEffect,
  customAvatarUrl,
  onUpdateCustomAvatar,
  initialTab = 'wallpaper',
  settingsNavNonce,
  heySiriEnabled,
  heySiriListening,
  heySiriNeedsPermission,
  heySiriSupported,
  heySiriStatusMessage,
  onToggleHeySiri,
  onOpenSiri,
  onResetOS,
}: SystemSettingsAppProps) {
  const [tab, setTab] = useState<SettingsTab>(initialTab);
  const [confirmReset, setConfirmReset] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const activeWallpaper = WALLPAPERS.find((w) => w.id === activeWallpaperId) ?? WALLPAPERS[0];

  useEffect(() => {
    if (initialTab) {
      setTab(initialTab);
    }
  }, [initialTab, settingsNavNonce]);

  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setAvatarError('Please choose an image file (PNG, JPG, WebP, or GIF).');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setAvatarError('Please choose an image smaller than 2 MB.');
      return;
    }
    setAvatarError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateCustomAvatar(reader.result);
      }
    };
    reader.onerror = () => {
      setAvatarError('Could not read the selected image.');
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex h-full text-neutral-900 dark:text-neutral-100 select-none">
      {/* Settings Sidebar */}
      <aside className="w-52 shrink-0 bg-neutral-100/80 dark:bg-neutral-900/70 border-r border-black/10 dark:border-white/10 p-3 flex flex-col gap-3">
        <button
          type="button"
          data-testid="settings-profile-btn"
          aria-label="Profile"
          onClick={() => setTab('profile')}
          className={`w-full flex items-center gap-2.5 px-2 py-1.5 rounded-xl text-left transition-colors ${
            tab === 'profile'
              ? 'bg-blue-500 text-white'
              : 'hover:bg-black/5 dark:hover:bg-white/10 text-neutral-900 dark:text-neutral-100'
          }`}
        >
          <AlexAvatar customAvatarUrl={customAvatarUrl} sizeClass="w-9 h-9" />
          <div className="min-w-0">
            <div className="text-xs font-semibold truncate">{USER_PROFILE.name}</div>
            <div
              className={`text-[11px] truncate ${
                tab === 'profile'
                  ? 'text-blue-100'
                  : 'text-neutral-500 dark:text-neutral-400'
              }`}
            >
              Apple Account
            </div>
          </div>
        </button>

        <nav className="flex flex-col gap-1" aria-label="System Settings sections">
          {TABS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`w-full px-2.5 py-1.5 rounded-lg flex items-center gap-2.5 text-[13px] font-medium transition-colors text-left ${
                  active
                    ? 'bg-blue-500 text-white'
                    : 'hover:bg-black/5 dark:hover:bg-white/10 text-neutral-700 dark:text-neutral-200'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-6 bg-white/90 dark:bg-neutral-950/80 mac-scroll">
        {tab === 'wallpaper' && (
          <div>
            <h3 className="text-lg font-bold tracking-tight mb-4">Wallpaper</h3>

            {/* Live Preview Header */}
            <div className="flex items-center gap-4 p-4 rounded-2xl bg-neutral-100/80 dark:bg-neutral-900/70 border border-black/10 dark:border-white/10 mb-6">
              <div className="w-36 aspect-video rounded-lg overflow-hidden border border-black/15 dark:border-white/20 shrink-0 shadow-sm">
                {activeWallpaper.src ? (
                  <img
                    src={activeWallpaper.src}
                    alt={activeWallpaper.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div
                    className="w-full h-full"
                    style={{ backgroundImage: activeWallpaper.gradientCss }}
                  />
                )}
              </div>
              <div>
                <div className="text-sm font-semibold">{activeWallpaper.name}</div>
                <div className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                  {activeWallpaper.subtitle}
                </div>
              </div>
            </div>

            <h4 className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 mb-3">
              Dynamic Landscapes & Chroma
            </h4>
            <div className="grid grid-cols-2 gap-3.5">
              {WALLPAPERS.map((wp) => {
                const selected = wp.id === activeWallpaperId;
                return (
                  <button
                    key={wp.id}
                    type="button"
                    onClick={() => onSelectWallpaper(wp.id)}
                    className={`group rounded-xl overflow-hidden text-left border transition-all ${
                      selected
                        ? 'border-blue-500 ring-2 ring-blue-500/40'
                        : 'border-black/10 dark:border-white/10 hover:border-blue-400/60'
                    }`}
                  >
                    <div className="aspect-video w-full overflow-hidden bg-slate-800">
                      {wp.src ? (
                        <img
                          src={wp.src}
                          alt={wp.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div
                          className="w-full h-full group-hover:scale-105 transition-transform duration-300"
                          style={{ backgroundImage: wp.gradientCss }}
                        />
                      )}
                    </div>
                    <div className="p-2.5 bg-neutral-50 dark:bg-neutral-900">
                      <div className="text-xs font-semibold">{wp.name}</div>
                      <div className="text-[11px] text-neutral-500 dark:text-neutral-400">
                        {wp.subtitle}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'appearance' && (
          <div>
            <h3 className="text-lg font-bold tracking-tight mb-4">Appearance</h3>
            <div className="p-4 rounded-2xl bg-neutral-100/80 dark:bg-neutral-900/70 border border-black/10 dark:border-white/10">
              <div className="text-sm font-medium mb-3">Theme Mode</div>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => onSetTheme('light')}
                  className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all ${
                    theme === 'light'
                      ? 'border-blue-500 bg-blue-500/10 ring-2 ring-blue-500/30'
                      : 'border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5'
                  }`}
                >
                  <Sun className="w-6 h-6 text-amber-500" />
                  <span className="text-xs font-semibold">Light</span>
                </button>

                <button
                  type="button"
                  onClick={() => onSetTheme('dark')}
                  className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all ${
                    theme === 'dark'
                      ? 'border-blue-500 bg-blue-500/10 ring-2 ring-blue-500/30'
                      : 'border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5'
                  }`}
                >
                  <Moon className="w-6 h-6 text-indigo-400" />
                  <span className="text-xs font-semibold">Dark</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {tab === 'dock' && (
          <div className="space-y-4">
            <h3 className="text-lg font-bold tracking-tight mb-4">Desktop & Dock</h3>
            <div className="p-4 rounded-2xl bg-neutral-100/80 dark:bg-neutral-900/70 border border-black/10 dark:border-white/10 flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-semibold">Dock Magnification</div>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  Smoothly enlarge Dock icons as your pointer moves across them
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={dockMagnification}
                aria-label="Toggle Dock Magnification"
                onClick={onToggleDockMagnification}
                className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
                  dockMagnification ? 'bg-blue-500' : 'bg-neutral-400/50'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                    dockMagnification ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-neutral-100/80 dark:bg-neutral-900/70 border border-black/10 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold">Minimize windows using</div>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  Choose between the classic Genie funnel warp or clean Scale-to-Dock collapse
                </p>
              </div>
              <div
                role="radiogroup"
                aria-label="Minimize windows using"
                className="inline-flex p-0.5 rounded-lg bg-black/8 dark:bg-white/10 shrink-0 self-start sm:self-center"
              >
                {(
                  [
                    { id: 'genie', label: 'Genie Effect' },
                    { id: 'scale', label: 'Scale Effect' },
                  ] as const
                ).map((opt) => {
                  const selected = minimizeEffect === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      data-testid={`minimize-effect-${opt.id}`}
                      onClick={() => onSetMinimizeEffect(opt.id)}
                      className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                        selected
                          ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-sm'
                          : 'text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {tab === 'displays' && (
          <div>
            <h3 className="text-lg font-bold tracking-tight mb-4">Displays</h3>
            <div className="p-4 rounded-2xl bg-neutral-100/80 dark:bg-neutral-900/70 border border-black/10 dark:border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <label htmlFor="settings-brightness" className="text-sm font-semibold">
                  Display Brightness
                </label>
                <span className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
                  {controlCenter.brightness}%
                </span>
              </div>
              <input
                id="settings-brightness"
                type="range"
                min={30}
                max={100}
                value={controlCenter.brightness}
                onChange={(e) =>
                  onUpdateControlCenter({ brightness: Number(e.target.value) })
                }
                className="w-full accent-blue-500 cursor-pointer"
              />
            </div>
          </div>
        )}

        {tab === 'siri' && (
          <div className="space-y-4" data-testid="settings-siri-panel">
            <div className="flex items-center justify-between gap-3 mb-2">
              <h3 className="text-lg font-bold tracking-tight">Siri</h3>
              <button
                type="button"
                data-testid="settings-open-siri-btn"
                onClick={onOpenSiri}
                className="px-3 py-1.5 rounded-lg bg-blue-500 hover:bg-blue-600 text-white text-xs font-medium flex items-center gap-1.5 shrink-0 whitespace-nowrap transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Open Siri</span>
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-neutral-100/80 dark:bg-neutral-900/70 border border-black/10 dark:border-white/10 space-y-3">
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="text-sm font-semibold flex items-center gap-2">
                    <span>Listen for &ldquo;Hey Siri&rdquo;</span>
                    {heySiriListening && (
                      <span
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-orange-500/15 text-orange-600 dark:text-orange-400 text-[10px] font-semibold"
                        data-testid="settings-hey-siri-live"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
                        Active
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                    Hands-free wake-word detection for opening apps, changing settings, and searching the web
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={heySiriEnabled}
                  aria-label="Listen for Hey Siri"
                  data-testid="settings-hey-siri-toggle"
                  onClick={onToggleHeySiri}
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
                    heySiriEnabled ? 'bg-blue-500' : 'bg-neutral-400/50'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                      heySiriEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="pt-2.5 border-t border-black/8 dark:border-white/10 flex items-center justify-between gap-2 text-xs">
                <span className="flex items-center gap-1.5 text-neutral-500 dark:text-neutral-400">
                  <Mic className="w-3.5 h-3.5" />
                  <span>Status</span>
                </span>
                <span
                  data-testid="settings-hey-siri-status"
                  className={`font-medium text-right ${
                    heySiriListening
                      ? 'text-orange-600 dark:text-orange-400'
                      : 'text-neutral-700 dark:text-neutral-300'
                  }`}
                >
                  {heySiriListening
                    ? "Listening for 'Hey Siri'"
                    : heySiriStatusMessage ??
                      (heySiriSupported ? 'Off' : 'Not supported in this browser')}
                </span>
              </div>
            </div>

            {heySiriNeedsPermission && (
              <div
                data-testid="settings-hey-siri-reenable"
                className="p-3.5 rounded-2xl bg-amber-500/12 border border-amber-500/30 flex items-center justify-between gap-3"
              >
                <div className="text-xs text-amber-800 dark:text-amber-200">
                  Browser paused background microphone access. Click Enable Mic to resume hands-free listening.
                </div>
                <button
                  type="button"
                  onClick={onToggleHeySiri}
                  className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold shrink-0 transition-colors"
                >
                  Enable Mic
                </button>
              </div>
            )}

            <div className="p-4 rounded-2xl bg-neutral-100/80 dark:bg-neutral-900/70 border border-black/10 dark:border-white/10 space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <AudioLines className="w-4 h-4 text-blue-500" />
                <span>Supported Wake Phrases</span>
              </div>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Say a wake phrase alone to open Siri and wait for your command, or speak everything in one breath.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs">
                {[
                  '"Hey Siri"',
                  '"Hi Siri"',
                  '"Hey Siri, open Calculator"',
                  '"Hey Siri, turn on dark mode"',
                  '"Hey Siri, search macOS"',
                  '"Hey Siri, take a screenshot"',
                ].map((phrase) => (
                  <div
                    key={phrase}
                    className="px-3 py-2 rounded-xl bg-white/75 dark:bg-neutral-800/70 border border-black/8 dark:border-white/8 font-medium text-neutral-800 dark:text-neutral-200 whitespace-nowrap"
                  >
                    {phrase}
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-neutral-100/80 dark:bg-neutral-900/70 border border-black/10 dark:border-white/10 flex items-center justify-between gap-4 text-xs">
              <span className="text-neutral-500 dark:text-neutral-400">Keyboard Shortcut</span>
              <span className="px-2 py-0.5 rounded-md bg-white dark:bg-neutral-800 border border-black/10 dark:border-white/10 font-mono font-medium">
                Option + Space
              </span>
            </div>
          </div>
        )}

        {tab === 'accessibility' && (
          <div>
            <h3 className="text-lg font-bold tracking-tight mb-4">Accessibility</h3>
            <div className="p-4 rounded-2xl bg-neutral-100/80 dark:bg-neutral-900/70 border border-black/10 dark:border-white/10 space-y-1.5">
              <div className="text-sm font-semibold">Pointer Size</div>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Cursor magnification is disabled so the pointer stays locked to a consistent native size across the desktop and all apps.
              </p>
            </div>
          </div>
        )}

        {tab === 'about' && (
          <div>
            <h3 className="text-lg font-bold tracking-tight mb-4">About</h3>
            <div className="p-4 rounded-2xl bg-neutral-100/80 dark:bg-neutral-900/70 border border-black/10 dark:border-white/10 space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-neutral-500 dark:text-neutral-400">Name</span>
                <span className="font-medium">MacBook Pro (16-inch)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500 dark:text-neutral-400">Chip</span>
                <span className="font-medium">Apple M3 Max</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500 dark:text-neutral-400">Memory</span>
                <span className="font-medium tabular-nums">64 GB</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500 dark:text-neutral-400">macOS</span>
                <span className="font-medium tabular-nums">Sequoia 15.2</span>
              </div>
            </div>

            <div className="mt-5 p-4 rounded-2xl bg-rose-500/8 border border-rose-500/20 flex flex-col gap-3">
              <div>
                <h4 className="text-sm font-semibold text-rose-600 dark:text-rose-400">
                  Reset OS to Defaults
                </h4>
                <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5">
                  Clears saved files, notes, calendar events, snapshots, and preferences back to factory defaults.
                </p>
              </div>
              {!confirmReset ? (
                <button
                  type="button"
                  data-testid="reset-os-btn"
                  onClick={() => setConfirmReset(true)}
                  className="self-start px-3 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-600 text-white text-xs font-medium flex items-center gap-1.5 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset OS to Defaults</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    data-testid="confirm-reset-os-btn"
                    onClick={() => {
                      setConfirmReset(false);
                      onResetOS();
                    }}
                    className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors"
                  >
                    Confirm Factory Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-3 py-1.5 rounded-lg bg-black/8 dark:bg-white/12 text-xs font-medium hover:bg-black/15 dark:hover:bg-white/20 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'profile' && (
          <div data-testid="settings-profile-panel">
            <h3 className="text-lg font-bold tracking-tight mb-4">Profile</h3>

            <div className="p-5 rounded-2xl bg-neutral-100/80 dark:bg-neutral-900/70 border border-black/10 dark:border-white/10 flex flex-col sm:flex-row items-center gap-5 mb-5">
              <AlexAvatar
                customAvatarUrl={customAvatarUrl}
                mood="idle"
                sizeClass="w-24 h-24"
                className="shrink-0"
              />
              <div className="flex-1 text-center sm:text-left min-w-0">
                <div className="text-base font-bold">{USER_PROFILE.name}</div>
                <div className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                  Apple Account · Local Administrator
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarFileChange}
                  className="hidden"
                  data-testid="avatar-file-input"
                />

                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-4">
                  <button
                    type="button"
                    data-testid="upload-avatar-btn"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-1.5 rounded-lg bg-blue-500 hover:bg-blue-600 text-white text-xs font-medium flex items-center gap-1.5 transition-colors"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Custom Avatar</span>
                  </button>

                  {customAvatarUrl && (
                    <button
                      type="button"
                      data-testid="reset-avatar-btn"
                      onClick={() => {
                        setAvatarError(null);
                        onUpdateCustomAvatar(null);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-black/8 dark:bg-white/12 hover:bg-black/15 dark:hover:bg-white/20 text-xs font-medium flex items-center gap-1.5 transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset to Animated Alex</span>
                    </button>
                  )}
                </div>

                {avatarError && (
                  <p className="text-[11px] text-rose-500 mt-2">{avatarError}</p>
                )}
                {!avatarError && (
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-2">
                    {customAvatarUrl
                      ? 'Using your custom avatar image on the Lock Screen and Profile.'
                      : 'Using the default animated Alex character avatar.'}
                  </p>
                )}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-neutral-100/80 dark:bg-neutral-900/70 border border-black/10 dark:border-white/10 space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-neutral-500 dark:text-neutral-400">Display Name</span>
                <span className="font-medium">{USER_PROFILE.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500 dark:text-neutral-400">Account Name</span>
                <span className="font-medium font-mono">{USER_PROFILE.username}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500 dark:text-neutral-400">Home Directory</span>
                <span className="font-medium font-mono">/Users/{USER_PROFILE.username}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500 dark:text-neutral-400">Lock Screen</span>
                <span className="font-medium">Password Protected</span>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
