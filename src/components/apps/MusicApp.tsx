import React, { useEffect, useRef } from 'react';
import { Disc3, Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import { musicEngine, type MusicSnapshot } from '../../utils/musicEngine';

interface MusicAppProps {
  snapshot: MusicSnapshot;
}

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function MusicApp({ snapshot }: MusicAppProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tracks = musicEngine.getTracks();

  useEffect(() => {
    let rafId = 0;
    const freqData = new Uint8Array(64);
    let phase = 0;
    const draw = () => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const w = canvas.width;
          const h = canvas.height;
          ctx.clearRect(0, 0, w, h);

          const hasLive = musicEngine.getFrequencyData(freqData);
          const barCount = 24;
          const gap = 5;
          const barW = (w - gap * (barCount - 1)) / barCount;
          phase += hasLive ? 0.055 : 0.015;

          for (let i = 0; i < barCount; i++) {
            const binIdx = Math.min(18, Math.floor((i / barCount) * 14));
            const rawFft = hasLive ? freqData[binIdx] / 255 : 0;
            const neighborFft = hasLive ? freqData[Math.max(0, binIdx - 1)] / 255 : 0;
            const harmonic = hasLive
              ? 0.16 + 0.16 * Math.abs(Math.sin(phase + i * 0.42)) + 0.1 * Math.abs(Math.cos(phase * 0.7 - i * 0.25))
              : 0.08 + 0.03 * Math.sin(i * 0.7);
            const val = Math.min(1, hasLive ? Math.max(harmonic, rawFft * 0.85 + neighborFft * 0.3) : harmonic);
            const barH = Math.max(6, val * (h - 14));
            const x = i * (barW + gap);
            const y = h - barH;
            const grad = ctx.createLinearGradient(0, y, 0, h);
            grad.addColorStop(0, snapshot.track.accent);
            grad.addColorStop(1, 'rgba(255,255,255,0.22)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.roundRect(x, y, barW, barH, 4);
            ctx.fill();
          }
        }
      }
      rafId = requestAnimationFrame(draw);
    };
    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [snapshot.track.accent]);

  const pct = Math.min(100, (snapshot.elapsedSec / snapshot.track.durationSec) * 100);

  return (
    <div className="flex h-full bg-white/95 dark:bg-neutral-950/90 text-neutral-900 dark:text-white select-none">
      {/* Left Track List */}
      <aside className="w-56 shrink-0 border-r border-black/10 dark:border-white/10 bg-neutral-100/75 dark:bg-neutral-900/65 p-3 flex flex-col">
        <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
          Ambient Library
        </div>
        <div className="mt-1 space-y-1 flex-1 overflow-y-auto mac-scroll">
          {tracks.map((track, idx) => {
            const active = idx === snapshot.trackIndex;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => musicEngine.selectTrack(idx, true)}
                className={`w-full px-2.5 py-2 rounded-lg flex items-center gap-2.5 text-left transition-colors ${
                  active
                    ? 'bg-blue-500 text-white'
                    : 'hover:bg-black/5 dark:hover:bg-white/10'
                }`}
              >
                <div
                  className="w-8 h-8 rounded-md shrink-0 flex items-center justify-center shadow-sm"
                  style={{
                    background: `linear-gradient(135deg, ${track.accent}, #1e1b4b)`,
                  }}
                >
                  <Disc3 className={`w-4 h-4 text-white ${active && snapshot.isPlaying ? 'animate-spin' : ''}`} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold truncate">{track.title}</p>
                  <p className={`text-[11px] truncate ${active ? 'text-white/80' : 'text-neutral-500 dark:text-neutral-400'}`}>
                    {track.artist}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Main Player Stage */}
      <div className="flex-1 flex flex-col justify-between p-6 min-w-0">
        <div className="flex items-center gap-5">
          <div
            className="w-28 h-28 rounded-2xl shadow-xl shrink-0 flex items-center justify-center relative overflow-hidden"
            style={{
              background: `radial-gradient(circle at 30% 25%, rgba(255,255,255,0.4), transparent 55%), linear-gradient(145deg, ${snapshot.track.accent}, #0f172a)`,
            }}
          >
            <Disc3
              className={`w-14 h-14 text-white/90 ${snapshot.isPlaying ? 'animate-spin' : ''}`}
              style={{ animationDuration: '6s' }}
            />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              {snapshot.isPlaying ? 'Now Playing' : 'Paused'} · {snapshot.track.album}
            </p>
            <h3 className="text-2xl font-bold tracking-tight mt-0.5 truncate">
              {snapshot.track.title}
            </h3>
            <p className="text-sm text-neutral-600 dark:text-neutral-300 mt-0.5 truncate">
              {snapshot.track.artist}
            </p>
          </div>
        </div>

        {/* Live Canvas Frequency Visualizer */}
        <div className="my-4 rounded-xl bg-black/[0.04] dark:bg-white/[0.05] border border-black/5 dark:border-white/10 p-3">
          <canvas
            ref={canvasRef}
            width={420}
            height={110}
            data-testid="music-visualizer"
            className="w-full h-[110px]"
          />
        </div>

        {/* Transport & Progress */}
        <div>
          <div className="flex items-center gap-2.5 text-[11px] text-neutral-500 dark:text-neutral-400 tabular-nums">
            <span>{formatTime(snapshot.elapsedSec)}</span>
            <div className="flex-1 h-1.5 rounded-full bg-black/10 dark:bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${pct}%`, backgroundColor: snapshot.track.accent }}
              />
            </div>
            <span>{formatTime(snapshot.track.durationSec)}</span>
          </div>

          <div className="mt-4 flex items-center justify-center gap-4">
            <button
              type="button"
              aria-label="Previous track"
              onClick={() => musicEngine.prevTrack()}
              className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
            >
              <SkipBack className="w-5 h-5" />
            </button>
            <button
              type="button"
              aria-label={snapshot.isPlaying ? 'Pause music' : 'Play music'}
              data-testid="music-play-toggle"
              onClick={() => musicEngine.toggle()}
              className="w-12 h-12 rounded-full bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 flex items-center justify-center shadow-lg hover:scale-105 transition-transform"
            >
              {snapshot.isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
            </button>
            <button
              type="button"
              aria-label="Next track"
              onClick={() => musicEngine.nextTrack()}
              className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
            >
              <SkipForward className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
