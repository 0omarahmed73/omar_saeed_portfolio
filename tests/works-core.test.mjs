import test from 'node:test';
import assert from 'node:assert/strict';
import { validateWorks, groupByHall, neighbours, plaqueFields, frameImage, catalogueNumber, toCard, featuredOf } from '../lib/works-core.mjs';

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

test('catalogueNumber numbers works in file order, two digits, empty for unknown slugs', () => {
  const ws = [{ slug: 'a' }, { slug: 'b' }];
  assert.equal(catalogueNumber(ws, 'a'), '01');
  assert.equal(catalogueNumber(ws, 'b'), '02');
  assert.equal(catalogueNumber(ws, 'zzz'), '');
});

test('toCard flattens a work for the project grid and keeps empty fields empty', () => {
  const w = { slug: 'x', hall: 'web', title: 'X', titleAr: '', year: null, client: '', medium: ['A', 'B'], summary: 'S', frame: 'large', images: ['/works/x/cover.webp'], description: 'long' };
  assert.deepEqual(toCard(w, '03'), { slug: 'x', hall: 'web', featured: false, no: '03', title: 'X', titleAr: '', year: '', client: '', medium: 'A · B', summary: 'S', frame: 'large', image: { src: '/works/x/cover.webp', src800: '/works/x/cover-800.webp' } });
  assert.equal(toCard({ ...w, images: [], year: 2024 }, '01').image, null);
  assert.equal(toCard({ ...w, year: 2024 }, '01').year, '2024');
});

test('featuredOf keeps file order and only works flagged featured', () => {
  const ws = [w({ slug: 'p', featured: true }), w({ slug: 'q' }), w({ slug: 'r', featured: true })];
  assert.deepEqual(featuredOf(ws).map((x) => x.slug), ['p', 'r']);
});

test('a featured flag that is not a boolean is reported', () => {
  assert.ok(validateWorks([w({ featured: 'yes' })], halls, () => true).some((e) => e.includes('featured')));
});

test('toCard carries the hall id and the featured flag', () => {
  const c = toCard(w({ featured: true }), '01');
  assert.equal(c.hall, 'a');
  assert.equal(c.featured, true);
  assert.equal(toCard(w(), '02').featured, false);
});
