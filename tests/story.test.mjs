import test from 'node:test';
import assert from 'node:assert/strict';
import { BEATS } from '../lib/story.mjs';

test('four beats with the spec captions, in order', () => {
  assert.deepEqual(BEATS.map((b) => b.caption), [
    'O — for Omar.',
    '‹ › — code is how I build.',
    '_ — always the next line.',
    'An eye for systems, and for detail.',
  ]);
});

test('each beat adds one part of the mark', () => {
  assert.deepEqual(BEATS.map((b) => b.show), [
    ['o'],
    ['o', 'brackets'],
    ['o', 'brackets', 'cursor'],
    ['o', 'brackets', 'cursor', 'line'],
  ]);
});
