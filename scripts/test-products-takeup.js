'use strict';
// Take-up assemblies: figures of products-data/takeup/takeup.json and the filter helpers of products-takeup-filter.js.
const assert = require('node:assert');
const F = require('./products-takeup-filter');
const { TAKEUP_NODES } = require('./products-takeup');

const { series } = TAKEUP_NODES.find((n) => n.takeup).takeup;
const rows = Object.entries(series).flatMap(([units, s]) => s.rows.map((r) => ({ units, shafts: r.fits.map((f) => f[0]), travel: r.T, model: r.model, fits: r.fits })));
const lists = Object.fromEntries(Object.entries(series).map(([u, s]) => [u, { shaft: [...new Set(s.rows.flatMap((r) => r.fits.map((f) => f[0])))], travel: [...new Set(s.rows.map((r) => r.T))] }]));
const models = (st) => rows.filter((r) => F.matches(r, st)).map((r) => r.model);

assert.deepStrictEqual([models({ units: 'inch' }).length, models({ units: 'metric' }).length], [11, 11]);
assert.deepStrictEqual(lists.inch.shaft, ['1-7/16', '1-15/16', '2-7/16', '2-15/16']);
assert.deepStrictEqual(lists.metric.shaft, ['30', '35', '40', '45', '50', '55', '60', '65', '70', '75']);
// The shaft size finds the bearing with that bore
const bearing = Object.fromEntries(rows.flatMap((r) => r.fits));
assert.deepStrictEqual([bearing['1-7/16'], bearing['2-15/16'], bearing['30'], bearing['45'], bearing['75']], ['UCT207-23', 'UCT215-47', 'UCT206', 'UCT209', 'UCT215']);
assert.deepStrictEqual(models({ units: 'metric', shaft: '45' }), ['Q2M-TU210M-300', 'Q2M-TU210M-450', 'Q2M-TU210M-600']);
assert.deepStrictEqual(models({ units: 'metric', shaft: '45', travel: '450' }), ['Q2M-TU210M-450']);
// No 24 in (600 mm) travel in the smallest frame
assert.strictEqual(F.possible(rows, { units: 'inch', shaft: '1-7/16' }, 'travel', '24'), false);
assert.strictEqual(F.possible(rows, { units: 'inch', travel: '24' }, 'shaft', '1-7/16'), false);
assert.strictEqual(F.possible(rows, { units: 'inch', shaft: '1-15/16' }, 'travel', '24'), true);
// Single choice; a change of units drops the sizes
assert.deepStrictEqual(F.choose({ units: 'inch', shaft: '1-7/16' }, 'shaft', '2-7/16'), { units: 'inch', shaft: '2-7/16' });
assert.deepStrictEqual(F.choose({ units: 'inch', shaft: '1-7/16' }, 'shaft', '1-7/16'), { units: 'inch' });
assert.deepStrictEqual(F.choose({ units: 'inch', shaft: '1-7/16', travel: '12' }, 'units', 'metric'), { units: 'metric' });
// Address: inch stays out, other parameters are kept, values that do not fit are dropped
const q = F.toQuery('?utm_source=x&shaft=9', { units: 'metric', shaft: '45', travel: '300' });
assert.strictEqual(q, '?utm_source=x&units=metric&shaft=45&travel=300');
assert.deepStrictEqual(F.fromQuery(q, lists, rows), { units: 'metric', shaft: '45', travel: '300' });
assert.strictEqual(F.toQuery('', { units: 'inch' }), '');
assert.deepStrictEqual(F.fromQuery(F.toQuery('', { units: 'inch', shaft: '1-15/16' }), lists, rows), { units: 'inch', shaft: '1-15/16' });
assert.deepStrictEqual(F.fromQuery('?shaft=45&travel=300', lists, rows), { units: 'inch' });
assert.deepStrictEqual(F.fromQuery('?shaft=1-7/16&travel=24', lists, rows), { units: 'inch', shaft: '1-7/16' });
assert.deepStrictEqual([F.count({ units: 'inch' }), F.count({ units: 'metric', shaft: '45' })], [0, 2]);
console.log('test-products-takeup: all passed');
