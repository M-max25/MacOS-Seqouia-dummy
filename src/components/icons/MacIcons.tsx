import React from 'react';
import type { AppId } from '../../types/os';

export function AppleLogo({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 170 170" fill="currentColor" className={className} aria-hidden="true">
      <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.35.13-9.13-1.9-14.34-6.08-3.69-3.03-7.61-7.82-11.77-14.37-5.04-7.95-9.18-16.95-12.42-27.01-3.25-10.07-4.87-19.65-4.87-28.74 0-10.67 2.66-19.67 7.98-27.01 5.32-7.33 12.11-11.23 20.38-11.69 4.24 0 9.21 1.29 14.92 3.86 5.71 2.57 9.4 3.9 11.08 3.97 1.34 0 5.42-1.56 12.24-4.67 6.82-3.11 12.57-4.41 17.27-3.91 12.77 1.03 22.38 6.07 28.81 15.13-11.42 6.92-17.02 16.57-16.8 28.93.22 9.65 3.74 17.68 10.54 24.08 4.41 4.18 9.57 7.04 15.48 8.59-1.24 3.63-2.61 7.08-4.12 10.35zM119.22 31.01c0 7.62-2.78 14.74-8.33 21.34-6.7 7.83-14.79 12.35-23.56 11.64-.11-.91-.17-1.87-.17-2.89 0-7.32 3.19-15.15 8.85-21.56 2.83-3.24 6.43-5.94 10.8-8.1 4.37-2.15 8.51-3.34 12.41-3.57.09 1.05.13 2.1.13 3.14z" />
    </svg>
  );
}

