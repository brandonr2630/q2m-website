'use strict';
// UCT bearings: figures of products-data/uct/uct.json against the take-up frames, and the shared filter without a travel list.
const assert = require('node:assert');
const F = require('./products-takeup-filter');
const { UCT_NODES } = require('./products-uct');
const { TAKEUP_NODES } = require('./products-takeup');

const { series } = UCT_NODES.find((n) => n.uct).uct;
const frames = TAKEUP_NODES.find((n) => n.takeup).takeup.series;
const rows = Object.entries(series).flatMap(([units, s]) => s.rows.map((r) => ({ units, shafts: [r.shaft], travel: null, unit: r.unit })));
const lists = Object.fromEntries(Object.entries(series).map(([u, s]) => [u, { shaft: [...new Set(s.rows.map((r) => r.shaft))], travel: [] }]));
const units = (st) => rows.filter((r) => F.matches(r, st)).map((r) => r.unit);

assert.deepStrictEqual([units({ units: 'inch' }).length, units({ units: 'metric' }).length], [31, 14]);
assert.deepStrictEqual(units({ units: 'metric', shaft: '50' }), ['UCT210']);
assert.deepStrictEqual(units({ units: 'inch', shaft: '1-15/16' }), ['UCT210-31']);
assert.deepStrictEqual(units({ units: 'inch', shaft: '1-1/4' }), ['UCT206-20', 'UCT207-20']);
assert.deepStrictEqual(units({ units: 'inch', shaft: '2' }), ['UCT210-32', 'UCT211-32']);
// Every bearing named on the take-up sheets is here, with the same shaft and frame
for (const u of ['inch', 'metric']) for (const [frame, fits] of Object.entries(frames[u].frames)) for (const [shaft, unit] of fits) {
  const r = series[u].rows.find((x) => x.unit === unit);
  assert.ok(r && r.shaft === shaft && r.frame === frame, `${unit}: shaft or frame differs from the take-up sheet`);
  assert.strictEqual(r.frameQuery, u === 'inch' ? `?shaft=${encodeURIComponent(shaft)}` : `?units=metric&shaft=${shaft}`);
}
// A travel in the address is dropped; other parameters are kept
assert.deepStrictEqual(F.fromQuery('?units=metric&shaft=45&travel=300', lists, rows), { units: 'metric', shaft: '45' });
assert.deepStrictEqual(F.fromQuery('?shaft=2-7%2F16', lists, rows), { units: 'inch', shaft: '2-7/16' });
console.log('test-products-uct: all passed');
