import React, { useState } from 'react';

export type AvatarMood = 'idle' | 'happy' | 'oops';

interface AlexAvatarProps {
  customAvatarUrl?: string | null;
  mood?: AvatarMood;
  sizeClass?: string;
  className?: string;
}

export function AlexAvatar({
  customAvatarUrl,
  mood = 'idle',
  sizeClass = 'w-24 h-24',
  className = '',
}: AlexAvatarProps) {
  const [hovered, setHovered] = useState(false);

  if (customAvatarUrl) {
    return (
      <div
        className={`${sizeClass} rounded-full overflow-hidden border-2 border-white/50 shadow-2xl bg-slate-800 shrink-0 ${
          mood === 'happy' ? 'animate-avatar-nod' : ''
        } ${className}`}
      >
        <img
          src={customAvatarUrl}
          alt="Alex profile avatar"
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  const isCheerful = hovered || mood === 'happy';
  const isOops = mood === 'oops';

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      data-testid="alex-avatar"
      data-mood={mood}
      className={`${sizeClass} rounded-full overflow-hidden border-2 border-white/50 shadow-2xl relative shrink-0 select-none bg-gradient-to-b from-sky-300 via-blue-400 to-indigo-600 ${
        mood === 'happy' ? 'animate-avatar-nod' : 'animate-avatar-bob'
      } ${className}`}
    >
      <svg
        viewBox="0 0 120 120"
        className="w-full h-full"
        role="img"
        aria-label="Alex animated character avatar"
      >
        <defs>
          <radialGradient id="alex-bg-glow" cx="50%" cy="32%" r="65%">
            <stop offset="0%" stopColor="#BAE6FD" />
            <stop offset="60%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#1E3A8A" />
          </radialGradient>
          <linearGradient id="alex-hoodie" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>
          <linearGradient id="alex-skin" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FDE2C8" />
            <stop offset="100%" stopColor="#F3C19D" />
          </linearGradient>
          <linearGradient id="alex-hair" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#4A2E1B" />
            <stop offset="100%" stopColor="#26160C" />
          </linearGradient>
        </defs>

        {/* Backdrop */}
        <circle cx="60" cy="60" r="60" fill="url(#alex-bg-glow)" />

        {/* Subtle waving hand on hover/happy */}
        {isCheerful && (
          <g className="animate-avatar-wave">
            <circle cx="96" cy="78" r="7.5" fill="url(#alex-skin)" stroke="#D9A37C" strokeWidth="1" />
            <path d="M91 74 L90 67" stroke="#FDE2C8" strokeWidth="3" strokeLinecap="round" />
            <path d="M95 72 L95 65" stroke="#FDE2C8" strokeWidth="3" strokeLinecap="round" />
            <path d="M99 73 L100 66" stroke="#FDE2C8" strokeWidth="3" strokeLinecap="round" />
          </g>
        )}

        {/* Blue Hoodie Shoulders & Collar */}
        <path
          d="M16 122 C20 94 36 84 60 84 C84 84 100 94 104 122 Z"
          fill="url(#alex-hoodie)"
        />
        <path
          d="M39 87 C46 98 74 98 81 87"
          fill="none"
          stroke="#1E40AF"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        {/* Hoodie drawstrings */}
        <path d="M51 94 L50 112" stroke="#E0F2FE" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M69 94 L70 112" stroke="#E0F2FE" strokeWidth="2.2" strokeLinecap="round" />

        {/* Neck */}
        <rect x="52" y="74" width="16" height="16" rx="7" fill="#E8B490" />

        {/* Ears */}
        <circle cx="32" cy="59" r="6.5" fill="#F0BA94" />
        <circle cx="88" cy="59" r="6.5" fill="#F0BA94" />

        {/* Back hair tuft */}
        <path
          d="M27 52 C26 24 44 16 62 17 C82 18 95 29 93 53 C86 42 74 34 60 34 C44 34 34 42 27 52 Z"
          fill="url(#alex-hair)"
        />

        {/* Face */}
        <ellipse cx="60" cy="58" rx="27" ry="26" fill="url(#alex-skin)" />

        {/* Messy Dark Brown Hair Bangs */}
        <path
          d="M32 49 C33 34 46 21 63 22 C79 23 89 35 88 49 C82 40 76 37 70 43 C66 36 58 34 51 42 C45 36 37 40 32 49 Z"
          fill="url(#alex-hair)"
        />
        <path
          d="M44 25 C49 18 61 17 69 22 C63 21 56 22 50 26 Z"
          fill="#6B442A"
          opacity="0.6"
        />

        {/* Eyebrows */}
        <path
          d={isCheerful ? 'M41 44 Q48 40 54 44' : isOops ? 'M41 45 Q48 42 54 46' : 'M41 46 Q48 43 54 46'}
          fill="none"
          stroke="#3B2314"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d={isCheerful ? 'M66 44 Q72 40 79 44' : isOops ? 'M66 46 Q72 42 79 45' : 'M66 46 Q72 43 79 46'}
          fill="none"
          stroke="#3B2314"
          strokeWidth="2.6"
          strokeLinecap="round"
        />

        {/* Expressive Brown Eyes with Periodic Blink */}
        {mood === 'happy' ? (
          <>
            <path d="M42 56 Q48 50 54 56" fill="none" stroke="#3B2314" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M66 56 Q72 50 78 56" fill="none" stroke="#3B2314" strokeWidth="2.8" strokeLinecap="round" />
          </>
        ) : (
          <g className="animate-avatar-blink">
            <ellipse cx="48" cy="56" rx="4.2" ry="4.6" fill="#3E2312" />
            <ellipse cx="72" cy="56" rx="4.2" ry="4.6" fill="#3E2312" />
            <circle cx="49.3" cy="54.3" r="1.4" fill="#FFFFFF" />
            <circle cx="73.3" cy="54.3" r="1.4" fill="#FFFFFF" />
          </g>
        )}

        {/* Round Black Glasses */}
        <g stroke="#111827" strokeWidth="2.8" fill="rgba(255,255,255,0.12)">
          <circle cx="48" cy="56" r="10.2" />
          <circle cx="72" cy="56" r="10.2" />
        </g>
        {/* Bridge & Temples */}
        <path d="M58.2 55.5 Q60 53.5 61.8 55.5" stroke="#111827" strokeWidth="2.6" fill="none" />
        <line x1="33" y1="53" x2="37.8" y2="55" stroke="#111827" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="82.2" y1="55" x2="87" y2="53" stroke="#111827" strokeWidth="2.4" strokeLinecap="round" />
        {/* Subtle Glass Glare */}
        <line x1="42" y1="50" x2="46" y2="48" stroke="rgba(255,255,255,0.65)" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="66" y1="50" x2="70" y2="48" stroke="rgba(255,255,255,0.65)" strokeWidth="1.5" strokeLinecap="round" />

        {/* Nose */}
        <path
          d="M59.5 62 Q61 65 58.5 66.5"
          fill="none"
          stroke="#C98D67"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Rosy Cheeks */}
        <ellipse cx="42" cy="67" rx="4.5" ry="2.4" fill="#F87171" opacity={isCheerful ? '0.45' : '0.28'} />
        <ellipse cx="78" cy="67" rx="4.5" ry="2.4" fill="#F87171" opacity={isCheerful ? '0.45' : '0.28'} />

        {/* Mouth */}
        {isOops ? (
          <ellipse cx="60" cy="74" rx="4" ry="3.2" fill="#991B1B" />
        ) : isCheerful ? (
          <path
            d="M50 71 Q60 82 70 71 Z"
            fill="#FFFFFF"
            stroke="#9A4E3B"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        ) : (
          <path
            d="M52 72 Q60 78.5 68 72"
            fill="none"
            stroke="#9A4E3B"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        )}
      </svg>
    </div>
  );
}