export function AppIcon({
  appId,
  className = 'w-12 h-12',
  trashFull = false,
}: {
  appId: AppId;
  className?: string;
  trashFull?: boolean;
}) {
  switch (appId) {
    case 'finder':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="finder-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#65C3FF" />
              <stop offset="100%" stopColor="#1B6EF3" />
            </linearGradient>
          </defs>
          <rect x="4" y="4" width="56" height="56" rx="14" fill="url(#finder-bg)" />
          <path d="M32 4 H46 C53.7 4 60 10.3 60 18 V46 C60 53.7 53.7 60 46 60 H33 C30 44 30 22 32 4 Z" fill="#E8F3FF" />
          <path d="M32 4 C29 21 29 43 32 60" stroke="#1D4ED8" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <rect x="19" y="21" width="3.5" height="7" rx="1.75" fill="#1E293B" />
          <rect x="41.5" y="21" width="3.5" height="7" rx="1.75" fill="#1E293B" />
          <path d="M18 41 C24 48 40 48 46 41" stroke="#1E293B" strokeWidth="2.8" fill="none" strokeLinecap="round" />
        </svg>
      );

    case 'launchpad':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="4" y="4" width="56" height="56" rx="14" fill="#F1F5F9" />
          <rect x="12" y="12" width="11" height="11" rx="3" fill="#FF3B30" />
          <rect x="26.5" y="12" width="11" height="11" rx="3" fill="#FF9500" />
          <rect x="41" y="12" width="11" height="11" rx="3" fill="#FFCC00" />
          <rect x="12" y="26.5" width="11" height="11" rx="3" fill="#34C759" />
          <rect x="26.5" y="26.5" width="11" height="11" rx="3" fill="#32ADE6" />
          <rect x="41" y="26.5" width="11" height="11" rx="3" fill="#007AFF" />
          <rect x="12" y="41" width="11" height="11" rx="3" fill="#5856D6" />
          <rect x="26.5" y="41" width="11" height="11" rx="3" fill="#AF52DE" />
          <rect x="41" y="41" width="11" height="11" rx="3" fill="#FF2D55" />
        </svg>
      );

    case 'safari':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="safari-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4BC5FF" />
              <stop offset="100%" stopColor="#0066FF" />
            </linearGradient>
          </defs>
          <rect x="4" y="4" width="56" height="56" rx="14" fill="#FFFFFF" />
          <circle cx="32" cy="32" r="23" fill="url(#safari-bg)" />
          <circle cx="32" cy="32" r="20" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="1.2" strokeDasharray="1.5 3" />
          <polygon points="32,32 45,19 36,36" fill="#FF3B30" />
          <polygon points="32,32 19,45 28,28" fill="#FFFFFF" />
          <circle cx="32" cy="32" r="2.2" fill="#E2E8F0" />
        </svg>
      );

    case 'notes':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="4" y="4" width="56" height="56" rx="14" fill="#FFFFFF" />
          <path d="M4 18 C4 10.3 10.3 4 18 4 H46 C53.7 4 60 10.3 60 18 V20 H4 V18 Z" fill="#FBBF24" />
          <line x1="4" y1="20" x2="60" y2="20" stroke="#D97706" strokeWidth="1.5" strokeDasharray="3 2" />
          <line x1="12" y1="30" x2="52" y2="30" stroke="#E2E8F0" strokeWidth="2" />
          <line x1="12" y1="39" x2="52" y2="39" stroke="#E2E8F0" strokeWidth="2" />
          <line x1="12" y1="48" x2="40" y2="48" stroke="#E2E8F0" strokeWidth="2" />
        </svg>
      );

    case 'pages':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="pages-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFB340" />
              <stop offset="100%" stopColor="#FF7A00" />
            </linearGradient>
          </defs>
          <rect x="4" y="4" width="56" height="56" rx="14" fill="url(#pages-bg)" />
          <path d="M16 44 L20 48 L47 21 L43 17 Z" fill="#FFFFFF" />
          <path d="M15 49 L19.5 47.5 L16.5 44.5 Z" fill="#FFF7ED" />
          <polygon points="43,17 47,21 50,18 46,14" fill="#FED7AA" />
          <line x1="14" y1="50" x2="48" y2="50" stroke="rgba(255,255,255,0.65)" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="14" y1="22" x2="29" y2="22" stroke="rgba(255,255,255,0.55)" strokeWidth="2" strokeLinecap="round" />
          <line x1="14" y1="29" x2="24" y2="29" stroke="rgba(255,255,255,0.45)" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'numbers':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="numbers-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#45E072" />
              <stop offset="100%" stopColor="#16A34A" />
            </linearGradient>
          </defs>
          <rect x="4" y="4" width="56" height="56" rx="14" fill="url(#numbers-bg)" />
          <rect x="13" y="34" width="7.5" height="16" rx="2" fill="rgba(255,255,255,0.85)" />
          <rect x="23.5" y="25" width="7.5" height="25" rx="2" fill="#FFFFFF" />
          <rect x="34" y="16" width="7.5" height="34" rx="2" fill="#FFFFFF" />
          <rect x="44.5" y="29" width="7.5" height="21" rx="2" fill="rgba(255,255,255,0.85)" />
          <line x1="11" y1="50" x2="53" y2="50" stroke="rgba(255,255,255,0.65)" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'keynote':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="keynote-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#1D4ED8" />
            </linearGradient>
          </defs>
          <rect x="4" y="4" width="56" height="56" rx="14" fill="url(#keynote-bg)" />
          <path d="M16 17 H48 L44 28 H20 Z" fill="#FFFFFF" />
          <rect x="29.5" y="28" width="5" height="19" rx="1.5" fill="rgba(255,255,255,0.9)" />
          <rect x="22" y="46" width="20" height="4" rx="2" fill="#FFFFFF" />
          <line x1="25" y1="13" x2="31" y2="18" stroke="#E0F2FE" strokeWidth="2" strokeLinecap="round" />
          <line x1="39" y1="13" x2="33" y2="18" stroke="#E0F2FE" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'calculator':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="4" y="4" width="56" height="56" rx="14" fill="#1C1C1E" />
          <rect x="11" y="10" width="42" height="11" rx="3" fill="#2C2C2E" />
          <circle cx="16" cy="30" r="4.2" fill="#505054" />
          <circle cx="27" cy="30" r="4.2" fill="#505054" />
          <circle cx="38" cy="30" r="4.2" fill="#505054" />
          <circle cx="48" cy="30" r="4.2" fill="#FF9F0A" />
          <circle cx="16" cy="40.5" r="4.2" fill="#505054" />
          <circle cx="27" cy="40.5" r="4.2" fill="#505054" />
          <circle cx="38" cy="40.5" r="4.2" fill="#505054" />
          <circle cx="48" cy="40.5" r="4.2" fill="#FF9F0A" />
          <rect x="11.8" y="47" width="19.5" height="8.4" rx="4.2" fill="#505054" />
          <circle cx="38" cy="51.2" r="4.2" fill="#505054" />
          <circle cx="48" cy="51.2" r="4.2" fill="#FF9F0A" />
        </svg>
      );

    case 'terminal':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="4" y="4" width="56" height="56" rx="14" fill="#D1D5DB" />
          <rect x="8" y="8" width="48" height="48" rx="10" fill="#111827" />
          <polyline points="17,22 25,29 17,36" fill="none" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="29" y1="36" x2="41" y2="36" stroke="#34D399" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );

    case 'settings':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="gear-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#9CA3AF" />
              <stop offset="100%" stopColor="#4B5563" />
            </linearGradient>
          </defs>
          <rect x="4" y="4" width="56" height="56" rx="14" fill="url(#gear-bg)" />
          <circle cx="32" cy="32" r="18" fill="#1F2937" />
          <circle cx="32" cy="32" r="12" fill="none" stroke="#E5E7EB" strokeWidth="4" strokeDasharray="5 3.4" />
          <circle cx="32" cy="32" r="5" fill="#9CA3AF" />
        </svg>
      );

    case 'textedit':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="4" y="4" width="56" height="56" rx="14" fill="#F8FAFC" />
          <rect x="13" y="13" width="38" height="38" rx="4" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
          <line x1="19" y1="23" x2="45" y2="23" stroke="#64748B" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="19" y1="31" x2="45" y2="31" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="19" y1="39" x2="36" y2="39" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'about':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="4" y="4" width="56" height="56" rx="14" fill="#0F172A" />
          <circle cx="32" cy="32" r="16" fill="#38BDF8" opacity="0.2" />
          <circle cx="32" cy="24" r="2.5" fill="#38BDF8" />
          <rect x="29.8" y="30" width="4.4" height="14" rx="2.2" fill="#E2E8F0" />
        </svg>
      );

    case 'calendar': {
      const todayNum = new Date().getDate();
      const monthLabel = new Date().toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="4" y="4" width="56" height="56" rx="14" fill="#FFFFFF" />
          <path d="M4 18 C4 10.3 10.3 4 18 4 H46 C53.7 4 60 10.3 60 18 V22 H4 V18 Z" fill="#FF3B30" />
          <text x="32" y="16.5" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="700" fontFamily="-apple-system, sans-serif">
            {monthLabel}
          </text>
          <text x="32" y="48" textAnchor="middle" fill="#1D1D1F" fontSize="29" fontWeight="600" fontFamily="-apple-system, sans-serif">
            {todayNum}
          </text>
        </svg>
      );
    }

    case 'music':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="music-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FF5E7E" />
              <stop offset="55%" stopColor="#FF2D55" />
              <stop offset="100%" stopColor="#D91B49" />
            </linearGradient>
          </defs>
          <rect x="4" y="4" width="56" height="56" rx="14" fill="url(#music-bg)" />
          <path
            d="M42 18 V41.5 C42 45.2 38.8 48 35 48 C31.2 48 28.5 45.6 28.5 42.3 C28.5 39 31.3 36.8 35.1 36.8 C36.6 36.8 38 37.1 39 37.6 V24.5 L25 27.6 V44.5 C25 48.2 21.8 51 18 51 C14.2 51 11.5 48.6 11.5 45.3 C11.5 42 14.3 39.8 18.1 39.8 C19.6 39.8 21 40.1 22 40.6 V22.2 C22 20.6 23.1 19.2 24.7 18.9 L39.2 15.8 C40.8 15.5 42 16.5 42 18 Z"
            transform="translate(3, -1) scale(0.95)"
            fill="#FFFFFF"
          />
        </svg>
      );

    case 'photos':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="4" y="4" width="56" height="56" rx="14" fill="#FFFFFF" />
          <g transform="translate(32, 32)">
            {[
              { rot: 0, color: '#FF9500' },
              { rot: 45, color: '#FFCC00' },
              { rot: 90, color: '#34C759' },
              { rot: 135, color: '#30B0C7' },
              { rot: 180, color: '#007AFF' },
              { rot: 225, color: '#5856D6' },
              { rot: 270, color: '#AF52DE' },
              { rot: 315, color: '#FF2D55' },
            ].map((petal) => (
              <rect
                key={petal.rot}
                x="-6.2"
                y="-21"
                width="12.4"
                height="20"
                rx="6.2"
                fill={petal.color}
                fillOpacity="0.82"
                transform={`rotate(${petal.rot})`}
                style={{ mixBlendMode: 'multiply' }}
              />
            ))}
          </g>
        </svg>
      );

    case 'trash':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="4" y="4" width="56" height="56" rx="14" fill="rgba(255,255,255,0.18)" />
          {trashFull && (
            <>
              <polygon points="22,19 28,11 36,15 33,21" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1" />
              <polygon points="33,20 39,10 46,16 41,21" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1" />
            </>
          )}
          <path d="M18 20 L22 52 C22.3 54 24 55 26 55 H38 C40 55 41.7 54 42 52 L46 20 Z" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.5" />
          <ellipse cx="32" cy="19" rx="15" ry="4" fill="#F1F5F9" stroke="#94A3B8" strokeWidth="1.5" />
          <line x1="26" y1="27" x2="27" y2="48" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
          <line x1="32" y1="27" x2="32" y2="48" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
          <line x1="38" y1="27" x2="37" y2="48" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
  }
}

export function SiriOrbIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="siri-core" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="32%" stopColor="#67E8F9" />
          <stop offset="62%" stopColor="#A855F7" />
          <stop offset="100%" stopColor="#1E1B4B" />
        </radialGradient>
        <linearGradient id="siri-wave-a" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="50%" stopColor="#EC4899" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
        <linearGradient id="siri-wave-b" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="55%" stopColor="#818CF8" />
          <stop offset="100%" stopColor="#F43F5E" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="28" fill="url(#siri-core)" />
      <ellipse cx="32" cy="32" rx="22" ry="10" fill="url(#siri-wave-a)" opacity="0.72" transform="rotate(-18 32 32)" />
      <ellipse cx="32" cy="32" rx="21" ry="8.5" fill="url(#siri-wave-b)" opacity="0.68" transform="rotate(24 32 32)" />
      <ellipse cx="32" cy="32" rx="14" ry="5" fill="#FFFFFF" opacity="0.7" />
      <circle cx="32" cy="32" r="28" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1.5" />
    </svg>
  );
}

