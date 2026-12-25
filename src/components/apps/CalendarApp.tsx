import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react';
import type { CalendarEvent } from '../../types/os';

interface CalendarAppProps {
  events: CalendarEvent[];
  onChangeEvents: React.Dispatch<React.SetStateAction<CalendarEvent[]>>;
}

const EVENT_COLORS: CalendarEvent['color'][] = [
  '#0A84FF',
  '#30D158',
  '#FF9F0A',
  '#FF453A',
  '#BF5AF2',
];

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function toDateKey(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function CalendarApp({ events, onChangeEvents }: CalendarAppProps) {
  const today = useMemo(() => new Date(), []);
  const todayKey = toDateKey(today.getFullYear(), today.getMonth(), today.getDate());

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedKey, setSelectedKey] = useState(todayKey);
  const [newTitle, setNewTitle] = useState('');
  const [newTime, setNewTime] = useState('12:00 PM');
  const [newColor, setNewColor] = useState<CalendarEvent['color']>('#0A84FF');

  const monthTitle = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const cells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const list: Array<{ day: number | null; key: string }> = [];
    for (let i = 0; i < firstDay; i++) {
      list.push({ day: null, key: `pad-${i}` });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      list.push({ day: d, key: toDateKey(viewYear, viewMonth, d) });
    }
    return list;
  }, [viewYear, viewMonth]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    events.forEach((evt) => {
      const arr = map.get(evt.dateKey) ?? [];
      arr.push(evt);
      map.set(evt.dateKey, arr);
    });
    return map;
  }, [events]);

  const selectedEvents = eventsByDate.get(selectedKey) ?? [];

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newTitle.trim();
    if (!title) return;
    const item: CalendarEvent = {
      id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      dateKey: selectedKey,
      title,
      time: newTime.trim() || 'All day',
      color: newColor,
    };
    onChangeEvents((prev) => [...prev, item]);
    setNewTitle('');
  };

  return (
    <div className="flex h-full bg-white/95 dark:bg-neutral-950/90 text-neutral-900 dark:text-neutral-100 select-none">
      {/* Main Month Grid */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="h-12 px-4 border-b border-black/10 dark:border-white/10 flex items-center justify-between shrink-0">
          <h3 className="text-base font-semibold tracking-tight">{monthTitle}</h3>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={goPrevMonth}
              aria-label="Previous month"
              className="p-1.5 rounded-md hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setViewYear(today.getFullYear());
                setViewMonth(today.getMonth());
                setSelectedKey(todayKey);
              }}
              className="px-2.5 py-1 rounded-md text-xs font-medium bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15 transition-colors"
            >
              Today
            </button>
            <button
              type="button"
              onClick={goNextMonth}
              aria-label="Next month"
              className="p-1.5 rounded-md hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 border-b border-black/10 dark:border-white/10 text-[11px] font-semibold text-neutral-500 dark:text-neutral-400 shrink-0">
          {WEEKDAYS.map((d) => (
            <div key={d} className="py-1.5 px-2 text-right">
              {d}
            </div>
          ))}
        </div>

        <div className="flex-1 grid grid-cols-7 auto-rows-fr overflow-y-auto">
          {cells.map((cell) => {
            if (!cell.day) {
              return (
                <div
                  key={cell.key}
                  className="border-r border-b border-black/5 dark:border-white/5 bg-black/[0.015] dark:bg-white/[0.015]"
                />
              );
            }
            const dayEvents = eventsByDate.get(cell.key) ?? [];
            const isToday = cell.key === todayKey;
            const isSelected = cell.key === selectedKey;
            return (
              <button
                key={cell.key}
                type="button"
                data-date={cell.key}
                onClick={() => setSelectedKey(cell.key)}
                className={`p-1.5 border-r border-b border-black/5 dark:border-white/5 flex flex-col items-stretch text-left transition-colors ${
                  isSelected
                    ? 'bg-blue-500/12 ring-1 ring-inset ring-blue-500/45'
                    : 'hover:bg-black/[0.03] dark:hover:bg-white/[0.04]'
                }`}
              >
                <div className="flex justify-end mb-1">
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium tabular-nums ${
                      isToday
                        ? 'bg-rose-500 text-white font-semibold'
                        : 'text-neutral-700 dark:text-neutral-200'
                    }`}
                  >
                    {cell.day}
                  </span>
                </div>
                <div className="space-y-0.5 overflow-hidden">
                  {dayEvents.slice(0, 3).map((evt) => (
                    <div
                      key={evt.id}
                      className="px-1.5 py-0.5 rounded text-[10px] font-medium text-white truncate"
                      style={{ backgroundColor: evt.color }}
                    >
                      {evt.title}
                    </div>
                  ))}
                  {dayEvents.length > 3 && (
                    <div className="text-[10px] text-neutral-500 dark:text-neutral-400 px-1 tabular-nums">
                      +{dayEvents.length - 3} more
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Event Inspector Sidebar */}
      <aside className="w-60 shrink-0 border-l border-black/10 dark:border-white/10 bg-neutral-100/75 dark:bg-neutral-900/65 p-3.5 flex flex-col">
        <div className="mb-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
            Selected Date
          </p>
          <p className="text-sm font-semibold mt-0.5 tabular-nums">{selectedKey}</p>
        </div>

        <div className="flex-1 overflow-y-auto space-y-2 mac-scroll pr-0.5">
          {selectedEvents.length === 0 ? (
            <p className="text-xs text-neutral-500 dark:text-neutral-400 py-4 text-center">
              No events scheduled.
            </p>
          ) : (
            selectedEvents.map((evt) => (
              <div
                key={evt.id}
                className="p-2.5 rounded-lg bg-white dark:bg-neutral-800/85 border border-black/10 dark:border-white/10 flex items-start gap-2"
              >
                <span
                  className="w-2.5 h-2.5 rounded-full mt-1 shrink-0"
                  style={{ backgroundColor: evt.color }}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold truncate">{evt.title}</p>
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400 tabular-nums">
                    {evt.time}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={`Delete ${evt.title}`}
                  onClick={() =>
                    onChangeEvents((prev) => prev.filter((item) => item.id !== evt.id))
                  }
                  className="p-1 rounded hover:bg-rose-500/15 text-neutral-400 hover:text-rose-500 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>

        <form
          onSubmit={handleAddEvent}
          className="mt-3 pt-3 border-t border-black/10 dark:border-white/10 space-y-2"
        >
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="New event title"
            aria-label="New event title"
            className="w-full h-8 px-2.5 rounded-md bg-white dark:bg-neutral-800 border border-black/10 dark:border-white/10 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/50"
          />
          <input
            type="text"
            value={newTime}
            onChange={(e) => setNewTime(e.target.value)}
            placeholder="Time (e.g. 2:30 PM)"
            aria-label="Event time"
            className="w-full h-8 px-2.5 rounded-md bg-white dark:bg-neutral-800 border border-black/10 dark:border-white/10 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/50"
          />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              {EVENT_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  aria-label={`Color ${color}`}
                  onClick={() => setNewColor(color)}
                  className={`w-4 h-4 rounded-full transition-transform ${
                    newColor === color ? 'scale-125 ring-2 ring-offset-1 ring-neutral-400' : ''
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
            <button
              type="submit"
              className="px-2.5 py-1 rounded-md bg-blue-500 hover:bg-blue-600 text-white text-xs font-medium flex items-center gap-1 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Add
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
}
