import test from 'node:test';
import assert from 'node:assert/strict';
import { corridorLayout, hallAtProgress, POSITION_KEY, savePosition, readPosition, shouldUseAtmosphere } from '../lib/corridor.mjs';

const groups = [
  { hall: { id: 'a' }, works: [{ slug: 'p', frame: 'normal' }, { slug: 'q', frame: 'large' }] },
  { hall: { id: 'b' }, works: [{ slug: 'r', frame: 'normal' }] },
];
const opts = { frameW: 360, largeW: 520, gap: 72, hallGap: 400 };

test('corridorLayout places halls and frames left to right', () => {
  const l = corridorLayout(groups, opts);
  assert.deepEqual(l.items.map((i) => i.x), [400, 832, 1752]);
  assert.deepEqual(l.items.map((i) => i.width), [360, 520, 360]);
  assert.deepEqual(l.halls, [{ id: 'a', x: 400 }, { id: 'b', x: 1752 }]);
  assert.equal(l.length, 2112);
  assert.equal(l.items[2].hallId, 'b');
});

test('hallAtProgress finds the hall under the viewport centre', () => {
  const l = corridorLayout(groups, opts);
  assert.equal(hallAtProgress(l, 0, 1440), 'a');
  assert.equal(hallAtProgress(l, 1, 1440), 'b');
});

const store = (v) => ({ getItem: (k) => (k === POSITION_KEY ? v : null), setItem() {} });

test('readPosition tolerates missing, junk and out-of-range values', () => {
  assert.equal(readPosition(store(null)), null);
  assert.equal(readPosition(store('abc')), null);
  assert.equal(readPosition({ getItem() { throw new Error('denied'); } }), null);
  assert.equal(readPosition(store('7')), 1);
  assert.equal(readPosition(store('-2')), 0);
  assert.equal(readPosition(store('0.4')), 0.4);
});

test('savePosition writes under the key and never throws', () => {
  const saved = {};
  savePosition({ setItem: (k, v) => { saved[k] = v; } }, 0.25);
  assert.equal(saved[POSITION_KEY], '0.25');
  assert.doesNotThrow(() => savePosition({ setItem() { throw new Error('quota'); } }, 0.5));
});

test('shouldUseAtmosphere needs every condition', () => {
  const ok = { reducedMotion: false, viewportW: 1440, webgl: true, saveData: false };
  assert.equal(shouldUseAtmosphere(ok), true);
  assert.equal(shouldUseAtmosphere({ ...ok, reducedMotion: true }), false);
  assert.equal(shouldUseAtmosphere({ ...ok, viewportW: 767 }), false);
  assert.equal(shouldUseAtmosphere({ ...ok, webgl: false }), false);
  assert.equal(shouldUseAtmosphere({ ...ok, saveData: true }), false);
});
