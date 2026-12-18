import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import works from '../content/works.json' with { type: 'json' };
import halls from '../content/halls.json' with { type: 'json' };
import { validateWorks } from '../lib/works-core.mjs';

test('content passes validation and every image exists', () => {
  assert.deepEqual(validateWorks(works, halls, (p) => existsSync('public' + p)), []);
});

test('there are 31 works split 7 / 7 / 14 / 3 across the halls', () => {
  assert.equal(works.length, 31);
  const count = (id) => works.filter((w) => w.hall === id).length;
  assert.deepEqual([count('systems'), count('web'), count('workshop'), count('odoo')], [7, 7, 14, 3]);
});

test('the six home works are featured, in this order', async () => {
  const { featuredOf } = await import('../lib/works-core.mjs');
  assert.deepEqual(featuredOf(works).map((w) => w.slug), ['moc', 'etatwir', 'taif', 'washij', 'mushaf-al-hafiz', 'website-lean']);
});
