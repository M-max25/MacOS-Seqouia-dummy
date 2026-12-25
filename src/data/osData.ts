import type {
  AppDefinition,
  CalendarEvent,
  MusicTrack,
  NoteItem,
  OSNotification,
  SafariBookmark,
  VirtualFileItem,
  WallpaperOption,
} from '../types/os';

export const USER_PROFILE = {
  name: 'Alex',
  username: 'alex',
  hostname: 'MacBook-Pro',
};

export const WALLPAPERS: WallpaperOption[] = [
  {
    id: 'sonoma-horizon',
    name: 'Sonoma Horizon',
    subtitle: 'Golden Hour Coastal Hills',
    src: '/src/assets/images/wallpaper_sonoma_horizon_1797601332935.jpg',
    accent: '#0A84FF',
  },
  {
    id: 'sequoia-forest',
    name: 'Sequoia Sunrise',
    subtitle: 'Misty Redwood Canopy',
    src: '/src/assets/images/wallpaper_sequoia_forest_1797601333142.jpg',
    accent: '#30D158',
  },
  {
    id: 'mojave-dunes',
    name: 'Mojave Twilight',
    subtitle: 'Desert Dunes at Dusk',
    src: '/src/assets/images/wallpaper_mojave_dunes_1797601333373.jpg',
    accent: '#FF9F0A',
  },
  {
    id: 'abstract-chroma',
    name: 'Sequoia Chroma',
    subtitle: 'Iridescent Silk Ribbons',
    src: '/src/assets/images/wallpaper_abstract_chroma_1797601335708.jpg',
    accent: '#BF5AF2',
  },
  {
    id: 'ventura-bloom',
    name: 'Ventura Bloom',
    subtitle: 'Layered Amber & Cobalt Waves',
    gradientCss:
      'radial-gradient(circle at 78% 22%, rgba(251, 146, 60, 0.92) 0%, rgba(249, 115, 22, 0.45) 26%, transparent 55%), radial-gradient(circle at 22% 76%, rgba(56, 189, 248, 0.72) 0%, transparent 52%), linear-gradient(135deg, #0f172a 0%, #1e3a8a 48%, #7c2d12 100%)',
    accent: '#FF9F0A',
  },
  {
    id: 'monterey-midnight',
    name: 'Monterey Midnight',
    subtitle: 'Deep Plum & Indigo Ribbons',
    gradientCss:
      'radial-gradient(ellipse at 65% 30%, rgba(232, 121, 249, 0.42) 0%, transparent 52%), radial-gradient(ellipse at 30% 70%, rgba(59, 130, 246, 0.48) 0%, transparent 55%), linear-gradient(160deg, #09061a 0%, #2e1065 45%, #1e1b4b 100%)',
    accent: '#A855F7',
  },
];

