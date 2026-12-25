import React, { useEffect, useRef, useState } from 'react';
import { AppleLogo } from './icons/MacIcons';

interface BootScreenProps {
  mode: 'boot' | 'shutting_down';
  onBootComplete: () => void;
  onPowerOn: () => void;
}

export function BootScreen({ mode, onBootComplete, onPowerOn }: BootScreenProps) {
  const [progress, setProgress] = useState(0);
  const onBootCompleteRef = useRef(onBootComplete);
  onBootCompleteRef.current = onBootComplete;

  useEffect(() => {
    if (mode !== 'boot') return;
    setProgress(0);
    const start = performance.now();
    const duration = 2000;
    let rafId = 0;
    let doneTimer: number | null = null;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, (elapsed / duration) * 100);
      setProgress(pct);
      if (pct < 100) {
        rafId = requestAnimationFrame(tick);
      } else {
        doneTimer = window.setTimeout(() => {
          onBootCompleteRef.current();
        }, 180);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      if (doneTimer !== null) window.clearTimeout(doneTimer);
    };
  }, [mode]);

  if (mode === 'shutting_down') {
    return (
      <div
        className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-black text-white select-none"
        data-testid="shutdown-screen"
      >
        <AppleLogo className="w-16 h-16 text-white/25 mb-6" />
        <p className="text-sm text-white/55 mb-6">Your Mac is shut down.</p>
        <button
          type="button"
          onClick={onPowerOn}
          className="px-5 py-2 rounded-full bg-white/15 hover:bg-white/25 text-white text-sm font-medium border border-white/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
        >
          Press Power Button to Boot
        </button>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-black text-white select-none"
      data-testid="boot-screen"
      role="status"
      aria-label="Booting macOS"
    >
      <AppleLogo className="w-20 h-20 text-white mb-12" />
      <div
        className="w-52 h-1.5 rounded-full bg-white/20 overflow-hidden"
        role="progressbar"
        aria-valuenow={Math.round(progress)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full rounded-full bg-white transition-none"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
