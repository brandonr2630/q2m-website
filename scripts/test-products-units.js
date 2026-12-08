'use strict';
// Capacity unit conversion on the silo page. Run: node test-products-units.js
const assert = require('assert');
const { convert, unitFromQuery, withUnit } = require('./products-units');

const sizes = [40, 50, 60, 80, 100];
assert.deepStrictEqual(sizes.map((t) => convert(t, 't', '.')), ['40', '50', '60', '80', '100']);
// Cement barrel: 376 lb = 170.5507 kg
assert.deepStrictEqual(sizes.map((t) => convert(t, 'bbl', '.')), ['235', '293', '352', '469', '586']);
// Imperial (long) ton: 2240 lb = 1016.047 kg
assert.deepStrictEqual(sizes.map((t) => convert(t, 'lt', '.')), ['39.4', '49.2', '59.1', '78.7', '98.4']);
assert.strictEqual(convert(60, 'lt', ','), '59,1');

assert.strictEqual(unitFromQuery('?cap=60&unit=bbl'), 'bbl');
assert.strictEqual(unitFromQuery('?unit=lt'), 'lt');
assert.strictEqual(unitFromQuery('?unit=toString'), 't');
assert.strictEqual(unitFromQuery(''), 't');

assert.strictEqual(withUnit('?cap=60', 'bbl'), '?cap=60&unit=bbl');
assert.strictEqual(withUnit('?unit=bbl&cap=60', 't'), '?cap=60');
assert.strictEqual(withUnit('?unit=bbl', 'lt'), '?unit=lt');
assert.strictEqual(withUnit('', 't'), '');

console.log('products-units: all tests passed');
