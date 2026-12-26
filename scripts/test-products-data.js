'use strict';
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const cheerio = require('cheerio');
const T = require('./products-tree.js');
const { UI, NODES, HUB } = require('./products-data.js');

const ROOT = path.join(__dirname, '..');
// OCR catalogue extraction (Task 4). Lives outside the repo; override with FACTS_FILE.
const FACTS = process.env.FACTS_FILE ||
  'C:/Users/brand/AppData/Local/Temp/claude/92ed5f8a592859d9/7c650761-cd96-46c4-852d-7831d3e4c839/scratchpad/ocr/technical-facts.md';

// tree validates
assert.doesNotThrow(() => T.validate(NODES));

// published set
assert.deepStrictEqual([...T.published(NODES)].sort(), ['bulk-material-handling', 'cement-silos', 'dynamic-cone-penetrometer', 'gear-reducers',
  'geotechnical-testing-equipment', 'ocr-rp-series', 'power-transmission-equipment', 'qd-bushings', 'qd-f-bushings', 'qd-ja-bushings', 'qd-sd-bushings', 'qd-sds-bushings', 'qd-sf-bushings', 'qd-sh-bushings', 'qd-sk-bushings', 'shaft-bushings', 'silos']);

// DCP: same requirement rows in every language, and the quote link reaches the geotechnical form option
const dcp = NODES.find((n) => n.id === 'dynamic-cone-penetrometer');
assert.strictEqual(dcp.serviceParam, 'geotechnical');
for (const l of T.LANG_CODES) {
  assert.deepStrictEqual(dcp.copy[l].geom.map((r) => r.slice(1).join('|').replace(/,/g, '.')), dcp.copy.en.geom.map((r) => r.slice(1).join('|')), `DCP geometry ${l}`);
  assert.strictEqual(dcp.copy[l].faq.length, dcp.copy.en.faq.length);
}

// silos: 7 sizes in capacity order, a row for each leg version sharing one data sheet, four legs on a pitch circle
const silo = NODES.find((n) => n.id === 'cement-silos');
assert.deepStrictEqual(silo.specs.rows.map((r) => r.id), ['4008', '4010', '5008', '6008', '6010', '8010', '10012'].flatMap((c) => [`SILO-${c}-AC`, `SILO-${c}-D`]));
assert.ok(silo.specs.rows.every((r) => r.id === `SILO-${r.size}-${r.sdc === 'D' ? 'D' : 'AC'}`));
assert.ok(silo.sizes.every((s) => s.ac.mass_kg < s.mass_kg && s.ac.foot < s.foot));
assert.ok(silo.specs.rows.every((r) => r.legs === 4 && r.pcd > r.diameter));
assert.strictEqual(silo.serviceParam, 'concrete');

// QD types run from the smallest taper to the largest
const qdKids = T.childrenOf(NODES, 'shaft-bushings');
// millimetres: the last column of the dimensions table
const taper = (n) => Number(n.copy.en.geom.find((r) => r[0] === 'B').slice(-1)[0]);
assert.deepStrictEqual(qdKids.map((n) => n.specs.facets.typeLabel), ['JA', 'SH', 'SDS', 'SD', 'SK', 'SF', 'E', 'F']);
qdKids.forEach((n, i, all) => assert.ok(!i || taper(n) >= taper(all[i - 1]), `${n.id}: out of size order`));

// QD Types: bores in order, inch and millimetre agree, and the data sheet files exist
for (const [id, k, count] of [['qd-bushings', 'E', 39], ['qd-f-bushings', 'F', 43], ['qd-sf-bushings', 'SF', 31], ['qd-sk-bushings', 'SK', 29]]) {
  const qd = NODES.find((n) => n.id === id);
  assert.strictEqual(qd.specs.rows.length, count);
  qd.specs.rows.forEach((r, i, all) => {
    const inch = Number(r.id.replace(`QD-${k}-`, ''));
    assert.ok(Math.abs(inch * 25.4 - Number(r.boremm)) < 0.06, `${r.id}: ${r.boremm} mm`);
    assert.ok(Math.abs(Number(r.lb) * 0.4536 - Number(r.kg)) < 0.08, `${r.id}: weight`);
    if (i) assert.ok(inch > Number(all[i - 1].id.replace(`QD-${k}-`, '')) && Number(r.lb) <= Number(all[i - 1].lb));
  });
  assert.ok(fs.existsSync(path.join(ROOT, qd.sheet)));
  assert.ok(fs.existsSync(path.join(ROOT, qd.hub.sheet)));
  for (const l of ['en', 'es', 'pt', 'nl', 'fr']) for (const [ref, , inch, mm] of qd.copy[l].geom) assert.ok(Math.abs(inch * 25.4 - mm) < 0.06, `${k} ${ref}`);
  for (const l of ['en', 'es', 'pt', 'nl', 'fr']) for (const [ref, , inch, mm] of qd.copy[l].hub.rows) assert.ok(Math.abs(inch * 25.4 - mm) < 0.06, `${k} hub ${ref}`);
}

