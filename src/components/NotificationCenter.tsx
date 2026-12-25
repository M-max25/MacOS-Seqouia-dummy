import React, { useEffect, useRef, useState } from 'react';
import { Bell, CalendarDays, Clock, CloudSun, Cpu, Pin, PinOff, X } from 'lucide-react';
import { WEATHER_CITIES } from '../data/osData';
import type { OSNotification } from '../types/os';

interface NotificationCenterProps {
  open: boolean;
  onClose: () => void;
  notifications: OSNotification[];
  widgetsPinned: boolean;
  cityIndex: number;
  onNextCity: () => void;
  onTogglePinWidgets: () => void;
  onDismissNotification: (id: string) => void;
  onClearAll: () => void;
}

export function NotificationCenter({
  open,
  onClose,
  notifications,
  widgetsPinned,
  cityIndex,
  onNextCity,
  onTogglePinWidgets,
  onDismissNotification,
  onClearAll,
}: NotificationCenterProps) {
  const drawerRef = useRef<HTMLDivElement>(null);
  const [analogMode, setAnalogMode] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const [cpuHistory, setCpuHistory] = useState<number[]>([24, 31, 27, 36, 29, 34, 26, 28, 32, 27]);
  const [memUsage, setMemUsage] = useState(41);

  useEffect(() => {
    if (!open) return;
    const t = window.setInterval(() => setNow(new Date()), 1000);
    const s = window.setInterval(() => {
      setCpuHistory((prev) => [
        ...prev.slice(1),
        Math.max(10, Math.min(88, (prev[prev.length - 1] ?? 27) + Math.round((Math.random() - 0.5) * 18))),
      ]);
      setMemUsage((prev) => Math.max(32, Math.min(72, prev + Math.round((Math.random() - 0.5) * 4))));
    }, 1800);
    return () => {
      window.clearInterval(t);
      window.clearInterval(s);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('[data-testid="menubar-datetime"]')) return;
      if (drawerRef.current && !drawerRef.current.contains(target)) {
        onClose();
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const year = now.getFullYear();
  const month = now.getMonth();
  const today = now.getDate();
  const monthLabel = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const calendarCells: Array<number | null> = [
    ...Array(firstDayOfWeek).fill(null),
    ...Array.from({ length: daysInMonth }, (_, idx) => idx + 1),
  ];

  const city = WEATHER_CITIES[cityIndex % WEATHER_CITIES.length];
  const cpuVal = cpuHistory[cpuHistory.length - 1] ?? 27;
  const sparkPoints = cpuHistory
    .map((v, i) => `${(i / (cpuHistory.length - 1)) * 180},${32 - (v / 100) * 28}`)
    .join(' ');

  const secDeg = now.getSeconds() * 6;
  const minDeg = now.getMinutes() * 6 + now.getSeconds() * 0.1;
  const hrDeg = (now.getHours() % 12) * 30 + now.getMinutes() * 0.5;

  return (
    <aside
      ref={drawerRef}
      data-testid="notification-center"
      role="dialog"
      aria-label="Notification Center"
      className="fixed top-9 right-3 bottom-20 w-[336px] rounded-2xl bg-white/78 dark:bg-neutral-900/78 backdrop-blur-2xl border border-black/10 dark:border-white/15 shadow-2xl z-[8000] p-3.5 flex flex-col gap-3 text-neutral-900 dark:text-white select-none overflow-y-auto mac-scroll animate-mac-popover"
    >
      {/* Top Pin Control */}
      <div className="flex items-center justify-between shrink-0">
        <span className="text-xs font-semibold opacity-75">Widgets</span>
        <button
          type="button"
          onClick={onTogglePinWidgets}
          data-testid="pin-widgets-btn"
          className={`px-2 py-1 rounded-full text-[11px] font-medium flex items-center gap-1 transition-colors ${
            widgetsPinned
              ? 'bg-blue-500 text-white'
              : 'bg-black/8 dark:bg-white/12 hover:bg-black/15 dark:hover:bg-white/20'
          }`}
        >
          {widgetsPinned ? <PinOff className="w-3 h-3" /> : <Pin className="w-3 h-3" />}
          <span>{widgetsPinned ? 'Unpin from Desktop' : 'Pin to Desktop'}</span>
        </button>
      </div>

      {/* Clock Widget (Digital / Analog Toggle) */}
      <button
        type="button"
        onClick={() => setAnalogMode((v) => !v)}
        className="w-full p-3 rounded-2xl bg-white/70 dark:bg-white/10 border border-black/5 dark:border-white/10 flex items-center justify-between text-left shrink-0 hover:bg-white/85 dark:hover:bg-white/15 transition-colors"
      >
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider opacity-60 flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {analogMode ? 'Analog' : 'Digital'} Clock
          </span>
          <div className="text-xl font-semibold tabular-nums mt-0.5">
            {now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit' })}
          </div>
          <div className="text-[11px] opacity-65">
            {now.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
          </div>
        </div>
        {analogMode && (
          <svg viewBox="0 0 64 64" className="w-14 h-14 shrink-0" aria-hidden="true">
            <circle cx="32" cy="32" r="28" fill="rgba(15,23,42,0.85)" stroke="rgba(255,255,255,0.25)" strokeWidth="2" />
            <line x1="32" y1="32" x2="32" y2="17" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" transform={`rotate(${hrDeg} 32 32)`} />
            <line x1="32" y1="32" x2="32" y2="11" stroke="#E2E8F0" strokeWidth="2" strokeLinecap="round" transform={`rotate(${minDeg} 32 32)`} />
            <line x1="32" y1="32" x2="32" y2="9" stroke="#F97316" strokeWidth="1.2" strokeLinecap="round" transform={`rotate(${secDeg} 32 32)`} />
            <circle cx="32" cy="32" r="2.2" fill="#F97316" />
          </svg>
        )}
      </button>

      {/* Mini Calendar + Weather with City Switcher */}
      <div className="grid grid-cols-2 gap-2.5 shrink-0">
        <div className="p-3 rounded-2xl bg-white/70 dark:bg-white/10 border border-black/5 dark:border-white/10">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-bold text-rose-500 uppercase tracking-wide">
              {monthLabel.split(' ')[0]}
            </span>
            <CalendarDays className="w-3.5 h-3.5 opacity-60" />
          </div>
          <div className="grid grid-cols-7 gap-0.5 text-center text-[9.5px] font-medium opacity-55 mb-1">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
              <span key={i}>{d}</span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-0.5 text-center text-[10px] tabular-nums">
            {calendarCells.map((day, i) => (
              <span
                key={i}
                className={`h-4 flex items-center justify-center rounded-full ${
                  day === today ? 'bg-rose-500 text-white font-bold' : day ? 'opacity-85' : ''
                }`}
              >
                {day ?? ''}
              </span>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={onNextCity}
          data-testid="nc-weather-card"
          title="Click to switch city"
          className="text-left p-3 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-700 text-white flex flex-col justify-between shadow-sm hover:brightness-105 transition-all"
        >
          <div className="flex items-start justify-between">
            <div>
              <div className="text-xs font-semibold">{city.city}</div>
              <div className="text-2xl font-light tabular-nums leading-tight mt-0.5">
                {city.temp}°
              </div>
            </div>
            <CloudSun className="w-5 h-5 text-amber-200" />
          </div>
          <div className="text-[11px] text-white/85">
            <div>{city.condition}</div>
            <div className="tabular-nums opacity-80">H:{city.high}° L:{city.low}°</div>
            <div className="text-[9.5px] text-white/65 mt-0.5">Tap to switch city</div>
          </div>
        </button>
      </div>

      {/* Live Activity Monitor Sparkline */}
      <div className="p-3 rounded-2xl bg-white/70 dark:bg-white/10 border border-black/5 dark:border-white/10 shrink-0">
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="font-semibold flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-emerald-500" />
            Activity Monitor
          </span>
          <span className="text-[11px] tabular-nums opacity-75">
            CPU {cpuVal}% · RAM {memUsage}%
          </span>
        </div>
        <svg viewBox="0 0 180 36" className="w-full h-9 overflow-visible" aria-hidden="true">
          <polyline
            fill="none"
            stroke="#10B981"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={sparkPoints}
          />
        </svg>
      </div>

      {/* Notifications Section */}
      <div className="flex items-center justify-between pt-1 shrink-0">
        <div className="flex items-center gap-1.5 text-xs font-semibold">
          <Bell className="w-3.5 h-3.5 opacity-75" />
          <span>Notifications</span>
        </div>
        {notifications.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="text-[11px] font-medium text-blue-600 dark:text-blue-400 hover:underline"
          >
            Clear All
          </button>
        )}
      </div>

      <div className="flex-1 space-y-2">
        {notifications.length === 0 ? (
          <div className="py-8 text-center text-xs text-neutral-500 dark:text-neutral-400">
            No Recent Notifications
          </div>
        ) : (
          notifications.map((notif) => (
            <div
              key={notif.id}
              className="group p-3 rounded-xl bg-white/70 dark:bg-white/10 border border-black/5 dark:border-white/10 relative"
            >
              <button
                type="button"
                aria-label={`Dismiss ${notif.title}`}
                onClick={() => onDismissNotification(notif.id)}
                className="absolute top-2.5 right-2.5 p-1 rounded-full hover:bg-black/10 dark:hover:bg-white/15 opacity-55 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-3 h-3" />
              </button>
              <div className="text-[11px] font-medium opacity-60 pr-5">
                {notif.app} · {notif.time}
              </div>
              <div className="text-xs font-semibold mt-0.5 pr-5">{notif.title}</div>
              <p className="text-[11.5px] opacity-80 mt-0.5 leading-snug">{notif.body}</p>
            </div>
          ))
        )}
      </div>
    </aside>
  );
}
