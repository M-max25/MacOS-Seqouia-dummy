/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useState } from 'react';
import { BootScreen } from './components/BootScreen';
import { ControlCenter } from './components/ControlCenter';
import {
  DesktopContextMenu,
  DesktopInfoModal,
} from './components/DesktopContextMenu';
import { DesktopIcons } from './components/DesktopIcons';
import { DesktopWidgets } from './components/DesktopWidgets';
import { Dock } from './components/Dock';
import {
  DockContextMenu,
  FileContextMenu,
  FileInfoModal,
  RenameItemModal,
} from './components/FileContextMenu';
import { HelloScreen } from './components/HelloScreen';
import { LockScreen } from './components/LockScreen';
import { MacWindow } from './components/MacWindow';
import { MenuBar } from './components/MenuBar';
import { MissionControlOverlay } from './components/MissionControlOverlay';
import { NotificationCenter } from './components/NotificationCenter';
import { SiriOverlay } from './components/SiriOverlay';
import { SpotlightModal } from './components/SpotlightModal';
import { ToastContainer } from './components/ToastContainer';
import { AboutMacApp } from './components/apps/AboutMacApp';
import { CalculatorApp } from './components/apps/CalculatorApp';
import { CalendarApp } from './components/apps/CalendarApp';
import { FinderApp } from './components/apps/FinderApp';
import { KeynoteApp } from './components/apps/KeynoteApp';
import { LaunchpadOverlay } from './components/apps/LaunchpadOverlay';
import { MusicApp } from './components/apps/MusicApp';
import { NotesApp } from './components/apps/NotesApp';
import { NumbersApp } from './components/apps/NumbersApp';
import { PagesApp } from './components/apps/PagesApp';
import { PhotosApp } from './components/apps/PhotosApp';
import { SafariApp } from './components/apps/SafariApp';
import { SystemSettingsApp } from './components/apps/SystemSettingsApp';
import { TerminalApp } from './components/apps/TerminalApp';
import { TextEditApp } from './components/apps/TextEditApp';
import { TrashApp } from './components/apps/TrashApp';
import {
  APP_REGISTRY,
  INITIAL_FILES,
  INITIAL_NOTES,
  INITIAL_NOTIFICATIONS,
  WALLPAPERS,
  WEATHER_CITIES,
  buildInitialCalendarEvents,
} from './data/osData';
import type {
  AppId,
  CalendarEvent,
  ControlCenterState,
  FinderLocationId,
  MinimizeEffect,
  NoteItem,
  OSNotification,
  OSPhase,
  PhotoSnapshot,
  ThemeMode,
  ToastItem,
  VirtualFileItem,
  WindowState,
} from './types/os';
import {
  playBootChime,
  playClickSound,
  playNotificationPop,
  playScreenshotShutter,
  playSiriChime,
  playTrashSound,
} from './utils/audio';
import { loadCustomAvatar, saveCustomAvatar } from './utils/auth';
import {
  createFileInVfs,
  createFolderInVfs,
  duplicateFileInVfs,
  emptyTrashInVfs,
  loadVirtualFiles,
  moveFileToTrash,
  renameFileInVfs,
  restoreFileFromTrash,
  saveVirtualFiles,
  updateFileContentInVfs,
} from './utils/fileSystem';
import { useHeySiri, type HeySiriWakeEvent } from './hooks/useHeySiri';
import { musicEngine, type MusicSnapshot } from './utils/musicEngine';
import type { SiriAction } from './utils/siri';
import {
  IDLE_AUTOMATION_STATE,
  advanceAutomationSteps,
  buildAutomationSteps,
  cancelAutomationSteps,
  completeAllAutomationSteps,
  normalizeExpressionToCalcKeys,
  siriAutomationBus,
  type AutomationState,
  type SiriAutomationTask,
} from './utils/siriAutomation';
import {
  closeWindow,
  createInitialWindows,
  focusWindow,
  getActiveAppId,
  minimizeWindow,
  moveWindow,
  openOrFocusWindow,
  resizeWindow,
  snapWindowToSide,
  tileWindow,
  toggleMaximizeWindow,
} from './utils/windowManager';

const NOTES_STORAGE_KEY = 'macos_sequoia_notes_v1';
const CALENDAR_STORAGE_KEY = 'macos_sequoia_calendar_v1';
const PHOTOS_STORAGE_KEY = 'macos_sequoia_photos_v1';
const MINIMIZE_EFFECT_STORAGE_KEY = 'macos_sequoia_minimize_effect_v1';

function loadMinimizeEffect(): MinimizeEffect {
  if (typeof window === 'undefined' || !window.localStorage) return 'genie';
  try {
    const val = window.localStorage.getItem(MINIMIZE_EFFECT_STORAGE_KEY);
    if (val === 'scale' || val === 'genie') return val;
  } catch {
    // ignore storage errors
  }
  return 'genie';
}

function loadNotes(): NoteItem[] {
  if (typeof window === 'undefined' || !window.localStorage) {
    return INITIAL_NOTES;
  }
  try {
    const raw = window.localStorage.getItem(NOTES_STORAGE_KEY);
    if (!raw) return INITIAL_NOTES;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // ignore storage errors
  }
  return INITIAL_NOTES;
}

function loadCalendarEvents(): CalendarEvent[] {
  if (typeof window === 'undefined' || !window.localStorage) {
    return buildInitialCalendarEvents();
  }
  try {
    const raw = window.localStorage.getItem(CALENDAR_STORAGE_KEY);
    if (!raw) return buildInitialCalendarEvents();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // ignore storage errors
  }
  return buildInitialCalendarEvents();
}

function loadSnapshots(): PhotoSnapshot[] {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(PHOTOS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // ignore storage errors
  }
  return [];
}

function getInitialPhase(): OSPhase {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      return 'desktop';
    }
  }
  return 'boot';
}