export const APP_REGISTRY: AppDefinition[] = [
  {
    id: 'finder',
    name: 'Finder',
    dockOrder: 1,
    inDock: true,
    inLaunchpad: true,
    defaultBounds: { x: 110, y: 72, width: 760, height: 480 },
    minWidth: 520,
    minHeight: 360,
    resizable: true,
    description: 'Browse files, folders, and applications',
  },
  {
    id: 'launchpad',
    name: 'Launchpad',
    dockOrder: 2,
    inDock: true,
    inLaunchpad: false,
    defaultBounds: { x: 0, y: 0, width: 800, height: 600 },
    minWidth: 400,
    minHeight: 300,
    resizable: false,
    description: 'View and open all installed applications',
  },
  {
    id: 'safari',
    name: 'Safari',
    dockOrder: 3,
    inDock: true,
    inLaunchpad: true,
    defaultBounds: { x: 160, y: 64, width: 840, height: 530 },
    minWidth: 540,
    minHeight: 380,
    resizable: true,
    description: 'Fast, privacy-focused web browser',
  },
  {
    id: 'notes',
    name: 'Notes',
    dockOrder: 4,
    inDock: true,
    inLaunchpad: true,
    defaultBounds: { x: 210, y: 92, width: 720, height: 470 },
    minWidth: 500,
    minHeight: 350,
    resizable: true,
    description: 'Capture ideas, lists, and quick drafts',
  },
  {
    id: 'pages',
    name: 'Pages',
    dockOrder: 5,
    inDock: true,
    inLaunchpad: true,
    defaultBounds: { x: 120, y: 54, width: 920, height: 590 },
    minWidth: 640,
    minHeight: 440,
    resizable: true,
    description: 'Create polished documents, reports, and letters',
  },
  {
    id: 'numbers',
    name: 'Numbers',
    dockOrder: 6,
    inDock: true,
    inLaunchpad: true,
    defaultBounds: { x: 150, y: 66, width: 960, height: 590 },
    minWidth: 680,
    minHeight: 460,
    resizable: true,
    description: 'Spreadsheets with live formulas and charts',
  },
  {
    id: 'keynote',
    name: 'Keynote',
    dockOrder: 7,
    inDock: true,
    inLaunchpad: true,
    defaultBounds: { x: 135, y: 58, width: 980, height: 600 },
    minWidth: 720,
    minHeight: 480,
    resizable: true,
    description: 'Design animated presentations with Play Mode',
  },
  {
    id: 'calculator',
    name: 'Calculator',
    dockOrder: 8,
    inDock: true,
    inLaunchpad: true,
    defaultBounds: { x: 480, y: 90, width: 276, height: 468 },
    minWidth: 276,
    minHeight: 468,
    resizable: false,
    description: 'Perform quick arithmetic calculations',
  },
  {
    id: 'terminal',
    name: 'Terminal',
    dockOrder: 9,
    inDock: true,
    inLaunchpad: true,
    defaultBounds: { x: 260, y: 120, width: 640, height: 410 },
    minWidth: 440,
    minHeight: 280,
    resizable: true,
    description: 'Command-line interface (zsh)',
  },
  {
    id: 'calendar',
    name: 'Calendar',
    dockOrder: 10,
    inDock: true,
    inLaunchpad: true,
    defaultBounds: { x: 170, y: 74, width: 820, height: 540 },
    minWidth: 580,
    minHeight: 420,
    resizable: true,
    description: 'Monthly schedule and color-coded events',
  },
  {
    id: 'music',
    name: 'Music',
    dockOrder: 11,
    inDock: true,
    inLaunchpad: true,
    defaultBounds: { x: 220, y: 90, width: 760, height: 490 },
    minWidth: 560,
    minHeight: 380,
    resizable: true,
    description: 'Ambient lo-fi player with live audio visualizer',
  },
  {
    id: 'photos',
    name: 'Photos',
    dockOrder: 12,
    inDock: true,
    inLaunchpad: true,
    defaultBounds: { x: 195, y: 80, width: 820, height: 530 },
    minWidth: 560,
    minHeight: 400,
    resizable: true,
    description: 'Wallpaper gallery and captured snapshots',
  },
  {
    id: 'settings',
    name: 'System Settings',
    dockOrder: 13,
    inDock: true,
    inLaunchpad: true,
    defaultBounds: { x: 185, y: 82, width: 710, height: 495 },
    minWidth: 560,
    minHeight: 400,
    resizable: true,
    description: 'Customize wallpapers, appearance, and display',
  },
  {
    id: 'textedit',
    name: 'TextEdit',
    inDock: false,
    inLaunchpad: true,
    defaultBounds: { x: 240, y: 105, width: 560, height: 420 },
    minWidth: 380,
    minHeight: 280,
    resizable: true,
    description: 'Plain and rich text document viewer',
  },
  {
    id: 'about',
    name: 'About This Mac',
    inDock: false,
    inLaunchpad: false,
    defaultBounds: { x: 440, y: 130, width: 340, height: 430 },
    minWidth: 340,
    minHeight: 430,
    resizable: false,
    description: 'Hardware overview and macOS version',
  },
  {
    id: 'trash',
    name: 'Trash',
    dockOrder: 99,
    inDock: true,
    inLaunchpad: false,
    defaultBounds: { x: 180, y: 110, width: 640, height: 400 },
    minWidth: 480,
    minHeight: 320,
    resizable: true,
    description: 'Items moved to the Trash',
  },
];

