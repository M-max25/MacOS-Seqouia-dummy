import React, { useEffect, useRef, useState } from 'react';
import {
  BatteryCharging,
  Camera,
  LayoutGrid,
  Moon,
  Search,
  SlidersHorizontal,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { AppleLogo, SiriOrbIcon } from './icons/MacIcons';
import type { AppId } from '../types/os';

interface MenuBarProps {
  activeAppName: string;
  activeAppId: AppId;
  wifiEnabled: boolean;
  dndEnabled: boolean;
  siriOpen: boolean;
  heySiriListening: boolean;
  onOpenSiriSettings: () => void;
  onOpenApp: (appId: AppId) => void;
  onCloseActiveWindow: () => void;
  onMinimizeActiveWindow: () => void;
  onMaximizeActiveWindow: () => void;
  onToggleSpotlight: () => void;
  onToggleSiri: () => void;
  onToggleControlCenter: () => void;
  onToggleMissionControl: () => void;
  onToggleNotificationCenter: () => void;
  onTakeScreenshot: () => void;
  controlCenterOpen: boolean;
  notificationCenterOpen: boolean;
  onLockScreen: () => void;
  onSleep: () => void;
  onRestart: () => void;
  onShutDown: () => void;
}

type DropdownKey = 'apple' | 'File' | 'Edit' | 'View' | 'Go' | 'Window' | 'Help' | null;

export function MenuBar({
  activeAppName,
  activeAppId,
  wifiEnabled,
  dndEnabled,
  siriOpen,
  heySiriListening,
  onOpenSiriSettings,
  onOpenApp,
  onCloseActiveWindow,
  onMinimizeActiveWindow,
  onMaximizeActiveWindow,
  onToggleSpotlight,
  onToggleSiri,
  onToggleControlCenter,
  onToggleMissionControl,
  onToggleNotificationCenter,
  onTakeScreenshot,
  controlCenterOpen,
  notificationCenterOpen,
  onLockScreen,
  onSleep,
  onRestart,
  onShutDown,
}: MenuBarProps) {
  const [openMenu, setOpenMenu] = useState<DropdownKey>(null);
  const [now, setNow] = useState(() => new Date());
  const barRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const handlePointerDown = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    window.addEventListener('mousedown', handlePointerDown);
    return () => window.removeEventListener('mousedown', handlePointerDown);
  }, []);

  const formattedDateTime = now.toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

  const menuDefs: Record<Exclude<DropdownKey, null | 'apple'>, Array<{ label: string; shortcut?: string; action: () => void }>> = {
    File: [
      { label: 'New Window', shortcut: '⌘N', action: () => onOpenApp(activeAppId) },
      { label: 'New Finder Window', action: () => onOpenApp('finder') },
      { label: 'New Note', action: () => onOpenApp('notes') },
      { label: 'Capture Screenshot', action: onTakeScreenshot },
      { label: 'Close Window', shortcut: '⌘W', action: onCloseActiveWindow },
    ],
    Edit: [
      { label: 'Spotlight Search', shortcut: '⌘K', action: onToggleSpotlight },
      { label: 'Open Notes', action: () => onOpenApp('notes') },
    ],
    View: [
      { label: 'Mission Control', shortcut: 'F3', action: onToggleMissionControl },
      { label: 'Enter Full Screen', action: onMaximizeActiveWindow },
      { label: 'Show Launchpad', action: () => onOpenApp('launchpad') },
    ],
    Go: [
      { label: 'Finder', action: () => onOpenApp('finder') },
      { label: 'Safari', action: () => onOpenApp('safari') },
      { label: 'Terminal', action: () => onOpenApp('terminal') },
      { label: 'System Settings', action: () => onOpenApp('settings') },
    ],
    Window: [
      { label: 'Minimize', shortcut: '⌘M', action: onMinimizeActiveWindow },
      { label: 'Zoom', action: onMaximizeActiveWindow },
      { label: `Bring ${activeAppName} to Front`, action: () => onOpenApp(activeAppId) },
    ],
    Help: [
      { label: 'macOS Sequoia Guide', action: () => onOpenApp('textedit') },
      { label: 'About This Mac', action: () => onOpenApp('about') },
    ],
  };

  const standardMenus: Array<Exclude<DropdownKey, null | 'apple'>> = [
    'File',
    'Edit',
    'View',
    'Go',
    'Window',
    'Help',
  ];

  const dropdownClasses =
    'absolute top-7 left-0 min-w-[210px] py-1 rounded-lg bg-white/85 dark:bg-neutral-900/85 backdrop-blur-2xl border border-black/10 dark:border-white/15 shadow-2xl text-neutral-900 dark:text-neutral-100 text-[13px] z-[8000] animate-mac-popover';

  const itemClasses =
    'w-full px-3 py-1.5 text-left flex items-center justify-between gap-4 hover:bg-blue-500 hover:text-white transition-colors rounded-[5px] mx-1 w-[calc(100%-8px)]';

  return (
    <header
      ref={barRef}
      data-testid="menu-bar"
      className="fixed top-0 left-0 right-0 h-7 z-[7500] px-3 flex items-center justify-between bg-white/45 dark:bg-black/35 backdrop-blur-2xl border-b border-black/10 dark:border-white/10 text-neutral-900 dark:text-white text-[13px] select-none"
    >
      {/* Left: Apple menu + Active App + Standard Menus */}
      <div className="flex items-center gap-0.5">
        <div className="relative">
          <button
            type="button"
            aria-label="Apple menu"
            aria-expanded={openMenu === 'apple'}
            onClick={() => setOpenMenu((m) => (m === 'apple' ? null : 'apple'))}
            className={`px-2.5 h-5 rounded-md flex items-center justify-center transition-colors duration-150 ${
              openMenu === 'apple' ? 'bg-black/10 dark:bg-white/20' : 'hover:bg-black/10 dark:hover:bg-white/15'
            }`}
          >
            <AppleLogo className="w-3.5 h-3.5" />
          </button>

          {openMenu === 'apple' && (
            <div className={dropdownClasses} role="menu">
              <button
                type="button"
                role="menuitem"
                className={itemClasses}
                onClick={() => {
                  setOpenMenu(null);
                  onOpenApp('about');
                }}
              >
                <span>About This Mac</span>
              </button>
              <div className="my-1 border-t border-black/10 dark:border-white/10" />
              <button
                type="button"
                role="menuitem"
                className={itemClasses}
                onClick={() => {
                  setOpenMenu(null);
                  onOpenApp('settings');
                }}
              >
                <span>System Settings...</span>
              </button>
              <div className="my-1 border-t border-black/10 dark:border-white/10" />
              <button
                type="button"
                role="menuitem"
                className={itemClasses}
                onClick={() => {
                  setOpenMenu(null);
                  onSleep();
                }}
              >
                <span>Sleep</span>
              </button>
              <button
                type="button"
                role="menuitem"
                className={itemClasses}
                onClick={() => {
                  setOpenMenu(null);
                  onRestart();
                }}
              >
                <span>Restart...</span>
              </button>
              <button
                type="button"
                role="menuitem"
                className={itemClasses}
                onClick={() => {
                  setOpenMenu(null);
                  onShutDown();
                }}
              >
                <span>Shut Down...</span>
              </button>
              <div className="my-1 border-t border-black/10 dark:border-white/10" />
              <button
                type="button"
                role="menuitem"
                className={itemClasses}
                onClick={() => {
                  setOpenMenu(null);
                  onLockScreen();
                }}
              >
                <span>Lock Screen</span>
                <span className="text-[11px] opacity-65">⌃⌘Q</span>
              </button>
            </div>
          )}
        </div>

        <span className="px-2.5 h-6 flex items-center font-semibold tracking-tight whitespace-nowrap shrink-0">
          {activeAppName}
        </span>

        <nav className="hidden sm:flex items-center gap-0.5" aria-label="Application menu">
          {standardMenus.map((name) => (
            <div key={name} className="relative">
              <button
                type="button"
                aria-expanded={openMenu === name}
                onClick={() => setOpenMenu((m) => (m === name ? null : name))}
                onMouseEnter={() => {
                  if (openMenu !== null) setOpenMenu(name);
                }}
                className={`px-2.5 h-6 rounded flex items-center font-normal whitespace-nowrap shrink-0 transition-colors ${
                  openMenu === name ? 'bg-black/10 dark:bg-white/20' : 'hover:bg-black/10 dark:hover:bg-white/15'
                }`}
              >
                {name}
              </button>

              {openMenu === name && (
                <div className={dropdownClasses} role="menu">
                  {menuDefs[name].map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      role="menuitem"
                      className={itemClasses}
                      onClick={() => {
                        setOpenMenu(null);
                        item.action();
                      }}
                    >
                      <span>{item.label}</span>
                      {item.shortcut && <span className="text-[11px] opacity-65">{item.shortcut}</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>
      </div>

      {/* Right Status Icons & Notification Center Date/Time */}
      <div className="flex items-center gap-1">
        <div
          className="hidden sm:flex items-center gap-1 px-2 h-6 rounded text-xs font-medium tabular-nums"
          title="Battery: 94% (Power Adapter)"
        >
          <span>94%</span>
          <BatteryCharging className="w-4 h-4" />
        </div>

        <button
          type="button"
          onClick={onToggleControlCenter}
          aria-label={wifiEnabled ? 'Wi-Fi connected' : 'Wi-Fi off'}
          className="px-1.5 h-6 rounded hover:bg-black/10 dark:hover:bg-white/15 flex items-center justify-center transition-colors"
        >
          {wifiEnabled ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5 opacity-60" />}
        </button>

        <button
          type="button"
          onClick={onToggleMissionControl}
          aria-label="Mission Control"
          className="px-1.5 h-6 rounded hover:bg-black/10 dark:hover:bg-white/15 flex items-center justify-center transition-colors"
        >
          <LayoutGrid className="w-3.5 h-3.5" />
        </button>

        {dndEnabled && (
          <span
            title="Do Not Disturb is On"
            className="px-1 h-6 flex items-center text-indigo-500 dark:text-indigo-400"
          >
            <Moon className="w-3.5 h-3.5 fill-current" />
          </span>
        )}

        <button
          type="button"
          onClick={onTakeScreenshot}
          aria-label="Capture Screenshot"
          title="Capture Screenshot"
          className="hidden md:flex px-1.5 h-6 rounded hover:bg-black/10 dark:hover:bg-white/15 items-center justify-center transition-colors"
        >
          <Camera className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={onToggleSpotlight}
          aria-label="Spotlight Search"
          className="px-1.5 h-6 rounded hover:bg-black/10 dark:hover:bg-white/15 flex items-center justify-center transition-colors"
        >
          <Search className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={onToggleControlCenter}
          aria-label="Control Center"
          aria-expanded={controlCenterOpen}
          className={`px-1.5 h-6 rounded flex items-center justify-center transition-colors ${
            controlCenterOpen ? 'bg-black/15 dark:bg-white/25' : 'hover:bg-black/10 dark:hover:bg-white/15'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
        </button>

        {heySiriListening && (
          <button
            type="button"
            data-testid="menubar-mic-indicator"
            onClick={onOpenSiriSettings}
            title="Listening for 'Hey Siri'"
            aria-label="Listening for 'Hey Siri'"
            className="px-1.5 h-6 rounded hover:bg-black/10 dark:hover:bg-white/15 flex items-center justify-center transition-colors"
          >
            <span className="w-2 h-2 rounded-full bg-orange-500 shadow-[0_0_6px_rgba(249,115,22,0.85)]" />
          </button>
        )}

        <button
          type="button"
          data-testid="menubar-siri"
          onClick={onToggleSiri}
          aria-label="Siri"
          aria-expanded={siriOpen}
          title="Siri (Option + Space)"
          className={`px-1.5 h-6 rounded flex items-center justify-center transition-colors ${
            siriOpen ? 'bg-black/15 dark:bg-white/25' : 'hover:bg-black/10 dark:hover:bg-white/15'
          }`}
        >
          <SiriOrbIcon className="w-4 h-4 drop-shadow-[0_0_5px_rgba(168,85,247,0.65)]" />
        </button>

        <button
          type="button"
          data-testid="menubar-datetime"
          onClick={onToggleNotificationCenter}
          aria-label="Notification Center"
          aria-expanded={notificationCenterOpen}
          className={`px-2 h-6 rounded flex items-center font-medium tabular-nums whitespace-nowrap shrink-0 transition-colors ${
            notificationCenterOpen ? 'bg-black/15 dark:bg-white/25' : 'hover:bg-black/10 dark:hover:bg-white/15'
          }`}
        >
          <time dateTime={now.toISOString()}>{formattedDateTime}</time>
        </button>
      </div>
    </header>
  );
}
