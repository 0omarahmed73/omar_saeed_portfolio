import test from 'node:test';
import assert from 'node:assert/strict';
import { validateWorks, groupByHall, neighbours, plaqueFields, frameImage } from '../lib/works-core.mjs';

const halls = [
  { id: 'a', order: 2, num: 'II', name: 'A', nameAr: '' },
  { id: 'b', order: 1, num: 'I', name: 'B', nameAr: '' },
];
const w = (o) => ({ slug: 'x', hall: 'a', title: 'X', titleAr: '', year: null, client: 'C', medium: ['M'], role: '', summary: 'S', description: 'D', links: {}, frame: 'normal', images: [], ...o });

test('valid works give no errors', () => {
  assert.deepEqual(validateWorks([w()], halls, () => true), []);
});

test('duplicate slug, unknown hall, bad slug and missing image are reported', () => {
  const errs = validateWorks([w(), w(), w({ slug: 'Bad Slug', hall: 'zzz', images: ['/works/x/cover.webp'] })], halls, () => false);
  for (const s of ['duplicate slug "x"', 'unknown hall "zzz"', 'invalid slug "Bad Slug"', 'missing image /works/x/cover.webp']) {
    assert.ok(errs.some((e) => e.includes(s)), s);
  }
});

test('missing title is reported', () => {
  assert.ok(validateWorks([w({ title: '' })], halls, () => true).some((e) => e.includes('title')));
});

test('empty medium is reported', () => {
  assert.ok(validateWorks([w({ medium: [] })], halls, () => true).some((e) => e.includes('medium')));
});

test('groupByHall orders halls by order and keeps file order', () => {
  const g = groupByHall([w({ slug: 'p' }), w({ slug: 'q', hall: 'b' }), w({ slug: 'r' })], halls);
  assert.deepEqual(g.map((x) => x.hall.id), ['b', 'a']);
  assert.deepEqual(g[1].works.map((x) => x.slug), ['p', 'r']);
});

test('neighbours stay within a hall', () => {
  const ws = [w({ slug: 'p' }), w({ slug: 'q', hall: 'b' }), w({ slug: 'r' })];
  assert.equal(neighbours(ws, 'p').prev, null);
  assert.equal(neighbours(ws, 'p').next.slug, 'r');
  assert.equal(neighbours(ws, 'q').next, null);
  assert.equal(neighbours(ws, 'r').prev.slug, 'p');
});

test('plaqueFields hides empty optional fields', () => {
  assert.deepEqual(plaqueFields(w()).map((f) => f.label), ['Client', 'Medium']);
  assert.deepEqual(plaqueFields(w({ year: 2025, role: 'Lead' })).map((f) => f.label), ['Client', 'Year', 'Medium', 'Role']);
  assert.deepEqual(plaqueFields(w({ client: '' })).map((f) => f.label), ['Medium']);
  assert.equal(plaqueFields(w({ medium: ['A', 'B'] })).find((f) => f.label === 'Medium').value, 'A · B');
});

test('frameImage returns null without images and an 800 variant with', () => {
  assert.equal(frameImage(w()), null);
  assert.deepEqual(frameImage(w({ images: ['/works/x/cover.webp'] })), { src: '/works/x/cover.webp', src800: '/works/x/cover-800.webp' });
});
