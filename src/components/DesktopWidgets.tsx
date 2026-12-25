import React, { useEffect, useState } from 'react';
import { CloudSun, Cpu } from 'lucide-react';
import { WEATHER_CITIES } from '../data/osData';

interface DesktopWidgetsProps {
  visible: boolean;
  cityIndex: number;
  onNextCity: () => void;
}

export function DesktopWidgets({
  visible,
  cityIndex,
  onNextCity,
}: DesktopWidgetsProps) {
  const [now, setNow] = useState(() => new Date());
  const [cpuHistory, setCpuHistory] = useState<number[]>([24, 29, 22, 31, 28, 34, 27, 25, 30, 26]);

  useEffect(() => {
    if (!visible) return;
    const t = window.setInterval(() => setNow(new Date()), 1000);
    const c = window.setInterval(() => {
      setCpuHistory((prev) => [
        ...prev.slice(1),
        Math.max(12, Math.min(84, (prev[prev.length - 1] ?? 26) + Math.round((Math.random() - 0.5) * 14))),
      ]);
    }, 2000);
    return () => {
      window.clearInterval(t);
      window.clearInterval(c);
    };
  }, [visible]);

  if (!visible) return null;

  const city = WEATHER_CITIES[cityIndex % WEATHER_CITIES.length];
  const cpuVal = cpuHistory[cpuHistory.length - 1] ?? 26;
  const sparkPoints = cpuHistory
    .map((v, i) => `${(i / (cpuHistory.length - 1)) * 120},${34 - (v / 100) * 30}`)
    .join(' ');

  return (
    <div
      data-testid="desktop-widgets"
      className="fixed top-10 left-4 z-[2] flex flex-col gap-3 w-52 select-none pointer-events-auto"
    >
      {/* Clock Widget */}
      <div className="rounded-2xl bg-white/35 dark:bg-neutral-900/45 backdrop-blur-2xl border border-white/35 dark:border-white/15 shadow-lg p-3.5 text-neutral-900 dark:text-white">
        <p className="text-[11px] font-semibold uppercase tracking-wider opacity-75">
          {now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
        </p>
        <p className="text-3xl font-semibold tracking-tight tabular-nums mt-0.5 leading-none">
          {now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }).replace(/\s?(AM|PM)$/i, '')}
        </p>
      </div>

      {/* Weather Widget */}
      <button
        type="button"
        onClick={onNextCity}
        title="Click to switch city"
        className="text-left rounded-2xl bg-gradient-to-br from-sky-500/75 to-indigo-600/75 backdrop-blur-2xl border border-white/25 shadow-lg p-3.5 text-white transition-transform hover:scale-[1.02]"
      >
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold">{city.city}</p>
            <p className="text-2xl font-semibold tabular-nums leading-tight mt-0.5">
              {city.temp}°
            </p>
          </div>
          <CloudSun className="w-6 h-6 text-amber-300" />
        </div>
        <p className="text-[11px] text-white/85 mt-1">{city.condition}</p>
      </button>

      {/* Activity Monitor Widget */}
      <div className="rounded-2xl bg-white/35 dark:bg-neutral-900/45 backdrop-blur-2xl border border-white/35 dark:border-white/15 shadow-lg p-3.5 text-neutral-900 dark:text-white">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[11px] font-semibold flex items-center gap-1.5 opacity-80">
            <Cpu className="w-3.5 h-3.5 text-emerald-500" />
            CPU Load
          </span>
          <span className="text-xs font-semibold tabular-nums">{cpuVal}%</span>
        </div>
        <svg viewBox="0 0 120 36" className="w-full h-9 overflow-visible" aria-hidden="true">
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
    </div>
  );
}
