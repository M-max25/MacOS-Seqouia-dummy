import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Maximize2,
  Minus,
  PanelBottom,
  PanelLeft,
  PanelRight,
  PanelTop,
  Plus,
  X,
} from 'lucide-react';
import type { MinimizeEffect, TileMode, WindowState } from '../types/os';
import { computeGenieTarget, type GenieTargetMetrics } from '../utils/windowManager';

interface MacWindowProps {
  win: WindowState;
  isActive: boolean;
  minimizeEffect: MinimizeEffect;
  onFocus: () => void;
  onClose: () => void;
  onMinimize: () => void;
  onMinimizeLanded?: (appId: WindowState['id']) => void;
  onToggleMaximize: () => void;
  onMove: (x: number, y: number) => void;
  onResize: (width: number, height: number) => void;
  onSnapPreview: (side: 'left' | 'right' | 'top' | null) => void;
  onSnapSide: (side: 'left' | 'right' | 'top') => void;
  onTile: (mode: TileMode) => void;
  children: React.ReactNode;
}

type AnimPhase = 'idle' | 'opening' | 'closing' | 'minimizing' | 'restoring';

export function MacWindow({
  win,
  isActive,
  minimizeEffect,
  onFocus,
  onClose,
  onMinimize,
  onMinimizeLanded,
  onToggleMaximize,
  onMove,
  onResize,
  onSnapPreview,
  onSnapSide,
  onTile,
  children,
}: MacWindowProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [tileMenuOpen, setTileMenuOpen] = useState(false);
  const tileHideTimerRef = useRef<number | null>(null);

  const [animPhase, setAnimPhase] = useState<AnimPhase>(
    win.isOpen && !win.isMinimized ? 'opening' : 'idle'
  );
  const [mounted, setMounted] = useState<boolean>(win.isOpen && !win.isMinimized);
  const [genieMetrics, setGenieMetrics] = useState<GenieTargetMetrics | null>(null);
  const [geomTransition, setGeomTransition] = useState(false);

  const animTimerRef = useRef<number | null>(null);
  const geomTimerRef = useRef<number | null>(null);
  const prevOpenRef = useRef(win.isOpen);
  const prevMinimizedRef = useRef(win.isMinimized);
  const prevMaximizedRef = useRef(win.isMaximized);
  const prevBoundsRef = useRef(win.bounds);
  const isDraggingRef = useRef(false);
  const isResizingRef = useRef(false);

  const dragOrigin = useRef<{
    pointerX: number;
    pointerY: number;
    startX: number;
    startY: number;
  } | null>(null);

  const resizeOrigin = useRef<{
    pointerX: number;
    pointerY: number;
    startW: number;
    startH: number;
    direction: 'e' | 's' | 'se';
  } | null>(null);

  const clearAnimTimer = useCallback(() => {
    if (animTimerRef.current !== null) {
      window.clearTimeout(animTimerRef.current);
      animTimerRef.current = null;
    }
  }, []);

  const measureDockTarget = useCallback((): GenieTargetMetrics => {
    const dockEl =
      document.querySelector(`[data-dock-app="${win.id}"]`) ??
      document.querySelector('[data-dock-app="trash"]');
    const rect = dockEl ? dockEl.getBoundingClientRect() : null;
    const activeBounds = win.isMaximized
      ? { x: 0, y: 28, width: window.innerWidth, height: window.innerHeight - 28 }
      : win.bounds;
    return computeGenieTarget(activeBounds, rect, window.innerWidth, window.innerHeight);
  }, [win.bounds, win.id, win.isMaximized]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      clearAnimTimer();
      if (geomTimerRef.current !== null) window.clearTimeout(geomTimerRef.current);
      if (tileHideTimerRef.current !== null) window.clearTimeout(tileHideTimerRef.current);
    };
  }, [clearAnimTimer]);

  // Watch open / close / restore state transitions (handles Dock, Menu Bar, Siri, Mission Control, and Red/Yellow buttons)
  useEffect(() => {
    const wasOpen = prevOpenRef.current;
    const wasMin = prevMinimizedRef.current;
    prevOpenRef.current = win.isOpen;
    prevMinimizedRef.current = win.isMinimized;

    if (!wasOpen && win.isOpen && !win.isMinimized) {
      // Fresh launch
      clearAnimTimer();
      setGenieMetrics(null);
      setMounted(true);
      setAnimPhase('opening');
      animTimerRef.current = window.setTimeout(() => {
        setAnimPhase('idle');
      }, 250);
    } else if (wasOpen && !win.isOpen && mounted) {
      // External close (Menu Bar, Siri, Dock Quit, Mission Control)
      clearAnimTimer();
      setAnimPhase('closing');
      animTimerRef.current = window.setTimeout(() => {
        setAnimPhase('idle');
        setMounted(false);
      }, 180);
    } else if (wasOpen && win.isOpen && wasMin && !win.isMinimized) {
      // Reverse-Genie / Reverse-Scale restore from Dock
      clearAnimTimer();
      setGenieMetrics(measureDockTarget());
      setMounted(true);
      setAnimPhase('restoring');
      const dur = minimizeEffect === 'genie' ? 405 : 265;
      animTimerRef.current = window.setTimeout(() => {
        setAnimPhase('idle');
        setGenieMetrics(null);
      }, dur);
    } else if (win.isOpen && win.isMinimized && mounted && animPhase !== 'minimizing') {
      // External minimize
      clearAnimTimer();
      setAnimPhase('idle');
      setMounted(false);
    }
  }, [animPhase, clearAnimTimer, measureDockTarget, minimizeEffect, mounted, win.isMinimized, win.isOpen]);

  // Smooth programmatic geometry transitions (Maximize / Restore / Tile), disabled during manual drag or resize
  useEffect(() => {
    const maxChanged = prevMaximizedRef.current !== win.isMaximized;
    const boundsChanged =
      prevBoundsRef.current.x !== win.bounds.x ||
      prevBoundsRef.current.y !== win.bounds.y ||
      prevBoundsRef.current.width !== win.bounds.width ||
      prevBoundsRef.current.height !== win.bounds.height;

    prevMaximizedRef.current = win.isMaximized;
    prevBoundsRef.current = win.bounds;

    if (!mounted) return;
    if ((maxChanged || boundsChanged) && !isDraggingRef.current && !isResizingRef.current) {
      if (geomTimerRef.current !== null) window.clearTimeout(geomTimerRef.current);
      setGeomTransition(true);
      geomTimerRef.current = window.setTimeout(() => {
        setGeomTransition(false);
      }, 280);
    }
  }, [mounted, win.bounds, win.isMaximized]);

  const handleCloseClick = () => {
    if (animPhase === 'closing') return;
    clearAnimTimer();
    setTileMenuOpen(false);
    setAnimPhase('closing');
    animTimerRef.current = window.setTimeout(() => {
      setAnimPhase('idle');
      setMounted(false);
      onClose();
    }, 175);
  };

  const handleMinimizeClick = () => {
    if (animPhase === 'minimizing' || animPhase === 'closing') return;
    clearAnimTimer();
    setTileMenuOpen(false);
    const metrics = measureDockTarget();
    setGenieMetrics(metrics);
    setAnimPhase('minimizing');
    const dur = minimizeEffect === 'genie' ? 420 : 280;
    animTimerRef.current = window.setTimeout(() => {
      setAnimPhase('idle');
      setMounted(false);
      setGenieMetrics(null);
      onMinimize();
      onMinimizeLanded?.(win.id);
    }, dur);
  };

  if (!mounted && (!win.isOpen || win.isMinimized)) {
    return null;
  }

  const handleTitlePointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button')) return;
    if (animPhase === 'closing' || animPhase === 'minimizing') return;
    onFocus();
    if (win.isMaximized) return;

    isDraggingRef.current = true;
    setIsDragging(true);
    setGeomTransition(false);

    dragOrigin.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      startX: win.bounds.x,
      startY: win.bounds.y,
    };

    const getSnapSide = (clientX: number, clientY: number): 'left' | 'right' | 'top' | null => {
      if (!win.resizable) return null;
      if (clientY <= 34) return 'top';
      if (clientX <= 16) return 'left';
      if (clientX >= window.innerWidth - 16) return 'right';
      return null;
    };

    const handleMove = (moveEvent: PointerEvent) => {
      if (!dragOrigin.current) return;
      const dx = moveEvent.clientX - dragOrigin.current.pointerX;
      const dy = moveEvent.clientY - dragOrigin.current.pointerY;
      onMove(dragOrigin.current.startX + dx, dragOrigin.current.startY + dy);
      onSnapPreview(getSnapSide(moveEvent.clientX, moveEvent.clientY));
    };

    const handleUp = (upEvent: PointerEvent) => {
      const side = getSnapSide(upEvent.clientX, upEvent.clientY);
      onSnapPreview(null);
      isDraggingRef.current = false;
      setIsDragging(false);
      dragOrigin.current = null;
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      if (side) {
        onSnapSide(side);
      }
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  const handleResizePointerDown = (
    e: React.PointerEvent,
    direction: 'e' | 's' | 'se'
  ) => {
    e.stopPropagation();
    if (animPhase === 'closing' || animPhase === 'minimizing') return;
    onFocus();
    if (!win.resizable || win.isMaximized) return;

    isResizingRef.current = true;
    setIsResizing(true);
    setGeomTransition(false);

    resizeOrigin.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      startW: win.bounds.width,
      startH: win.bounds.height,
      direction,
    };

    const handleMove = (moveEvent: PointerEvent) => {
      if (!resizeOrigin.current) return;
      const dx = moveEvent.clientX - resizeOrigin.current.pointerX;
      const dy = moveEvent.clientY - resizeOrigin.current.pointerY;
      const dir = resizeOrigin.current.direction;
      const nextW =
        dir === 's' ? resizeOrigin.current.startW : resizeOrigin.current.startW + dx;
      const nextH =
        dir === 'e' ? resizeOrigin.current.startH : resizeOrigin.current.startH + dy;
      onResize(nextW, nextH);
    };

    const handleUp = () => {
      resizeOrigin.current = null;
      isResizingRef.current = false;
      setIsResizing(false);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  const genieCssVars = genieMetrics
    ? ({
        '--genie-tx': `${genieMetrics.tx}px`,
        '--genie-ty': `${genieMetrics.ty}px`,
        '--genie-tip-x': `${genieMetrics.tipXPct}%`,
        '--genie-skew': `${genieMetrics.skewDeg}deg`,
      } as React.CSSProperties)
    : undefined;

  const style: React.CSSProperties = win.isMaximized
    ? {
        top: 28,
        left: 0,
        width: '100vw',
        height: 'calc(100vh - 28px)',
        zIndex: win.zIndex,
        ...genieCssVars,
      }
    : {
        top: win.bounds.y,
        left: win.bounds.x,
        width: win.bounds.width,
        height: win.bounds.height,
        zIndex: win.zIndex,
        ...genieCssVars,
      };

  const animClass =
    animPhase === 'opening'
      ? 'animate-mac-window-open'
      : animPhase === 'closing'
      ? 'animate-mac-window-close'
      : animPhase === 'minimizing'
      ? minimizeEffect === 'genie'
        ? 'animate-mac-genie-out'
        : 'animate-mac-scale-out'
      : animPhase === 'restoring'
      ? minimizeEffect === 'genie'
        ? 'animate-mac-genie-in'
        : 'animate-mac-scale-in'
      : '';

  const isDarkSurfaceApp = win.id === 'calculator' || win.id === 'terminal';

  return (
    <section
      aria-label={`${win.title} window`}
      data-testid={`window-${win.id}`}
      data-anim-phase={animPhase}
      data-minimize-effect={minimizeEffect}
      data-minimizing={animPhase === 'minimizing' ? 'true' : 'false'}
      data-closing={animPhase === 'closing' ? 'true' : 'false'}
      onPointerDown={() => {
        if (animPhase !== 'closing' && animPhase !== 'minimizing') onFocus();
      }}
      style={style}
      className={`fixed flex flex-col overflow-hidden ${animClass} ${
        geomTransition && !isDragging && !isResizing
          ? 'mac-window-geom-transition'
          : 'transition-[box-shadow] duration-200'
      } ${win.isMaximized ? 'rounded-none' : 'rounded-xl'} ${
        isDarkSurfaceApp
          ? 'bg-neutral-900/90 text-white border border-white/15'
          : 'bg-white/85 dark:bg-neutral-900/85 text-neutral-900 dark:text-neutral-100 border border-black/15 dark:border-white/15'
      } ${isResizing ? 'ring-1 ring-blue-500/45 border-blue-400/50' : ''} backdrop-blur-2xl ${
        isActive
          ? 'shadow-[0_24px_64px_rgba(0,0,0,0.45)]'
          : 'shadow-[0_10px_28px_rgba(0,0,0,0.22)] opacity-95'
      }`}
    >
      {/* Translucent Title Bar */}
      <div
        onPointerDown={handleTitlePointerDown}
        onDoubleClick={() => {
          if (win.resizable) onToggleMaximize();
        }}
        className={`h-9 px-3.5 flex items-center justify-between shrink-0 select-none cursor-grab active:cursor-grabbing border-b ${
          isDarkSurfaceApp
            ? 'bg-neutral-900/70 border-white/10'
            : 'bg-white/55 dark:bg-neutral-800/60 border-black/10 dark:border-white/10'
        }`}
      >
        {/* Traffic Light Buttons (dim to gray when unfocused, light up on group hover) */}
        <div className="flex items-center gap-2 group">
          <button
            type="button"
            onClick={handleCloseClick}
            aria-label={`Close ${win.title}`}
            className={`w-3 h-3 rounded-full border border-black/15 flex items-center justify-center text-black/75 transition-colors ${
              isActive
                ? 'bg-[#FF5F57]'
                : 'bg-neutral-400/50 dark:bg-neutral-600/60 group-hover:bg-[#FF5F57]'
            }`}
          >
            <X className="w-2 h-2 opacity-0 group-hover:opacity-100 transition-opacity stroke-[3]" />
          </button>
          <button
            type="button"
            onClick={handleMinimizeClick}
            aria-label={`Minimize ${win.title}`}
            className={`w-3 h-3 rounded-full border border-black/15 flex items-center justify-center text-black/75 transition-colors ${
              isActive
                ? 'bg-[#FEBC2E]'
                : 'bg-neutral-400/50 dark:bg-neutral-600/60 group-hover:bg-[#FEBC2E]'
            }`}
          >
            <Minus className="w-2 h-2 opacity-0 group-hover:opacity-100 transition-opacity stroke-[3]" />
          </button>
          <div
            className="relative flex items-center"
            onMouseEnter={() => {
              if (!win.resizable) return;
              if (tileHideTimerRef.current) window.clearTimeout(tileHideTimerRef.current);
              setTileMenuOpen(true);
            }}
            onMouseLeave={() => {
              tileHideTimerRef.current = window.setTimeout(() => setTileMenuOpen(false), 180);
            }}
          >
            <button
              type="button"
              onClick={() => {
                setTileMenuOpen(false);
                onToggleMaximize();
              }}
              disabled={!win.resizable}
              aria-label={`Maximize ${win.title}`}
              className={`w-3 h-3 rounded-full border border-black/15 flex items-center justify-center text-black/75 transition-colors ${
                !win.resizable
                  ? 'bg-neutral-400/40 cursor-default'
                  : isActive
                  ? 'bg-[#28C840]'
                  : 'bg-neutral-400/50 dark:bg-neutral-600/60 group-hover:bg-[#28C840]'
              }`}
            >
              {win.resizable && (
                <Plus className="w-2 h-2 opacity-0 group-hover:opacity-100 transition-opacity stroke-[3]" />
              )}
            </button>

            {win.resizable && tileMenuOpen && (
              <div
                role="menu"
                aria-label="Window tiling options"
                data-testid={`tile-menu-${win.id}`}
                className="fixed sm:absolute top-5 left-0 w-36 p-1 rounded-xl bg-white/92 dark:bg-neutral-900/92 backdrop-blur-2xl border border-black/15 dark:border-white/15 shadow-2xl text-neutral-900 dark:text-neutral-100 z-[8200] animate-mac-popover"
              >
                {(
                  [
                    { mode: 'left', label: 'Left Half', icon: PanelLeft },
                    { mode: 'right', label: 'Right Half', icon: PanelRight },
                    { mode: 'top-half', label: 'Top Half', icon: PanelTop },
                    { mode: 'bottom-half', label: 'Bottom Half', icon: PanelBottom },
                    { mode: 'full', label: 'Fill Screen', icon: Maximize2 },
                  ] as const
                ).map((opt) => {
                  const Icon = opt.icon;
                  return (
                    <button
                      key={opt.mode}
                      type="button"
                      role="menuitem"
                      onClick={(e) => {
                        e.stopPropagation();
                        setTileMenuOpen(false);
                        onTile(opt.mode);
                      }}
                      className="w-full px-2 py-1.5 rounded-md text-left flex items-center gap-2 text-xs hover:bg-blue-500 hover:text-white transition-colors"
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Centered Title */}
        <h2 className="text-[13px] font-semibold tracking-tight truncate px-4 pointer-events-none">
          {win.title}
        </h2>

        <div className="w-12 shrink-0" aria-hidden="true" />
      </div>

      {/* App Content */}
      <div className="flex-1 min-h-0 overflow-hidden relative">{children}</div>

      {/* Directional Edge & Corner Resize Handles */}
      {win.resizable && !win.isMaximized && (
        <>
          <div
            onPointerDown={(e) => handleResizePointerDown(e, 'e')}
            aria-hidden="true"
            data-testid={`resize-e-${win.id}`}
            className="absolute top-2 bottom-3 -right-0.5 w-2 cursor-ew-resize z-20"
          />
          <div
            onPointerDown={(e) => handleResizePointerDown(e, 's')}
            aria-hidden="true"
            data-testid={`resize-s-${win.id}`}
            className="absolute -bottom-0.5 left-2 right-3 h-2 cursor-ns-resize z-20"
          />
          <div
            onPointerDown={(e) => handleResizePointerDown(e, 'se')}
            aria-hidden="true"
            data-testid={`resize-${win.id}`}
            className="absolute bottom-0 right-0 w-4 h-4 cursor-nwse-resize z-30"
          />
        </>
      )}
    </section>
  );
}
