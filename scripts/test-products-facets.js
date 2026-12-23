'use strict';
// Tests the pure helpers of products-facets.js on the QD bushing rows.
const assert = require('node:assert');
const F = require('./products-facets');
const { NODES } = require('./products-data');

const load = (id) => {
  const n = NODES.find((x) => x.id === id);
  const cols = n.specs.columns.filter((c) => c.filter === 'list').map((c) => ({ key: c.key, options: [...new Set(n.specs.rows.map((r) => r[c.key]))].filter((v) => v !== '—') }));
  return { cols, rows: n.specs.rows.map((r) => cols.map((c) => r[c.key])) };
};
const { cols, rows } = load('qd-sf-bushings');
const E = load('qd-bushings');
const n = (st, set = { cols, rows }) => set.rows.filter((r) => F.matches(r, st, set.cols)).length;
const [bore, kw, kd] = cols;

assert.deepStrictEqual(cols.map((c) => c.key), ['bore', 'keywidth', 'keydepth']);
assert.strictEqual(n({}), 31);
// values in one list add up, lists narrow each other
let st = F.toggle(F.toggle({}, bore, '2-1/16'), bore, '2');
assert.deepStrictEqual(st, { bore: ['2', '2-1/16'] });
assert.strictEqual(n(st), 2);
assert.strictEqual(n({ keywidth: ['1/2'] }), 8);
assert.strictEqual(n({ keywidth: ['5/8'], keydepth: ['1/16 †'] }), 4);
assert.deepStrictEqual(F.toggle({ bore: ['2'] }, bore, '2'), {});
// only values that still apply; the list itself does not narrow its own values
assert.deepStrictEqual(F.available(kd, 2, rows, { keywidth: ['5/8'] }, cols), ['3/16 †', '1/16 †']);
assert.deepStrictEqual(F.available(kw, 1, rows, { bore: ['2'] }, cols), ['1/2']);
assert.strictEqual(F.available(bore, 0, rows, { bore: ['2'] }, cols).length, 31);
// URL round trip; other parameters kept, unknown keys and values dropped
const q = F.withState('?utm_source=x&bore=1', { bore: ['2', '2-1/16'], keydepth: ['1/16 †'] }, cols);
assert.strictEqual(q, '?utm_source=x&bore=2,2-1%2F16&keydepth=1%2F16%20%E2%80%A0');
assert.deepStrictEqual(F.parseQuery(q, cols), { bore: ['2', '2-1/16'], keydepth: ['1/16 †'] });
assert.deepStrictEqual(F.parseQuery('?bore=2%2C2-1%2F16', cols), { bore: ['2', '2-1/16'] });
assert.deepStrictEqual(F.parseQuery('?bore=9&x=1&keywidth=%E0%A4%A', cols), {});
// the sibling type: 3-1/2 in is Type E only, 2 in is both
assert.strictEqual(n({ bore: ['3-1/2'] }, E), 1);
assert.strictEqual(n({ bore: ['3-1/2'] }), 0);
assert.strictEqual(n({ bore: ['2'] }, E), 1);
// Type F: the keyless 4 in bore shows under its shaft diameter and never under a keyway
const FF = load('qd-f-bushings');
assert.strictEqual(n({}, FF), 43);
assert.strictEqual(n({ bore: ['4'] }, FF), 1);
assert.deepStrictEqual(F.available(FF.cols[1], 1, FF.rows, { bore: ['4'] }, FF.cols), []);
assert.strictEqual(n({ keywidth: ['7/8'] }, FF), 7);
console.log('products-facets: all tests passed');