// Metric series: bores in order, weights agree, E + A = L, the data sheets exist, and only the known dimensions differ from the inch series.
// JA, SH, SDS and SD have only this series: it is their main table.
const metricBores = (bores, id) => bores.forEach(([bore, , , kg, lb], i, all) => {
  assert.ok(Math.abs(lb * 0.4536 - kg) < 0.08, `${id} metric ${bore}: weight`);
  if (i) assert.ok(Number(bore) > Number(all[i - 1][0]) && Number(kg) <= Number(all[i - 1][3]));
});
const lengths = (dims, id) => {
  const d = Object.fromEntries(dims.map((g) => [g[0], Number(g[2])]));
  assert.ok(Math.abs(d.E + d.A - d.L) < 0.06 && d.F < d.E && d.B < d.BC && d.BC < d.D, `${id}: metric dimensions`);
};
for (const [id, count, diff] of [['qd-bushings', 11, ''], ['qd-sf-bushings', 11, 'A,L'], ['qd-sk-bushings', 12, 'E,F,L']]) {
  const e = NODES.find((n) => n.id === id);
  for (const d of e.sheets) assert.ok(fs.existsSync(path.join(ROOT, d.file)), d.file);
  for (const l of ['en', 'es', 'pt', 'nl', 'fr']) {
    const m = e.copy[l].metric;
    assert.strictEqual(m.bores.length, count);
    metricBores(m.bores, id);
    lengths(m.dims, id);
    assert.strictEqual(m.dims.filter(([ref, , mm]) => Math.abs(mm - e.copy[l].geom.find((g) => g[0] === ref)[2] * 25.4) > 0.15).map((g) => g[0]).join(), diff, `${id}: dimensions that differ`);
    assert.ok(!/\||undefined/.test(JSON.stringify(m)), `${id} ${l}: metric text`);
  }
}
for (const [id, k, count] of [['qd-ja-bushings', 'JA', 5], ['qd-sh-bushings', 'SH', 6], ['qd-sds-bushings', 'SDS', 9], ['qd-sd-bushings', 'SD', 9]]) {
  const e = NODES.find((n) => n.id === id);
  assert.ok(e.sheet.endsWith(`-1-${k}-size-metric-data-sheet.pdf`) && fs.existsSync(path.join(ROOT, e.sheet)) && !e.metric && !e.hub);
  assert.strictEqual(e.specs.rows.length, count);
  metricBores(e.specs.rows.map((r) => [r.mbore, r.mkey, r.mkeyway, r.kg, r.lb]), id);
  for (const l of ['en', 'es', 'pt', 'nl', 'fr']) {
    lengths(e.copy[l].geom, id);
    assert.ok(!/\||undefined|‡|†/.test(JSON.stringify([{ ...e.copy[l], title: '' }, e.description[l]])), `${id} ${l}: text`);
  }
}

const family = NODES.find((n) => n.id === 'ocr-rp-series');
const category = NODES.find((n) => n.id === 'gear-reducers');
assert.ok(family && category);
assert.strictEqual(family.live, true);
assert.strictEqual(family.serviceParam, 'reducers');
assert.strictEqual(category.order, 10);

// rows
assert.strictEqual(family.specs.rows.length, 280);

// rating CSV carries 8 sizes (read independently)
const csv = fs.readFileSync(path.join(__dirname, 'products-data', 'ocr-rp-rating.csv'), 'utf8').trim().split(/\r?\n/);
const weights = {};
for (const line of csv) {
  const c = line.split(',');
  if (c[4] === 'weight_kg') weights[c[2]] = Number(c[6]);
}
assert.strictEqual(Object.keys(weights).length, 8);

// referenced image files exist
function checkFile(f) {
  assert.ok(typeof f === 'string' && fs.existsSync(path.join(ROOT, f)), `missing image ${f}`);
}
for (const n of NODES) {
  if (n.tileImage) checkFile(n.tileImage.file);
  for (const im of n.images || []) { checkFile(im.file); if (im.jpg) checkFile(im.jpg); }
}
assert.strictEqual(category.tileImage.file, 'assets/products/ocr-rp/tile.webp');