export const README_CONTENT = `macOS Sequoia 15.2 — Interactive Desktop Environment
====================================================

Welcome, Alex!

Quick Tips & Shortcuts:
• Spotlight Search: Press Cmd/Ctrl + K or click the search icon in the top-right menu bar.
• Window Controls: Drag any window by its title bar, resize from the bottom-right corner, or use the traffic lights (Close, Minimize, Maximize).
• Control Center: Click the toggle icon in the top-right menu bar to adjust Wi-Fi, Bluetooth, Dark/Light mode, Brightness, and Volume.
• Terminal: Try running 'neofetch', 'help', 'ls', 'whoami', 'date', 'echo hello', or 'open safari'.
• System Settings: Switch between 4 high-resolution wallpapers and Dark/Light appearance across the entire OS.

Built with precision typography, translucent glass surfaces, and native-feeling desktop physics.`;

export const INITIAL_FILES: VirtualFileItem[] = [
  // Desktop
  {
    id: 'file-readme',
    name: 'README.txt',
    kind: 'text',
    parentId: 'desktop',
    size: '2 KB',
    modified: 'Today, 9:41 AM',
    content: README_CONTENT,
  },
  {
    id: 'folder-projects',
    name: 'Projects',
    kind: 'folder',
    parentId: 'desktop',
    size: '4 items',
    modified: 'Yesterday, 4:15 PM',
    targetFolder: 'documents',
  },
  // Documents
  {
    id: 'doc-architecture',
    name: 'Architecture Notes.md',
    kind: 'text',
    parentId: 'documents',
    size: '6 KB',
    modified: 'Dec 17, 2026',
    content: `# System Architecture Notes\n\n- Window Manager: Z-index stack with clamped viewport boundaries\n- Compositor: Glassmorphic backdrop-filter blur(20px)\n- Shell: zsh interactive prompt emulator\n- Theme Engine: Dual-mode Light & Dark semantic tokens`,
  },
  {
    id: 'doc-roadmap',
    name: 'Q1 Design Roadmap.txt',
    kind: 'text',
    parentId: 'documents',
    size: '4 KB',
    modified: 'Dec 15, 2026',
    content: `Q1 Product Design Goals\n1. Refine window spring animations & resize handles\n2. Audit contrast ratios across Sonoma & Sequoia wallpapers\n3. Expand keyboard shortcuts in Spotlight and Notes`,
  },
  {
    id: 'doc-spec',
    name: 'Typography Spec.txt',
    kind: 'text',
    parentId: 'documents',
    size: '3 KB',
    modified: 'Dec 12, 2026',
    content: `Display & UI Typography\nPrimary: -apple-system, BlinkMacSystemFont, "SF Pro Display"\nMonospace: "SF Mono", "JetBrains Mono", Menlo\nNumeric alignment: tabular-nums on clocks, battery, and Calculator.`,
  },
  // Downloads
  {
    id: 'dl-sequoia-pkg',
    name: 'Sequoia-Wallpaper-Pack.zip',
    kind: 'pdf',
    parentId: 'downloads',
    size: '48.2 MB',
    modified: 'Dec 16, 2026',
    content: 'Archive containing Sonoma Horizon, Sequoia Sunrise, Mojave Twilight, and Sequoia Chroma 5K wallpapers.',
  },
  {
    id: 'dl-release-notes',
    name: 'Release-Notes-15.2.txt',
    kind: 'text',
    parentId: 'downloads',
    size: '5 KB',
    modified: 'Dec 14, 2026',
    content: 'macOS Sequoia 15.2 Release Notes\n• Improved Window Tiling & Dragging\n• Updated Control Center brightness filter\n• Enhanced Safari Start Page bookmarks',
  },
  // Macintosh HD
  {
    id: 'hd-apps',
    name: 'Applications',
    kind: 'folder',
    parentId: 'macintosh_hd',
    size: '7 items',
    modified: 'Dec 10, 2026',
    targetFolder: 'applications',
  },
  {
    id: 'hd-users',
    name: 'Users',
    kind: 'folder',
    parentId: 'macintosh_hd',
    size: '1 item',
    modified: 'Dec 10, 2026',
    targetFolder: 'documents',
  },
  {
    id: 'hd-library',
    name: 'System & Library',
    kind: 'folder',
    parentId: 'macintosh_hd',
    size: '2 items',
    modified: 'Dec 10, 2026',
    targetFolder: 'downloads',
  },
  // Applications
  {
    id: 'app-safari',
    name: 'Safari.app',
    kind: 'app',
    parentId: 'applications',
    size: '142 MB',
    modified: 'System',
    targetApp: 'safari',
  },
  {
    id: 'app-notes',
    name: 'Notes.app',
    kind: 'app',
    parentId: 'applications',
    size: '64 MB',
    modified: 'System',
    targetApp: 'notes',
  },
  {
    id: 'app-pages',
    name: 'Pages.app',
    kind: 'app',
    parentId: 'applications',
    size: '286 MB',
    modified: 'System',
    targetApp: 'pages',
  },
  {
    id: 'app-numbers',
    name: 'Numbers.app',
    kind: 'app',
    parentId: 'applications',
    size: '254 MB',
    modified: 'System',
    targetApp: 'numbers',
  },
  {
    id: 'app-keynote',
    name: 'Keynote.app',
    kind: 'app',
    parentId: 'applications',
    size: '312 MB',
    modified: 'System',
    targetApp: 'keynote',
  },
  {
    id: 'app-calculator',
    name: 'Calculator.app',
    kind: 'app',
    parentId: 'applications',
    size: '18 MB',
    modified: 'System',
    targetApp: 'calculator',
  },
  {
    id: 'app-terminal',
    name: 'Terminal.app',
    kind: 'app',
    parentId: 'applications',
    size: '31 MB',
    modified: 'System',
    targetApp: 'terminal',
  },
  {
    id: 'app-calendar',
    name: 'Calendar.app',
    kind: 'app',
    parentId: 'applications',
    size: '46 MB',
    modified: 'System',
    targetApp: 'calendar',
  },
  {
    id: 'app-music',
    name: 'Music.app',
    kind: 'app',
    parentId: 'applications',
    size: '94 MB',
    modified: 'System',
    targetApp: 'music',
  },
  {
    id: 'app-photos',
    name: 'Photos.app',
    kind: 'app',
    parentId: 'applications',
    size: '128 MB',
    modified: 'System',
    targetApp: 'photos',
  },
  {
    id: 'app-settings',
    name: 'System Settings.app',
    kind: 'app',
    parentId: 'applications',
    size: '88 MB',
    modified: 'System',
    targetApp: 'settings',
  },
  {
    id: 'app-textedit',
    name: 'TextEdit.app',
    kind: 'app',
    parentId: 'applications',
    size: '22 MB',
    modified: 'System',
    targetApp: 'textedit',
  },
  // Trash
  {
    id: 'trash-old-draft',
    name: 'Old Wireframe Draft.txt',
    kind: 'text',
    parentId: 'trash',
    trashedFrom: 'documents',
    size: '1 KB',
    modified: 'Dec 03, 2026',
    content: 'Superseded layout draft moved to Trash.',
  },
];

