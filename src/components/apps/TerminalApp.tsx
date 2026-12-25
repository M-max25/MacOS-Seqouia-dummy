import React, { useCallback, useEffect, useRef, useState } from 'react';
import { USER_PROFILE } from '../../data/osData';
import type { AppId, FinderLocationId, VirtualFileItem } from '../../types/os';
import { siriAutomationBus, type SiriAutomationTask } from '../../utils/siriAutomation';
import {
  executeTerminalCommand,
  formatCwdPrompt,
  type TerminalEntry,
} from '../../utils/terminal';

interface TerminalAppProps {
  files: VirtualFileItem[];
  onUpdateFiles: (nextFiles: VirtualFileItem[], movedToTrash?: boolean) => void;
  onOpenApp: (appId: AppId) => void;
  automationTask?: SiriAutomationTask | null;
  onAutomationStep?: (runId: number, stepIndex: number) => void;
  onAutomationDone?: (runId: number) => void;
}

export function TerminalApp({
  files,
  onUpdateFiles,
  onOpenApp,
  automationTask,
  onAutomationStep,
  onAutomationDone,
}: TerminalAppProps) {
  const [cwd, setCwd] = useState<FinderLocationId>('desktop');
  const [input, setInput] = useState('');
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [historyCursor, setHistoryCursor] = useState<number>(-1);
  const [isAutoTyping, setIsAutoTyping] = useState(false);
  const [entries, setEntries] = useState<TerminalEntry[]>([
    {
      id: 'welcome',
      lines: [
        { text: 'Last login: Fri Dec 18 09:41:00 on ttys001', tone: 'muted' },
        { text: "Type 'help' for commands (supports mkdir, touch, rm, cat, ls, neofetch).", tone: 'muted' },
      ],
    },
  ]);

  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const handledRunIdRef = useRef<number>(0);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [entries]);

  const promptPrefix = `${USER_PROFILE.username}@${USER_PROFILE.hostname} ${formatCwdPrompt(cwd)} %`;

  const filesRef = useRef(files);
  filesRef.current = files;
  const cwdRef = useRef(cwd);
  cwdRef.current = cwd;
  const promptRef = useRef(promptPrefix);
  promptRef.current = promptPrefix;

  const runCommand = useCallback(
    (raw: string) => {
      setInput('');
      setHistoryCursor(-1);

      if (raw.trim()) {
        setCmdHistory((prev) => [raw, ...prev]);
      }

      const result = executeTerminalCommand(raw, cwdRef.current, filesRef.current);
      if (result.clear) {
        setEntries([]);
        return;
      }
      if (result.nextCwd) {
        setCwd(result.nextCwd);
      }
      if (result.nextFiles) {
        onUpdateFiles(result.nextFiles, result.movedToTrash);
      }
      if (result.openApp) {
        onOpenApp(result.openApp);
      }

      setEntries((prev) => [
        ...prev,
        {
          id: `entry-${Date.now()}-${Math.random()}`,
          command: raw,
          cwd: promptRef.current,
          lines: result.lines,
        },
      ]);
    },
    [onOpenApp, onUpdateFiles]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runCommand(input);
  };

  // Visible Siri typewriter automation into Terminal prompt
  useEffect(() => {
    if (!automationTask || automationTask.kind !== 'terminal_run') return;
    if (handledRunIdRef.current === automationTask.runId) return;
    handledRunIdRef.current = automationTask.runId;

    const { runId, command } = automationTask;
    if (siriAutomationBus.isCancelled(runId)) return;

    const unsubCancel = siriAutomationBus.onCancel(() => {
      setIsAutoTyping(false);
    });

    setIsAutoTyping(true);
    setInput('');
    inputRef.current?.focus();
    onAutomationStep?.(runId, 1);

    let idx = 0;
    const typeNext = () => {
      if (siriAutomationBus.isCancelled(runId)) {
        setIsAutoTyping(false);
        return;
      }
      idx += 1;
      setInput(command.slice(0, idx));
      if (idx < command.length) {
        siriAutomationBus.schedule(runId, 48, typeNext);
      } else {
        onAutomationStep?.(runId, 2);
        siriAutomationBus.schedule(runId, 220, () => {
          if (siriAutomationBus.isCancelled(runId)) {
            setIsAutoTyping(false);
            return;
          }
          setIsAutoTyping(false);
          runCommand(command);
          onAutomationDone?.(runId);
        });
      }
    };

    siriAutomationBus.schedule(runId, 60, typeNext);

    return () => {
      unsubCancel();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [automationTask?.runId]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (cmdHistory.length === 0) return;
      const next = Math.min(cmdHistory.length - 1, historyCursor + 1);
      setHistoryCursor(next);
      setInput(cmdHistory[next]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyCursor <= 0) {
        setHistoryCursor(-1);
        setInput('');
      } else {
        const next = historyCursor - 1;
        setHistoryCursor(next);
        setInput(cmdHistory[next]);
      }
    }
  };

  const toneClass = (tone?: TerminalEntry['lines'][number]['tone']) => {
    switch (tone) {
      case 'accent':
        return 'text-sky-400';
      case 'green':
        return 'text-emerald-400';
      case 'amber':
        return 'text-amber-300';
      case 'error':
        return 'text-rose-400';
      case 'muted':
        return 'text-neutral-400';
      default:
        return 'text-neutral-100';
    }
  };

  return (
    <div
      ref={scrollRef}
      onClick={() => inputRef.current?.focus()}
      className="h-full w-full bg-[#111318] text-neutral-100 font-mono-mac text-[12.5px] leading-relaxed p-3.5 overflow-y-auto mac-scroll cursor-text"
    >
      {entries.map((entry) => (
        <div key={entry.id} className="mb-2">
          {entry.command !== undefined && (
            <div className="flex flex-wrap gap-x-2">
              <span className="text-emerald-400 font-medium">{entry.cwd}</span>
              <span className="text-white">{entry.command}</span>
            </div>
          )}
          {entry.lines.map((line, idx) => (
            <pre
              key={idx}
              className={`whitespace-pre-wrap break-words font-mono-mac ${toneClass(line.tone)}`}
            >
              {line.text}
            </pre>
          ))}
        </div>
      ))}

      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <label htmlFor="terminal-input" className="text-emerald-400 font-medium shrink-0">
          {promptPrefix}
        </label>
        <input
          id="terminal-input"
          data-testid="terminal-input"
          data-typing={isAutoTyping ? 'true' : undefined}
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          autoFocus
          spellCheck={false}
          autoComplete="off"
          aria-label="Terminal command input"
          className="flex-1 bg-transparent text-white focus:outline-none caret-emerald-400 min-w-0"
        />
      </form>
    </div>
  );
}
