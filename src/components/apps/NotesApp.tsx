import React, { useEffect, useRef, useState } from 'react';
import { Plus, Search, Trash2 } from 'lucide-react';
import type { NoteItem } from '../../types/os';
import { siriAutomationBus, type SiriAutomationTask } from '../../utils/siriAutomation';

interface NotesAppProps {
  notes: NoteItem[];
  onChangeNotes: React.Dispatch<React.SetStateAction<NoteItem[]>>;
  automationTask?: SiriAutomationTask | null;
  onAutomationStep?: (runId: number, stepIndex: number) => void;
  onAutomationDone?: (runId: number) => void;
}

export function NotesApp({
  notes,
  onChangeNotes,
  automationTask,
  onAutomationStep,
  onAutomationDone,
}: NotesAppProps) {
  const [selectedId, setSelectedId] = useState<string>(notes[0]?.id ?? '');
  const [search, setSearch] = useState('');
  const [isAutoTyping, setIsAutoTyping] = useState(false);
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const handledRunIdRef = useRef<number>(0);

  const filteredNotes = notes.filter(
    (n) =>
      n.title.toLowerCase().includes(search.trim().toLowerCase()) ||
      n.body.toLowerCase().includes(search.trim().toLowerCase())
  );

  const activeNote = notes.find((n) => n.id === selectedId) ?? filteredNotes[0] ?? null;

  const handleCreateNote = () => {
    const newId = `note-${Date.now()}`;
    const newNote: NoteItem = {
      id: newId,
      title: 'Untitled Note',
      body: '',
      updatedAt: 'Just now',
      folder: 'Notes',
    };
    onChangeNotes((prev) => [newNote, ...prev]);
    setSelectedId(newId);
  };

  const handleUpdateNote = (id: string, patch: Partial<Pick<NoteItem, 'title' | 'body'>>) => {
    onChangeNotes((prev) =>
      prev.map((note) =>
        note.id === id
          ? {
              ...note,
              ...patch,
              updatedAt: 'Just now',
            }
          : note
      )
    );
  };

  const handleDeleteNote = (id: string) => {
    const remaining = notes.filter((n) => n.id !== id);
    onChangeNotes(remaining);
    if (selectedId === id) {
      setSelectedId(remaining[0]?.id ?? '');
    }
  };

  // Visible Siri typewriter automation: create a fresh note, focus body, and type character-by-character
  useEffect(() => {
    if (!automationTask || automationTask.kind !== 'notes_write') return;
    if (handledRunIdRef.current === automationTask.runId) return;
    handledRunIdRef.current = automationTask.runId;

    const { runId, title, content } = automationTask;
    if (siriAutomationBus.isCancelled(runId)) return;

    const unsubCancel = siriAutomationBus.onCancel(() => {
      setIsAutoTyping(false);
    });

    const newId = `note-${Date.now()}`;
    const newNote: NoteItem = {
      id: newId,
      title,
      body: '',
      updatedAt: 'Just now',
      folder: 'Notes',
    };
    setSearch('');
    onChangeNotes((prev) => [newNote, ...prev]);
    setSelectedId(newId);
    setIsAutoTyping(true);
    onAutomationStep?.(runId, 1);

    siriAutomationBus.schedule(runId, 60, () => {
      bodyRef.current?.focus();
    });

    let idx = 0;
    const typeNext = () => {
      if (siriAutomationBus.isCancelled(runId)) {
        setIsAutoTyping(false);
        return;
      }
      idx += 1;
      const slice = content.slice(0, idx);
      onChangeNotes((prev) =>
        prev.map((note) =>
          note.id === newId ? { ...note, body: slice, updatedAt: 'Just now' } : note
        )
      );
      if (idx < content.length) {
        siriAutomationBus.schedule(runId, 44, typeNext);
      } else {
        onAutomationStep?.(runId, 2);
        siriAutomationBus.schedule(runId, 200, () => {
          setIsAutoTyping(false);
          onAutomationDone?.(runId);
        });
      }
    };

    siriAutomationBus.schedule(runId, 80, typeNext);

    return () => {
      unsubCancel();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [automationTask?.runId]);

  return (
    <div className="flex h-full text-neutral-900 dark:text-neutral-100">
      {/* Notes List Sidebar */}
      <aside className="w-60 shrink-0 bg-neutral-50/90 dark:bg-neutral-900/70 border-r border-black/10 dark:border-white/10 flex flex-col">
        <div className="p-2.5 border-b border-black/10 dark:border-white/10 flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notes"
              aria-label="Search notes"
              className="w-full h-7 pl-7 pr-2 rounded-md bg-black/5 dark:bg-white/10 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/60"
            />
          </div>
          <button
            type="button"
            onClick={handleCreateNote}
            aria-label="New Note"
            className="p-1.5 rounded-md bg-amber-400 hover:bg-amber-500 text-neutral-950 transition-colors shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1 mac-scroll">
          {filteredNotes.length === 0 ? (
            <div className="py-8 text-center text-xs text-neutral-500 dark:text-neutral-400">
              No matching notes
            </div>
          ) : (
            filteredNotes.map((note) => {
              const active = activeNote?.id === note.id;
              return (
                <div
                  key={note.id}
                  className={`group rounded-lg p-2.5 transition-colors flex items-start justify-between gap-2 ${
                    active
                      ? 'bg-amber-400/25 dark:bg-amber-400/20 border border-amber-500/40'
                      : 'hover:bg-black/5 dark:hover:bg-white/5 border border-transparent'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedId(note.id)}
                    className="flex-1 min-w-0 text-left"
                  >
                    <div className="text-xs font-semibold truncate">
                      {note.title || 'Untitled Note'}
                    </div>
                    <div className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate mt-0.5">
                      {note.updatedAt} · {note.body.split('\n')[0] || 'No additional text'}
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteNote(note.id)}
                    aria-label={`Delete ${note.title || 'Untitled Note'}`}
                    className="p-1 rounded text-neutral-400 hover:text-red-500 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </aside>

      {/* Editor Pane */}
      <main className="flex-1 flex flex-col bg-white dark:bg-neutral-950/90 min-w-0">
        {activeNote ? (
          <>
            <div className="px-6 pt-3 pb-2 flex items-center justify-between border-b border-black/5 dark:border-white/5">
              <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                {activeNote.updatedAt}
              </span>
              <button
                type="button"
                onClick={() => handleDeleteNote(activeNote.id)}
                className="text-xs text-red-500 hover:text-red-600 font-medium px-2 py-1 rounded hover:bg-red-500/10 transition-colors"
              >
                Delete Note
              </button>
            </div>
            <div className="flex-1 flex flex-col px-6 py-4 min-h-0">
              <label htmlFor="note-title" className="sr-only">
                Note Title
              </label>
              <input
                id="note-title"
                type="text"
                value={activeNote.title}
                onChange={(e) => handleUpdateNote(activeNote.id, { title: e.target.value })}
                placeholder="Note title"
                className="text-xl font-bold tracking-tight bg-transparent focus:outline-none mb-3"
              />
              <label htmlFor="note-body" className="sr-only">
                Note Content
              </label>
              <textarea
                ref={bodyRef}
                id="note-body"
                data-testid="notes-body-input"
                data-typing={isAutoTyping ? 'true' : undefined}
                value={activeNote.body}
                onChange={(e) => handleUpdateNote(activeNote.id, { body: e.target.value })}
                placeholder="Start writing..."
                className={`flex-1 w-full resize-none bg-transparent text-sm leading-relaxed focus:outline-none mac-scroll rounded-lg transition-shadow ${
                  isAutoTyping ? 'ring-2 ring-amber-400/70 p-2 -mx-2' : ''
                }`}
              />
            </div>
          </>
        ) : (
          <div className="h-full flex flex-col items-center justify-center p-6 text-center">
            <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-3">
              No note selected
            </p>
            <button
              type="button"
              onClick={handleCreateNote}
              className="px-4 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-500 text-neutral-950 text-xs font-semibold transition-colors"
            >
              Create New Note
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
