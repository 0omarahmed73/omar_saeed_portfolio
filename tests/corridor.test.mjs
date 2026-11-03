import test from 'node:test';
import assert from 'node:assert/strict';
import { POSITION_KEY, savePosition, readPosition } from '../lib/corridor.mjs';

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
