import React, { useCallback, useEffect, useRef, useState } from 'react';

interface HelloScreenProps {
  onComplete: () => void;
}

const GREETINGS = [
  'hello',
  'hola',
  'bonjour',
  'ciao',
  'hallo',
  'नमस्ते',
  'こんにちは',
  'welcome',
];

export function HelloScreen({ onComplete }: HelloScreenProps) {
  const [index, setIndex] = useState(0);
  const [exiting, setExiting] = useState(false);
  const finishedRef = useRef(false);
  const exitTimerRef = useRef<number | null>(null);
  const autoExitTimerRef = useRef<number | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const finish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    if (autoExitTimerRef.current !== null) {
      window.clearTimeout(autoExitTimerRef.current);
      autoExitTimerRef.current = null;
    }
    setExiting(true);
    exitTimerRef.current = window.setTimeout(() => {
      onCompleteRef.current();
    }, 420);
  }, []);

  useEffect(() => {
    const stepMs = 1120;
    const interval = window.setInterval(() => {
      setIndex((cur) => {
        if (cur >= GREETINGS.length - 1) {
          window.clearInterval(interval);
          autoExitTimerRef.current = window.setTimeout(() => {
            finish();
          }, 820);
          return cur;
        }
        return cur + 1;
      });
    }, stepMs);

    return () => {
      window.clearInterval(interval);
      if (autoExitTimerRef.current !== null) window.clearTimeout(autoExitTimerRef.current);
      if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current);
    };
  }, [finish]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      e.preventDefault();
      finish();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [finish]);

  const word = GREETINGS[index];
  const isCjkOrDevanagari = word === 'नमस्ते' || word === 'こんにちは';
  const fontFamily = isCjkOrDevanagari
    ? '"Hiragino Kaku Gothic ProN", "Noto Sans Devanagari", "Kohinoor Devanagari", sans-serif'
    : '"Sacramento", "Snell Roundhand", "Zapfino", "Apple Chancery", "Brush Script MT", cursive';
  const fontSize = isCjkOrDevanagari ? 112 : word === 'welcome' ? 168 : 196;

  return (
    <button
      type="button"
      onClick={finish}
      data-testid="hello-screen"
      aria-label="Welcome screen. Click or press any key to continue."
      className={`fixed inset-0 z-[9995] flex flex-col items-center justify-center overflow-hidden select-none cursor-pointer focus-visible:outline-none transition-all duration-500 ${
        exiting ? 'opacity-0 scale-105' : 'opacity-100 scale-100'
      }`}
      style={{
        background:
          'radial-gradient(circle at 12% 10%, #fff7e8 0%, #f9efe1 18%, #cfe9ff 44%, #4f9cf9 72%, #1d4ed8 100%)',
      }}
    >
      {/* Luminous 3D Abstract Fluid-Wave Backdrop (Zero external assets, GPU-composited) */}
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Sunlit warm cream & pale sky glow in upper-left */}
        <div
          className="liquid-orb-sun absolute -top-[18%] -left-[12%] w-[62vw] h-[62vw] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(255,250,235,0.92) 0%, rgba(254,238,210,0.68) 32%, rgba(186,230,253,0.28) 62%, transparent 76%)',
          }}
        />

        {/* Deep cobalt lower-right ambient pocket for contrast */}
        <div
          className="liquid-orb-cool absolute -bottom-[22%] -right-[14%] w-[68vw] h-[68vw] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(14,58,158,0.88) 0%, rgba(30,64,175,0.62) 42%, rgba(6,182,212,0.18) 68%, transparent 80%)',
          }}
        />

        {/* Sculpted Folded Glass Waves SVG */}
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full"
        >
          <defs>
            {/* Deep cobalt folded under-wave */}
            <linearGradient id="lg-wave-cobalt" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0f2b7a" stopOpacity="0.88" />
              <stop offset="38%" stopColor="#1d4ed8" stopOpacity="0.82" />
              <stop offset="72%" stopColor="#0284c7" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.46" />
            </linearGradient>

            {/* Silky translucent sapphire/cyan crest fold */}
            <linearGradient id="lg-wave-sapphire" x1="5%" y1="95%" x2="95%" y2="5%">
              <stop offset="0%" stopColor="#1e3a8a" stopOpacity="0.55" />
              <stop offset="35%" stopColor="#2563eb" stopOpacity="0.62" />
              <stop offset="68%" stopColor="#0ea5e9" stopOpacity="0.58" />
              <stop offset="100%" stopColor="#e0f2fe" stopOpacity="0.52" />
            </linearGradient>

            {/* Upper luminous pearlescent glass ribbon */}
            <linearGradient id="lg-wave-pearl" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#bae6fd" stopOpacity="0.16" />
              <stop offset="40%" stopColor="#7dd3fc" stopOpacity="0.42" />
              <stop offset="72%" stopColor="#e0f2fe" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#fff7ed" stopOpacity="0.46" />
            </linearGradient>

            {/* Specular ridge highlight strokes */}
            <linearGradient id="lg-ridge-bright" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#7dd3fc" stopOpacity="0.08" />
              <stop offset="36%" stopColor="#e0f2fe" stopOpacity="0.88" />
              <stop offset="62%" stopColor="#ffffff" stopOpacity="0.96" />
              <stop offset="86%" stopColor="#fff7ed" stopOpacity="0.62" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.1" />
            </linearGradient>

            <linearGradient id="lg-ridge-cyan" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0284c7" stopOpacity="0.1" />
              <stop offset="48%" stopColor="#67e8f9" stopOpacity="0.82" />
              <stop offset="78%" stopColor="#e0f2fe" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#bae6fd" stopOpacity="0.12" />
            </linearGradient>

            <linearGradient id="lg-lower-fold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.45" />
              <stop offset="50%" stopColor="#1e40af" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#0c2461" stopOpacity="0.92" />
            </linearGradient>

            {/* Static satin-depth blur applied only to non-animated folded under-ribbon */}
            <filter id="lg-satin-blur" x="-10%" y="-10%" width="120%" height="120%">
              <feGaussianBlur stdDeviation="18" />
            </filter>
          </defs>

          {/* Soft satin atmospheric depth fold under the crisp glass ribbons */}
          <path
            d="M -160 880 C 180 560, 480 690, 790 360 C 1030 95, 1280 140, 1600 -120 L 1640 990 L -160 990 Z"
            fill="url(#lg-wave-cobalt)"
            opacity="0.72"
            filter="url(#lg-satin-blur)"
          />

          {/* Back diagonal cobalt sweep */}
          <g className="liquid-wave-slow">
            <path
              d="M -120 960 C 160 660, 460 760, 740 430 C 980 150, 1210 210, 1560 -90 L 1600 980 L -120 980 Z"
              fill="url(#lg-wave-cobalt)"
              fillOpacity="0.82"
            />
          </g>

          {/* Primary silky folded sapphire wave sweeping bottom-left to top-right */}
          <g className="liquid-wave-mid">
            <path
              d="M -140 820 C 180 510, 490 660, 780 340 C 1020 75, 1260 120, 1580 -140 C 1430 190, 1180 360, 900 540 C 610 730, 290 790, -140 980 Z"
              fill="url(#lg-wave-sapphire)"
            />
            <path
              d="M -140 820 C 180 510, 490 660, 780 340 C 1020 75, 1260 120, 1580 -140"
              fill="none"
              stroke="url(#lg-ridge-bright)"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
            <path
              d="M -120 842 C 200 534, 510 682, 800 362 C 1040 96, 1278 142, 1590 -116"
              fill="none"
              stroke="url(#lg-ridge-cyan)"
              strokeWidth="10"
              strokeOpacity="0.34"
              strokeLinecap="round"
            />
          </g>

          {/* Secondary translucent pearlescent fold */}
          <g className="liquid-wave-fast">
            <path
              d="M -100 620 C 210 340, 430 520, 720 260 C 980 25, 1210 90, 1540 -80 C 1350 180, 1080 290, 810 470 C 520 665, 220 675, -100 840 Z"
              fill="url(#lg-wave-pearl)"
            />
            <path
              d="M -100 620 C 210 340, 430 520, 720 260 C 980 25, 1210 90, 1540 -80"
              fill="none"
              stroke="url(#lg-ridge-bright)"
              strokeWidth="2.8"
              strokeOpacity="0.82"
              strokeLinecap="round"
            />
          </g>

          {/* Lower-right sculpted cyan/indigo counterbalance wave */}
          <g className="liquid-wave-slow">
            <path
              d="M 240 980 C 560 720, 820 830, 1100 520 C 1270 330, 1410 350, 1560 210 L 1580 990 Z"
              fill="url(#lg-lower-fold)"
            />
            <path
              d="M 240 980 C 560 720, 820 830, 1100 520 C 1270 330, 1410 350, 1560 210"
              fill="none"
              stroke="url(#lg-ridge-cyan)"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </g>
        </svg>
      </div>

      {/* Subtle glass legibility vignette */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(12,74,110,0.06) 0%, rgba(12,35,94,0.22) 100%)',
        }}
      />

      {/* Centered 3D Liquid-Glass Cursive Typography */}
      <div className="relative z-10 w-full max-w-4xl px-6 sm:px-10 flex flex-col items-center justify-center min-h-[260px]">
        <svg
          key={`${word}-${index}`}
          viewBox="0 0 920 260"
          className="w-full h-auto overflow-visible animate-liquid-word-lifecycle"
          aria-live="polite"
          role="img"
          aria-label={word}
        >
          <defs>
            {/* Translucent refractive glass tubing body gradient */}
            <linearGradient id="lg-glass-body" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.86" />
              <stop offset="32%" stopColor="#e0f2fe" stopOpacity="0.44" />
              <stop offset="68%" stopColor="#bae6fd" stopOpacity="0.36" />
              <stop offset="100%" stopColor="#f0f9ff" stopOpacity="0.82" />
            </linearGradient>

            {/* Outer cool-blue glass refraction edge gradient */}
            <linearGradient id="lg-glass-edge" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.9" />
              <stop offset="48%" stopColor="#38bdf8" stopOpacity="0.68" />
              <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0.52" />
            </linearGradient>

            {/* Animated glossy specular sheen sweeping diagonally across glass */}
            <linearGradient id="lg-sheen-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="42%" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="50%" stopColor="#ffffff" stopOpacity="0.96" />
              <stop offset="58%" stopColor="#e0f2fe" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>

            {/* 3D Blown-Glass Specular Lighting + Refraction Filter Pipeline */}
            <filter
              id="liquid-glass-tube"
              x="-10%"
              y="-18%"
              width="120%"
              height="136%"
              colorInterpolationFilters="sRGB"
            >
              {/* Soft diffused drop shadow floating beneath the glass tubing */}
              <feDropShadow
                dx="0"
                dy="11"
                stdDeviation="8"
                floodColor="#082f49"
                floodOpacity="0.36"
                result="dropShadow"
              />

              {/* Rounded bump profile for specular lighting */}
              <feGaussianBlur in="SourceAlpha" stdDeviation="2.0" result="alphaBlur" />
              <feSpecularLighting
                in="alphaBlur"
                surfaceScale="5.4"
                specularConstant="1.35"
                specularExponent="32"
                lightingColor="#ffffff"
                result="specLight"
              >
                <fePointLight x="180" y="-120" z="260" />
              </feSpecularLighting>
              <feComposite
                in="specLight"
                in2="SourceAlpha"
                operator="in"
                result="specClipped"
              />

              {/* Subtle cool-blue outer glass refraction halo */}
              <feGaussianBlur in="SourceAlpha" stdDeviation="2.8" result="outerBlur" />
              <feFlood floodColor="#38bdf8" floodOpacity="0.5" result="blueFlood" />
              <feComposite
                in="blueFlood"
                in2="outerBlur"
                operator="in"
                result="refractionRim"
              />

              {/* Merge layers cleanly: shadow -> blue refraction -> glass body -> white specular */}
              <feMerge>
                <feMergeNode in="dropShadow" />
                <feMergeNode in="refractionRim" />
                <feMergeNode in="SourceGraphic" />
                <feMergeNode in="specClipped" />
              </feMerge>
            </filter>

            {/* Text clip path for animated diagonal glass sheen sweep */}
            <clipPath id={`lg-text-clip-${index}`}>
              <text
                x="460"
                y="176"
                textAnchor="middle"
                style={{ fontFamily, fontSize: `${fontSize}px`, fontWeight: 400 }}
              >
                {word}
              </text>
            </clipPath>
          </defs>

          {/* Layer 1: Cool-blue outer glass refraction contour drawing in */}
          <text
            x="460"
            y="176"
            textAnchor="middle"
            fill="none"
            stroke="url(#lg-glass-edge)"
            strokeWidth={isCjkOrDevanagari ? '9' : '11'}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-liquid-ink-edge"
            style={{ fontFamily, fontSize: `${fontSize}px`, fontWeight: 400 }}
          >
            {word}
          </text>

          {/* Layer 2: Main 3D blown-glass translucent tubing body with specular lighting filter */}
          <text
            x="460"
            y="176"
            textAnchor="middle"
            fill="url(#lg-glass-body)"
            stroke="#e0f2fe"
            strokeWidth={isCjkOrDevanagari ? '2.8' : '3.6'}
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="url(#liquid-glass-tube)"
            className="animate-liquid-ink-body"
            style={{ fontFamily, fontSize: `${fontSize}px`, fontWeight: 400 }}
          >
            {word}
          </text>

          {/* Layer 3: Crisp top-left white inner rim highlight along every curve */}
          <text
            x="460"
            y="176"
            textAnchor="middle"
            transform="translate(-1.3, -1.6)"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.88"
            strokeWidth={isCjkOrDevanagari ? '1.3' : '1.9'}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-liquid-ink-rim"
            style={{ fontFamily, fontSize: `${fontSize}px`, fontWeight: 400 }}
          >
            {word}
          </text>

          {/* Layer 4: Animated glossy glass sheen sweep clipped inside the lettering */}
          <g clipPath={`url(#lg-text-clip-${index})`} pointerEvents="none">
            <rect
              x="-240"
              y="0"
              width="380"
              height="260"
              transform="skewX(-22)"
              fill="url(#lg-sheen-grad)"
              className="animate-liquid-sheen"
            />
          </g>
        </svg>

        {/* Minimal progress dots indicating multilingual sequence */}
        <div className="flex items-center gap-1.5 mt-7" aria-hidden="true">
          {GREETINGS.map((g, idx) => (
            <span
              key={`${g}-${idx}`}
              className={`h-1 rounded-full transition-all duration-300 ${
                idx === index
                  ? 'w-5 bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]'
                  : idx < index
                  ? 'w-1.5 bg-white/65'
                  : 'w-1.5 bg-white/28'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Subtle Skip Caption */}
      <p className="absolute bottom-9 z-10 text-xs sm:text-sm font-medium text-white/85 tracking-wide drop-shadow-[0_1px_8px_rgba(8,47,73,0.45)]">
        Click or press any key to continue
      </p>
    </button>
  );
}
