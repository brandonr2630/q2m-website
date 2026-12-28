'use strict';
// Tests the pure helpers of products-facets.js on the QD bushing rows.
const assert = require('node:assert');
const F = require('./products-facets');
const { NODES } = require('./products-data');

// The pages filter by shaft diameter only; the key columns are used here to test lists that narrow each other
const load = (id) => {
  const n = NODES.find((x) => x.id === id);
  const [bore, ...keys] = n.specs.facets.units === 'inch' ? ['bore', 'keywidth', 'keydepth'] : ['mbore', 'mkey'];
  assert.deepStrictEqual(n.specs.columns.filter((c) => c.filter).map((c) => c.key), [bore]);
  const cols = [bore, ...keys].map((key) => ({ key })).map((c) => ({ key: c.key, options: [...new Set(n.specs.rows.map((r) => r[c.key]))].filter((v) => v !== '—') }));
  return { cols, rows: n.specs.rows.map((r) => cols.map((c) => r[c.key])) };
};
const { cols, rows } = load('qd-sf-bushings');
const E = load('qd-bushings');
const n = (st, set = { cols, rows }) => set.rows.filter((r) => F.matches(r, st, set.cols)).length;
const [bore, kw, kd] = cols;

assert.deepStrictEqual(cols.map((c) => c.key), ['bore', 'keywidth', 'keydepth']);
assert.strictEqual(n({}), 40);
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
assert.strictEqual(F.available(bore, 0, rows, { bore: ['2'] }, cols).length, 40);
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
// Small sizes: 1/2 in is in SH and JA, 2 in is not in SH; keyless bores never show under a keyway
for (const [id, half, two] of [['qd-ja-bushings', 1, 0], ['qd-sh-bushings', 1, 0], ['qd-sds-bushings', 1, 1], ['qd-sd-bushings', 1, 1], ['qd-j-bushings', 0, 1]]) {
  const m = load(id);
  assert.deepStrictEqual([n({ bore: ['1/2'] }, m), n({ bore: ['2'] }, m)], [half, two], id);
}
// Type 2, and the type links: the first size of the type that has a match
{
  const M = load('qd-m-bushings'), P = load('qd-p-bushings');
  assert.deepStrictEqual([n({}, M), n({}, load('qd-n-bushings')), n({}, P)], [40, 30, 35]);
  const sizes = [{ label: 'J', on: true }, { label: 'M', rows: M.rows }, { label: 'P', rows: P.rows }];
  const first = (st) => (F.firstMatch(['M', 'P'], sizes, st, M.cols) || {}).label;
  assert.deepStrictEqual([first({}), first({ bore: ['2'] }), first({ bore: ['7'] }), first({ bore: ['1/2'] })], ['M', 'M', 'P', undefined]);
  assert.strictEqual(F.firstMatch(['J'], sizes, {}, M.cols), undefined);
}
// Units: single choice that drops the other unit's selections; inch and metric rows never mix
{
  const u = { key: 'units', options: ['inch', 'metric'] }, b = { key: 'bore', set: 'inch', options: ['2'] }, m = { key: 'mbore', set: 'metric', options: ['50', '55'] };
  const cs = [u, b, m], rs = [['inch', '2', null], ['metric', null, '50'], ['metric', null, '55']];
  assert.deepStrictEqual(F.choose({ bore: ['2'] }, u, 'metric', cs), { units: ['metric'] });
  assert.deepStrictEqual(F.choose({ mbore: ['50'] }, u, 'metric', cs), { mbore: ['50'], units: ['metric'] });
  assert.deepStrictEqual(F.choose({ units: ['metric'], mbore: ['50'] }, u, 'metric', cs), { mbore: ['50'] });
  assert.strictEqual(rs.filter((r) => F.matches(r, { units: ['metric'] }, cs)).length, 2);
  assert.deepStrictEqual(F.available(b, 1, rs, { units: ['metric'] }, cs), []);
  assert.deepStrictEqual(F.available(m, 2, rs, { bore: ['2'] }, cs), []);
  assert.deepStrictEqual(F.parseQuery('?units=metric&mbore=50', cs), { units: ['metric'], mbore: ['50'] });
}
// Grid of sizes: type is a second single choice, which keeps the bore; Type 2 has no metric series, Type 3 no page
{
  const u = { key: 'units', options: ['inch', 'metric'] }, t = { key: 'type', options: ['1', '2', '3'] };
  const b = { key: 'bore', set: 'inch', options: ['2', '7'] }, m = { key: 'mbore', set: 'metric', options: ['50'] };
  const cs = [u, t, b, m], rs = [['inch', '1', '2', null], ['metric', '1', null, '50'], ['inch', '2', '2', null], ['inch', '2', '7', null]];
  assert.deepStrictEqual(F.choose({ bore: ['2'] }, t, '1', cs), { bore: ['2'], type: ['1'] });
  assert.deepStrictEqual(F.choose({ bore: ['2'], type: ['1'] }, u, 'metric', cs), { type: ['1'], units: ['metric'] });
  assert.deepStrictEqual(F.reachable(t, rs, {}, cs), ['1', '2']);
  assert.deepStrictEqual(F.reachable(t, rs, { bore: ['7'] }, cs), ['2']);
  assert.deepStrictEqual(F.reachable(t, rs, { units: ['metric'] }, cs), ['1']);
  assert.deepStrictEqual(F.reachable(u, rs, { type: ['2'] }, cs), ['inch']);
  assert.deepStrictEqual(F.reachable(u, rs, { bore: ['2'] }, cs), ['inch', 'metric']);   // Metric drops the inch bore
  assert.deepStrictEqual(F.reachable(u, rs, { units: ['metric'], type: ['2'] }, cs), ['inch', 'metric']);
}
// Product list: the hubs have no bore and no metric size, so choosing them drops the other selections; bores then hide the hubs
{
  const k = { key: 'kind', options: ['qd', 'taper', 'hubs'] }, u = { key: 'units', options: ['inch', 'metric'] }, t = { key: 'type', options: ['1', '2'] };
  const b = { key: 'bore', set: 'inch', options: ['2'] }, m = { key: 'mbore', set: 'metric', options: ['50'] };
  const cs = [k, u, t, b, m], rs = [['qd', 'inch', '1', '2', null], ['qd', 'metric', '1', null, '50'], ['qd', 'inch', '2', '2', null], ['hubs', 'inch', '1', null, null]];
  assert.deepStrictEqual(F.reachable(k, rs, {}, cs), ['qd', 'hubs']);
  assert.deepStrictEqual(F.choose({ units: ['metric'], type: ['2'], bore: ['2'] }, k, 'hubs', cs), { kind: ['hubs'] });
  assert.deepStrictEqual(F.choose({ kind: ['hubs'] }, k, 'hubs', cs), {});
  assert.deepStrictEqual(F.choose({ kind: ['hubs'], type: ['1'] }, k, 'qd', cs), { kind: ['qd'], type: ['1'] });
  assert.deepStrictEqual(F.reachable(k, rs, { units: ['metric'], mbore: ['50'] }, cs), ['qd', 'hubs']);
  assert.deepStrictEqual([F.reachable(u, rs, { kind: ['hubs'] }, cs), F.reachable(t, rs, { kind: ['hubs'] }, cs)], [['inch'], ['1']]);
  assert.deepStrictEqual(F.available(b, 3, rs, { kind: ['hubs'] }, cs), []);
  assert.strictEqual(rs.filter((r) => F.matches(r, { bore: ['2'] }, cs)).some((r) => r[0] === 'hubs'), false);
  assert.deepStrictEqual(F.parseQuery('?kind=hubs', cs), { kind: ['hubs'] });
}
// Size pages: inch is the default series, so it is neither counted nor written to the address
assert.deepStrictEqual(F.slim({ units: ['inch'], bore: ['2'] }), { bore: ['2'] });
assert.deepStrictEqual(F.slim({ units: ['metric'], mbore: ['50'] }), { units: ['metric'], mbore: ['50'] });
console.log('products-facets: all tests passed');