// category intro and image alts have 5 languages
function langs5(obj, label) {
  for (const l of T.LANG_CODES) {
    assert.ok(obj && typeof obj[l] === 'string' && obj[l].trim() !== '', `${label}.${l}`);
  }
}
for (const n of NODES) {
  const isCategory = n.parent == null;
  if (isCategory) langs5(n.intro, `${n.id}.intro`);
  if (n.tileImage) langs5(n.tileImage.alt, `${n.id}.tileImage.alt`);
  (n.images || []).forEach((im, i) => langs5(im.alt, `${n.id}.images[${i}].alt`));
  langs5(n.name, `${n.id}.name`);
  langs5(n.description, `${n.id}.description`);
}

// UI keys
const UI_KEYS = ['products', 'all_categories', 'categories', 'crumb_home', 'request_quote', 'datasheet_download', 'filter_models', 'filter_all',
  'filter_clear', 'filter_count', 'filter_none', 'col_datasheet', 'col_model', 'col_size', 'col_ratio', 'col_n2', 'col_n1', 'col_kw',
  'col_torque', 'spec_caption', 'quote_prefill', 'enquire_cta', 'brand_link',
  'filter_min', 'filter_max', 'filter_active', 'col_cap', 'col_diameter', 'col_height', 'col_foot', 'col_mass'];
for (const k of UI_KEYS) langs5(UI[k], `UI.${k}`);
for (const l of T.LANG_CODES) {
  assert.ok(UI.filter_active[l].includes('{n}'), `filter_active ${l}`);
  assert.ok(UI.filter_count[l].includes('{n}') && UI.filter_count[l].includes('{total}'), `filter_count ${l}`);
  assert.ok(UI.quote_prefill[l].includes('{model}'), `quote_prefill ${l}`);
}

// migrated copy present in 5 languages
for (const l of T.LANG_CODES) {
  const c = family.copy[l];
  for (const k of ['title', 'description', 'h1Html', 'lead', 'facts', 'how', 'build', 'apps', 'support' + 'Html', 'faq']) {
    assert.ok(c[k] && c[k].length > 0, `copy.${l}.${k}`);
  }
  assert.strictEqual(family.description[l], c.description);
  assert.ok(HUB[l] && HUB[l].title, `HUB.${l}`);
}

// banned words anywhere in the nodes
const dump = JSON.stringify(NODES) + JSON.stringify(HUB);
// Whole words, capitalised as brand names (same rule as verify-products.js): "mobile crane" and "steel shell" are fine
for (const w of ['Agip', 'Shell', 'Mobil', 'Castrol', 'Danfoss']) {
  assert.ok(!new RegExp(`\\b${w}\\b`).test(dump), `banned word ${w}`);
}

// family hero alt describes the hero photo itself (not the generic tile alt), in 5 languages,
// and every built family page uses it
const hero = family.images[0];
langs5(hero.alt, `${family.id}.images[0].alt`);
for (const l of T.LANG_CODES) {
  assert.notStrictEqual(hero.alt[l], family.tileImage.alt[l], `hero alt ${l} is the tile alt`);
  const rel = T.nodeUrl(NODES, family.id, l).replace(/^\//, '') + 'index.html';
  const $ = cheerio.load(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
  const got = $('.fam-hero img').attr('alt');
  assert.strictEqual(got, hero.alt[l], `${rel}: hero img alt "${got}"`);
}

// numbers in English facts, build, note and FAQ appear in the extraction or the rows
// (skipped, with a message, when the extraction file is not on this machine)
if (!fs.existsSync(FACTS)) {
  console.log(`test-products-data: SKIPPED the facts cross-check: ${FACTS} not found (set FACTS_FILE to run it)`);
  console.log('test-products-data: all other assertions passed');
  process.exit(0);
}
const factsMd = fs.readFileSync(FACTS, 'utf8');
const rowsText = JSON.stringify(family.specs.rows);
const en = family.copy.en;
const strings = [];
en.facts.forEach(([a, b]) => strings.push(a, b));
en.build.forEach((s) => strings.push(s));
strings.push(en.buildNote);
en.faq.forEach(([q, a]) => strings.push(q, a));
const nums = new Set();
for (const s of strings) for (const m of s.match(/\d[\d,]*(?:\.\d+)?/g) || []) nums.add(m.replace(/,/g, '').replace(/\.$/, ''));
const factsNorm = factsMd.replace(/(\d),(\d{3})/g, '$1$2');
for (const n of nums) {
  assert.ok(new RegExp(`(^|[^\\d.])${n.replace('.', '\\.')}([^\\d]|\\.(?!\\d)|$)`).test(factsNorm) || rowsText.includes(n), `number ${n} not found in extraction or rows`);
}

console.log('test-products-data: all assertions passed');
