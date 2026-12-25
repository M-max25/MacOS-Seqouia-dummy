import { APP_REGISTRY } from '../data/osData';
import type { AppId, TileMode, WindowBounds, WindowState } from '../types/os';

export const MENU_BAR_HEIGHT = 28;
export const DOCK_SAFE_BOTTOM = 84;

export function createInitialWindows(): Record<AppId, WindowState> {
  const result = {} as Record<AppId, WindowState>;
  for (const app of APP_REGISTRY) {
    result[app.id] = {
      id: app.id,
      title: app.name,
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      zIndex: 20,
      bounds: { ...app.defaultBounds },
      minWidth: app.minWidth,
      minHeight: app.minHeight,
      resizable: app.resizable,
    };
  }
  return result;
}

export function getTopZIndex(windows: Record<AppId, WindowState>): number {
  let maxZ = 20;
  for (const win of Object.values(windows)) {
    if (win.isOpen && win.zIndex > maxZ) {
      maxZ = win.zIndex;
    }
  }
  return maxZ;
}

export function getActiveAppId(windows: Record<AppId, WindowState>): AppId {
  let topApp: AppId = 'finder';
  let maxZ = -1;
  for (const win of Object.values(windows)) {
    if (win.isOpen && !win.isMinimized && win.zIndex > maxZ) {
      maxZ = win.zIndex;
      topApp = win.id;
    }
  }
  return topApp;
}

export function clampWindowBounds(
  bounds: WindowBounds,
  viewportWidth: number,
  viewportHeight: number,
  minWidth: number,
  minHeight: number
): WindowBounds {
  const width = Math.max(minWidth, Math.min(bounds.width, Math.max(minWidth, viewportWidth - 16)));
  const height = Math.max(
    minHeight,
    Math.min(bounds.height, Math.max(minHeight, viewportHeight - MENU_BAR_HEIGHT - 16))
  );
  const maxX = Math.max(8, viewportWidth - 120);
  const minX = Math.min(0, 120 - width);
  const x = Math.max(minX, Math.min(bounds.x, maxX));
  const y = Math.max(MENU_BAR_HEIGHT, Math.min(bounds.y, Math.max(MENU_BAR_HEIGHT, viewportHeight - 60)));
  return { x, y, width, height };
}

export function openOrFocusWindow(
  windows: Record<AppId, WindowState>,
  id: AppId,
  payload?: WindowState['payload']
): Record<AppId, WindowState> {
  const target = windows[id];
  if (!target) return windows;
  const nextZ = getTopZIndex(windows) + 1;

  return {
    ...windows,
    [id]: {
      ...target,
      isOpen: true,
      isMinimized: false,
      zIndex: nextZ,
      payload: payload ? { ...target.payload, ...payload } : target.payload,
    },
  };
}

export function focusWindow(
  windows: Record<AppId, WindowState>,
  id: AppId
): Record<AppId, WindowState> {
  const target = windows[id];
  if (!target || !target.isOpen) return windows;
  const nextZ = getTopZIndex(windows) + 1;
  if (target.zIndex === nextZ - 1 && !target.isMinimized) {
    return windows;
  }
  return {
    ...windows,
    [id]: {
      ...target,
      isMinimized: false,
      zIndex: nextZ,
    },
  };
}

export function closeWindow(
  windows: Record<AppId, WindowState>,
  id: AppId
): Record<AppId, WindowState> {
  const target = windows[id];
  if (!target) return windows;
  return {
    ...windows,
    [id]: {
      ...target,
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
    },
  };
}

export function minimizeWindow(
  windows: Record<AppId, WindowState>,
  id: AppId
): Record<AppId, WindowState> {
  const target = windows[id];
  if (!target || !target.isOpen) return windows;
  return {
    ...windows,
    [id]: {
      ...target,
      isMinimized: true,
    },
  };
}

export function toggleMaximizeWindow(
  windows: Record<AppId, WindowState>,
  id: AppId
): Record<AppId, WindowState> {
  const target = windows[id];
  if (!target || !target.isOpen || !target.resizable) return windows;
  const nextZ = getTopZIndex(windows) + 1;
  return {
    ...windows,
    [id]: {
      ...target,
      isMaximized: !target.isMaximized,
      zIndex: nextZ,
    },
  };
}

export function moveWindow(
  windows: Record<AppId, WindowState>,
  id: AppId,
  x: number,
  y: number,
  viewportWidth: number,
  viewportHeight: number
): Record<AppId, WindowState> {
  const target = windows[id];
  if (!target || target.isMaximized) return windows;
  const clamped = clampWindowBounds(
    { ...target.bounds, x, y },
    viewportWidth,
    viewportHeight,
    target.minWidth,
    target.minHeight
  );
  return {
    ...windows,
    [id]: {
      ...target,
      bounds: clamped,
    },
  };
}