export default function App() {
  const [phase, setPhase] = useState<OSPhase>(getInitialPhase);
  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [wallpaperId, setWallpaperId] = useState<string>(WALLPAPERS[0].id);
  const [windows, setWindows] = useState<Record<AppId, WindowState>>(createInitialWindows);
  const [files, setFiles] = useState<VirtualFileItem[]>(loadVirtualFiles);
  const [notes, setNotes] = useState<NoteItem[]>(loadNotes);
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>(loadCalendarEvents);
  const [snapshots, setSnapshots] = useState<PhotoSnapshot[]>(loadSnapshots);
  const [customAvatarUrl, setCustomAvatarUrl] = useState<string | null>(loadCustomAvatar);
  const [notifications, setNotifications] = useState<OSNotification[]>(INITIAL_NOTIFICATIONS);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [siriOpen, setSiriOpen] = useState(false);
  const [siriSpeaking, setSiriSpeaking] = useState(false);
  const [siriOverlayMic, setSiriOverlayMic] = useState(false);
  const [incomingWake, setIncomingWake] = useState<HeySiriWakeEvent | null>(null);
  const [automationState, setAutomationState] = useState<AutomationState>(IDLE_AUTOMATION_STATE);
  const [automationTask, setAutomationTask] = useState<SiriAutomationTask | null>(null);
  const [controlCenterOpen, setControlCenterOpen] = useState(false);
  const [notificationCenterOpen, setNotificationCenterOpen] = useState(false);
  const [launchpadOpen, setLaunchpadOpen] = useState(false);
  const [missionControlOpen, setMissionControlOpen] = useState(false);
  const [dockMagnification, setDockMagnification] = useState(true);
  const [minimizeEffect, setMinimizeEffect] = useState<MinimizeEffect>(loadMinimizeEffect);
  const [desktopSorted, setDesktopSorted] = useState(false);
  const [desktopWidgetsVisible, setDesktopWidgetsVisible] = useState(false);
  const [weatherCityIndex, setWeatherCityIndex] = useState(0);
  const [cleanUpTick, setCleanUpTick] = useState(0);
  const [bouncingAppId, setBouncingAppId] = useState<AppId | null>(null);
  const [landingAppId, setLandingAppId] = useState<AppId | null>(null);
  const [contextMenuPos, setContextMenuPos] = useState<{ x: number; y: number } | null>(null);
  const [fileContextMenu, setFileContextMenu] = useState<{
    item: VirtualFileItem;
    pos: { x: number; y: number };
  } | null>(null);
  const [dockContextMenu, setDockContextMenu] = useState<{
    appId: AppId;
    pos: { x: number; y: number };
  } | null>(null);
  const [renameTarget, setRenameTarget] = useState<VirtualFileItem | null>(null);
  const [infoTarget, setInfoTarget] = useState<VirtualFileItem | null>(null);
  const [desktopInfoOpen, setDesktopInfoOpen] = useState(false);
  const [screenshotFlash, setScreenshotFlash] = useState(false);
  const [snapPreview, setSnapPreview] = useState<'left' | 'right' | 'top' | null>(null);
  const [musicSnapshot, setMusicSnapshot] = useState<MusicSnapshot>(() => musicEngine.getSnapshot());
  const [controlCenter, setControlCenter] = useState<ControlCenterState>({
    wifi: true,
    bluetooth: true,
    airdrop: true,
    dnd: false,
    brightness: 100,
    volume: 72,
  });

  const [viewport, setViewport] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1440,
    height: typeof window !== 'undefined' ? window.innerHeight : 900,
  }));

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => musicEngine.subscribe(setMusicSnapshot), []);

  useEffect(() => {
    musicEngine.setVolume(controlCenter.volume);
  }, [controlCenter.volume]);

  const filesRef = React.useRef(files);
  filesRef.current = files;

  useEffect(() => {
    saveVirtualFiles(files);
  }, [files]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      window.localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
    } catch {
      // ignore storage errors
    }
  }, [notes]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      window.localStorage.setItem(CALENDAR_STORAGE_KEY, JSON.stringify(calendarEvents));
    } catch {
      // ignore storage errors
    }
  }, [calendarEvents]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      window.localStorage.setItem(PHOTOS_STORAGE_KEY, JSON.stringify(snapshots));
    } catch {
      // ignore storage errors
    }
  }, [snapshots]);

  useEffect(() => {
    saveCustomAvatar(customAvatarUrl);
  }, [customAvatarUrl]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      window.localStorage.setItem(MINIMIZE_EFFECT_STORAGE_KEY, minimizeEffect);
    } catch {
      // ignore storage errors
    }
  }, [minimizeEffect]);

  useEffect(() => {
    const handleResize = () => {
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggleSiri = useCallback(() => {
    setSiriOpen((prev) => {
      const next = !prev;
      if (next) {
        playSiriChime(controlCenter.volume);
        setControlCenterOpen(false);
        setNotificationCenterOpen(false);
        setSpotlightOpen(false);
      }
      return next;
    });
  }, [controlCenter.volume]);

  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (phase !== 'desktop') return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSpotlightOpen((prev) => !prev);
        setControlCenterOpen(false);
        setNotificationCenterOpen(false);
        setSiriOpen(false);
      } else if (e.altKey && e.code === 'Space') {
        e.preventDefault();
        toggleSiri();
      } else if ((e.ctrlKey && e.key === 'ArrowUp') || e.key === 'F3') {
        e.preventDefault();
        setMissionControlOpen((prev) => !prev);
        setControlCenterOpen(false);
        setNotificationCenterOpen(false);
        setSpotlightOpen(false);
        setSiriOpen(false);
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [phase, toggleSiri]);

  const activeWallpaper =
    WALLPAPERS.find((w) => w.id === wallpaperId) ?? WALLPAPERS[0];

  const activeAppId = getActiveAppId(windows);
  const activeAppName =
    APP_REGISTRY.find((app) => app.id === activeAppId)?.name ?? 'Finder';

  const trashedCount = files.filter((f) => f.parentId === 'trash').length;
  const desktopItemCount = files.filter((f) => f.parentId === 'desktop').length + 1;

  const pushNotification = useCallback(
    (app: string, title: string, body: string, forceToast = false) => {
      const id = `notif-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
      const time = new Date().toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
      });
      setNotifications((prev) => [
        { id, app, title, body, time },
        ...prev.slice(0, 11),
      ]);
      if (!controlCenter.dnd || forceToast) {
        setToasts((prev) => [{ id, app, title, body }, ...prev.slice(0, 2)]);
        window.setTimeout(() => {
          setToasts((prev) => prev.filter((t) => t.id !== id));
        }, 3600);
        playNotificationPop(controlCenter.volume);
      }
    },
    [controlCenter.dnd, controlCenter.volume]
  );

  const handleHeySiriWake = useCallback(
    (ev: HeySiriWakeEvent) => {
      playSiriChime(controlCenter.volume);
      setControlCenterOpen(false);
      setNotificationCenterOpen(false);
      setSpotlightOpen(false);
      setSiriOpen(true);
      setIncomingWake(ev);
    },
    [controlCenter.volume]
  );

  const handleHeySiriNotice = useCallback(
    (title: string, body: string) => {
      pushNotification('Siri', title, body, true);
    },
    [pushNotification]
  );

  const heySiri = useHeySiri({
    active: phase === 'desktop',
    pausedBySpeech: siriSpeaking,
    pausedByOverlayMic: siriOverlayMic,
    onWake: handleHeySiriWake,
    onNotice: handleHeySiriNotice,
  });
  const disableHeySiri = heySiri.disable;

  const handleOpenApp = useCallback(
    (appId: AppId, payload?: WindowState['payload']) => {
      if (appId === 'launchpad') {
        setLaunchpadOpen((prev) => !prev);
        setControlCenterOpen(false);
        setNotificationCenterOpen(false);
        setSpotlightOpen(false);
        setSiriOpen(false);
        return;
      }
      setWindows((prev) => openOrFocusWindow(prev, appId, payload));
      setLaunchpadOpen(false);
      setControlCenterOpen(false);
      setNotificationCenterOpen(false);
    },
    []
  );

  const handleDockClick = useCallback(
    (appId: AppId) => {
      playClickSound(controlCenter.volume);
      if (appId === 'launchpad') {
        setLaunchpadOpen((prev) => !prev);
        setControlCenterOpen(false);
        setNotificationCenterOpen(false);
        setSiriOpen(false);
        return;
      }
      const wasClosed = !windows[appId]?.isOpen;
      if (wasClosed) {
        setBouncingAppId(appId);
        window.setTimeout(() => {
          setBouncingAppId((cur) => (cur === appId ? null : cur));
        }, 650);
      }
      setWindows((prev) => openOrFocusWindow(prev, appId));
    },
    [controlCenter.volume, windows]
  );

  const handleCreateFolder = useCallback(
    (parentId: FinderLocationId) => {
      setFiles((prev) => {
        const res = createFolderInVfs(prev, parentId, 'New Folder');
        pushNotification(
          'Finder',
          'Folder Created',
          `Created "${res.created.name}" in ${parentId}.`
        );
        return res.files;
      });
    },
    [pushNotification]
  );

  const handleCreateTextFile = useCallback(
    (parentId: FinderLocationId) => {
      setFiles((prev) => {
        let candidate = 'Untitled.txt';
        let n = 2;
        while (
          prev.some(
            (f) => f.parentId === parentId && f.name.toLowerCase() === candidate.toLowerCase()
          )
        ) {
          candidate = `Untitled ${n}.txt`;
          n += 1;
        }
        const res = createFileInVfs(prev, parentId, candidate, '');
        if (res.created) {
          pushNotification('Finder', 'File Created', `Created "${res.created.name}".`);
        }
        return res.files;
      });
    },
    [pushNotification]
  );

  const handleMoveToTrash = useCallback(
    (fileId: string) => {
      setFiles((prev) => moveFileToTrash(prev, fileId));
      playTrashSound(controlCenter.volume);
    },
    [controlCenter.volume]
  );

  const handleDuplicateFile = useCallback(
    (item: VirtualFileItem) => {
      setFiles((prev) => {
        const res = duplicateFileInVfs(prev, item.id);
        if (res.created) {
          pushNotification('Finder', 'Duplicated', `Created "${res.created.name}".`);
        }
        return res.files;
      });
    },
    [pushNotification]
  );

  const handleRenameFile = useCallback(
    (fileId: string, newName: string): string | undefined => {
      let errorMsg: string | undefined;
      setFiles((prev) => {
        const res = renameFileInVfs(prev, fileId, newName);
        errorMsg = res.error;
        if (!res.error) {
          pushNotification('Finder', 'Item Renamed', `Renamed to "${newName.trim()}".`);
        }
        return res.files;
      });
      return errorMsg;
    },
    [pushNotification]
  );

  const handleEmptyTrash = useCallback(() => {
    setFiles((prev) => emptyTrashInVfs(prev));
    playTrashSound(controlCenter.volume);
    pushNotification('Trash', 'Trash Emptied', 'All items in Trash were permanently removed.');
  }, [controlCenter.volume, pushNotification]);

  const handleSaveTextFile = useCallback(
    (fileId: string, content: string) => {
      setFiles((prev) => updateFileContentInVfs(prev, fileId, content));
      pushNotification('TextEdit', 'Document Saved', 'Changes saved to file system.');
    },
    [pushNotification]
  );

  const handleTakeScreenshot = useCallback(() => {
    playScreenshotShutter(controlCenter.volume);
    setScreenshotFlash(true);
    window.setTimeout(() => setScreenshotFlash(false), 260);
    const snap: PhotoSnapshot = {
      id: `snap-${Date.now()}`,
      name: `Screenshot ${new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`,
      subtitle: activeWallpaper.name,
      capturedAt: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
      src: activeWallpaper.src,
      gradientCss: activeWallpaper.gradientCss,
    };
    setSnapshots((prev) => [snap, ...prev]);
    pushNotification('Photos', 'Screenshot Saved', `Saved "${snap.name}" to Photos Library.`);
  }, [activeWallpaper.gradientCss, activeWallpaper.name, activeWallpaper.src, controlCenter.volume, pushNotification]);

  const handleCancelAutomation = useCallback(() => {
    siriAutomationBus.cancel();
    setAutomationTask(null);
    setAutomationState((prev) =>
      prev.steps.length === 0
        ? IDLE_AUTOMATION_STATE
        : {
            ...prev,
            active: false,
            finished: false,
            cancelled: true,
            steps: cancelAutomationSteps(prev.steps),
          }
    );
  }, []);

  const handleAutomationStep = useCallback((runId: number, stepIndex: number) => {
    setAutomationState((prev) => {
      if (prev.runId !== runId || prev.cancelled) return prev;
      return {
        ...prev,
        currentStepIndex: stepIndex,
        steps: advanceAutomationSteps(prev.steps, stepIndex),
      };
    });
  }, []);

  const handleAutomationDone = useCallback((runId: number) => {
    setAutomationState((prev) => {
      if (prev.runId !== runId || prev.cancelled) return prev;
      return {
        ...prev,
        active: false,
        finished: true,
        currentStepIndex: Math.max(0, prev.steps.length - 1),
        steps: completeAllAutomationSteps(prev.steps),
      };
    });
  }, []);

  const handleSiriAction = useCallback(
    (action: SiriAction) => {
      // Cancel any prior running automation before launching a new command
      if (action.type !== 'compound') {
        siriAutomationBus.cancel();
        setAutomationTask(null);
        setAutomationState(IDLE_AUTOMATION_STATE);
      }

      switch (action.type) {
        case 'compound': {
          const runId = siriAutomationBus.nextRunId();
          const steps = buildAutomationSteps(action.steps);
          setAutomationTask(null);
          setAutomationState({
            active: true,
            runId,
            appId: action.appId,
            steps,
            currentStepIndex: 0,
            finished: false,
            cancelled: false,
          });

          // Step 1: Launch/restore target app window immediately
          let textEditTargetId = '';
          if (action.followUp.kind === 'textedit_write') {
            const currentFiles = filesRef.current;
            let candidate = 'Siri Note.txt';
            let n = 2;
            while (
              currentFiles.some(
                (f) => f.parentId === 'desktop' && f.name.toLowerCase() === candidate.toLowerCase()
              )
            ) {
              candidate = `Siri Note ${n}.txt`;
              n += 1;
            }
            const res = createFileInVfs(currentFiles, 'desktop', candidate, '');
            if (res.created) {
              textEditTargetId = res.created.id;
            }
            setFiles(res.files);
            handleOpenApp('textedit', textEditTargetId ? { fileId: textEditTargetId } : undefined);
          } else if (action.followUp.kind === 'set_theme') {
            handleOpenApp('settings', { settingsTab: 'appearance', navNonce: Date.now() });
          } else if (action.followUp.kind === 'change_wallpaper') {
            handleOpenApp('settings', { settingsTab: 'wallpaper', navNonce: Date.now() });
          } else if (action.followUp.kind === 'set_brightness') {
            handleOpenApp('settings', { settingsTab: 'displays', navNonce: Date.now() });
          } else {
            handleOpenApp(action.appId);
          }

          // Step 2: Pause ~400ms so window open/unminimize animation settles cleanly
          siriAutomationBus.schedule(runId, 420, () => {
            const fu = action.followUp;
            if (fu.kind === 'safari_search') {
              setAutomationTask({
                kind: 'safari_type',
                runId,
                text: fu.query,
                mode: 'search',
              });
            } else if (fu.kind === 'safari_url') {
              const display = fu.url.replace(/^https?:\/\//i, '');
              setAutomationTask({
                kind: 'safari_type',
                runId,
                text: display,
                mode: 'url',
                targetUrl: fu.url,
              });
            } else if (fu.kind === 'notes_write') {
              const title = fu.content.split('\n')[0].slice(0, 36) || 'Siri Note';
              setAutomationTask({
                kind: 'notes_write',
                runId,
                title,
                content: fu.content,
              });
            } else if (fu.kind === 'textedit_write') {
              setAutomationTask({
                kind: 'textedit_write',
                runId,
                fileId: textEditTargetId,
                content: fu.content,
              });
            } else if (fu.kind === 'terminal_run') {
              setAutomationTask({
                kind: 'terminal_run',
                runId,
                command: fu.command,
              });
            } else if (fu.kind === 'calculator_eval') {
              const keys = normalizeExpressionToCalcKeys(fu.expression);
              if (keys.length === 0) {
                handleAutomationDone(runId);
                return;
              }
              setAutomationTask({
                kind: 'calculator_eval',
                runId,
                expression: fu.expression,
                keys,
              });
            } else if (fu.kind === 'set_theme') {
              handleAutomationStep(runId, 1);
              setTheme(fu.theme);
              pushNotification(
                'System',
                fu.theme === 'dark' ? 'Dark Mode On' : 'Light Mode On',
                `Appearance updated to ${fu.theme} mode.`
              );
              siriAutomationBus.schedule(runId, 350, () => handleAutomationDone(runId));
            } else if (fu.kind === 'change_wallpaper') {
              handleAutomationStep(runId, 1);
              const idx = WALLPAPERS.findIndex((w) => w.id === wallpaperId);
              const next = WALLPAPERS[(idx + 1) % WALLPAPERS.length];
              setWallpaperId(next.id);
              pushNotification('Wallpaper', 'Wallpaper Changed', `Set to ${next.name}.`);
              siriAutomationBus.schedule(runId, 350, () => handleAutomationDone(runId));
            } else if (fu.kind === 'set_brightness') {
              handleAutomationStep(runId, 1);
              setControlCenter((prev) => ({ ...prev, brightness: fu.value }));
              siriAutomationBus.schedule(runId, 350, () => handleAutomationDone(runId));
            }
          });
          break;
        }
        case 'open_app':
        case 'focus_app':
          handleOpenApp(action.appId);
          break;
        case 'close_app':
          setWindows((prev) => closeWindow(prev, action.appId));
          break;
        case 'minimize_app':
          setWindows((prev) => minimizeWindow(prev, action.appId));
          break;
        case 'set_theme':
          setTheme(action.theme);
          pushNotification(
            'System',
            action.theme === 'dark' ? 'Dark Mode On' : 'Light Mode On',
            `Appearance updated to ${action.theme} mode.`
          );
          break;
        case 'set_brightness':
          setControlCenter((prev) => ({ ...prev, brightness: action.value }));
          break;
        case 'change_wallpaper': {
          const idx = WALLPAPERS.findIndex((w) => w.id === wallpaperId);
          const next = WALLPAPERS[(idx + 1) % WALLPAPERS.length];
          setWallpaperId(next.id);
          pushNotification('Wallpaper', 'Wallpaper Changed', `Set to ${next.name}.`);
          break;
        }
        case 'lock_screen':
          setSiriOpen(false);
          setPhase('lock');
          break;
        case 'empty_trash':
          handleEmptyTrash();
          break;
        case 'open_spotlight':
          setSiriOpen(false);
          setSpotlightOpen(true);
          break;
        case 'show_mission_control':
          setSiriOpen(false);
          setMissionControlOpen(true);
          break;
        case 'take_screenshot':
          handleTakeScreenshot();
          break;
        case 'create_note': {
          const nowLabel = new Date().toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
          });
          const title = action.content.split('\n')[0].slice(0, 40) || 'Siri Note';
          const newNote: NoteItem = {
            id: `note-${Date.now()}`,
            title,
            body: action.content,
            updatedAt: `Today, ${nowLabel}`,
            folder: 'Notes',
          };
          setNotes((prev) => [newNote, ...prev]);
          handleOpenApp('notes');
          pushNotification('Notes', 'Note Created by Siri', `"${title}"`);
          break;
        }
        case 'safari_search':
          handleOpenApp('safari', { query: action.query, navNonce: Date.now() });
          break;
        case 'safari_url':
          handleOpenApp('safari', { url: action.url, navNonce: Date.now() });
          break;
        case 'reply':
          break;
      }
    },
    [
      handleAutomationDone,
      handleAutomationStep,
      handleEmptyTrash,
      handleOpenApp,
      handleTakeScreenshot,
      pushNotification,
      wallpaperId,
    ]
  );

  const handleResetOS = useCallback(() => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        Object.keys(window.localStorage)
          .filter((k) => k.startsWith('macos_sequoia_'))
          .forEach((k) => window.localStorage.removeItem(k));
      }
    } catch {
      // ignore storage errors
    }
    musicEngine.pause();
    setFiles(INITIAL_FILES.map((f) => ({ ...f })));
    setNotes(INITIAL_NOTES);
    setCalendarEvents(buildInitialCalendarEvents());
    setSnapshots([]);
    setCustomAvatarUrl(null);
    setNotifications(INITIAL_NOTIFICATIONS);
    setTheme('dark');
    setWallpaperId(WALLPAPERS[0].id);
    setControlCenter({
      wifi: true,
      bluetooth: true,
      airdrop: true,
      dnd: false,
      brightness: 100,
      volume: 72,
    });
    setDesktopWidgetsVisible(false);
    setDesktopSorted(false);
    setDockMagnification(true);
    setMinimizeEffect('genie');
    disableHeySiri();
    siriAutomationBus.cancel();
    setAutomationTask(null);
    setAutomationState(IDLE_AUTOMATION_STATE);
    setCleanUpTick((t) => t + 1);
    setWindows(createInitialWindows());
    pushNotification('System', 'Reset Complete', 'macOS Sequoia has been restored to defaults.', true);
  }, [disableHeySiri, pushNotification]);

  const handleOpenFileItem = useCallback(
    (item: VirtualFileItem) => {
      if (item.kind === 'folder') {
        handleOpenApp('finder', { folderId: item.targetFolder ?? 'documents' });
      } else if (item.kind === 'app' && item.targetApp) {
        handleOpenApp(item.targetApp);
      } else {
        handleOpenApp('textedit', { fileId: item.id });
      }
    },
    [handleOpenApp]
  );

  const renderAppBody = (win: WindowState) => {
    switch (win.id) {
      case 'finder':
        return (
          <FinderApp
            initialLocation={(win.payload?.folderId as FinderLocationId | undefined) ?? 'desktop'}
            files={files}
            onOpenApp={handleOpenApp}
            onCreateFolder={handleCreateFolder}
            onMoveToTrash={handleMoveToTrash}
            onContextMenuFile={(item, pos) => setFileContextMenu({ item, pos })}
          />
        );
      case 'trash':
        return (
          <TrashApp
            files={files}
            onRestoreItem={(fileId) => {
              setFiles((prev) => restoreFileFromTrash(prev, fileId));
              playNotificationPop(controlCenter.volume);
            }}
            onEmptyTrash={handleEmptyTrash}
          />
        );
      case 'notes':
        return (
          <NotesApp
            notes={notes}
            onChangeNotes={setNotes}
            automationTask={automationTask}
            onAutomationStep={handleAutomationStep}
            onAutomationDone={handleAutomationDone}
          />
        );
      case 'pages':
        return <PagesApp />;
      case 'numbers':
        return <NumbersApp />;
      case 'keynote':
        return <KeynoteApp />;
      case 'calculator':
        return (
          <CalculatorApp
            automationTask={automationTask}
            onAutomationStep={handleAutomationStep}
            onAutomationDone={handleAutomationDone}
          />
        );
      case 'calendar':
        return <CalendarApp events={calendarEvents} onChangeEvents={setCalendarEvents} />;
      case 'music':
        return <MusicApp snapshot={musicSnapshot} />;
      case 'photos':
        return (
          <PhotosApp
            activeWallpaperId={wallpaperId}
            snapshots={snapshots}
            onSetWallpaper={(id) => {
              setWallpaperId(id);
              const name = WALLPAPERS.find((w) => w.id === id)?.name ?? 'Wallpaper';
              pushNotification('Photos', 'Wallpaper Updated', `Set desktop wallpaper to ${name}.`);
            }}
          />
        );
      case 'terminal':
        return (
          <TerminalApp
            files={files}
            onUpdateFiles={(nextFiles, movedToTrash) => {
              setFiles(nextFiles);
              if (movedToTrash) playTrashSound(controlCenter.volume);
            }}
            onOpenApp={handleOpenApp}
            automationTask={automationTask}
            onAutomationStep={handleAutomationStep}
            onAutomationDone={handleAutomationDone}
          />
        );
      case 'safari':
        return (
          <SafariApp
            externalNav={{
              url: win.payload?.url,
              query: win.payload?.query,
              navNonce: win.payload?.navNonce,
            }}
            automationTask={automationTask}
            onAutomationStep={handleAutomationStep}
            onAutomationDone={handleAutomationDone}
          />
        );
      case 'settings':
        return (
          <SystemSettingsApp
            activeWallpaperId={wallpaperId}
            onSelectWallpaper={setWallpaperId}
            theme={theme}
            onSetTheme={setTheme}
            controlCenter={controlCenter}
            onUpdateControlCenter={(patch) =>
              setControlCenter((prev) => ({ ...prev, ...patch }))
            }
            dockMagnification={dockMagnification}
            onToggleDockMagnification={() => setDockMagnification((v) => !v)}
            minimizeEffect={minimizeEffect}
            onSetMinimizeEffect={setMinimizeEffect}
            customAvatarUrl={customAvatarUrl}
            onUpdateCustomAvatar={setCustomAvatarUrl}
            initialTab={win.payload?.settingsTab}
            settingsNavNonce={win.payload?.navNonce}
            heySiriEnabled={heySiri.enabled}
            heySiriListening={heySiri.listening}
            heySiriNeedsPermission={heySiri.needsPermission}
            heySiriSupported={heySiri.supported}
            heySiriStatusMessage={heySiri.statusMessage}
            onToggleHeySiri={heySiri.toggle}
            onOpenSiri={() => {
              setSiriOpen(true);
              setControlCenterOpen(false);
              setNotificationCenterOpen(false);
              setSpotlightOpen(false);
              playSiriChime(controlCenter.volume);
            }}
            onResetOS={handleResetOS}
          />
        );
      case 'textedit':
        return (
          <TextEditApp
            fileId={win.payload?.fileId}
            files={files}
            onSaveFile={handleSaveTextFile}
            automationTask={automationTask}
            onAutomationStep={handleAutomationStep}
            onAutomationDone={handleAutomationDone}
          />
        );
      case 'about':
        return <AboutMacApp onOpenSettings={handleOpenApp} />;
      default:
        return null;
    }
  };

  const dimmingOpacity = Math.max(0, ((100 - controlCenter.brightness) / 100) * 0.72);
  const dockMenuWin = dockContextMenu ? windows[dockContextMenu.appId] : null;
  const dockMenuName = dockContextMenu
    ? APP_REGISTRY.find((a) => a.id === dockContextMenu.appId)?.name ?? dockContextMenu.appId
    : '';

  return (
    <div
      className="relative w-screen h-screen overflow-hidden bg-black font-macos"
      data-os-phase={phase}
      data-theme={theme}
    >
      {/* Boot & Shut Down Screens */}
      {(phase === 'boot' || phase === 'shutting_down') && (
        <BootScreen
          mode={phase}
          onBootComplete={() => {
            playBootChime(controlCenter.volume);
            setPhase('hello');
          }}
          onPowerOn={() => setPhase('boot')}
        />
      )}

      {/* Apple "hello" Multilingual Welcome Screen */}
      {phase === 'hello' && (
        <HelloScreen onComplete={() => setPhase('lock')} />
      )}

      {/* Lock & Sleep Screens */}
      {(phase === 'lock' || phase === 'sleep') && (
        <LockScreen
          wallpaper={activeWallpaper}
          isSleeping={phase === 'sleep'}
          volume={controlCenter.volume}
          customAvatarUrl={customAvatarUrl}
          onUnlock={() => setPhase('desktop')}
          onSleep={() => setPhase('sleep')}
          onWake={() => setPhase('lock')}
          onRestart={() => setPhase('boot')}
          onShutDown={() => setPhase('shutting_down')}
        />
      )}

      {/* Desktop Environment */}
      {phase === 'desktop' && (
        <div className="relative w-full h-full overflow-hidden" data-testid="desktop-root">
          {/* Full-bleed Wallpaper */}
          {activeWallpaper.src ? (
            <img
              src={activeWallpaper.src}
              alt={activeWallpaper.name}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none transition-opacity duration-500"
            />
          ) : (
            <div
              role="img"
              aria-label={activeWallpaper.name}
              className="absolute inset-0 w-full h-full select-none pointer-events-none transition-all duration-500"
              style={{ backgroundImage: activeWallpaper.gradientCss }}
            />
          )}

          {/* Top Menu Bar */}
          <MenuBar
            activeAppName={activeAppName}
            activeAppId={activeAppId}
            wifiEnabled={controlCenter.wifi}
            dndEnabled={controlCenter.dnd}
            siriOpen={siriOpen}
            heySiriListening={heySiri.listening}
            onOpenSiriSettings={() =>
              handleOpenApp('settings', { settingsTab: 'siri', navNonce: Date.now() })
            }
            onOpenApp={handleOpenApp}
            onCloseActiveWindow={() =>
              setWindows((prev) => closeWindow(prev, activeAppId))
            }
            onMinimizeActiveWindow={() =>
              setWindows((prev) => minimizeWindow(prev, activeAppId))
            }
            onMaximizeActiveWindow={() =>
              setWindows((prev) => toggleMaximizeWindow(prev, activeAppId))
            }
            onToggleSpotlight={() => {
              setSpotlightOpen((prev) => !prev);
              setControlCenterOpen(false);
              setNotificationCenterOpen(false);
              setSiriOpen(false);
            }}
            onToggleSiri={toggleSiri}
            onToggleControlCenter={() => {
              setControlCenterOpen((prev) => !prev);
              setSpotlightOpen(false);
              setNotificationCenterOpen(false);
              setSiriOpen(false);
            }}
            onToggleMissionControl={() => {
              setMissionControlOpen((prev) => !prev);
              setControlCenterOpen(false);
              setNotificationCenterOpen(false);
              setSpotlightOpen(false);
              setSiriOpen(false);
            }}
            onToggleNotificationCenter={() => {
              setNotificationCenterOpen((prev) => !prev);
              setControlCenterOpen(false);
              setSpotlightOpen(false);
              setSiriOpen(false);
            }}
            onTakeScreenshot={handleTakeScreenshot}
            controlCenterOpen={controlCenterOpen}
            notificationCenterOpen={notificationCenterOpen}
            onLockScreen={() => {
              setControlCenterOpen(false);
              setNotificationCenterOpen(false);
              setSpotlightOpen(false);
              setSiriOpen(false);
              setLaunchpadOpen(false);
              setMissionControlOpen(false);
              setPhase('lock');
            }}
            onSleep={() => {
              setControlCenterOpen(false);
              setNotificationCenterOpen(false);
              setSiriOpen(false);
              setPhase('sleep');
            }}
            onRestart={() => {
              setControlCenterOpen(false);
              setNotificationCenterOpen(false);
              setSiriOpen(false);
              setPhase('boot');
            }}
            onShutDown={() => {
              setControlCenterOpen(false);
              setNotificationCenterOpen(false);
              setSiriOpen(false);
              setPhase('shutting_down');
            }}
          />

          {/* Pinned Desktop Widgets */}
          <DesktopWidgets
            visible={desktopWidgetsVisible}
            cityIndex={weatherCityIndex}
            onNextCity={() => setWeatherCityIndex((i) => (i + 1) % WEATHER_CITIES.length)}
          />

          {/* Desktop Icons & Right-Click Surface */}
          <DesktopIcons
            files={files}
            sortedAlphabetically={desktopSorted}
            cleanUpTick={cleanUpTick}
            onOpenIcon={handleOpenApp}
            onContextMenuDesktop={(pos) => {
              setContextMenuPos(pos);
              setFileContextMenu(null);
              setDockContextMenu(null);
              setControlCenterOpen(false);
              setNotificationCenterOpen(false);
            }}
            onContextMenuFile={(item, pos) => {
              setFileContextMenu({ item, pos });
              setContextMenuPos(null);
              setDockContextMenu(null);
            }}
          />

          {/* Edge-Snap Window Tiling Preview */}
          {snapPreview && (
            <div
              aria-hidden="true"
              data-testid="snap-preview"
              className={`fixed top-8 bottom-2 z-[6900] rounded-2xl bg-white/25 dark:bg-white/15 backdrop-blur-md border-2 border-white/50 pointer-events-none transition-all duration-150 ${
                snapPreview === 'top'
                  ? 'left-2 right-2'
                  : snapPreview === 'left'
                  ? 'left-2 right-[calc(50%+4px)]'
                  : 'left-[calc(50%+4px)] right-2'
              }`}
            />
          )}

          {/* Open Windows */}
          {(Object.values(windows) as WindowState[]).map((win) => (
            <MacWindow
              key={win.id}
              win={win}
              isActive={activeAppId === win.id}
              minimizeEffect={minimizeEffect}
              onFocus={() => setWindows((prev) => focusWindow(prev, win.id))}
              onClose={() => setWindows((prev) => closeWindow(prev, win.id))}
              onMinimize={() => setWindows((prev) => minimizeWindow(prev, win.id))}
              onMinimizeLanded={(appId) => {
                setLandingAppId(appId);
                window.setTimeout(() => {
                  setLandingAppId((cur) => (cur === appId ? null : cur));
                }, 400);
              }}
              onToggleMaximize={() =>
                setWindows((prev) => toggleMaximizeWindow(prev, win.id))
              }
              onMove={(x, y) =>
                setWindows((prev) =>
                  moveWindow(prev, win.id, x, y, viewport.width, viewport.height)
                )
              }
              onResize={(w, h) =>
                setWindows((prev) =>
                  resizeWindow(prev, win.id, w, h, viewport.width, viewport.height)
                )
              }
              onSnapPreview={setSnapPreview}
              onSnapSide={(side) =>
                setWindows((prev) =>
                  snapWindowToSide(prev, win.id, side, viewport.width, viewport.height)
                )
              }
              onTile={(mode) =>
                setWindows((prev) =>
                  tileWindow(prev, win.id, mode, viewport.width, viewport.height)
                )
              }
            >
              {renderAppBody(win)}
            </MacWindow>
          ))}

          {/* Desktop Right-Click Context Menu & Modals */}
          <DesktopContextMenu
            position={contextMenuPos}
            widgetsVisible={desktopWidgetsVisible}
            onClose={() => setContextMenuPos(null)}
            onNewFolder={() => {
              playClickSound(controlCenter.volume);
              handleCreateFolder('desktop');
            }}
            onNewTextFile={() => {
              playClickSound(controlCenter.volume);
              handleCreateTextFile('desktop');
            }}
            onChangeWallpaper={() => {
              playClickSound(controlCenter.volume);
              handleOpenApp('settings');
            }}
            onCleanUp={() => {
              playClickSound(controlCenter.volume);
              setCleanUpTick((t) => t + 1);
            }}
            onSortByName={() => {
              playClickSound(controlCenter.volume);
              setDesktopSorted((s) => !s);
            }}
            onToggleWidgets={() => {
              playClickSound(controlCenter.volume);
              setDesktopWidgetsVisible((v) => !v);
            }}
            onGetInfo={() => setDesktopInfoOpen(true)}
          />

          <FileContextMenu
            item={fileContextMenu?.item ?? null}
            position={fileContextMenu?.pos ?? null}
            onClose={() => setFileContextMenu(null)}
            onOpen={handleOpenFileItem}
            onRename={(item) => setRenameTarget(item)}
            onDuplicate={handleDuplicateFile}
            onGetInfo={(item) => setInfoTarget(item)}
            onMoveToTrash={(item) => handleMoveToTrash(item.id)}
          />

          <DockContextMenu
            appId={dockContextMenu?.appId ?? null}
            appName={dockMenuName}
            isOpen={Boolean(dockMenuWin?.isOpen)}
            isMinimized={Boolean(dockMenuWin?.isMinimized)}
            trashedCount={trashedCount}
            position={dockContextMenu?.pos ?? null}
            onClose={() => setDockContextMenu(null)}
            onOpen={(appId) => handleOpenApp(appId)}
            onToggleMinimize={(appId) =>
              setWindows((prev) =>
                prev[appId]?.isMinimized
                  ? focusWindow(prev, appId)
                  : minimizeWindow(prev, appId)
              )
            }
            onQuit={(appId) => setWindows((prev) => closeWindow(prev, appId))}
            onEmptyTrash={handleEmptyTrash}
          />

          <RenameItemModal
            item={renameTarget}
            onClose={() => setRenameTarget(null)}
            onConfirm={handleRenameFile}
          />

          <FileInfoModal
            item={infoTarget}
            onClose={() => setInfoTarget(null)}
          />

          <DesktopInfoModal
            open={desktopInfoOpen}
            desktopItemCount={desktopItemCount}
            wallpaperName={activeWallpaper.name}
            onClose={() => setDesktopInfoOpen(false)}
          />

          {/* Siri Assistant Overlay */}
          <SiriOverlay
            open={siriOpen}
            volume={controlCenter.volume}
            heySiriEnabled={heySiri.enabled}
            heySiriListening={heySiri.listening}
            heySiriNeedsPermission={heySiri.needsPermission}
            heySiriSupported={heySiri.supported}
            incomingWake={incomingWake}
            automationState={automationState}
            onCancelAutomation={handleCancelAutomation}
            onToggleHeySiri={heySiri.toggle}
            onSpeakingChange={setSiriSpeaking}
            onManualMicChange={setSiriOverlayMic}
            onClose={() => {
              setSiriOpen(false);
              if (automationState.finished || automationState.cancelled) {
                setAutomationState(IDLE_AUTOMATION_STATE);
              }
            }}
            onExecuteAction={handleSiriAction}
          />

          {/* Control Center Popover */}
          <ControlCenter
            open={controlCenterOpen}
            onClose={() => setControlCenterOpen(false)}
            state={controlCenter}
            theme={theme}
            musicSnapshot={musicSnapshot}
            onToggleTheme={() =>
              setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
            }
            onToggleDnd={() =>
              setControlCenter((prev) => {
                const nextDnd = !prev.dnd;
                pushNotification(
                  'Focus',
                  nextDnd ? 'Do Not Disturb On' : 'Do Not Disturb Off',
                  nextDnd
                    ? 'Notification banners are silenced.'
                    : 'Notification banners resumed.',
                  true
                );
                return { ...prev, dnd: nextDnd };
              })
            }
            onUpdateState={(patch) =>
              setControlCenter((prev) => ({ ...prev, ...patch }))
            }
            onOpenMusic={() => handleOpenApp('music')}
          />

          {/* Notification Center Drawer */}
          <NotificationCenter
            open={notificationCenterOpen}
            onClose={() => setNotificationCenterOpen(false)}
            notifications={notifications}
            widgetsPinned={desktopWidgetsVisible}
            cityIndex={weatherCityIndex}
            onNextCity={() => setWeatherCityIndex((i) => (i + 1) % WEATHER_CITIES.length)}
            onTogglePinWidgets={() => setDesktopWidgetsVisible((v) => !v)}
            onDismissNotification={(id) =>
              setNotifications((prev) => prev.filter((n) => n.id !== id))
            }
            onClearAll={() => setNotifications([])}
          />

          {/* Toast Notifications */}
          <ToastContainer
            toasts={toasts}
            shiftLeft={siriOpen || controlCenterOpen || notificationCenterOpen}
            onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
          />

          {/* Spotlight Search Modal */}
          <SpotlightModal
            open={spotlightOpen}
            onClose={() => setSpotlightOpen(false)}
            notes={notes}
            files={files}
            onLaunchApp={handleOpenApp}
          />

          {/* Launchpad Full-Screen Overlay */}
          <LaunchpadOverlay
            open={launchpadOpen}
            onClose={() => setLaunchpadOpen(false)}
            onLaunchApp={handleOpenApp}
          />

          {/* Mission Control Overlay */}
          <MissionControlOverlay
            open={missionControlOpen}
            windows={windows}
            activeAppId={activeAppId}
            onClose={() => setMissionControlOpen(false)}
            onSelectWindow={(appId) =>
              setWindows((prev) => focusWindow(prev, appId))
            }
            onCloseWindow={(appId) =>
              setWindows((prev) => closeWindow(prev, appId))
            }
          />

          {/* Floating Dock */}
          <Dock
            windows={windows}
            magnification={dockMagnification}
            trashedCount={trashedCount}
            bouncingAppId={bouncingAppId}
            landingAppId={landingAppId}
            onDockClick={handleDockClick}
            onDockContextMenu={(appId, pos) => {
              setDockContextMenu({ appId, pos });
              setContextMenuPos(null);
              setFileContextMenu(null);
            }}
          />
        </div>
      )}

      {/* Screenshot Shutter Flash */}
      {screenshotFlash && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-[9997] bg-white/75 pointer-events-none transition-opacity duration-200"
        />
      )}

      {/* Pointer-Events-None Brightness Overlay (preserves backdrop-filter & fixed layers) */}
      {dimmingOpacity > 0 && (
        <div
          aria-hidden="true"
          data-testid="brightness-overlay"
          className="fixed inset-0 z-[9998] bg-black pointer-events-none transition-opacity duration-150"
          style={{ opacity: dimmingOpacity }}
        />
      )}
    </div>
  );
}
