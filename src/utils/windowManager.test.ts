import test from 'node:test';
import assert from 'node:assert/strict';
import {
  closeWindow,
  computeGenieTarget,
  createInitialWindows,
  focusWindow,
  getActiveAppId,
  minimizeWindow,
  moveWindow,
  openOrFocusWindow,
  resizeWindow,
  snapWindowToSide,
  tileWindow,
  toggleMaximizeWindow,
} from './windowManager';

test('opens, focuses, minimizes, maximizes, and closes windows cleanly', () => {
  let state = createInitialWindows();
  assert.equal(getActiveAppId(state), 'finder');

  state = openOrFocusWindow(state, 'notes');
  assert.equal(state.notes.isOpen, true);
  assert.equal(getActiveAppId(state), 'notes');

  state = openOrFocusWindow(state, 'terminal');
  assert.equal(getActiveAppId(state), 'terminal');
  assert.ok(state.terminal.zIndex > state.notes.zIndex);

  state = focusWindow(state, 'notes');
  assert.equal(getActiveAppId(state), 'notes');

  state = minimizeWindow(state, 'notes');
  assert.equal(state.notes.isMinimized, true);
  assert.equal(getActiveAppId(state), 'terminal');

  state = toggleMaximizeWindow(state, 'terminal');
  assert.equal(state.terminal.isMaximized, true);

  state = closeWindow(state, 'terminal');
  assert.equal(state.terminal.isOpen, false);
});

test('clamps move, resize, and snaps windows to left/right half tiles', () => {
  let state = createInitialWindows();
  state = openOrFocusWindow(state, 'finder');
  state = moveWindow(state, 'finder', 100, 5, 1440, 900);
  assert.ok(state.finder.bounds.y >= 28);

  state = resizeWindow(state, 'finder', 100, 100, 1440, 900);
  assert.equal(state.finder.bounds.width, state.finder.minWidth);
  assert.equal(state.finder.bounds.height, state.finder.minHeight);

  state = snapWindowToSide(state, 'finder', 'left', 1440, 900);
  assert.equal(state.finder.bounds.x, 0);
  assert.equal(state.finder.bounds.width, 720);

  state = snapWindowToSide(state, 'finder', 'right', 1440, 900);
  assert.equal(state.finder.bounds.x, 720);
  assert.equal(state.finder.bounds.width, 720);

  state = snapWindowToSide(state, 'finder', 'top', 1440, 900);
  assert.equal(state.finder.isMaximized, true);

  state = tileWindow(state, 'finder', 'top-half', 1440, 900);
  assert.equal(state.finder.isMaximized, false);
  assert.equal(state.finder.bounds.y, 28);
  assert.equal(state.finder.bounds.width, 1440);

  state = tileWindow(state, 'finder', 'bottom-half', 1440, 900);
  assert.ok(state.finder.bounds.y > 400);
  assert.equal(state.finder.bounds.width, 1440);

  state = tileWindow(state, 'finder', 'full', 1440, 900);
  assert.equal(state.finder.isMaximized, true);
});

test('computes accurate Genie funnel vector and clamps tip/skew safely', () => {
  const m = computeGenieTarget(
    { x: 100, y: 80, width: 600, height: 400 },
    { left: 676, top: 820, width: 48, height: 48 },
    1440,
    900
  );
  assert.equal(m.tx, 300);
  assert.equal(m.ty, 564);
  assert.equal(m.tipXPct, 92); // clamped cleanly when dock icon sits past right edge
  assert.ok(m.skewDeg > 0 && m.skewDeg <= 18);

  const fallback = computeGenieTarget(
    { x: 300, y: 120, width: 500, height: 360 },
    null,
    1440,
    900
  );
  assert.ok(fallback.ty > 400);
  assert.ok(fallback.tipXPct >= 8 && fallback.tipXPct <= 92);
});


