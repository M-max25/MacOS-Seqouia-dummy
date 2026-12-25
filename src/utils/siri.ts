import type { AppId, ThemeMode } from '../types/os';

export type CompoundFollowUp =
  | { kind: 'safari_search'; query: string }
  | { kind: 'safari_url'; url: string }
  | { kind: 'notes_write'; content: string }
  | { kind: 'textedit_write'; content: string }
  | { kind: 'terminal_run'; command: string }
  | { kind: 'calculator_eval'; expression: string }
  | { kind: 'set_theme'; theme: ThemeMode }
  | { kind: 'change_wallpaper' }
  | { kind: 'set_brightness'; value: number };

export type SiriAction =
  | { type: 'open_app'; appId: AppId; speech: string }
  | { type: 'focus_app'; appId: AppId; speech: string }
  | { type: 'minimize_app'; appId: AppId; speech: string }
  | { type: 'close_app'; appId: AppId; speech: string }
  | { type: 'set_theme'; theme: ThemeMode; speech: string }
  | { type: 'set_brightness'; value: number; speech: string }
  | { type: 'change_wallpaper'; speech: string }
  | { type: 'lock_screen'; speech: string }
  | { type: 'empty_trash'; speech: string }
  | { type: 'open_spotlight'; speech: string }
  | { type: 'show_mission_control'; speech: string }
  | { type: 'take_screenshot'; speech: string }
  | { type: 'create_note'; content: string; speech: string }
  | { type: 'safari_search'; query: string; speech: string }
  | { type: 'safari_url'; url: string; speech: string }
  | {
      type: 'compound';
      appId: AppId;
      appLabel: string;
      followUp: CompoundFollowUp;
      steps: string[];
      speech: string;
    }
  | { type: 'reply'; speech: string };

const APP_MATCHERS: Array<{ id: AppId; label: string; aliases: string[] }> = [
  {
    id: 'settings',
    label: 'System Settings',
    aliases: ['system settings', 'settings', 'setting', 'preferences', 'systen settings'],
  },
  {
    id: 'calculator',
    label: 'Calculator',
    aliases: ['calculator', 'calc', 'calculater', 'calcuator'],
  },
  {
    id: 'safari',
    label: 'Safari',
    aliases: ['safari', 'safafri', 'safri', 'sfari', 'browser', 'web'],
  },
  {
    id: 'terminal',
    label: 'Terminal',
    aliases: ['terminal', 'termnal', 'terminl', 'shell', 'console', 'zsh'],
  },
  {
    id: 'notes',
    label: 'Notes',
    aliases: ['notes', 'note', 'note app', 'nots'],
  },
  {
    id: 'textedit',
    label: 'TextEdit',
    aliases: ['textedit', 'text edit', 'text editor', 'editor'],
  },
  { id: 'calendar', label: 'Calendar', aliases: ['calendar', 'schedule', 'calender'] },
  { id: 'music', label: 'Music', aliases: ['music', 'player', 'songs'] },
  { id: 'photos', label: 'Photos', aliases: ['photos', 'photo', 'gallery', 'pictures'] },
  { id: 'finder', label: 'Finder', aliases: ['finder', 'files'] },
  { id: 'pages', label: 'Pages', aliases: ['pages', 'word processor'] },
  { id: 'numbers', label: 'Numbers', aliases: ['numbers', 'spreadsheet'] },
  { id: 'keynote', label: 'Keynote', aliases: ['keynote', 'slides', 'presentation'] },
  { id: 'trash', label: 'Trash', aliases: ['trash', 'bin'] },
  { id: 'about', label: 'About This Mac', aliases: ['about this mac', 'about'] },
  { id: 'launchpad', label: 'Launchpad', aliases: ['launchpad'] },
];

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp: number[] = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i += 1) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j += 1) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[n];
}

