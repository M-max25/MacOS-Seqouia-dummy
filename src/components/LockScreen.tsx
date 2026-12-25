import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, HelpCircle, Moon, Power, RotateCcw } from 'lucide-react';
import { USER_PROFILE } from '../data/osData';
import type { WallpaperOption } from '../types/os';
import { playErrorThump, playUnlockChime } from '../utils/audio';
import { PASSWORD_HINT, verifyLockPassword } from '../utils/auth';
import { AlexAvatar, type AvatarMood } from './AlexAvatar';

interface LockScreenProps {
  wallpaper: WallpaperOption;
  isSleeping: boolean;
  volume: number;
  customAvatarUrl?: string | null;
  onUnlock: () => void;
  onSleep: () => void;
  onWake: () => void;
  onRestart: () => void;
  onShutDown: () => void;
}

export function LockScreen({
  wallpaper,
  isSleeping,
  volume,
  customAvatarUrl,
  onUnlock,
  onSleep,
  onWake,
  onRestart,
  onShutDown,
}: LockScreenProps) {
  const [password, setPassword] = useState('');
  const [now, setNow] = useState(() => new Date());
  const [shaking, setShaking] = useState(false);
  const [errorHighlight, setErrorHighlight] = useState(false);
  const [hintOpen, setHintOpen] = useState(false);
  const [avatarMood, setAvatarMood] = useState<AvatarMood>('idle');
  const [unlocking, setUnlocking] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!isSleeping) return;
    const handleWakeKey = () => onWake();
    window.addEventListener('keydown', handleWakeKey);
    return () => window.removeEventListener('keydown', handleWakeKey);
  }, [isSleeping, onWake]);

  if (isSleeping) {
    return (
      <button
        type="button"
        onClick={onWake}
        data-testid="sleep-screen"
        className="fixed inset-0 z-[9500] bg-black flex items-center justify-center text-white/40 text-sm cursor-pointer select-none focus-visible:outline-none"
        aria-label="Mac is sleeping. Click or press any key to wake"
      >
        Click or press any key to wake display
      </button>
    );
  }

  const timeString = now.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: false,
  });

  const dateString = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (unlocking) return;

    if (verifyLockPassword(password)) {
      playUnlockChime(volume);
      setErrorHighlight(false);
      setHintOpen(false);
      setAvatarMood('happy');
      setUnlocking(true);
      window.setTimeout(() => {
        setPassword('');
        onUnlock();
      }, 620);
      return;
    }

    // Wrong password — authentic macOS shake + error thump + highlight
    playErrorThump(volume);
    setAvatarMood('oops');
    setErrorHighlight(true);
    setShaking(false);
    window.requestAnimationFrame(() => setShaking(true));
    inputRef.current?.select();
    window.setTimeout(() => {
      setShaking(false);
      setAvatarMood('idle');
    }, 520);
    window.setTimeout(() => setErrorHighlight(false), 2600);
  };

  return (
    <div
      className={`fixed inset-0 z-[9000] flex flex-col items-center justify-between py-12 px-6 select-none overflow-hidden transition-all duration-500 ${
        unlocking ? 'opacity-0 scale-105' : 'opacity-100 scale-100'
      }`}
      data-testid="lock-screen"
    >
      {/* Wallpaper with subtle blur & atmospheric scrim */}
      {wallpaper.src ? (
        <img
          src={wallpaper.src}
          alt="Lock screen wallpaper"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover scale-105 blur-md brightness-90"
        />
      ) : (
        <div
          className="absolute inset-0 w-full h-full scale-105 blur-md brightness-90"
          style={{ backgroundImage: wallpaper.gradientCss }}
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/15 to-black/45" />

      {/* Top Centered SF Pro-style Date & Clock */}
      <div className="relative z-10 flex flex-col items-center text-center mt-2">
        <p className="text-xl md:text-2xl font-medium text-white/90 tracking-tight drop-shadow">
          {dateString}
        </p>
        <time
          dateTime={now.toISOString()}
          className="text-7xl md:text-8xl font-bold text-white/95 tracking-tight tabular-nums leading-none mt-1 drop-shadow-lg"
        >
          {timeString}
        </time>
      </div>

      {/* Centered Animated Alex Avatar & Frosted Password Pill */}
      <div className="relative z-10 flex flex-col items-center w-full max-w-xs mb-6">
        <AlexAvatar
          customAvatarUrl={customAvatarUrl}
          mood={avatarMood}
          sizeClass="w-24 h-24"
          className="mb-3"
        />
        <h1 className="text-lg font-semibold text-white tracking-tight mb-4 drop-shadow">
          {USER_PROFILE.name}
        </h1>

        <form onSubmit={handleSubmit} className="w-full flex items-center justify-center gap-2">
          <div className={`relative flex items-center w-56 ${shaking ? 'animate-mac-shake' : ''}`}>
            <label htmlFor="lock-password" className="sr-only">
              Password
            </label>
            <input
              ref={inputRef}
              id="lock-password"
              data-testid="lock-password-input"
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errorHighlight) setErrorHighlight(false);
              }}
              placeholder="Enter Password"
              autoFocus
              className={`w-full h-9 pl-4 pr-10 rounded-full bg-white/25 backdrop-blur-xl text-white placeholder:text-white/70 text-sm focus:outline-none shadow-lg transition-all ${
                errorHighlight
                  ? 'border-2 border-rose-400/90 ring-2 ring-rose-500/40'
                  : 'border border-white/30 focus:ring-2 focus:ring-white/50'
              }`}
            />
            {password.length > 0 && (
              <button
                type="submit"
                aria-label="Unlock Mac"
                data-testid="lock-submit-btn"
                className="absolute right-1.5 w-6 h-6 rounded-full bg-white/30 hover:bg-white/45 flex items-center justify-center text-white transition-colors"
              >
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Optional "?" Hint Button */}
          <button
            type="button"
            onClick={() => setHintOpen((v) => !v)}
            aria-label="Show password hint"
            aria-expanded={hintOpen}
            data-testid="lock-hint-btn"
            className="w-7 h-7 rounded-full bg-white/20 hover:bg-white/35 backdrop-blur-md border border-white/25 text-white flex items-center justify-center transition-colors shrink-0"
          >
            <HelpCircle className="w-3.5 h-3.5" />
          </button>
        </form>

        {/* Subtle Hint Popover */}
        {hintOpen && (
          <div
            role="note"
            data-testid="lock-hint-popover"
            className="mt-2.5 px-3.5 py-2 rounded-xl bg-black/55 backdrop-blur-xl border border-white/20 text-xs text-white/90 text-center shadow-xl animate-mac-popover"
          >
            {PASSWORD_HINT}
          </div>
        )}

        {errorHighlight && !hintOpen && (
          <p className="mt-2.5 text-xs font-medium text-rose-200 drop-shadow" data-testid="lock-error-msg">
            Incorrect password. Click ? for a hint.
          </p>
        )}
      </div>

      {/* Bottom Right Power Controls */}
      <div className="relative z-10 w-full flex items-center justify-end gap-5 pr-2">
        <button
          type="button"
          onClick={onSleep}
          className="flex flex-col items-center gap-1.5 text-white/85 hover:text-white transition-colors group"
          aria-label="Sleep"
        >
          <span className="w-9 h-9 rounded-full bg-white/15 group-hover:bg-white/25 backdrop-blur-md border border-white/20 flex items-center justify-center transition-colors">
            <Moon className="w-4 h-4" />
          </span>
          <span className="text-[11px] font-medium drop-shadow">Sleep</span>
        </button>

        <button
          type="button"
          onClick={onRestart}
          className="flex flex-col items-center gap-1.5 text-white/85 hover:text-white transition-colors group"
          aria-label="Restart"
        >
          <span className="w-9 h-9 rounded-full bg-white/15 group-hover:bg-white/25 backdrop-blur-md border border-white/20 flex items-center justify-center transition-colors">
            <RotateCcw className="w-4 h-4" />
          </span>
          <span className="text-[11px] font-medium drop-shadow">Restart</span>
        </button>

        <button
          type="button"
          onClick={onShutDown}
          className="flex flex-col items-center gap-1.5 text-white/85 hover:text-white transition-colors group"
          aria-label="Shut Down"
        >
          <span className="w-9 h-9 rounded-full bg-white/15 group-hover:bg-white/25 backdrop-blur-md border border-white/20 flex items-center justify-center transition-colors">
            <Power className="w-4 h-4" />
          </span>
          <span className="text-[11px] font-medium drop-shadow">Shut Down</span>
        </button>
      </div>
    </div>
  );
}
