import test from 'node:test';
import assert from 'node:assert/strict';
import { readView, readHall, writeQuery } from '../lib/view.mjs';

const ids = ['systems', 'web', 'workshop', 'odoo'];

test('readView prefers the URL, then the stored choice, then grid', () => {
  assert.equal(readView('?view=museum', null), 'museum');
  assert.equal(readView('?view=grid', 'museum'), 'grid');
  assert.equal(readView('', 'museum'), 'museum');
  assert.equal(readView('?view=nope', 'bad'), 'grid');
  assert.equal(readView('', null), 'grid');
});

test('readHall accepts known halls only', () => {
  assert.equal(readHall('?hall=web', ids), 'web');
  assert.equal(readHall('?hall=x', ids), 'all');
  assert.equal(readHall('', ids), 'all');
  assert.equal(readHall('?view=museum&hall=odoo', ids), 'odoo');
});

test('writeQuery omits defaults', () => {
  assert.equal(writeQuery({ view: 'grid', hall: 'all' }), '');
  assert.equal(writeQuery({ view: 'museum', hall: 'all' }), '?view=museum');
  assert.equal(writeQuery({ view: 'grid', hall: 'web' }), '?hall=web');
  assert.equal(writeQuery({ view: 'museum', hall: 'web' }), '?view=museum&hall=web');
});