export const VIRTUAL_FILES = INITIAL_FILES;

export const INITIAL_NOTIFICATIONS: OSNotification[] = [
  {
    id: 'notif-1',
    app: 'System',
    title: 'macOS Sequoia 15.2 Ready',
    body: 'Window tiling, Mission Control, and shared file system are active.',
    time: '9:41 AM',
  },
  {
    id: 'notif-2',
    app: 'Notes',
    title: 'Synced Across Workspace',
    body: 'Notes and Finder edits persist automatically to local storage.',
    time: '9:30 AM',
  },
];

export const INITIAL_NOTES: NoteItem[] = [
  {
    id: 'note-1',
    title: 'Design System Checklist',
    body: `Typography & Surface Notes\n\n• Keep menu bar translucent with crisp 1px bottom hairline.\n• Use tabular numerals for clock, battery readout, and Calculator.\n• Ensure Light and Dark modes keep 4.5:1 text contrast across every window pane.\n• Test Cmd+K Spotlight search across apps and notes.`,
    updatedAt: 'Today, 9:30 AM',
    folder: 'Notes',
  },
  {
    id: 'note-2',
    title: 'Weekend Reading List',
    body: `1. The Design of Everyday Things — Don Norman\n2. Grid Systems in Graphic Design — Josef Müller-Brockmann\n3. Designing Data-Intensive Applications — Martin Kleppmann\n4. Interaction of Color — Josef Albers`,
    updatedAt: 'Yesterday, 6:12 PM',
    folder: 'Notes',
  },
  {
    id: 'note-3',
    title: 'Terminal Commands Cheat Sheet',
    body: `Useful commands inside Terminal.app:\n\n• neofetch — Display system banner & specs\n• ls — List files in current directory\n• cat README.txt — Read desktop README\n• open safari — Launch an app directly from CLI\n• date / whoami / echo — Standard shell utilities`,
    updatedAt: 'Dec 15, 2026',
    folder: 'Notes',
  },
];

