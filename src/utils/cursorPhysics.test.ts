import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeSelectionRect, rectsIntersect } from './cursorPhysics';

test('normalizes marquee rectangles and checks intersection accurately', () => {
  const marquee = normalizeSelectionRect(300, 250, 120, 100);
  assert.deepEqual(marquee, { left: 120, top: 100, width: 180, height: 150 });

  const insideIcon = { left: 150, top: 140, width: 80, height: 80 };
  const outsideIcon = { left: 500, top: 400, width: 80, height: 80 };
  assert.equal(rectsIntersect(marquee, insideIcon), true);
  assert.equal(rectsIntersect(marquee, outsideIcon), false);
});
