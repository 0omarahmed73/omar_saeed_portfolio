import test from 'node:test';
import assert from 'node:assert/strict';
import { POSITION_KEY, savePosition, readPosition, stepTarget } from '../lib/corridor.mjs';

const halls = ['systems', 'web', 'workshop'];
const store = (v) => ({ getItem: (k) => (k === POSITION_KEY ? v : null), setItem() {} });

test('readPosition returns the saved hall and clamped rail progress', () => {
  assert.deepEqual(readPosition(store('{"hall":"web","progress":0.4}'), halls), { hall: 'web', progress: 0.4 });
  assert.deepEqual(readPosition(store('{"hall":"web","progress":7}'), halls), { hall: 'web', progress: 1 });
  assert.deepEqual(readPosition(store('{"hall":"web","progress":-2}'), halls), { hall: 'web', progress: 0 });
  assert.deepEqual(readPosition(store('{"hall":"web"}'), halls), { hall: 'web', progress: 0 });
});

test('readPosition tolerates missing, junk, unknown halls and blocked storage', () => {
  assert.equal(readPosition(store(null), halls), null);
  assert.equal(readPosition(store('abc'), halls), null);
  assert.equal(readPosition(store('0.4'), halls), null);
  assert.equal(readPosition(store('{"hall":"attic","progress":0.2}'), halls), null);
  assert.equal(readPosition({ getItem() { throw new Error('denied'); } }, halls), null);
});

test('savePosition writes under the key and never throws', () => {
  const saved = {};
  savePosition({ setItem: (k, v) => { saved[k] = v; } }, { hall: 'workshop', progress: 0.25 });
  assert.deepEqual(JSON.parse(saved[POSITION_KEY]), { hall: 'workshop', progress: 0.25 });
  assert.doesNotThrow(() => savePosition({ setItem() { throw new Error('quota'); } }, { hall: 'web', progress: 0.5 }));
});

test('stepTarget centres the next or previous frame, one at a time, never skipping', () => {
  // frames centred at 300, 770, 1240 on a 1000px-wide rail that can scroll 0..900
  const frames = [{ left: 130, width: 340 }, { left: 600, width: 340 }, { left: 1070, width: 340 }];
  const rail = { scrollLeft: 0, clientWidth: 1000, scrollWidth: 1900 };
  assert.equal(stepTarget(frames, rail, 1), 270);                      // frame 2 centred: 770 - 500
  assert.equal(stepTarget(frames, { ...rail, scrollLeft: 270 }, 1), 740); // frame 3 centred
  assert.equal(stepTarget(frames, { ...rail, scrollLeft: 740 }, -1), 270);
  assert.equal(stepTarget(frames, { ...rail, scrollLeft: 270 }, -1), 0); // frame 1 cannot centre: clamp to the start
  assert.equal(stepTarget(frames, { ...rail, scrollLeft: 0 }, -1), null); // already at the first
  assert.equal(stepTarget(frames, { ...rail, scrollLeft: 900 }, 1), null); // already at the end
});

test('stepTarget skips a frame that is already almost centred, so every press visibly moves', () => {
  const frames = [{ left: 130, width: 340 }, { left: 600, width: 340 }, { left: 1070, width: 340 }];
  // view centre 720: frame 2 (centre 770) is only 50px off, so Next goes to frame 3
  assert.equal(stepTarget(frames, { scrollLeft: 220, clientWidth: 1000, scrollWidth: 1900 }, 1), 740);
});