export const SAFARI_BOOKMARKS: SafariBookmark[] = [
  {
    id: 'bm-apple',
    title: 'Apple',
    url: 'https://www.apple.com',
    subtitle: 'Hardware & macOS Sequoia',
    category: 'Favorites',
    accentColor: '#1D1D1F',
    summary:
      'Explore macOS Sequoia with effortless window tiling, Continuity enhancements, crisp Safari Reader mode, and Apple Silicon performance.',
    highlights: [
      'Apple M3 Max unified memory architecture for instantaneous app switching',
      'Refined translucent desktop chrome and dynamic coastal wallpapers',
      'Privacy-preserving Safari browsing with intelligent tracking prevention',
    ],
  },
  {
    id: 'bm-mdn',
    title: 'MDN Web Docs',
    url: 'https://developer.mozilla.org',
    subtitle: 'Web Platform Reference',
    category: 'Developer',
    accentColor: '#0A84FF',
    summary:
      'Comprehensive documentation for modern HTML, CSS Backdrop Filters, Web Animations, TypeScript patterns, and accessible ARIA interfaces.',
    highlights: [
      'backdrop-filter: blur(20px) saturate(180%) for frosted glass UI layers',
      'Pointer Events API for smooth multi-window drag and corner resizing',
      'CSS Grid & Flexbox patterns for responsive desktop application panes',
    ],
  },
  {
    id: 'bm-github',
    title: 'GitHub',
    url: 'https://github.com',
    subtitle: 'Repositories & Releases',
    category: 'Developer',
    accentColor: '#24292F',
    summary:
      'Collaborate on open-source software, inspect pull requests, review commit histories, and ship clean production builds.',
    highlights: [
      '42 commits ahead on main · Zero lint or TypeScript errors',
      'Modular component architecture across window manager and built-in apps',
      'Automated unit test suite covering calculator, terminal, and window stacking',
    ],
  },
  {
    id: 'bm-hn',
    title: 'Hacker News',
    url: 'https://news.ycombinator.com',
    subtitle: 'Technology & Engineering',
    category: 'Reading',
    accentColor: '#FF6600',
    summary:
      'Daily discussions on systems engineering, browser internals, programming languages, and thoughtful interface design.',
    highlights: [
      'Show HN: Building a responsive desktop OS shell in pure React & Tailwind',
      'Why sub-200ms interaction latency defines native-feeling web software',
      'Deep dive into font rendering and optical sizing on high-DPI displays',
    ],
  },
  {
    id: 'bm-hig',
    title: 'Human Interface Guidelines',
    url: 'https://developer.apple.com/design',
    subtitle: 'macOS Design Patterns',
    category: 'Design',
    accentColor: '#BF5AF2',
    summary:
      'Foundational principles of clarity, deference, and depth for macOS menus, sidebars, toolbars, and desktop window chrome.',
    highlights: [
      'Traffic-light window controls aligned 12px from top-left title bar edge',
      'Sidebar vibrancy and 28px translucent menu bar hierarchy',
      'Consistent keyboard shortcuts including Cmd+K and Escape dismissal',
    ],
  },
  {
    id: 'bm-weather',
    title: 'Cupertino Weather',
    url: 'https://weather.local/cupertino',
    subtitle: '68°F · Mostly Clear',
    category: 'Lifestyle',
    accentColor: '#30D158',
    summary:
      'Clear coastal skies across Cupertino and Sonoma Valley with light afternoon breeze and golden hour visibility.',
    highlights: [
      'Current: 68°F (20°C) · Humidity 44% · Wind WNW 7 mph',
      'High: 71°F · Low: 52°F · Sunset 5:04 PM',
      'Air Quality Index: 24 (Good)',
    ],
  },
];

