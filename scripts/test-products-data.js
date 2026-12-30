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
assert.deepStrictEqual([...T.published(NODES)].sort(), ['bulk-material-handling', 'cement-silos', 'conveyor-bearings', 'conveyor-components', 'conveyors', 'dynamic-cone-penetrometer', 'gear-reducers',
  'geotechnical-testing-equipment', 'ocr-rp-series', 'power-transmission-equipment', 'qd-bushings', 'qd-f-bushings', 'qd-hubs', 'qd-j-bushings', 'qd-ja-bushings', 'qd-m-bushings', 'qd-n-bushings', 'qd-p-bushings', 'qd-sd-bushings', 'qd-sds-bushings', 'qd-sf-bushings', 'qd-sh-bushings', 'qd-sk-bushings', 'shaft-bushings', 'silos', 'take-up-assemblies', 'uct-bearings']);

// DCP: same figures in every language (separators differ), and the quote link reaches the geotechnical form option
const dcp = NODES.find((n) => n.id === 'dynamic-cone-penetrometer');
assert.strictEqual(dcp.serviceParam, 'geotechnical');
for (const l of T.LANG_CODES) {
  const figures = (code, k) => dcp.copy[code][k].map((r) => ([].concat(r).join('|').replace(/(\d)[.,\u00a0](?=\d)/g, '$1').match(/\d+/g) || []).join(' '));
  for (const k of ['facts', 'geom', 'spec', 'kit', 'opts', 'details', 'use']) assert.deepStrictEqual(figures(l, k), figures('en', k), `DCP ${k} ${l}`);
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
const allKids = T.childrenOf(NODES, 'shaft-bushings');
const qdKids = allKids.filter((n) => !n.hubs);
assert.strictEqual(allKids[allKids.length - 1].id, 'qd-hubs');   // after the bushings
// millimetres: the last column of the dimensions table
const taper = (n) => Number(n.copy.en.geom.find((r) => r[0] === 'B').slice(-1)[0]);
assert.deepStrictEqual(qdKids.map((n) => n.specs.facets.typeLabel), ['JA', 'SH', 'SDS', 'SD', 'SK', 'SF', 'E', 'F', 'J', 'M', 'N', 'P']);
qdKids.forEach((n, i, all) => assert.ok(!i || taper(n) >= taper(all[i - 1]), `${n.id}: out of size order`));

// QD sizes, inch and metric series: [bores, metric bores]; Type 2 (M, N, P) has inch only so far. Bores in order, weights fall, lb and kg agree, inch and millimetre agree,
// E + A = L, the metric dimensions equal the inch ones, and the data sheets exist.
const LANGS5 = ['en', 'es', 'pt', 'nl', 'fr'];
const QD_COUNTS = { JA: [15, 5], SH: [20, 6], SDS: [25, 9], SD: [25, 9], SK: [35, 12], SF: [40, 11], E: [41, 11], F: [43, 10], J: [44, 11], M: [40, 0], N: [30, 0], P: [35, 0] };
const HUBS = require('./products-data/qd/hubs.json');
const QD_TYPE2 = ['M', 'N', 'P'];
const QD_HUBS = ['JA', 'SH', 'SDS', 'SD', 'SK', 'SF', 'E', 'F', 'J'];   // all of Type 1, from the combined hub sheet
const lengths = (dims, id, tol) => {
  const d = Object.fromEntries(dims.map((g) => [g[0], Number(g[2])]));
  assert.ok(Math.abs(d.E + d.A - d.L) < tol && d.F < d.E && d.B < d.BC && d.BC < d.D, `${id}: dimensions`);
};
for (const [k, [count, mcount]] of Object.entries(QD_COUNTS)) {
  const id = k === 'E' ? 'qd-bushings' : `qd-${k.toLowerCase()}-bushings`;
  const qd = NODES.find((n) => n.id === id);
  const two = QD_TYPE2.includes(k);
  const tol = k === 'JA' || k[1] === 'H' || k[1] === 'D' ? 0.02 : 0.08;   // the small sizes give weights to 0.01
  assert.strictEqual(qd.specs.rows.length, count, k);
  qd.specs.rows.forEach((r, i, all) => {
    const inch = Number(r.id.replace(`QD-${k}-`, ''));
    assert.ok(Math.abs(Number(r.lb) * 0.4536 - Number(r.kg)) < tol, `${r.id}: weight`);
    assert.strictEqual(r.keywidth === '—', r.keydepth === '—', r.id);
    // the first shallow keyway removes less metal, so that bore can weigh more than the one before
    const shallower = i && r.keydepth.endsWith('†') && !all[i - 1].keydepth.endsWith('†');
    if (i) assert.ok(inch > Number(all[i - 1].id.replace(`QD-${k}-`, '')) && (Number(r.lb) <= Number(all[i - 1].lb) || shallower), `${r.id}: order`);
  });
  assert.deepStrictEqual(qd.sheets.map((d) => path.basename(d.file)), (mcount ? ['inch', 'metric'] : ['inch']).map((u) => `Q2M-QD-Bushing-Type-${two ? 2 : 1}-${k}-size-${u}-data-sheet.pdf`));
  for (const d of [...qd.sheets.map((x) => x.file), qd.sheet, ...(qd.metric ? [qd.metric.sheet] : [])]) assert.ok(fs.existsSync(path.join(ROOT, d)), d);
  assert.strictEqual(qd.hubSize, QD_HUBS.includes(k) ? k : undefined);
  const plain = qd.specs.rows.filter((r) => r.keywidth === '—').map((r) => r.bore);
  for (const l of LANGS5) {
    const c = qd.copy[l], m = c.metric;
    // Owner rule: no converted units. Dimensions of the inch series and hub in inches only, of the metric section in mm only (its thread warning names the inch screw); weights and torque in both units
    assert.deepStrictEqual(c.geomCols.slice(2), ['in'], `${k} ${l}: dimension columns`);
    assert.ok(c.geom.every((g) => g.length === 3) && !qd.specs.columns.some((x) => x.unit === 'mm'), `${k} ${l}: mm column`);
    assert.ok(!/\d mm\b/.test(JSON.stringify([c.geom, c.geomExtra, c.geomNote, c.specNote])), `${k} ${l}: mm in the inch text`);
    if (m) assert.ok(!/\d in\b/.test(JSON.stringify({ ...m, warning: '' })), `${k} ${l}: inches in the metric text`);
    for (const x of [c.build[2], c.faq[2][1], c.geomExtra[3][1], ...(m ? [m.features[3][1], m.note] : [])]) assert.ok(/lb·(ft|in)/.test(x) && x.includes('N·m'), `${k} ${l}: ${x}`);
    if (k === 'F') assert.ok(c.build[2].includes('75 lb·ft (102 N·m)') && c.build[2].includes('149 N·m (110 lb·ft)'), `F ${l}: tightening torque`);
    assert.deepStrictEqual(qd.specs.columns.slice(-2).map((x) => x.unit), ['lb', 'kg']);
    lengths(c.geom, k, 0.002);
    // Type 2: four screws into the bushing flange, removed from the hub side; Type 1: three
    assert.ok(c.geomExtra[6][1].startsWith(two ? '4 ' : '3 ') && c.geomExtra[7][1].startsWith(two ? '4 ' : '3 '), `${k} ${l}: screws`);
    // sheets of 2026-12-28: Type 1 in ductile iron or steel, one hub for both mountings; Type 2 in ductile iron only, hub on application
    const steel = (x) => JSON.stringify(x).includes('AISI 1045');
    assert.ok(steel(c.geomExtra) === !two && (!m || steel(m.features)) && /9\s?%/.test(c.specNote) === !two && (!m || /9\s?%/.test(m.note)), `${k} ${l}: material`);
    assert.ok(c.geomExtra.length === (two ? 10 : 9) && c.geomExtra[8][1].includes('A36') === !two, `${k} ${l}: hub option`);
    // hub: same bolt circle, cap screws and tightening torque as the bushing; pilot < end disc hole < outside; large bore just under the taper diameter
    if (qd.hubSize) {
      const h = HUBS[k], gd = Object.fromEntries(c.geom.map((g) => [g[0], Number(g[2])]));
      assert.ok(Number(h.BC) === gd.BC && +h.P < +h.disc && +h.disc < +h.D && +h.B < gd.B + 0.001 && gd.B - h.B < 0.01 && +h.S < +h.W, `${k} ${l}: hub dimensions`);
      assert.ok(c.geomExtra[7][1].includes(h.screw) && h.screw.startsWith(h.tap) && c.geomExtra[6][1].includes(h.tap) && c.build[2].includes(`${h.torque} lb·ft`), `${k} ${l}: hub screws`);
    }
    assert.strictEqual(!!m, mcount > 0, `${k} ${l}: metric series`);
    if (m) lengths(m.dims, `${k} metric`, 0.06);
    if (m) for (const [ref, , mm] of m.dims) assert.ok(Math.abs(mm - c.geom.find((g) => g[0] === ref)[2] * 25.4) <= 0.15, `${k} ${ref}: metric and inch differ`);
    if (m) assert.strictEqual(m.bores.length, mcount, k);
    if (m) m.bores.forEach(([bore, , , kg, lb], i, all) => {
      assert.ok(Math.abs(lb * 0.4536 - kg) < tol, `${k} metric ${bore}: weight`);
      if (i) assert.ok(Number(bore) > Number(all[i - 1][0]) && Number(kg) <= Number(all[i - 1][3]), `${k} metric ${bore}: order`);
    });
    // every bore without a keyway is named in the note under the table and with the torque
    for (const b of plain) assert.ok(c.specNote.includes(b) && c.geomNote.includes(b), `${k} ${l}: ${b} in is not in the notes`);
    assert.ok(!/undefined|\[object/.test(JSON.stringify([c, qd.description[l]])) && !/\|/.test(JSON.stringify(m || '')), `${k} ${l}: text`);
    // owner nomenclature: a size is never called a type
    assert.ok(!/\b([Tt]ype|[Tt]ipo) (JA|S[HDKF]|SDS|[EFJMNP])\b/.test(JSON.stringify([c, qd.name, qd.menu, qd.description])), `${k} ${l}: size called a type`);
  }
}

// Page header of every bushing (owner nomenclature): QD Bushings | Type 1 - Size JA
const HEADERS = { en: ['QD Bushings', 'Type', 'Size'], es: ['Bujes QD', 'Tipo', 'Tamaño'], pt: ['Buchas QD', 'Tipo', 'Tamanho'], nl: ['QD-klembussen', 'Type', 'Maat'], fr: ['Moyeux Amovibles QD', 'Type', 'Taille'] };
const bushings = NODES.filter((n) => n.tileLabel);
assert.strictEqual(bushings.length, 12);
for (const n of bushings) for (const [l, [product, type, size]] of Object.entries(HEADERS)) {
  assert.strictEqual(n.copy[l].h1Html, `${product}\u00a0| <span>${type} ${QD_TYPE2.includes(n.specs.facets.typeLabel) ? 2 : 1} - ${size} ${n.specs.facets.typeLabel}</span>`);
}

// Hub page: all sizes, the same lists and text in every language, no mm, a size is never called a type
{
  const hub = NODES.find((n) => n.id === 'qd-hubs');
  assert.deepStrictEqual(hub.hubs.rows.map((r) => r.size), QD_HUBS);
  assert.ok(fs.existsSync(path.join(ROOT, hub.sheet)) && fs.existsSync(path.join(ROOT, hub.drawing.jpg)));
  assert.strictEqual(hub.hubs.tileLabel('E', 'en'), 'QD-HUB1-E SIZE');
  for (const l of LANGS5) {
    const c = hub.copy[l];
    assert.deepStrictEqual(Object.keys(c), Object.keys(hub.copy.en), l);
    for (const k of ['legend', 'features', 'build', 'apps', 'faq']) assert.strictEqual(c[k].length, hub.copy.en[k].length, `${k} ${l}`);
    assert.ok(!/undefined|\[object|\d mm\b/.test(JSON.stringify(c)), l);
    assert.ok(!/\b([Tt]ype|[Tt]ipo) (JA|S[HDKF]|SDS|[EFJMNP])\b/.test(JSON.stringify(c)), `hub ${l}: size called a type`);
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
