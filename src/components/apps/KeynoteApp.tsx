import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Copy,
  PanelRight,
  Play,
  Plus,
  Square,
  Trash2,
  X,
} from 'lucide-react';

type SlideThemeId = 'classic' | 'midnight' | 'slate';
type TransitionId = 'dissolve' | 'push' | 'zoom';

interface SlideBadge {
  id: string;
  label: string;
  shape: 'pill' | 'circle' | 'rect';
  color: string;
}

interface SlideItem {
  id: string;
  title: string;
  subtitle: string;
  body: string;
  theme: SlideThemeId;
  transition: TransitionId;
  badges: SlideBadge[];
}

const SLIDE_THEMES: Record<
  SlideThemeId,
  { name: string; bgClass: string; textClass: string; subClass: string }
> = {
  classic: {
    name: 'Classic White',
    bgClass: 'bg-white',
    textClass: 'text-neutral-900',
    subClass: 'text-neutral-500',
  },
  midnight: {
    name: 'Midnight Gradient',
    bgClass: 'bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-900',
    textClass: 'text-white',
    subClass: 'text-sky-200/85',
  },
  slate: {
    name: 'Editorial Slate',
    bgClass: 'bg-gradient-to-br from-zinc-800 via-slate-800 to-neutral-900',
    textClass: 'text-neutral-50',
    subClass: 'text-neutral-300',
  },
};

const INITIAL_SLIDES: SlideItem[] = [
  {
    id: 'slide-1',
    title: 'macOS Sequoia Workspace',
    subtitle: 'Product Design Keynote · 2026',
    body: 'A refined desktop suite bringing together spring motion, window tiling, and the Apple iWork creative tools.',
    theme: 'midnight',
    transition: 'zoom',
    badges: [
      { id: 'b-1', label: 'Keynote Edition', shape: 'pill', color: '#38BDF8' },
    ],
  },
  {
    id: 'slide-2',
    title: 'Crafted for Velocity',
    subtitle: 'Unified Toolbar & Fluid Physics',
    body: '• Cosine-magnified Dock with launch bounce\n• Genie minimize & Sequoia edge tiling\n• Zero-lag Mission Control window overview',
    theme: 'classic',
    transition: 'dissolve',
    badges: [
      { id: 'b-2', label: '60 fps', shape: 'rect', color: '#16A34A' },
    ],
  },
  {
    id: 'slide-3',
    title: 'One Connected Suite',
    subtitle: 'Pages · Numbers · Keynote',
    body: 'Write structured documents, model live spreadsheets with dynamic charts, and present interactive decks from a single glassmorphic desktop.',
    theme: 'slate',
    transition: 'push',
    badges: [],
  },
];