export const WEATHER_CITIES = [
  { id: 'cupertino', city: 'Cupertino', temp: 68, condition: 'Mostly Clear', high: 71, low: 52, humidity: 44, wind: '7 mph' },
  { id: 'tokyo', city: 'Tokyo', temp: 57, condition: 'Crisp & Sunny', high: 61, low: 46, humidity: 38, wind: '9 mph' },
  { id: 'london', city: 'London', temp: 49, condition: 'Partly Cloudy', high: 52, low: 42, humidity: 76, wind: '12 mph' },
  { id: 'newyork', city: 'New York', temp: 44, condition: 'Clear Skies', high: 48, low: 35, humidity: 51, wind: '10 mph' },
];

export function buildInitialCalendarEvents(): CalendarEvent[] {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const nextDay = String(Math.min(28, now.getDate() + 2)).padStart(2, '0');
  const prevDay = String(Math.max(1, now.getDate() - 1)).padStart(2, '0');
  return [
    {
      id: 'evt-1',
      dateKey: `${y}-${m}-${d}`,
      title: 'Design System Review',
      time: '10:30 AM',
      color: '#0A84FF',
    },
    {
      id: 'evt-2',
      dateKey: `${y}-${m}-${d}`,
      title: 'Coffee with Elena',
      time: '3:00 PM',
      color: '#FF9F0A',
    },
    {
      id: 'evt-3',
      dateKey: `${y}-${m}-${nextDay}`,
      title: 'Sequoia Release Sync',
      time: '11:00 AM',
      color: '#30D158',
    },
    {
      id: 'evt-4',
      dateKey: `${y}-${m}-${prevDay}`,
      title: 'Typography Critique',
      time: '2:00 PM',
      color: '#BF5AF2',
    },
  ];
}

export const MUSIC_TRACKS: MusicTrack[] = [
  {
    id: 'track-sonoma-drift',
    title: 'Sonoma Drift',
    artist: 'Cupertino Tapes',
    album: 'Golden Hour Sessions',
    durationSec: 184,
    accent: '#FF6B4A',
    bpm: 72,
    waveform: 'sine',
    chords: [
      [261.63, 329.63, 392.0, 493.88], // Cmaj7
      [220.0, 261.63, 329.63, 392.0], // Am7
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [196.0, 246.94, 293.66, 349.23], // G7
    ],
    bass: [130.81, 110.0, 87.31, 98.0],
  },
  {
    id: 'track-midnight-fog',
    title: 'Redwood Mist',
    artist: 'Analog Coast',
    album: 'Pacific Ambient',
    durationSec: 212,
    accent: '#30D158',
    bpm: 64,
    waveform: 'triangle',
    chords: [
      [293.66, 349.23, 440.0, 523.25], // Dm7
      [246.94, 293.66, 349.23, 440.0], // Bm7b5
      [261.63, 329.63, 392.0, 493.88], // Cmaj7
      [220.0, 261.63, 329.63, 440.0], // Am
    ],
    bass: [146.83, 123.47, 130.81, 110.0],
  },
  {
    id: 'track-indigo-rain',
    title: 'Indigo Glass',
    artist: 'Quartz Studio',
    album: 'Night Window',
    durationSec: 196,
    accent: '#BF5AF2',
    bpm: 80,
    waveform: 'sine',
    chords: [
      [233.08, 293.66, 349.23, 440.0], // Bbmaj7
      [196.0, 233.08, 293.66, 349.23], // Gm7
      [261.63, 311.13, 392.0, 466.16], // Cm7
      [174.61, 220.0, 261.63, 311.13], // F7
    ],
    bass: [116.54, 98.0, 130.81, 87.31],
  },
  {
    id: 'track-horizon-pulse',
    title: 'Horizon Pulse',
    artist: 'Alex Trio',
    album: 'Lo-Fi Sketches',
    durationSec: 168,
    accent: '#0A84FF',
    bpm: 86,
    waveform: 'triangle',
    chords: [
      [329.63, 392.0, 493.88, 587.33], // Em7
      [261.63, 329.63, 392.0, 493.88], // Cmaj7
      [293.66, 349.23, 440.0, 523.25], // Dm7
      [246.94, 293.66, 392.0, 493.88], // G/B
    ],
    bass: [164.81, 130.81, 146.83, 123.47],
  },
];

