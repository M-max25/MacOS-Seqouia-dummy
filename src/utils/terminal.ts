import { USER_PROFILE } from '../data/osData';
import type { AppId, FinderLocationId, VirtualFileItem } from '../types/os';
import {
  createFileInVfs,
  createFolderInVfs,
  moveFileToTrash,
} from './fileSystem';

export interface TerminalEntry {
  id: string;
  command?: string;
  cwd?: string;
  lines: Array<{
    text: string;
    tone?: 'normal' | 'accent' | 'muted' | 'error' | 'green' | 'amber';
  }>;
}

export interface CommandResult {
  clear?: boolean;
  nextCwd?: FinderLocationId;
  nextFiles?: VirtualFileItem[];
  movedToTrash?: boolean;
  openApp?: AppId;
  openFileId?: string;
  lines: TerminalEntry['lines'];
}

const CWD_LABELS: Record<FinderLocationId, string> = {
  desktop: '~/Desktop',
  documents: '~/Documents',
  downloads: '~/Downloads',
  applications: '/Applications',
  macintosh_hd: '/',
  recents: '~',
  trash: '~/.Trash',
};

export function formatCwdPrompt(cwd: FinderLocationId): string {
  return CWD_LABELS[cwd] ?? '~';
}

export function executeTerminalCommand(
  rawInput: string,
  cwd: FinderLocationId,
  files: VirtualFileItem[],
  now: Date = new Date()
): CommandResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { lines: [] };
  }

  const parts = trimmed.split(/\s+/);
  const cmd = parts[0].toLowerCase();
  const args = parts.slice(1);
  const argText = trimmed.slice(parts[0].length).trim();

  switch (cmd) {
    case 'help':
      return {
        lines: [
          { text: 'Available commands:', tone: 'accent' },
          { text: '  help            Show available commands', tone: 'normal' },
          { text: '  ls              List files in current directory', tone: 'normal' },
          { text: '  cd <dir>        Change directory (desktop, documents, downloads, trash, ~)', tone: 'normal' },
          { text: '  pwd             Print working directory', tone: 'normal' },
          { text: '  cat <file>      Display file contents', tone: 'normal' },
          { text: '  mkdir <name>    Create a new folder in current directory', tone: 'normal' },
          { text: '  touch <name>    Create an empty text file in current directory', tone: 'normal' },
          { text: '  rm <name>       Move file or folder to Trash', tone: 'normal' },
          { text: '  whoami          Display current user', tone: 'normal' },
          { text: '  date            Print current system date and time', tone: 'normal' },
          { text: '  echo <text>     Print text to output', tone: 'normal' },
          { text: '  uname           Show system kernel information', tone: 'normal' },
          { text: '  neofetch        Show macOS hardware & OS summary', tone: 'normal' },
          { text: '  open <app>      Launch an app (finder, safari, notes, calculator, settings)', tone: 'normal' },
          { text: '  clear           Clear terminal history', tone: 'normal' },
        ],
      };

    case 'clear':
      return { clear: true, lines: [] };

    case 'whoami':
      return { lines: [{ text: USER_PROFILE.username, tone: 'normal' }] };

    case 'pwd':
      return {
        lines: [
          {
            text: `/Users/${USER_PROFILE.username}${
              cwd === 'macintosh_hd' ? '' : '/' + cwd
            }`,
            tone: 'normal',
          },
        ],
      };

    case 'date':
      return { lines: [{ text: now.toString(), tone: 'normal' }] };

    case 'uname':
      return {
        lines: [
          {
            text:
              args[0] === '-a'
                ? `Darwin ${USER_PROFILE.hostname}.local 24.2.0 Darwin Kernel Version 24.2.0 arm64`
                : 'Darwin',
            tone: 'normal',
          },
        ],
      };

    case 'echo':
      return { lines: [{ text: argText, tone: 'normal' }] };

    case 'ls': {
      const dirFiles = files.filter((f) => f.parentId === cwd);
      if (dirFiles.length === 0) {
        return { lines: [{ text: '(empty directory)', tone: 'muted' }] };
      }
      return {
        lines: dirFiles.map((file) => ({
          text: `${file.kind === 'folder' ? 'drwxr-xr-x' : '-rw-r--r--'}  ${file.size.padEnd(8)}  ${file.name}`,
          tone: file.kind === 'folder' ? 'accent' : file.kind === 'app' ? 'green' : 'normal',
        })),
      };
    }

    case 'cd': {
      const target = (args[0] ?? '~').toLowerCase().replace(/\/$/, '');
      const dirMap: Record<string, FinderLocationId> = {
        '~': 'desktop',
        desktop: 'desktop',
        '~/desktop': 'desktop',
        documents: 'documents',
        projects: 'documents',
        downloads: 'downloads',
        applications: 'applications',
        '/applications': 'applications',
        trash: 'trash',
        '.trash': 'trash',
        '~/.trash': 'trash',
        '/': 'macintosh_hd',
        '..': 'macintosh_hd',
      };
      const resolved = dirMap[target];
      if (!resolved) {
        return {
          lines: [{ text: `cd: no such file or directory: ${args[0]}`, tone: 'error' }],
        };
      }
      return { nextCwd: resolved, lines: [] };
    }

    case 'mkdir': {
      if (!argText) {
        return { lines: [{ text: 'usage: mkdir <directory_name>', tone: 'error' }] };
      }
      const { files: nextFiles, created } = createFolderInVfs(files, cwd, argText);
      return {
        nextFiles,
        lines: [{ text: `Created directory '${created.name}'`, tone: 'green' }],
      };
    }

    case 'touch': {
      if (!argText) {
        return { lines: [{ text: 'usage: touch <filename>', tone: 'error' }] };
      }
      const res = createFileInVfs(files, cwd, argText, '');
      if (res.error) {
        return { lines: [{ text: `touch: ${res.error}`, tone: 'error' }] };
      }
      return {
        nextFiles: res.files,
        lines: [{ text: `Created file '${res.created?.name}'`, tone: 'green' }],
      };
    }

    case 'rm': {
      if (!argText) {
        return { lines: [{ text: 'usage: rm <filename>', tone: 'error' }] };
      }
      const target = files.find(
        (f) => f.parentId === cwd && f.name.toLowerCase() === argText.toLowerCase()
      );
      if (!target) {
        return { lines: [{ text: `rm: ${argText}: No such file or directory`, tone: 'error' }] };
      }
      if (cwd === 'trash') {
        return {
          nextFiles: files.filter((f) => f.id !== target.id),
          lines: [{ text: `Permanently removed '${target.name}'`, tone: 'amber' }],
        };
      }
      return {
        nextFiles: moveFileToTrash(files, target.id),
        movedToTrash: true,
        lines: [{ text: `Moved '${target.name}' to Trash`, tone: 'amber' }],
      };
    }

    case 'cat': {
      if (!args[0]) {
        return { lines: [{ text: 'usage: cat <filename>', tone: 'error' }] };
      }
      const query = args.join(' ').toLowerCase();
      const match = files.find(
        (f) =>
          f.name.toLowerCase() === query &&
          (f.parentId === cwd || query === 'readme.txt')
      );
      if (!match) {
        return { lines: [{ text: `cat: ${args.join(' ')}: No such file`, tone: 'error' }] };
      }
      const content = match.content ?? '';
      return {
        lines: content
          ? content.split('\n').map((line) => ({ text: line, tone: 'normal' as const }))
          : [{ text: '(empty file)', tone: 'muted' }],
      };
    }

    case 'open': {
      const target = argText.toLowerCase();
      const appAliases: Record<string, AppId> = {
        finder: 'finder',
        safari: 'safari',
        notes: 'notes',
        pages: 'pages',
        numbers: 'numbers',
        keynote: 'keynote',
        calculator: 'calculator',
        terminal: 'terminal',
        calendar: 'calendar',
        music: 'music',
        photos: 'photos',
        settings: 'settings',
        'system settings': 'settings',
        textedit: 'textedit',
        about: 'about',
        launchpad: 'launchpad',
        trash: 'trash',
      };
      const appId = appAliases[target];
      if (!appId) {
        return {
          lines: [{ text: `Unable to find application named '${argText}'`, tone: 'error' }],
        };
      }
      return {
        openApp: appId,
        lines: [{ text: `Opening ${appId}...`, tone: 'green' }],
      };
    }

    case 'neofetch':
      return {
        lines: [
          { text: "                    'c.          alex@MacBook-Pro", tone: 'green' },
          { text: '                 ,xNMM.          -------------------', tone: 'green' },
          { text: '               .OMMMMo           OS: macOS Sequoia 15.2 arm64', tone: 'amber' },
          { text: '               OMMM0,            Host: MacBook Pro (16-inch, M3 Max)', tone: 'amber' },
          { text: '     .;loddo:.  .olloddol;.      Kernel: Darwin 24.2.0', tone: 'error' },
          { text: '   cKMMMMMMMMMMNWMMMMMMMMMM0:    Shell: zsh 5.9', tone: 'error' },
          { text: ' .KMMMMMMMMMMMMMMMMMMMMMMMWd.    Resolution: Retina Display', tone: 'accent' },
          { text: ' XMMMMMMMMMMMMMMMMMMMMMMMX.      DE: Aqua / Quartz Compositor', tone: 'accent' },
          { text: ';MMMMMMMMMMMMMMMMMMMMMMMM:       CPU: Apple M3 Max (16 cores)', tone: 'normal' },
          { text: ':MMMMMMMMMMMMMMMMMMMMMMMM:       Memory: 64 GB Unified LPDDR5', tone: 'normal' },
          { text: '.MMMMMMMMMMMMMMMMMMMMMMMMX.      ', tone: 'normal' },
          { text: ' kMMMMMMMMMMMMMMMMMMMMMMMMWd.    ', tone: 'muted' },
          { text: ' .XMMMMMMMMMMMMMMMMMMMMMMMMMMk   ', tone: 'muted' },
          { text: '  .XMMMMMMMMMMMMMMMMMMMMMMMMK.   ', tone: 'muted' },
        ],
      };

    default:
      return {
        lines: [{ text: `zsh: command not found: ${cmd}. Type 'help' for commands.`, tone: 'error' }],
      };
  }
}