export function KeynoteApp() {
  const [slides, setSlides] = useState<SlideItem[]>(INITIAL_SLIDES);
  const [activeIndex, setActiveIndex] = useState(0);
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);

  const activeSlide = slides[activeIndex] ?? slides[0];
  const themeStyle = SLIDE_THEMES[activeSlide.theme];

  useEffect(() => {
    if (!isPlaying) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsPlaying(false);
      } else if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        setActiveIndex((i) => Math.min(slides.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setActiveIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isPlaying, slides.length]);

  const updateActiveSlide = (patch: Partial<SlideItem>) => {
    setSlides((prev) =>
      prev.map((slide, idx) => (idx === activeIndex ? { ...slide, ...patch } : slide))
    );
  };

  const handleAddSlide = () => {
    const newSlide: SlideItem = {
      id: `slide-${Date.now()}`,
      title: 'New Slide Title',
      subtitle: 'Subtitle goes here',
      body: 'Click to edit your talking points and visual callouts.',
      theme: activeSlide.theme,
      transition: 'dissolve',
      badges: [],
    };
    const next = [...slides];
    next.splice(activeIndex + 1, 0, newSlide);
    setSlides(next);
    setActiveIndex(activeIndex + 1);
  };

  const handleDuplicateSlide = () => {
    const copy: SlideItem = {
      ...activeSlide,
      id: `slide-${Date.now()}`,
      badges: activeSlide.badges.map((b) => ({ ...b, id: `${b.id}-${Date.now()}` })),
    };
    const next = [...slides];
    next.splice(activeIndex + 1, 0, copy);
    setSlides(next);
    setActiveIndex(activeIndex + 1);
  };

  const handleDeleteSlide = (idx: number) => {
    if (slides.length <= 1) return;
    const next = slides.filter((_, i) => i !== idx);
    setSlides(next);
    setActiveIndex((cur) => Math.min(cur, next.length - 1));
  };

  const handleMoveSlide = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= slides.length) return;
    const next = [...slides];
    const [item] = next.splice(idx, 1);
    next.splice(target, 0, item);
    setSlides(next);
    setActiveIndex(target);
  };

  const handleInsertBadge = (shape: SlideBadge['shape']) => {
    const colorMap = {
      pill: '#0EA5E9',
      circle: '#8B5CF6',
      rect: '#F59E0B',
    };
    const labelMap = {
      pill: 'Highlight',
      circle: 'New',
      rect: 'Key Metric',
    };
    updateActiveSlide({
      badges: [
        ...activeSlide.badges,
        {
          id: `badge-${Date.now()}`,
          label: labelMap[shape],
          shape,
          color: colorMap[shape],
        },
      ],
    });
  };

  const transitionAnimClass =
    activeSlide.transition === 'push'
      ? 'animate-keynote-push'
      : activeSlide.transition === 'zoom'
      ? 'animate-keynote-zoom'
      : 'animate-keynote-dissolve';

  const renderBadge = (badge: SlideBadge) => {
    const shapeClass =
      badge.shape === 'circle'
        ? 'rounded-full w-14 h-14 flex items-center justify-center text-center'
        : badge.shape === 'rect'
        ? 'rounded-md px-3 py-1'
        : 'rounded-full px-3.5 py-1';
    return (
      <span
        key={badge.id}
        style={{ backgroundColor: badge.color }}
        className={`${shapeClass} text-white text-xs font-semibold shadow-sm inline-flex items-center shrink-0`}
      >
        {badge.label}
      </span>
    );
  };

  return (
    <div
      data-testid="keynote-app"
      className="relative flex flex-col h-full bg-neutral-100/90 dark:bg-neutral-900/90 text-neutral-900 dark:text-neutral-100"
    >
      {/* Unified iWork Toolbar */}
      <div className="h-11 px-3 border-b border-black/10 dark:border-white/10 bg-white/75 dark:bg-neutral-800/65 backdrop-blur-xl flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleAddSlide}
            className="px-2.5 py-1 rounded-md text-xs font-medium bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15 flex items-center gap-1 transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Slide</span>
          </button>
          <button
            type="button"
            onClick={handleDuplicateSlide}
            aria-label="Duplicate Slide"
            className="px-2 py-1 rounded-md text-xs font-medium hover:bg-black/5 dark:hover:bg-white/10 flex items-center gap-1 transition-colors whitespace-nowrap"
          >
            <Copy className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Duplicate</span>
          </button>
          <button
            type="button"
            onClick={() => handleInsertBadge('rect')}
            className="px-2 py-1 rounded-md text-xs font-medium hover:bg-black/5 dark:hover:bg-white/10 flex items-center gap-1 transition-colors whitespace-nowrap"
          >
            <Square className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Shape</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPlaying(true)}
            className="px-3 py-1 rounded-md text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-1.5 shadow-sm transition-colors whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Play</span>
          </button>
          <button
            type="button"
            aria-label="Toggle Format and Animate Inspector"
            aria-pressed={inspectorOpen}
            onClick={() => setInspectorOpen((v) => !v)}
            className={`px-2 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              inspectorOpen
                ? 'bg-blue-500/15 text-blue-600 dark:text-blue-400'
                : 'hover:bg-black/5 dark:hover:bg-white/10'
            }`}
          >
            <PanelRight className="w-3.5 h-3.5" />
            <span>Format</span>
          </button>
        </div>
      </div>

      {/* Three-Pane Workspace */}
      <div className="flex-1 flex min-h-0">
        {/* Left Slide Navigator */}
        <aside
          aria-label="Slide Navigator"
          className="w-40 shrink-0 border-r border-black/10 dark:border-white/10 bg-neutral-50/90 dark:bg-neutral-900/75 p-2.5 overflow-y-auto mac-scroll space-y-2.5"
        >
          {slides.map((slide, idx) => {
            const active = idx === activeIndex;
            const st = SLIDE_THEMES[slide.theme];
            return (
              <div key={slide.id} className="group flex items-start gap-1.5">
                <span className="text-[11px] font-medium text-neutral-400 w-3.5 pt-1 tabular-nums text-right shrink-0">
                  {idx + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <button
                    type="button"
                    aria-label={`Slide ${idx + 1}: ${slide.title}`}
                    onClick={() => setActiveIndex(idx)}
                    className={`w-full aspect-video rounded-md overflow-hidden p-2 text-left border transition-all ${st.bgClass} ${
                      active
                        ? 'border-blue-500 ring-2 ring-blue-500/40'
                        : 'border-black/15 dark:border-white/15 opacity-85 hover:opacity-100'
                    }`}
                  >
                    <div className={`text-[8px] font-bold truncate ${st.textClass}`}>
                      {slide.title || 'Untitled'}
                    </div>
                    <div className={`text-[6px] truncate mt-0.5 ${st.subClass}`}>
                      {slide.subtitle}
                    </div>
                  </button>
                  <div className="flex items-center justify-end gap-0.5 mt-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                    <button
                      type="button"
                      aria-label={`Move slide ${idx + 1} up`}
                      disabled={idx === 0}
                      onClick={() => handleMoveSlide(idx, -1)}
                      className="p-0.5 rounded hover:bg-black/10 dark:hover:bg-white/10 disabled:opacity-30"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Move slide ${idx + 1} down`}
                      disabled={idx === slides.length - 1}
                      onClick={() => handleMoveSlide(idx, 1)}
                      className="p-0.5 rounded hover:bg-black/10 dark:hover:bg-white/10 disabled:opacity-30"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete slide ${idx + 1}`}
                      disabled={slides.length <= 1}
                      onClick={() => handleDeleteSlide(idx)}
                      className="p-0.5 rounded hover:bg-rose-500/20 text-rose-500 disabled:opacity-30"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </aside>

        {/* Center 16:9 Slide Canvas */}
        <main className="flex-1 min-w-0 bg-neutral-200/80 dark:bg-neutral-950/70 p-6 flex items-center justify-center overflow-auto">
          <div
            data-testid="keynote-canvas"
            className={`w-full max-w-[660px] aspect-video rounded-xl shadow-[0_18px_48px_rgba(0,0,0,0.22)] border border-black/10 dark:border-white/10 p-8 sm:p-10 flex flex-col justify-between transition-colors ${themeStyle.bgClass}`}
          >
            <div className="flex items-center gap-2 flex-wrap min-h-[28px]">
              {activeSlide.badges.map((badge) => (
                <button
                  key={badge.id}
                  type="button"
                  title="Click to remove badge"
                  onClick={() =>
                    updateActiveSlide({
                      badges: activeSlide.badges.filter((b) => b.id !== badge.id),
                    })
                  }
                  className="hover:opacity-80 transition-opacity"
                >
                  {renderBadge(badge)}
                </button>
              ))}
            </div>

            <div className="space-y-2.5 my-auto">
              <label htmlFor="keynote-slide-title" className="sr-only">
                Slide Title
              </label>
              <input
                id="keynote-slide-title"
                type="text"
                value={activeSlide.title}
                onChange={(e) => updateActiveSlide({ title: e.target.value })}
                placeholder="Double-click to edit title"
                className={`w-full bg-transparent text-2xl sm:text-3xl font-bold tracking-tight focus:outline-none focus:ring-1 focus:ring-blue-400/60 rounded px-1 -mx-1 ${themeStyle.textClass}`}
              />
              <label htmlFor="keynote-slide-subtitle" className="sr-only">
                Slide Subtitle
              </label>
              <input
                id="keynote-slide-subtitle"
                type="text"
                value={activeSlide.subtitle}
                onChange={(e) => updateActiveSlide({ subtitle: e.target.value })}
                placeholder="Subtitle"
                className={`w-full bg-transparent text-sm sm:text-base font-medium focus:outline-none focus:ring-1 focus:ring-blue-400/60 rounded px-1 -mx-1 ${themeStyle.subClass}`}
              />
              <label htmlFor="keynote-slide-body" className="sr-only">
                Slide Body
              </label>
              <textarea
                id="keynote-slide-body"
                rows={4}
                value={activeSlide.body}
                onChange={(e) => updateActiveSlide({ body: e.target.value })}
                placeholder="Slide content..."
                className={`w-full bg-transparent text-xs sm:text-sm leading-relaxed resize-none focus:outline-none focus:ring-1 focus:ring-blue-400/60 rounded px-1 -mx-1 pt-2 ${themeStyle.textClass} opacity-90`}
              />
            </div>

            <div className={`text-[11px] tabular-nums flex justify-between opacity-55 ${themeStyle.textClass}`}>
              <span>Keynote Presentation</span>
              <span>
                {activeIndex + 1} / {slides.length}
              </span>
            </div>
          </div>
        </main>

        {/* Right Format & Animate Inspector */}
        {inspectorOpen && (
          <aside
            aria-label="Keynote Format and Animate Inspector"
            className="w-56 shrink-0 border-l border-black/10 dark:border-white/10 bg-neutral-50/95 dark:bg-neutral-900/90 p-3.5 overflow-y-auto mac-scroll space-y-4 text-xs"
          >
            <div className="pb-2 border-b border-black/10 dark:border-white/10 font-semibold text-[13px]">
              Format & Animate
            </div>

            <div className="space-y-1.5">
              <div className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                Slide Theme
              </div>
              <div className="space-y-1.5">
                {(Object.keys(SLIDE_THEMES) as SlideThemeId[]).map((tid) => (
                  <button
                    key={tid}
                    type="button"
                    onClick={() => updateActiveSlide({ theme: tid })}
                    className={`w-full p-2 rounded-lg border text-left flex items-center gap-2 transition-colors ${
                      activeSlide.theme === tid
                        ? 'border-blue-500 bg-blue-500/10 font-semibold'
                        : 'border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/10'
                    }`}
                  >
                    <span
                      className={`w-5 h-3.5 rounded-sm border border-black/15 shrink-0 ${SLIDE_THEMES[tid].bgClass}`}
                    />
                    <span className="truncate">{SLIDE_THEMES[tid].name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                Slide Transition
              </div>
              <div className="grid grid-cols-3 gap-1 p-0.5 rounded-lg bg-black/5 dark:bg-white/10">
                {(
                  [
                    { id: 'dissolve', label: 'Dissolve' },
                    { id: 'push', label: 'Push' },
                    { id: 'zoom', label: 'Zoom' },
                  ] as const
                ).map((tr) => (
                  <button
                    key={tr.id}
                    type="button"
                    onClick={() => updateActiveSlide({ transition: tr.id })}
                    className={`h-7 rounded-md text-[11px] font-medium transition-colors ${
                      activeSlide.transition === tr.id
                        ? 'bg-white dark:bg-neutral-700 shadow-sm text-blue-600 dark:text-blue-400'
                        : 'hover:bg-black/5 dark:hover:bg-white/10'
                    }`}
                  >
                    {tr.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                Insert Shape / Badge
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => handleInsertBadge('pill')}
                  className="h-8 rounded-md bg-white dark:bg-neutral-800 border border-black/10 dark:border-white/15 hover:bg-black/5 text-[11px] font-medium"
                >
                  Pill
                </button>
                <button
                  type="button"
                  onClick={() => handleInsertBadge('rect')}
                  className="h-8 rounded-md bg-white dark:bg-neutral-800 border border-black/10 dark:border-white/15 hover:bg-black/5 text-[11px] font-medium"
                >
                  Badge
                </button>
                <button
                  type="button"
                  onClick={() => handleInsertBadge('circle')}
                  className="h-8 rounded-md bg-white dark:bg-neutral-800 border border-black/10 dark:border-white/15 hover:bg-black/5 text-[11px] font-medium"
                >
                  Circle
                </button>
              </div>
            </div>
          </aside>
        )}
      </div>

      {/* Full-Window Presentation Play Mode */}
      {isPlaying && (
        <div
          role="dialog"
          aria-label="Keynote Play Mode"
          data-testid="keynote-play-mode"
          className={`fixed inset-0 z-[9500] flex flex-col justify-between p-12 sm:p-16 ${themeStyle.bgClass}`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {activeSlide.badges.map(renderBadge)}
            </div>
            <button
              type="button"
              aria-label="Exit Play Mode"
              onClick={() => setIsPlaying(false)}
              className="px-3 py-1.5 rounded-full bg-black/30 hover:bg-black/45 text-white text-xs font-medium flex items-center gap-1.5 backdrop-blur-md transition-colors"
            >
              <X className="w-3.5 h-3.5" />
              <span>Esc to Exit</span>
            </button>
          </div>

          <div
            key={activeSlide.id}
            className={`max-w-4xl mx-auto w-full text-center space-y-5 ${transitionAnimClass}`}
          >
            <h1 className={`text-4xl sm:text-5xl font-bold tracking-tight ${themeStyle.textClass}`}>
              {activeSlide.title}
            </h1>
            <p className={`text-xl font-medium ${themeStyle.subClass}`}>
              {activeSlide.subtitle}
            </p>
            <p className={`text-base sm:text-lg leading-relaxed whitespace-pre-line max-w-2xl mx-auto ${themeStyle.textClass} opacity-90`}>
              {activeSlide.body}
            </p>
          </div>

          <div className="flex items-center justify-center gap-4">
            <button
              type="button"
              aria-label="Previous slide"
              disabled={activeIndex === 0}
              onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
              className="w-9 h-9 rounded-full bg-black/25 hover:bg-black/40 text-white disabled:opacity-30 flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className={`text-xs font-medium tabular-nums ${themeStyle.subClass}`}>
              {activeIndex + 1} / {slides.length}
            </span>
            <button
              type="button"
              aria-label="Next slide"
              disabled={activeIndex === slides.length - 1}
              onClick={() => setActiveIndex((i) => Math.min(slides.length - 1, i + 1))}
              className="w-9 h-9 rounded-full bg-black/25 hover:bg-black/40 text-white disabled:opacity-30 flex items-center justify-center transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
