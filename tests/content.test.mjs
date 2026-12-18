import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import works from '../content/works.json' with { type: 'json' };
import halls from '../content/halls.json' with { type: 'json' };
import { validateWorks } from '../lib/works-core.mjs';

test('content passes validation and every image exists', () => {
  assert.deepEqual(validateWorks(works, halls, (p) => existsSync('public' + p)), []);
});

test('there are 27 works split 8 / 6 / 13 across the halls', () => {
  assert.equal(works.length, 27);
  const count = (id) => works.filter((w) => w.hall === id).length;
  assert.deepEqual([count('systems'), count('web'), count('workshop')], [8, 6, 13]);
});
