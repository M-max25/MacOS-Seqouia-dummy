import React, { useEffect, useRef, useState } from 'react';
import { Check, Save } from 'lucide-react';
import type { VirtualFileItem } from '../../types/os';
import { siriAutomationBus, type SiriAutomationTask } from '../../utils/siriAutomation';

interface TextEditAppProps {
  fileId?: string;
  files: VirtualFileItem[];
  onSaveFile: (fileId: string, content: string) => void;
  automationTask?: SiriAutomationTask | null;
  onAutomationStep?: (runId: number, stepIndex: number) => void;
  onAutomationDone?: (runId: number) => void;
}

export function TextEditApp({
  fileId,
  files,
  onSaveFile,
  automationTask,
  onAutomationStep,
  onAutomationDone,
}: TextEditAppProps) {
  const targetFile =
    files.find((f) => f.id === fileId) ??
    files.find((f) => f.name === 'README.txt') ??
    files.find((f) => f.kind === 'text');

  const [draft, setDraft] = useState(targetFile?.content ?? '');
  const [savedNotice, setSavedNotice] = useState(false);
  const [isAutoTyping, setIsAutoTyping] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const handledRunIdRef = useRef<number>(0);

  useEffect(() => {
    if (isAutoTyping) return;
    setDraft(targetFile?.content ?? '');
    setSavedNotice(false);
  }, [isAutoTyping, targetFile?.id, targetFile?.content]);

  // Visible Siri typewriter automation into TextEdit document
  useEffect(() => {
    if (!automationTask || automationTask.kind !== 'textedit_write') return;
    if (handledRunIdRef.current === automationTask.runId) return;
    handledRunIdRef.current = automationTask.runId;

    const { runId, fileId: taskFileId, content } = automationTask;
    if (siriAutomationBus.isCancelled(runId)) return;

    const unsubCancel = siriAutomationBus.onCancel(() => {
      setIsAutoTyping(false);
    });

    setIsAutoTyping(true);
    setSavedNotice(false);
    setDraft('');
    textareaRef.current?.focus();
    onAutomationStep?.(runId, 1);

    let idx = 0;
    const typeNext = () => {
      if (siriAutomationBus.isCancelled(runId)) {
        setIsAutoTyping(false);
        return;
      }
      idx += 1;
      const slice = content.slice(0, idx);
      setDraft(slice);
      if (idx < content.length) {
        siriAutomationBus.schedule(runId, 44, typeNext);
      } else {
        onAutomationStep?.(runId, 2);
        siriAutomationBus.schedule(runId, 180, () => {
          if (siriAutomationBus.isCancelled(runId)) {
            setIsAutoTyping(false);
            return;
          }
          const saveTargetId = taskFileId || targetFile?.id;
          if (saveTargetId) {
            onSaveFile(saveTargetId, content);
          }
          setIsAutoTyping(false);
          setSavedNotice(true);
          siriAutomationBus.schedule(runId, 1600, () => setSavedNotice(false));
          onAutomationDone?.(runId);
        });
      }
    };

    siriAutomationBus.schedule(runId, 70, typeNext);

    return () => {
      unsubCancel();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [automationTask?.runId]);

  const isDirty = targetFile ? draft !== (targetFile.content ?? '') : false;

  const handleSave = () => {
    if (!targetFile) return;
    onSaveFile(targetFile.id, draft);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      handleSave();
    }
  };

  return (
    <div
      onKeyDown={handleKeyDown}
      className="h-full flex flex-col bg-white dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100"
    >
      <div className="px-4 py-2 border-b border-black/10 dark:border-white/10 flex items-center justify-between text-xs shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-semibold text-neutral-800 dark:text-neutral-100 truncate">
            {targetFile?.name ?? 'Untitled.txt'}
          </span>
          {isDirty && (
            <span className="text-[11px] text-amber-600 dark:text-amber-400 font-medium">
              Edited
            </span>
          )}
          {savedNotice && (
            <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
              <Check className="w-3 h-3" />
              Saved
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={!targetFile || !isDirty}
          aria-label="Save document"
          className="px-2.5 py-1 rounded-md bg-blue-500 hover:bg-blue-600 disabled:opacity-40 text-white text-xs font-medium flex items-center gap-1.5 transition-colors"
        >
          <Save className="w-3 h-3" />
          <span>Save (⌘S)</span>
        </button>
      </div>

      <label htmlFor="textedit-area" className="sr-only">
        Document editor
      </label>
      <textarea
        ref={textareaRef}
        id="textedit-area"
        data-testid="textedit-textarea"
        data-typing={isAutoTyping ? 'true' : undefined}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        placeholder="Write plain text..."
        className={`flex-1 w-full p-5 resize-none bg-transparent font-mono-mac text-[13px] leading-relaxed focus:outline-none mac-scroll transition-shadow ${
          isAutoTyping ? 'ring-2 ring-inset ring-blue-500/70' : ''
        }`}
      />
    </div>
  );
}