function findApp(text: string): { id: AppId; label: string } | null {
  const lower = text.toLowerCase().trim();
  if (!lower) return null;
  for (const app of APP_MATCHERS) {
    if (
      app.aliases.some((alias) =>
        new RegExp(`\\b${alias.replace(/\s+/g, '\\s+')}\\b`, 'i').test(lower)
      )
    ) {
      return { id: app.id, label: app.label };
    }
  }
  // Fuzzy fallback for minor speech-recognition typos on single words (e.g. "safafri", "calclator")
  const tokens = lower.split(/\s+/).filter((t) => t.length >= 4);
  for (const tok of tokens) {
    for (const app of APP_MATCHERS) {
      for (const alias of app.aliases) {
        if (alias.includes(' ') || alias.length < 4) continue;
        const maxDist = alias.length >= 7 ? 2 : 1;
        if (Math.abs(tok.length - alias.length) <= maxDist && levenshtein(tok, alias) <= maxDist) {
          return { id: app.id, label: app.label };
        }
      }
    }
  }
  return null;
}

function looksLikeDomainOrUrl(raw: string): boolean {
  const t = raw.trim();
  if (!t || /\s/.test(t)) return false;
  return (
    /^https?:\/\//i.test(t) ||
    /^(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|org|net|io|dev|edu|gov|app|co|me|ai)(?:\/\S*)?$/i.test(
      t
    )
  );
}

