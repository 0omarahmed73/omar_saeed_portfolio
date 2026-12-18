import test from 'node:test';
import assert from 'node:assert/strict';
import { cameraDistance, rectToPlane, scrollVelocity } from '../lib/sky-math.mjs';

test('rectToPlane maps a CSS rect to a centred, y-up plane in pixel units', () => {
  assert.deepEqual(rectToPlane({ left: 0, top: 0, width: 200, height: 100 }, 1000, 800), { x: -400, y: 350, w: 200, h: 100 });
  assert.deepEqual(rectToPlane({ left: 400, top: 350, width: 200, height: 100 }, 1000, 800), { x: 0, y: 0, w: 200, h: 100 });
});

test('cameraDistance puts one world unit on one CSS pixel at z = 0', () => {
  assert.ok(Math.abs(cameraDistance(800, 50) - 400 / Math.tan((25 * Math.PI) / 180)) < 1e-9);
});

test('scrollVelocity scales pixels per frame and clamps to [-1, 1]', () => {
  assert.equal(scrollVelocity(80), 1);
  assert.equal(scrollVelocity(-20), -0.5);
  assert.equal(scrollVelocity(0), 0);
  assert.equal(scrollVelocity(-400), -1);
});
