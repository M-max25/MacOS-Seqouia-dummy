export type AppId =
  | 'finder'
  | 'launchpad'
  | 'safari'
  | 'notes'
  | 'pages'
  | 'numbers'
  | 'keynote'
  | 'calculator'
  | 'terminal'
  | 'calendar'
  | 'music'
  | 'photos'
  | 'settings'
  | 'textedit'
  | 'about'
  | 'trash';

export type OSPhase = 'boot' | 'hello' | 'lock' | 'desktop' | 'sleep' | 'shutting_down';

export type ThemeMode = 'dark' | 'light';

export type MinimizeEffect = 'genie' | 'scale';

export type TileMode = 'left' | 'right' | 'top-half' | 'bottom-half' | 'full';

export interface WindowBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface WindowState {
  id: AppId;
  title: string;
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  zIndex: number;
  bounds: WindowBounds;
  minWidth: number;
  minHeight: number;
  resizable: boolean;
  payload?: {
    fileId?: string;
    folderId?: string;
    settingsTab?: SettingsTab;
    url?: string;
    query?: string;
    navNonce?: number;
  };
}

export type SettingsTab =
  | 'profile'
  | 'wallpaper'
  | 'appearance'
  | 'dock'
  | 'displays'
  | 'siri'
  | 'accessibility'
  | 'about';

export interface WallpaperOption {
  id: string;
  name: string;
  subtitle: string;
  src?: string;
  gradientCss?: string;
  accent: string;
}

export type FinderLocationId =
  | 'recents'
  | 'desktop'
  | 'applications'
  | 'documents'
  | 'downloads'
  | 'macintosh_hd'
  | 'trash';

export interface VirtualFileItem {
  id: string;
  name: string;
  kind: 'folder' | 'text' | 'app' | 'image' | 'pdf';
  parentId: FinderLocationId;
  trashedFrom?: FinderLocationId;
  size: string;
  modified: string;
  targetFolder?: FinderLocationId;
  targetApp?: AppId;
  content?: string;
}

export interface NoteItem {
  id: string;
  title: string;
  body: string;
  updatedAt: string;
  folder: string;
}

export interface SafariBookmark {
  id: string;
  title: string;
  url: string;
  subtitle: string;
  category: string;
  accentColor: string;
  summary: string;
  highlights: string[];
}

export interface ControlCenterState {
  wifi: boolean;
  bluetooth: boolean;
  airdrop: boolean;
  dnd: boolean;
  brightness: number; // 30 to 100
  volume: number; // 0 to 100
}

export interface AppDefinition {
  id: AppId;
  name: string;
  dockOrder?: number;
  inDock: boolean;
  inLaunchpad: boolean;
  defaultBounds: WindowBounds;
  minWidth: number;
  minHeight: number;
  resizable: boolean;
  description: string;
}

export interface OSNotification {
  id: string;
  app: string;
  title: string;
  body: string;
  time: string;
}

export interface ToastItem {
  id: string;
  app: string;
  title: string;
  body: string;
}

export interface CalendarEvent {
  id: string;
  dateKey: string; // YYYY-MM-DD
  title: string;
  time: string;
  color: '#0A84FF' | '#30D158' | '#FF9F0A' | '#FF453A' | '#BF5AF2';
}

export interface PhotoSnapshot {
  id: string;
  name: string;
  subtitle: string;
  capturedAt: string;
  src?: string;
  gradientCss?: string;
}

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  durationSec: number;
  accent: string;
  bpm: number;
  chords: number[][];
  bass: number[];
  waveform: OscillatorType;
}