function stripWrappingQuotes(value: string): string {
  return value.trim().replace(/^["'“”‘’]+|["'“”‘’]+$/g, '').trim();
}

function tryParseCompoundCommand(trimmed: string): SiriAction | null {
  // Split at the FIRST chained connector ("and then", "then", "and", or comma followed by action)
  const splitMatch = trimmed.match(/^(.+?)\s+(?:and\s+then|then|and)\s+(.+)$/i);
  if (!splitMatch) return null;

  const firstRaw = splitMatch[1].trim();
  const secondRaw = splitMatch[2].trim();
  if (!firstRaw || !secondRaw) return null;

  const launchMatch = firstRaw.match(/^(?:open|launch|start|go\s+to|focus|show)\s+(.+)$/i);
  if (!launchMatch) return null;

  const app = findApp(launchMatch[1]);
  if (!app) return null;

  const secondLower = secondRaw.toLowerCase();

  // Safari: type / search / go to / visit
  if (app.id === 'safari') {
    const goMatch = secondRaw.match(/^(?:go\s+to|visit|navigate\s+to|open)\s+(.+)$/i);
    if (goMatch && goMatch[1]) {
      const target = stripWrappingQuotes(goMatch[1]);
      if (looksLikeDomainOrUrl(target)) {
        const url = /^https?:\/\//i.test(target) ? target : `https://${target}`;
        return {
          type: 'compound',
          appId: 'safari',
          appLabel: 'Safari',
          followUp: { kind: 'safari_url', url },
          steps: ['Opening Safari…', `Typing '${target}'…`, 'Loading page…', 'Done'],
          speech: `Opening Safari and going to ${target}.`,
        };
      }
      return {
        type: 'compound',
        appId: 'safari',
        appLabel: 'Safari',
        followUp: { kind: 'safari_search', query: target },
        steps: ['Opening Safari…', `Typing '${target}'…`, 'Searching Safari…', 'Done'],
        speech: `Opening Safari and searching for ${target}.`,
      };
    }

    const typeOrSearchMatch = secondRaw.match(
      /^(?:type(?:\s+in)?|write|enter|search(?:\s+for|\s+google|\s+the\s+web)?|google|look\s+up)\s+(.+)$/i
    );
    if (typeOrSearchMatch && typeOrSearchMatch[1]) {
      const value = stripWrappingQuotes(typeOrSearchMatch[1]);
      if (!value) return null;
      if (looksLikeDomainOrUrl(value)) {
        const url = /^https?:\/\//i.test(value) ? value : `https://${value}`;
        return {
          type: 'compound',
          appId: 'safari',
          appLabel: 'Safari',
          followUp: { kind: 'safari_url', url },
          steps: ['Opening Safari…', `Typing '${value}'…`, 'Loading page…', 'Done'],
          speech: `Opening Safari and going to ${value}.`,
        };
      }
      return {
        type: 'compound',
        appId: 'safari',
        appLabel: 'Safari',
        followUp: { kind: 'safari_search', query: value },
        steps: ['Opening Safari…', `Typing '${value}'…`, 'Searching Safari…', 'Done'],
        speech: `Opening Safari and searching for ${value}.`,
      };
    }
  }

  // Notes: write / type / note / add
  if (app.id === 'notes') {
    const writeMatch = secondRaw.match(/^(?:write|type|dictate|enter|add|say|put)\s+(.+)$/i);
    if (writeMatch && writeMatch[1]) {
      const content = stripWrappingQuotes(writeMatch[1]);
      if (!content) return null;
      const preview = content.length > 26 ? `${content.slice(0, 26)}…` : content;
      return {
        type: 'compound',
        appId: 'notes',
        appLabel: 'Notes',
        followUp: { kind: 'notes_write', content },
        steps: ['Opening Notes…', `Typing '${preview}'…`, 'Saving note…', 'Done'],
        speech: `Opening Notes and writing your note.`,
      };
    }
  }

  // TextEdit: type / write / enter
  if (app.id === 'textedit') {
    const writeMatch = secondRaw.match(/^(?:write|type|dictate|enter|put)\s+(.+)$/i);
    if (writeMatch && writeMatch[1]) {
      const content = stripWrappingQuotes(writeMatch[1]);
      if (!content) return null;
      const preview = content.length > 26 ? `${content.slice(0, 26)}…` : content;
      return {
        type: 'compound',
        appId: 'textedit',
        appLabel: 'TextEdit',
        followUp: { kind: 'textedit_write', content },
        steps: ['Opening TextEdit…', `Typing '${preview}'…`, 'Saving document…', 'Done'],
        speech: `Opening TextEdit and typing your text.`,
      };
    }
  }

  // Terminal: run / type / execute
  if (app.id === 'terminal') {
    const runMatch = secondRaw.match(/^(?:run|type|execute|enter)\s+(.+)$/i);
    if (runMatch && runMatch[1]) {
      const command = stripWrappingQuotes(runMatch[1]);
      if (!command) return null;
      return {
        type: 'compound',
        appId: 'terminal',
        appLabel: 'Terminal',
        followUp: { kind: 'terminal_run', command },
        steps: ['Opening Terminal…', `Typing '${command}'…`, 'Running command…', 'Done'],
        speech: `Opening Terminal and running ${command}.`,
      };
    }
  }

  // Calculator: calculate / compute / type / solve
  if (app.id === 'calculator') {
    const calcMatch = secondRaw.match(
      /^(?:calculate|compute|solve|type|enter|do|evaluate)\s+(.+)$/i
    );
    if (calcMatch && calcMatch[1]) {
      const expression = stripWrappingQuotes(calcMatch[1]);
      if (!expression) return null;
      return {
        type: 'compound',
        appId: 'calculator',
        appLabel: 'Calculator',
        followUp: { kind: 'calculator_eval', expression },
        steps: ['Opening Calculator…', `Calculating '${expression}'…`, 'Showing result…', 'Done'],
        speech: `Opening Calculator and computing ${expression}.`,
      };
    }
  }

  // System Settings: dark mode / light mode / change wallpaper / brightness
  if (app.id === 'settings') {
    if (/\bdark\s*mode\b/.test(secondLower)) {
      const off = /\b(?:turn\s+off|disable)\s+dark\s*mode\b/.test(secondLower);
      const nextTheme: ThemeMode = off ? 'light' : 'dark';
      return {
        type: 'compound',
        appId: 'settings',
        appLabel: 'System Settings',
        followUp: { kind: 'set_theme', theme: nextTheme },
        steps: [
          'Opening System Settings…',
          `Switching to ${nextTheme === 'dark' ? 'Dark' : 'Light'} Mode…`,
          'Done',
        ],
        speech: `Opening System Settings and turning on ${nextTheme} mode.`,
      };
    }
    if (/\blight\s*mode\b/.test(secondLower)) {
      const off = /\b(?:turn\s+off|disable)\s+light\s*mode\b/.test(secondLower);
      const nextTheme: ThemeMode = off ? 'dark' : 'light';
      return {
        type: 'compound',
        appId: 'settings',
        appLabel: 'System Settings',
        followUp: { kind: 'set_theme', theme: nextTheme },
        steps: [
          'Opening System Settings…',
          `Switching to ${nextTheme === 'dark' ? 'Dark' : 'Light'} Mode…`,
          'Done',
        ],
        speech: `Opening System Settings and turning on ${nextTheme} mode.`,
      };
    }
    if (/\b(change|next|switch)\s+(the\s+)?wallpaper\b/.test(secondLower)) {
      return {
        type: 'compound',
        appId: 'settings',
        appLabel: 'System Settings',
        followUp: { kind: 'change_wallpaper' },
        steps: ['Opening System Settings…', 'Changing wallpaper…', 'Done'],
        speech: 'Opening System Settings and changing your wallpaper.',
      };
    }
    const brightMatch = secondLower.match(/brightness(?:\s+to)?\s+(\d{1,3})\s*%?/);
    if (brightMatch) {
      const value = Math.max(30, Math.min(100, Number(brightMatch[1])));
      return {
        type: 'compound',
        appId: 'settings',
        appLabel: 'System Settings',
        followUp: { kind: 'set_brightness', value },
        steps: ['Opening System Settings…', `Setting brightness to ${value}%…`, 'Done'],
        speech: `Opening System Settings and setting brightness to ${value} percent.`,
      };
    }
  }

  return null;
}

function tryEvaluateBasicMath(input: string): string | null {
  let expr = input
    .toLowerCase()
    .replace(/^(what is|what's|calculate|compute|solve)\s+/i, '')
    .replace(/\?+$/, '')
    .replace(/\btimes\b|\bmultiplied by\b|×/g, '*')
    .replace(/\bdivided by\b|\bover\b|÷/g, '/')
    .replace(/\bplus\b/g, '+')
    .replace(/\bminus\b/g, '-')
    .trim();

  if (!/^\s*-?\d+(?:\.\d+)?\s*[+\-*/]\s*-?\d+(?:\.\d+)?(?:\s*[+\-*/]\s*-?\d+(?:\.\d+)?)*\s*$/.test(expr)) {
    return null;
  }

  try {
    // Safe arithmetic evaluator without eval using shunting-yard for + - * /
    const tokens = expr.match(/-?\d+(?:\.\d+)?|[+\-*/]/g);
    if (!tokens || tokens.length < 3) return null;

    // Handle unary sign adjacent to number when preceded by operator
    const normalized: string[] = [];
    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      if (tok.startsWith('-') && tok.length > 1 && i > 0 && /^-?\d/.test(normalized[normalized.length - 1])) {
        normalized.push('-', tok.slice(1));
      } else {
        normalized.push(tok);
      }
    }

    const nums: number[] = [];
    const ops: string[] = [];
    const prec = (op: string) => (op === '*' || op === '/' ? 2 : 1);
    const apply = () => {
      const b = nums.pop() ?? 0;
      const a = nums.pop() ?? 0;
      const op = ops.pop();
      if (op === '+') nums.push(a + b);
      else if (op === '-') nums.push(a - b);
      else if (op === '*') nums.push(a * b);
      else if (op === '/') nums.push(b === 0 ? NaN : a / b);
    };

    for (const tok of normalized) {
      if (/^[+\-*/]$/.test(tok)) {
        while (ops.length && prec(ops[ops.length - 1]) >= prec(tok)) {
          apply();
        }
        ops.push(tok);
      } else {
        nums.push(Number(tok));
      }
    }
    while (ops.length) apply();
    const res = nums[0];
    if (!Number.isFinite(res)) return null;
    const rounded = Math.round(res * 10000) / 10000;
    return `${rounded}`;
  } catch {
    return null;
  }
}

export function parseSiriCommand(rawInput: string, now: Date = new Date()): SiriAction {
  const trimmed = rawInput.trim();
  const lower = trimmed.toLowerCase();

  if (!trimmed) {
    return { type: 'reply', speech: 'How can I help you?' };
  }

  // Compound multi-step commands first (e.g., "open Safari and type apple")
  const compound = tryParseCompoundCommand(trimmed);
  if (compound) {
    return compound;
  }

  // Note creation
  const noteMatch = trimmed.match(
    /^(?:create|add|take|write|new)\s+(?:a\s+)?note(?:\s+(?:saying|about|titled|that|:))?\s+(.+)$/i
  );
  if (noteMatch && noteMatch[1]?.trim()) {
    const content = noteMatch[1].trim();
    return {
      type: 'create_note',
      content,
      speech: `Got it. I created a new note: "${content.slice(0, 60)}".`,
    };
  }

  // System theme
  if (/\bdark\s*mode\b/.test(lower)) {
    return { type: 'set_theme', theme: 'dark', speech: 'Dark Mode is now on.' };
  }
  if (/\blight\s*mode\b/.test(lower)) {
    return { type: 'set_theme', theme: 'light', speech: 'Switched to Light Mode.' };
  }

  // Brightness
  const brightnessMatch = lower.match(/brightness(?:\s+to)?\s+(\d{1,3})\s*%?/);
  if (brightnessMatch) {
    const value = Math.max(30, Math.min(100, Number(brightnessMatch[1])));
    return {
      type: 'set_brightness',
      value,
      speech: `Set display brightness to ${value}%.`,
    };
  }

  // Wallpaper
  if (/\b(change|next|switch)\s+(the\s+)?wallpaper\b/.test(lower)) {
    return { type: 'change_wallpaper', speech: 'Changed your desktop wallpaper.' };
  }

  // Lock screen
  if (/\block(\s+the)?\s+screen\b/.test(lower) || lower === 'lock') {
    return { type: 'lock_screen', speech: 'Locking your Mac now.' };
  }

  // Empty trash
  if (/\bempty(\s+the)?\s+trash\b/.test(lower)) {
    return { type: 'empty_trash', speech: 'I emptied the Trash.' };
  }

  // Spotlight
  if (/\bspotlight\b/.test(lower)) {
    return { type: 'open_spotlight', speech: 'Opening Spotlight Search.' };
  }

  // Mission Control
  if (/\bmission\s+control\b/.test(lower)) {
    return { type: 'show_mission_control', speech: 'Showing Mission Control.' };
  }

  // Screenshot
  if (/\b(take|capture)\s+(a\s+)?screenshot\b/.test(lower) || lower === 'screenshot') {
    return { type: 'take_screenshot', speech: 'Captured a snapshot and saved it to Photos.' };
  }

  // Close / Minimize / Focus app
  const closeMatch = lower.match(/^(?:close|quit|exit)\s+(.+)$/);
  if (closeMatch) {
    const app = findApp(closeMatch[1]);
    if (app) return { type: 'close_app', appId: app.id, speech: `Closed ${app.label}.` };
  }

  const minMatch = lower.match(/^(?:minimize|hide)\s+(.+)$/);
  if (minMatch) {
    const app = findApp(minMatch[1]);
    if (app) return { type: 'minimize_app', appId: app.id, speech: `Minimized ${app.label}.` };
  }

  const focusMatch = lower.match(/^(?:focus|switch to|show)\s+(.+)$/);
  if (focusMatch) {
    const app = findApp(focusMatch[1]);
    if (app) return { type: 'focus_app', appId: app.id, speech: `Focused ${app.label}.` };
  }

  // Open website or app
  const openSiteMatch = trimmed.match(/^(?:open|go to|visit)\s+(https?:\/\/\S+|[a-z0-9-]+\.(?:com|org|net|io|dev|edu|gov)(?:\/\S*)?)$/i);
  if (openSiteMatch) {
    const raw = openSiteMatch[1];
    const url = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    return { type: 'safari_url', url, speech: `Opening ${raw} in Safari.` };
  }

  const openMatch = lower.match(/^(?:open|launch|start|run)\s+(.+)$/);
  if (openMatch) {
    const app = findApp(openMatch[1]);
    if (app) return { type: 'open_app', appId: app.id, speech: `Opening ${app.label}.` };
  }

  // Web search
  const searchMatch = trimmed.match(/^(?:search(?:\s+for|\s+google|\s+the\s+web)?|google|look\s+up)\s+(.+)$/i);
  if (searchMatch && searchMatch[1]?.trim()) {
    const query = searchMatch[1].trim();
    return {
      type: 'safari_search',
      query,
      speech: `Searching Safari for "${query}".`,
    };
  }

  // Time & Date
  if (/\bwhat(?:'s|\s+is)\s+the\s+time\b|\bwhat\s+time\s+is\s+it\b|\bcurrent\s+time\b/.test(lower)) {
    const timeStr = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    return { type: 'reply', speech: `It's ${timeStr}.` };
  }
  if (/\bwhat(?:'s|\s+is)\s+(?:the\s+|today's\s+)?date\b|\bwhat\s+day\s+is\s+it\b/.test(lower)) {
    const dateStr = now.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
    return { type: 'reply', speech: `Today is ${dateStr}.` };
  }

  // Math
  const mathAns = tryEvaluateBasicMath(trimmed);
  if (mathAns !== null) {
    return { type: 'reply', speech: `The answer is ${mathAns}.` };
  }

  // Friendly conversational responses
  if (/^(hi|hello|hey|yo)\b/.test(lower)) {
    return { type: 'reply', speech: 'Hey Alex! Try "Open Safari and type apple", "Open Notes and write hello", or "Open Terminal and run neofetch".' };
  }
  if (/\bthank(s|\s+you)\b/.test(lower)) {
    return { type: 'reply', speech: 'Anytime! Let me know if you need anything else.' };
  }
  if (/\bwho\s+are\s+you\b|\bwhat\s+can\s+you\s+do\b/.test(lower)) {
    return {
      type: 'reply',
      speech: 'I can chain multi-step commands like "Open Safari and type apple", "Open Terminal and run neofetch", or "Open Calculator and calculate 25 times 4".',
    };
  }

  // Fallback bare app name
  const bareApp = findApp(lower);
  if (bareApp) {
    return { type: 'open_app', appId: bareApp.id, speech: `Opening ${bareApp.label}.` };
  }

  return {
    type: 'reply',
    speech: `I didn't quite catch that. Try "Open Safari and type apple", "Open Notes and write hello", or "Set brightness to 70%".`,
  };
}

export const HEY_SIRI_STORAGE_KEY = 'macos_sequoia_hey_siri_v1';

export interface WakeWordMatch {
  matched: boolean;
  wakePhrase: string;
  command: string;
}

const WAKE_WORD_REGEX = /\b((?:hey|hi|ok|okay)\s+(?:siri|seri))\b[,.:!?\-–—\s]*(.*)$/i;

/**
 * Pure wake-word parser for continuous SpeechRecognition transcripts.
 * Supports two-step activation ("Hey Siri") and one-shot commands ("Hey Siri, open Calculator").
 */
export function detectWakeWord(transcript: string): WakeWordMatch {
  const cleaned = transcript.trim();
  if (!cleaned) {
    return { matched: false, wakePhrase: '', command: '' };
  }

  const match = cleaned.match(WAKE_WORD_REGEX);
  if (!match) {
    return { matched: false, wakePhrase: '', command: '' };
  }

  const wakePhrase = match[1].toLowerCase().replace(/\s+/g, ' ');
  const command = (match[2] ?? '').replace(/^[,.:!?\-–—\s]+/, '').trim();
  return { matched: true, wakePhrase, command };
}

export function loadHeySiriPreference(): boolean {
  if (typeof window === 'undefined' || !window.localStorage) return false;
  try {
    return window.localStorage.getItem(HEY_SIRI_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveHeySiriPreference(enabled: boolean): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(HEY_SIRI_STORAGE_KEY, enabled ? 'true' : 'false');
  } catch {
    // ignore storage errors
  }
}