export function resizeWindow(
  windows: Record<AppId, WindowState>,
  id: AppId,
  width: number,
  height: number,
  viewportWidth: number,
  viewportHeight: number
): Record<AppId, WindowState> {
  const target = windows[id];
  if (!target || !target.resizable || target.isMaximized) return windows;
  const clamped = clampWindowBounds(
    { ...target.bounds, width, height },
    viewportWidth,
    viewportHeight,
    target.minWidth,
    target.minHeight
  );
  return {
    ...windows,
    [id]: {
      ...target,
      bounds: clamped,
    },
  };
}

export function snapWindowToSide(
  windows: Record<AppId, WindowState>,
  id: AppId,
  side: 'left' | 'right' | 'top',
  viewportWidth: number,
  viewportHeight: number
): Record<AppId, WindowState> {
  const target = windows[id];
  if (!target || !target.resizable) return windows;
  const nextZ = getTopZIndex(windows) + 1;

  if (side === 'top') {
    return {
      ...windows,
      [id]: {
        ...target,
        isMaximized: true,
        zIndex: nextZ,
      },
    };
  }

  const halfWidth = Math.max(target.minWidth, Math.floor(viewportWidth / 2));
  const fullHeight = Math.max(target.minHeight, viewportHeight - MENU_BAR_HEIGHT - 8);

  return {
    ...windows,
    [id]: {
      ...target,
      isMaximized: false,
      zIndex: nextZ,
      bounds: {
        x: side === 'left' ? 0 : viewportWidth - halfWidth,
        y: MENU_BAR_HEIGHT,
        width: halfWidth,
        height: fullHeight,
      },
    },
  };
}

export function tileWindow(
  windows: Record<AppId, WindowState>,
  id: AppId,
  mode: TileMode,
  viewportWidth: number,
  viewportHeight: number
): Record<AppId, WindowState> {
  const target = windows[id];
  if (!target || !target.resizable) return windows;
  const nextZ = getTopZIndex(windows) + 1;

  if (mode === 'full') {
    return {
      ...windows,
      [id]: {
        ...target,
        isMaximized: true,
        isMinimized: false,
        zIndex: nextZ,
      },
    };
  }

  const usableHeight = Math.max(target.minHeight, viewportHeight - MENU_BAR_HEIGHT - 8);
  const halfWidth = Math.max(target.minWidth, Math.floor(viewportWidth / 2));
  const halfHeight = Math.max(240, Math.floor(usableHeight / 2));

  let bounds: WindowBounds;
  if (mode === 'left') {
    bounds = { x: 0, y: MENU_BAR_HEIGHT, width: halfWidth, height: usableHeight };
  } else if (mode === 'right') {
    bounds = { x: viewportWidth - halfWidth, y: MENU_BAR_HEIGHT, width: halfWidth, height: usableHeight };
  } else if (mode === 'top-half') {
    bounds = { x: 0, y: MENU_BAR_HEIGHT, width: viewportWidth, height: halfHeight };
  } else {
    bounds = {
      x: 0,
      y: MENU_BAR_HEIGHT + Math.max(0, usableHeight - halfHeight),
      width: viewportWidth,
      height: halfHeight,
    };
  }

  return {
    ...windows,
    [id]: {
      ...target,
      isMaximized: false,
      isMinimized: false,
      zIndex: nextZ,
      bounds,
    },
  };
}

export interface GenieTargetMetrics {
  tx: number;
  ty: number;
  tipXPct: number;
  skewDeg: number;
}

export function computeGenieTarget(
  winBounds: WindowBounds,
  dockRect: { left: number; top: number; width: number; height: number } | null,
  viewportWidth: number,
  viewportHeight: number
): GenieTargetMetrics {
  const winCenterX = winBounds.x + winBounds.width / 2;
  const winCenterY = winBounds.y + winBounds.height / 2;
  const targetX = dockRect ? dockRect.left + dockRect.width / 2 : viewportWidth - 72;
  const targetY = dockRect ? dockRect.top + dockRect.height / 2 : viewportHeight - 36;

  const tx = Math.round(targetX - winCenterX);
  const ty = Math.round(targetY - winCenterY);
  const relTipPct =
    winBounds.width > 0 ? ((targetX - winBounds.x) / winBounds.width) * 100 : 50;
  const tipXPct = Math.max(8, Math.min(92, Math.round(relTipPct)));
  const skewDeg = Math.max(-18, Math.min(18, Math.round((tx / Math.max(320, viewportWidth)) * 22)));

  return { tx, ty, tipXPct, skewDeg };
}
