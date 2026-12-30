#!/usr/bin/env node
/**
 * verify-products.js
 *
 * Offline checks for the generated Products catalogue (spec §11.1, without search and redirects).
 * Sections: structure, table, nav (Tasks 5-7), then tree, breadcrumbs, populated, i18n, sitemap,
 * llms, tracking, contrast, assets (Task 8). Every failure line is tagged with its section.
 *
 * Usage:  cd scripts && node verify-products.js [--root DIR] [--data FILE]
 *   --root DIR   check the site in DIR instead of this checkout (e.g. a worktree on origin/master)
 *   --data FILE  use another copy of products-data.js (for mutation tests on the data)
 * Exits non-zero on any failure.
 */

'use strict';

const fs      = require('fs');
const path    = require('path');
const cheerio = require('cheerio');

let ROOT = path.resolve(__dirname, '..');
let DATA_FILE = './products-data';
for (let i = 2; i < process.argv.length; i++) {
  const a = process.argv[i];
  if (a === '--root') ROOT = path.resolve(process.argv[++i]);
  else if (a === '--data') DATA_FILE = path.resolve(process.argv[++i]);
  else { console.error(`Unknown argument: ${a}`); process.exit(2); }
}
const LANGS = ['en', 'es', 'pt', 'nl', 'fr'];
const PAGES = ['products/index.html', 'products/power-transmission-equipment/index.html', 'products/power-transmission-equipment/gear-reducers/index.html',
  'products/power-transmission-equipment/gear-reducers/ocr-rp-series/index.html', 'products/bulk-material-handling/index.html',
  'products/bulk-material-handling/silos/index.html', 'products/bulk-material-handling/silos/cement-silos/index.html',
  ...['', 'components-hardware/', 'components-hardware/take-up-assemblies/', 'components-hardware/bearings/', 'components-hardware/bearings/uct-take-up-bearings/'].map((p) => `products/bulk-material-handling/conveyors/${p}index.html`),
  'products/power-transmission-equipment/shaft-bushings/index.html', 'products/power-transmission-equipment/shaft-bushings/qd-bushings/index.html',
  'products/power-transmission-equipment/shaft-bushings/qd-f-bushings/index.html',
  'products/power-transmission-equipment/shaft-bushings/qd-sf-bushings/index.html',
  'products/power-transmission-equipment/shaft-bushings/qd-sk-bushings/index.html',
  ...['ja', 'sh', 'sds', 'sd', 'j', 'm', 'n', 'p'].map((k) => `products/power-transmission-equipment/shaft-bushings/qd-${k}-bushings/index.html`),
  'products/power-transmission-equipment/shaft-bushings/qd-hubs/index.html',
  'products/geotechnical-testing-equipment/index.html', 'products/geotechnical-testing-equipment/dynamic-cone-penetrometer/index.html'];

// Spec §7: facts strip directly after the one-line description, above the hero.
const FAMILY_ORDER = 'crumbs h1 fam-desc #facts fam-hero #specs #how #build #apps #support #faq fam-cta';
const QD_ORDER = 'crumbs fam-top bores-duo bores-folds';
const QD_SECTIONS = '#specs #metric #geometry #features #how #build #apps #support #faq';   // M, N and P have no metric series
const DCP_ORDER = 'crumbs fam-top #facts #geometry #kit #details #how #build #apps #support #faq fam-cta';
const SILO_ORDER = 'crumbs silo-top #specs #equipment #build #delivery #apps fam-cta';

let failed = 0;
let passed = 0;
let SECTION = 'structure';
const TALLY = {};
function check(ok, msg) {
  const t = TALLY[SECTION] || (TALLY[SECTION] = { passed: 0, failed: 0 });
  if (ok) { passed++; t.passed++; }
  else { failed++; t.failed++; console.log(`FAIL  [${SECTION}] ${msg}`); }
}

for (const lang of LANGS) {
  for (const rel of PAGES) {
    const file = (lang === 'en' ? '' : `${lang}/`) + rel;
    const abs = path.join(ROOT, file);
    const exists = fs.existsSync(abs);
    check(exists, `${file}: missing`);
    if (!exists) continue;
    const raw = fs.readFileSync(abs, 'utf-8');
    const $ = cheerio.load(raw);
    const tree = $('.cat-tree');
    // Pages with spec filters have no Categories tree; every other page has one
    const trees = $('script#filter-defs').length ? 0 : 1;
    check(tree.length === trees, `${file}: expected ${trees} .cat-tree, found ${tree.length}`);
    check(tree.find('nav').length === 0 && !/<nav[\s>]/i.test($.html(tree)), `${file}: <nav> inside .cat-tree`);
    check(tree.is('nav') === false, `${file}: .cat-tree is a <nav> element`);
    const cur = tree.find('[aria-current="page"]').length;
    check(cur === trees, `${file}: expected ${trees} aria-current="page" in the tree, found ${cur}`);
    // No flash between pages: the first paint waits for the end of the page, which must be last and exist (else nothing is painted for long)
    const grid = $('.tile-groups').length > 0;
    check($('head link[rel="expect"][href="#page-end"][blocking="render"]').length === 1 && $('#page-end').length === 1 && $('body').children().last().attr('id') === 'page-end' && $('style#steady-css').length === 1, `${file}: first paint does not wait for the end of the page`);
    check($('script[type="speculationrules"]').length === (grid ? 0 : 1), `${file}: loading ahead`);
    const linkInSummary = $('summary a').length;
    check(linkInSummary === 0, `${file}: ${linkInSummary} link(s) inside <summary> (nested-interactive)`);
    $('a.tile').each((_, el) => {
      const qd = /\/qd-(?:([a-z]+)-)?bushings\/$/.exec($(el).attr('href'));   // the page without a size in its address is E
      if (qd) {
        const size = { es: 'TAMAÑO', pt: 'TAMANHO', nl: 'MAAT', fr: 'TAILLE' }[$('html').attr('lang').slice(0, 2)] || 'SIZE';
        const label = `QD-TYP${/^[mnpw]$/.test(qd[1] || '') ? 2 : 1}-${(qd[1] || 'e').toUpperCase()} ${size}`;
        check($(el).find('.tile-size').text() === (qd[1] || 'e').toUpperCase(), `${file}: ${label} has the wrong size letter on its picture`);
        check($(el).find('.tile-name').text() === label, `${file}: bushing tile reads "${$(el).find('.tile-name').text()}", expected "${label}"`);
      }
      const img = $(el).find('img');
      if (img.length && $(el).find('.tile-name').text().trim()) {
        const alt = (img.attr('alt') || '').trim();   // describes the picture, not just the name printed below it
        check(alt !== '' && alt !== $(el).find('.tile-name').text().trim(), `${file}: tile image alt text missing or only the name ("${alt}")`);
      }
    });
    if (rel.includes('ocr-rp-series') || rel.includes('cement-silos') || rel.includes('dynamic-cone') || /qd-(\w+-)?bushings/.test(rel)) {
      const wantOrder = rel.includes('cement-silos') ? SILO_ORDER : rel.includes('dynamic-cone') ? DCP_ORDER : /qd-(\w+-)?bushings/.test(rel) ? QD_ORDER : FAMILY_ORDER;
      const order = $('.prod-main').children().map((_, el) => {
        const id = $(el).attr('id');
        if (id) return `#${id}`;
        const cls = ($(el).attr('class') || '').split(/\s+/)[0];
        return cls || el.tagName;
      }).get().join(' ');
      check(order === wantOrder, `${file}: family section order is "${order}", expected "${wantOrder}"`);
      if (wantOrder === QD_ORDER) {
        const ids = $('.bores-duo section, .bores-folds > details').map((_, el) => `#${$(el).attr('id')}`).get().join(' ');
        const want = /\/qd-[mnp]-/.test(rel) ? QD_SECTIONS.replace(' #metric', '') : QD_SECTIONS;
        check(ids === want, `${file}: bushing sections are "${ids}", expected "${want}"`);
        check($('.bores-folds > details[open]').length === 0 && $('.bores-folds > details > summary > h2').length === $('.bores-folds > details').length, `${file}: folded sections must be closed and headed`);
        check($('.prod-main .cta-btn').length === 0, `${file}: button in a bushing page (owner request: none)`);
      }
    }
    if (lang !== 'en') {
      const bad = raw.match(/(^|[^/\w.-])assets\/[^"' )]*/g) || [];
      check(bad.length === 0, `${file}: ${bad.length} assets/ path(s) without a leading slash (${bad.slice(0, 3).join(', ')})`);
    }
  }
}

// DCP-Basic: data sheet, dimension and specification tables, kit and options, enlargeable pictures
{
  const dcp = require(DATA_FILE).NODES.find((n) => n.id === 'dynamic-cone-penetrometer');
  for (const lang of LANGS) {
    const file = `${lang === 'en' ? '' : `${lang}/`}products/geotechnical-testing-equipment/dynamic-cone-penetrometer/index.html`;
    const $ = cheerio.load(fs.readFileSync(path.join(ROOT, file), 'utf-8'));
    const c = dcp.copy[lang];
    const pdf = $('.fam-sheet a[download]').attr('href');
    check(pdf === `/${dcp.sheet}` && fs.existsSync(path.join(ROOT, dcp.sheet)), `${file}: data sheet ${pdf}`);
    const rows = (sel) => $(`${sel} tbody tr`).map((_, tr) => $(tr).children().map((__, el) => $(el).text()).get().join('|')).get().join('\n');
    check(rows('#geometry') === [...c.geom, ...c.spec].map((r) => r.join('|')).join('\n'), `${file}: dimension and specification rows differ from the data`);
    check(rows('#kit') === [...c.kit, ...c.opts].map((r) => r.join('|')).join('\n'), `${file}: kit and option rows differ from the data`);
    const pics = $('.prod-main .art-fig a').map((_, a) => $(a).attr('href')).get();
    check(pics.length === 6 && pics.every((h) => fs.existsSync(path.join(ROOT, h))) && $('#details figcaption').length === 4, `${file}: pictures ${pics.join(', ')}`);
  }
}

// ── TABLE + FILTERS (Task 6, spec §7.1-7.2) ─────────────────
// For every family with rows, in every language: the full table is in the static HTML and agrees
// with the data; the filter UI is not in the markup (JS builds it); the rail holds no tree.
SECTION = 'table';
const { UI, NODES, HUB } = require(DATA_FILE);
const T = require('./products-tree');
const FILTER_SRC = fs.readFileSync(path.join(__dirname, 'products-filters.js'), 'utf-8').replace(/\r\n/g, '\n').trim();
const FACET_SRC = fs.readFileSync(path.join(__dirname, 'products-facets.js'), 'utf-8').replace(/\r\n/g, '\n').trim();
const SWAP_SRC = fs.readFileSync(path.join(__dirname, 'products-swap.js'), 'utf-8').replace(/\r\n/g, '\n').trim();
// Bushing pages exchange their content in place: the script must be there once, after the filter
const swaps = ($) => {
  const all = $('script:not([type])').map((_, el) => ($(el).html() || '').replace(/\r\n/g, '\n').trim()).get();
  return all.filter((x) => x === SWAP_SRC).length === 1 && all.indexOf(SWAP_SRC) > all.indexOf(FACET_SRC);
};
const PUBSET = T.published(NODES);
const PN = NODES.filter((n) => PUBSET.has(n.id));
// Bore tables of a bushing size: columns, every row against the data, data sheet line, one part per series
function boreTables($, file, fam, lang) {
  const own = fam.sheets.map((d) => d.file);
  check(swaps($), `${file}: products-swap.js missing or before the filter`);
  const sheet = (sel, want) => {
    const a = $(sel).find('caption a.pdf-line');
    check(a.length === 1 && a.attr('href') === `/${want}` && a.attr('download') !== undefined && a.find('img').length === 1 && fs.existsSync(path.join(ROOT, want)), `${file}: ${sel} needs one data sheet line to ${want}`);
  };
  const heads = (sel, keys) => {
    const got = $(sel).find('thead th[scope="col"]').map((_, el) => $(el).text().trim()).get().join('|');
    const want = keys.map(([k, u]) => `${UI[k][lang]} (${u})`).join('|');
    check(got === want, `${file}: ${sel} headers "${got}", expected "${want}"`);
    const box = $(sel).find('table').parent();
    check(box.attr('role') === 'region' && $(`#${box.attr('aria-labelledby')}`).is('h2'), `${file}: ${sel} table region without its heading`);
  };
  const cells = (tr) => tr.children().map((_, el) => $(el).text().trim()).get().join('|');
  heads('#specs', [['col_bore', 'in'], ['col_mkeyway', 'in'], ['col_lb', 'lb'], ['col_kg', 'kg']]);
  sheet('#specs', own[0]);
  const trs = $('#specs tbody tr');
  const bad = fam.specs.rows.filter((r, i) => {
    const tr = trs.eq(i);
    const key = r.keywidth === '—' ? '—' : `${r.keywidth} × ${r.keydepth}`;
    return tr.attr('id') !== r.id || tr.attr('data-bore') !== r.bore || tr.attr('hidden') !== undefined || !tr.children().eq(0).is('th[scope="row"]')
      || cells(tr) !== [r.bore, key, r.lb, r.kg].join('|');
  });
  check(trs.length === fam.specs.rows.length && !bad.length, `${file}: bore rows differ from the data: ${bad.slice(0, 5).map((r) => r.id)}`);
  const m = fam.metric && fam.copy[lang].metric;
  if (m) {
    heads('#metric', [['col_mbore', 'mm'], ['col_mkey', 'mm'], ['col_mkeyway', 'mm'], ['col_kg', 'kg'], ['col_lb', 'lb']]);
    sheet('#metric', own[1]);
    const mtr = $('#metric tbody tr');
    check(m.bores.every((r, i) => cells(mtr.eq(i)) === r.join('|')), `${file}: metric bore rows differ from the data`);
    check($('#metric .bore-warn').text().trim() === m.warning, `${file}: thread warning missing above the metric bores`);
  }
  // Hubs have their own page: Type 1 sizes link to the hub of the same size, Type 2 have none
  const line = $('#features .hub-line a');
  const hubUrl = T.nodeUrl(PN, 'qd-hubs', lang);
  check($('#hub').length === 0 && line.length === (fam.hubSize ? 1 : 0) && (!fam.hubSize || (line.attr('href') === `${hubUrl}?size=${fam.hubSize}` && line.text() === UI.hub_match[lang].replace('{size}', fam.hubSize))), `${file}: link to the matching hub missing or wrong`);
  check($('#geometry .dims-duo > div table').length > 0 && $('#geometry .dims-duo').children().last().is('figure.geom-drawing'), `${file}: the drawing must come last, right of the dimensions table (owner request)`);
  for (const id of ['#geometry', '#features']) {
    check($(`${id} .u-inch table`).length === (m ? 1 : 0) && $(`${id} .u-metric table`).length === (m ? 1 : 0) && $(`${id} table`).length === (m ? 2 : 1), `${file}: ${id} needs one table per series`);
  }
}
for (const fam of PN.filter((n) => n.specs && n.specs.rows && n.specs.rows.length)) {
  const cols = fam.specs.columns;
  const rows = fam.specs.rows;
  for (const lang of LANGS) {
    const url = T.nodeUrl(PN, fam.id, lang);
    const file = `${url.replace(/^\//, '')}index.html`;
    const abs = path.join(ROOT, file);
    if (!fs.existsSync(abs)) { check(false, `${file}: missing (family with rows)`); continue; }
    const $ = cheerio.load(fs.readFileSync(abs, 'utf-8'));
    const bores = fam.layout === 'bores';   // bushing sizes: own columns, checked in boreTables()
    const table = $('#specs table.spec-table');
    check(table.length === 1, `${file}: expected one table.spec-table inside #specs, found ${table.length}`);
    if (table.length !== 1) continue;
    if (bores) boreTables($, file, fam, lang);
    else {
    const capId = table.find('caption').attr('id');
    check(table.find('caption').text().trim() !== '' && !!capId, `${file}: spec table caption missing, empty or without id`);
    const scroll = table.parent('.spec-scroll');
    check(scroll.length === 1 && scroll.attr('tabindex') === '0' && scroll.attr('role') === 'region' && scroll.attr('aria-labelledby') === capId,
      `${file}: table must sit in .spec-scroll with tabindex="0", role="region", aria-labelledby="${capId}"`);
    const heads = table.find('thead th');
    const nHeads = cols.length + (fam.rowLinks === false ? 0 : 1);
    check(heads.length === nHeads && heads.filter('[scope="col"]').length === heads.length,
      `${file}: expected ${nHeads} th scope="col", found ${heads.filter('[scope="col"]').length}/${heads.length}`);
    cols.forEach((c, i) => {
      const want = UI[`col_${c.key}`][lang];
      const got = heads.eq(i).find('.col-name').text().trim();
      check(got === want, `${file}: header ${i + 1} is "${got}", expected "${want}"`);
      const unit = heads.eq(i).find('.unit').text().trim();
      const wantUnit = c.unit ? `(${c.unit}${c.impUnit ? ` / ${c.impUnit}` : ''})` : '';
      check(unit === wantUnit, `${file}: header ${c.key} unit "${unit}", expected "${wantUnit}"`);
      // Fix wave C4: the speed symbols n2 / n1 are not uppercased with the rest of the header
      if (c.key === 'n2' || c.key === 'n1') {
        const sym = heads.eq(i).find('.col-name .sym');
        check(sym.length === 1 && sym.text() === c.key, `${file}: header ${c.key} needs its symbol in <span class="sym">${c.key}</span> (found ${sym.length})`);
      }
    });
    {
      const css = $('style').map((_, el) => $(el).html()).get().join('\n');
      check(/\.spec-table thead th\{[^}]*text-transform:uppercase/.test(css), `${file}: spec-table headers are no longer uppercase`);
      check(/\.spec-table \.sym\{[^}]*text-transform:none/.test(css), `${file}: no ".spec-table .sym{text-transform:none}" rule (n2/n1 would render as N2/N1)`);
      // The table's visually hidden (position:absolute) link text escapes an unpositioned scroller
      // and stretches the whole page past the screen width on phones
      check(/\.products-page \.spec-scroll\{[^}]*position:relative/.test(css), `${file}: ".spec-scroll" needs position:relative to contain the table's hidden text`);
    }
    const trs = table.find('tbody tr');
    check(trs.length === rows.length, `${file}: ${trs.length} table rows, data has ${rows.length}`);
    const prefix = lang === 'en' ? '' : `/${lang}`;
    const bad = [];
    trs.each((i, el) => {
      const tr = $(el);
      const r = rows[i];
      if (!r) return;
      if (tr.attr('id') !== r.id) bad.push(`row ${i + 1}: id "${tr.attr('id')}", expected "${r.id}"`);
      if (tr.attr('hidden') !== undefined) bad.push(`${r.id}: hidden in static HTML`);
      const cells = tr.children('th, td');
      if (!cells.eq(0).is('th[scope="row"]') || cells.eq(0).text().trim() !== String(r.model)) bad.push(`${r.id}: first cell is not th scope="row" "${r.model}"`);
      cols.forEach((c, j) => {
        if (c.key === 'model') return;
        // The imperial equivalent sits under the metric figure; the data attribute holds the metric one
        const imp = cells.eq(j).children('.imp');
        if (!!imp.text().trim() !== !!c.impUnit) bad.push(`${r.id}: ${c.key} imperial figure ${c.impUnit ? 'missing' : 'unexpected'}`);
        const cell = cells.eq(j).clone().find('.imp').remove().end().text().trim();
        const dv = tr.attr(`data-${c.key}`);
        if (dv !== String(r[c.key])) bad.push(`${r.id}: data-${c.key}="${dv}", data file has ${r[c.key]}`);
        if (cell !== dv) bad.push(`${r.id}: ${c.key} cell "${cell}" differs from data-${c.key}="${dv}"`);
        if (c.type === 'number' && !/^-?\d+(\.\d+)?$/.test(cell)) bad.push(`${r.id}: ${c.key} cell "${cell}" is not a plain point-decimal number`);
      });
      if (fam.rowLinks === false) {
        if (cells.length !== cols.length || tr.find('a').length) bad.push(`${r.id}: unexpected link column`);
        return;
      }
      const a = cells.last().find('a');
      if (fam.datasheet) {
        const href = '/' + fam.datasheet.replace('{size}', r.size).replace('{lang}', lang === 'en' ? '' : '-' + lang);
        if (a.attr('href') !== href) bad.push(`${r.id}: data sheet href "${a.attr('href')}", expected "${href}"`);
        if (a.attr('download') === undefined) bad.push(`${r.id}: data sheet link has no download attribute`);
        if (!fs.existsSync(path.join(ROOT, href.slice(1)))) bad.push(`${r.id}: data sheet file missing ${href}`);
        if (!a.text().trim().startsWith(UI.datasheet_download[lang])) bad.push(`${r.id}: data sheet label "${a.text().trim()}"`);
      } else {
        const href = `${prefix}/?service=${fam.serviceParam}&item=${r.id}#contact`;
        if (a.attr('href') !== href) bad.push(`${r.id}: quote href "${a.attr('href')}", expected "${href}"`);
        if (a.text().trim() !== UI.request_quote[lang]) bad.push(`${r.id}: quote label "${a.text().trim()}"`);
      }
    });
    check(bad.length === 0, `${file}: ${bad.length} table problem(s): ${bad.slice(0, 5).join('; ')}`);
    }
    // A table with no filterable column has no filter script and keeps the tree in the rail
    if (!cols.some((c) => c.filter)) {
      check($('script#filter-defs').length === 0 && $('.filters, .spec-filter-slot').length === 0, `${file}: filter markup on a table with no filterable column`);
      check($('.prod-rail .cat-tree').length === 1 && $('#specs .cat-tree').length === 0, `${file}: the Categories tree must sit in the rail on a table without filters`);
      continue;
    }
    // Silo capacity units: strings inline, and every capacity figure hooked for conversion
    if ($('.silo-range').length) {
      let u = null;
      try { u = JSON.parse($('script#unit-defs[type="application/json"]').html()); } catch (e) { u = null; }
      check(!!u && ['t', 'bbl', 'lt'].every((k) => u.strings.names[k] && u.strings.symbols[k]), `${file}: script#unit-defs missing or incomplete`);
      const rowsN = $('.spec-table tbody tr[id]').length;
      check($('.spec-table td[data-t][data-bare]').length === rowsN, `${file}: capacity cells without data-t`);
      check($('.silo-range text[data-t]').length === fam.sizes.length, `${file}: size drawings without data-t`);
      check($('[data-cap-unit]').length === 1 && $('.silo-facts [data-t][data-t2]').length === 1 && $('.silo-render [data-t]').length === 1, `${file}: capacity header, range fact or render caption not hooked`);
    }
    // Filters: definitions inline, translated; no filter markup in the static HTML; script inlined once
    let defs = null;
    try { defs = JSON.parse($('script#filter-defs[type="application/json"]').html()); } catch (e) { defs = null; }
    check(!!defs, `${file}: script#filter-defs missing or not valid JSON`);
    if (defs) {
      const fcols = cols.filter((c) => c.filter);
      if (fam.specs.facets) {
        // Units and the metric lists are added by the generator; the inch lists are checked below with the table columns
        const mb = (fam.metric && fam.metric.bores) || [], units = defs.columns.shift(), extra = mb.length ? defs.columns.splice(-1) : [];
        const own = fam.specs.facets.units;
        check(units.key === 'units' && units.label === UI.facet_units[lang] && units.options.join() === 'inch,metric' && !units.links
          && units.names.inch === UI.facet_inch[lang] && units.names.metric === UI.facet_metric[lang], `${file}: units filter wrong`);
        const mtr = $('#metric tr[data-units="metric"]');
        check(mtr.length === mb.length && mb.every((r, i) => mtr.eq(i).attr('data-mbore') === r[0]
          && mtr.eq(i).children().eq(0).text() === r[0] && mtr.eq(i).children().eq(1).text() === r[1]), `${file}: metric rows do not match the data`);
        extra.forEach((d, i) => check(d.key === 'mbore' && d.label === UI.facet_bore[lang]
          && JSON.stringify(d.options) === JSON.stringify([...new Set(mb.map((r) => r[0]))]), `${file}: metric list ${d.key}`));
        check($(`#specs tr[data-units="${own}"]`).length === rows.length, `${file}: rows without data-units`);
      }
      check(JSON.stringify(defs.columns.map((c) => c.key)) === JSON.stringify(fcols.map((c) => c.key)), `${file}: filter-defs columns ${defs.columns.map((c) => c.key)} != ${fcols.map((c) => c.key)}`);
      defs.columns.forEach((d, i) => {
        const label = UI[fcols[i].filterLabel || `col_${d.key}`][lang];
        check(d.label === label, `${file}: filter label for ${d.key} is "${d.label}", expected "${label}"`);
      });
      if (fam.specs.facets) {
        check(defs.home === T.nodeUrl(PN, fam.parent, lang), `${file}: Clear All must lead to the page where the filter starts`);
        check(defs.strings.bushing === UI.facet_bushing[lang] && defs.strings.type === UI.facet_type[lang] && defs.strings.size === UI.facet_class[lang] && defs.strings.more === UI.facet_more[lang] && defs.strings.results === UI.facet_results[lang], `${file}: list filter strings not translated`);
        const sib = PN.filter((x) => x.parent === fam.parent && x.specs && x.specs.facets);
        check(JSON.stringify(defs.groups) === JSON.stringify({ bushing: [{ label: UI.facet_qd[lang], on: true }, { label: UI.facet_taper[lang] }, { label: UI.facet_hubs[lang], href: `${T.nodeUrl(PN, 'qd-hubs', lang)}${fam.hubSize ? `?size=${fam.hubSize}` : ''}` }], type: [['JA', 'SH', 'SDS', 'SD', 'SK', 'SF', 'E', 'F', 'J'], ['M', 'N', 'P'], []].map((sizes, i) => ({ label: `${UI.facet_type[lang]} ${i + 1}`, ...(sizes.includes(fam.specs.facets.typeLabel) ? { on: true } : sizes.length && { sizes }) })) }), `${file}: filter groups wrong`);
        check(defs.types.map((t) => t.label).join() === 'JA,SH,SDS,SD,SK,SF,E,F,J,M,N,P,W,S' && defs.types.filter((t) => t.rows || t.on).length === sib.length && sib.every((s) => defs.types.some((t) => t.label === s.specs.facets.typeLabel
          && (s.id === fam.id ? t.on && !t.rows : t.href === T.nodeUrl(PN, s.id, lang) && t.rows.length === s.specs.rows.length + ((s.metric && s.metric.bores) || []).length))), `${file}: list filter types do not match the sibling families`);
      }
      for (const [k, ui] of [['models', 'filter_models'], ['all', 'filter_all'], ['clear', 'filter_clear'], ['count', 'filter_count'], ['none', 'filter_none'], ['min', 'filter_min'], ['max', 'filter_max'], ['active', 'filter_active']]) {
        check(defs.strings && defs.strings[k] === UI[ui][lang], `${file}: filter-defs string "${k}" is "${defs.strings && defs.strings[k]}", expected UI.${ui}.${lang}`);
      }
      for (const c of fcols.filter((x) => x.filter !== 'range')) {
        const want = [...new Set(rows.map((r) => String(r[c.key])))].filter((v) => v !== '—');
        if (!c.rowOrder) want.sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
        const def = defs.columns.find((d) => d.key === c.key);
        check(!!def && JSON.stringify(def.options) === JSON.stringify(want), `${file}: ${c.key} options ${def && def.options} != ${want}`);
      }
    }
    check($('.filters').length === 0, `${file}: .filters markup in the static HTML (must be built by JS)`);
    const inl = $('script:not([type])').filter((_, el) => ($(el).html() || '').replace(/\r\n/g, '\n').trim() === (fam.specs.facets ? FACET_SRC : FILTER_SRC));
    check(inl.length === 1, `${file}: filter script inlined ${inl.length} times (expected 1)`);
    check(!/localStorage|document\.cookie|fetch\(|XMLHttpRequest/.test(FILTER_SRC + FACET_SRC), `${file}: filter script uses storage or network`);
    check($('.prod-rail').children().length === 0, `${file}: rail must be empty in static HTML on a family with rows (JS puts the filters there)`);
    check($('.cat-tree').length === 0, `${file}: no Categories tree on a family with spec filters`);
    check($(bores ? '.bores-main > .spec-filter-slot' : '#specs .spec-filter-slot').length === 1, `${file}: one .spec-filter-slot needed above the table for the phone filters`);
  }
}

const hubFile = path.join(ROOT, 'products/index.html');
if (fs.existsSync(hubFile)) {
  const $ = cheerio.load(fs.readFileSync(hubFile, 'utf-8'));
  const tiles = $('a.tile');
  const got = tiles.map((_, a) => $(a).attr('href')).get().join(' ');
  const want = T.childrenOf(PN, null).map((n) => T.nodeUrl(PN, n.id, 'en')).join(' ');
  check(got === want, `products/index.html: tile links are "${got}", expected "${want}"`);
}

// ── NAV (Task 7, spec §9) ───────────────────────────────────
// Every site page links to the Products hub from the desktop nav, the mobile menu and the footer
// (language-prefixed on language pages); Products is the active nav item only on Products pages;
// nav_products exists in every translations block; index.html has the quote_prefill template.
SECTION = 'nav';
function evalTranslations(raw, file) {
  const s = raw.indexOf('const translations = {');
  if (s === -1) return null;
  // The object closes at the first line that is exactly "};" after the start
  const m = /\r?\n\};/.exec(raw.slice(s));
  if (!m) return null;
  try {
    // Repo-owned source files only, the same eval the build scripts use (build-lang-pages.js)
    // eslint-disable-next-line no-eval
    return eval(`(${raw.slice(s + 'const translations = '.length, s + m.index + m[0].length - 1)})`);
  } catch (e) { check(false, `${file}: translations object does not evaluate (${e.message})`); return null; }
}
const SITE_PAGES = ['index.html', 'about.html', 'depot.html', 'projects.html', 'privacy.html']
  .concat(fs.readdirSync(path.join(ROOT, 'services')).filter((f) => f.endsWith('.html')).map((f) => `services/${f}`));
for (const lang of LANGS) {
  const prefix = lang === 'en' ? '' : `/${lang}`;
  const hub = `${prefix}/products/`;
  const pages = SITE_PAGES.map((rel) => ({ file: (lang === 'en' ? '' : `${lang}/`) + rel, isProduct: false }))
    .concat([{ file: hub.replace(/^\//, '') + 'index.html', isProduct: true }])
    .concat(PN.map((n) => ({ file: T.nodeUrl(PN, n.id, lang).replace(/^\//, '') + 'index.html', isProduct: true })));
  for (const { file, isProduct } of pages) {
    const abs = path.join(ROOT, file);
    if (!fs.existsSync(abs)) { check(false, `${file}: missing (nav check)`); continue; }
    const $ = cheerio.load(fs.readFileSync(abs, 'utf-8'));
    const desk = $(`.nav-links a[href="${hub}"]`).length;
    const mob = $(`.mobile-menu a[href="${hub}"]`).length;
    const foot = $(`.footer-links a[href="${hub}"]`).length;
    // Fix round 1: the full-screen menu must scroll when its links are taller than the screen (320x568)
    const css = $('style').map((_, el) => $(el).html()).get().join('\n');
    const menuRule = (css.match(/\.mobile-menu\s*\{[^}]*\}/) || [''])[0].replace(/\s+/g, ' ');
    check(/inset: ?0/.test(menuRule) && /overflow-y: ?auto/.test(menuRule) && /justify-content: ?safe center/.test(menuRule),
      `${file}: .mobile-menu rule must have inset:0, overflow-y:auto and justify-content:safe center (got "${menuRule.slice(0, 170)}")`);
    // Fix wave D1: the close button must not scroll away with the (scrollable) menu
    const closeRule = (css.match(/\.mobile-close\s*\{[^}]*\}/) || [''])[0].replace(/\s+/g, ' ');
    check(/position: ?fixed/.test(closeRule) && /top: ?20px/.test(closeRule) && /right: ?24px/.test(closeRule),
      `${file}: .mobile-close rule must have position:fixed; top:20px; right:24px (got "${closeRule.slice(0, 120)}")`);
    check(desk === 1, `${file}: desktop nav has ${desk} link(s) to ${hub} (expected 1)`);
    check(mob === 1, `${file}: mobile menu has ${mob} link(s) to ${hub} (expected 1)`);
    check(foot === 1, `${file}: footer has ${foot} link(s) to ${hub} (expected 1)`);
    const unprefixed = lang === 'en' ? 0 : $('a[href^="/products/"]').not('.footer-langs a').length;
    check(unprefixed === 0, `${file}: ${unprefixed} link(s) to /products/ without the /${lang} prefix`);
    const label = $(`.nav-links a[href="${hub}"]`).text().trim();
    if (desk === 1 && lang !== 'en') check(label !== 'Products', `${file}: Products nav label is English on a ${lang} page`);
    const activeProducts = $(`.nav-links a.active[href="${hub}"]`).length;
    const activeAll = $('.nav-links a.active').length;
    const isGold = (el) => /(^|;)\s*color:\s*var\(--gold\)/.test($(el).attr('style') || '');
    const mobGold = $(`.mobile-menu a[href="${hub}"]`).toArray().some(isGold);
    if (isProduct) {
      check(activeProducts === 1 && activeAll === 1, `${file}: Products must be the only active nav item (products active ${activeProducts}, active items ${activeAll})`);
      check(mobGold, `${file}: Products not highlighted in the mobile menu on a Products page`);
      const otherGold = $('.mobile-menu a').filter((_, el) => $(el).attr('href') !== hub && isGold(el)).length;
      check(otherGold === 0, `${file}: ${otherGold} other mobile-menu item(s) highlighted on a Products page`);
    } else {
      check(activeProducts === 0, `${file}: Products is the active nav item on a non-Products page`);
      check(!mobGold, `${file}: Products highlighted in the mobile menu on a non-Products page`);
    }
  }
}
for (const rel of ['index.html', 'about.html', 'depot.html', 'projects.html', 'privacy.html']) {
  const t = evalTranslations(fs.readFileSync(path.join(ROOT, rel), 'utf-8'), rel);
  check(!!t, `${rel}: translations object not found`);
  if (!t) continue;
  for (const lang of LANGS) {
    check(!!(t[lang] && typeof t[lang].nav_products === 'string' && t[lang].nav_products.trim()), `${rel}: translations.${lang}.nav_products missing`);
    if (rel === 'index.html') {
      // Top-level Products categories carry the landing page service card names
      for (const n of PN.filter((x) => x.parent == null)) {
        check(!!n.card && n.name[lang] === t[lang][`${n.card}_name`], `${n.id}: name.${lang} "${n.name[lang]}" differs from the landing page card ${n.card} "${n.card && t[lang][`${n.card}_name`]}"`);
      }
      const q = t[lang] && t[lang].quote_prefill;
      check(typeof q === 'string' && q.includes('{model}'), `${rel}: translations.${lang}.quote_prefill missing or without {model}`);
      check(q === UI.quote_prefill[lang], `${rel}: translations.${lang}.quote_prefill "${q}" differs from UI.quote_prefill.${lang}`);
    }
  }
}
{
  const home = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf-8');
  check(/reducers:\s*'Mechanical Power Transmission Equipment'/.test(home), 'index.html: ?service= map has no reducers entry');
  check(home.includes('^[A-Za-z0-9 ._/-]{1,60}$'), 'index.html: ?item= validation pattern missing');
}
// Fix round 2: the prefill must not move the scroll position away from #contact (setSelectionRange on
// an unfocused textarea scrolled the page 1450-2300 px short of the form), so no caret/focus/scroll calls.
for (const file of LANGS.map((l) => (l === 'en' ? '' : `${l}/`) + 'index.html')) {
  const raw = fs.readFileSync(path.join(ROOT, file), 'utf-8');
  const s = raw.indexOf('function prefillQuoteMessage(');
  check(s !== -1, `${file}: prefillQuoteMessage() not found`);
  if (s === -1) continue;
  const body = raw.slice(s, raw.indexOf('\n}', s) + 2);
  const bad = body.match(/setSelectionRange|selectionStart|selectionEnd|\.focus\(|scrollIntoView|scrollTo\(|\.select\(/g) || [];
  check(bad.length === 0, `${file}: prefillQuoteMessage() calls ${bad.join(', ')} (moves the page away from #contact)`);
  check(/msg\.value = tpl\.replace\('\{model\}', function \(\) \{ return item; \}\)/.test(body), `${file}: prefillQuoteMessage() no longer sets the value text-only with the $-safe replacer`);
}

// ════════════════════════════════════════════════════════════
// Task 8 sections (spec §10, §11.1). Expected sets come from the data through the build's own
// pageList(), so a page, sitemap URL or llms line is checked against what the data publishes.
// ════════════════════════════════════════════════════════════
const B = require('./build-product-pages');
const BASE = 'https://www.q2m.io';
const PL = B.pageList(NODES);
const pid = (pg) => (pg.node ? pg.node.id : null);
const urlOf = (id, lang) => T.nodeUrl(PL.pn, id, lang);
const fileOf = (url) => `${url.replace(/^\//, '')}index.html`;
const EXPECTED = []; // every generated page: { lang, id, kind, url, file }
for (const pg of PL.pages) for (const lang of LANGS) EXPECTED.push({ lang, id: pid(pg), kind: pg.kind, url: urlOf(pid(pg), lang), file: fileOf(urlOf(pid(pg), lang)) });
const readRoot = (rel) => (fs.existsSync(path.join(ROOT, rel)) ? fs.readFileSync(path.join(ROOT, rel), 'utf-8') : null);
const LOADED = new Map();
for (const e of EXPECTED) {
  const raw = readRoot(e.file);
  if (raw !== null) LOADED.set(e.file, { raw, $: cheerio.load(raw) });
}
const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const hasWord = (text, s) => new RegExp(`(^|[^\\p{L}\\p{N}])${reEsc(s)}($|[^\\p{L}\\p{N}])`, 'u').test(text);

// Unpublished fixture (spec §11.1 populated-only): a child of the first category with empty rows and
// live false, added in memory only. It must never become published, a page, a sitemap URL, an llms
// line or a tree link.
const FIRST_CAT = PL.pages.find((pg) => pg.kind === 'category');
const L5 = (s) => ({ en: s, es: s, pt: s, nl: s, fr: s });
const FIXTURE = {
  id: 'zz-unpublished-fixture', parent: FIRST_CAT ? FIRST_CAT.node.id : null, slug: 'zz-unpublished-fixture', order: 999,
  live: false, name: L5('Zz Unpublished Fixture'), description: L5('Fixture node that must stay unpublished.'),
  specs: { columns: [{ key: 'model', type: 'text' }], rows: [] },
};
const WITH_FIX = NODES.concat([FIXTURE]);

// ── TREE ────────────────────────────────────────────────────
SECTION = 'tree';
for (const e of EXPECTED) {
  const pg = LOADED.get(e.file);
  if (!pg) { check(false, `${e.file}: missing`); continue; }
  const { $ } = pg;
  const tree = $('.cat-tree');
  if ($('script#filter-defs').length) continue;
  if (tree.length !== 1) { check(false, `${e.file}: expected one .cat-tree, found ${tree.length}`); continue; }
  check(tree.is('div') && tree.attr('role') === 'navigation' && tree.attr('aria-label') === UI.categories[e.lang],
    `${e.file}: .cat-tree must be <div role="navigation" aria-label="${UI.categories[e.lang]}"> (got <${tree.prop('tagName')} role="${tree.attr('role')}" aria-label="${tree.attr('aria-label')}">)`);
  check(tree.find('nav').length === 0, `${e.file}: <nav> inside .cat-tree`);
  const hrefs = tree.find('a').map((_, a) => $(a).attr('href')).get();
  // Sizes under a grid with its own filter are not in the menu (owner request)
  const inMenu = (n) => !PL.pn.some((p) => p.id === n.parent && p.filterGrid);
  const want = [urlOf(null, e.lang)].concat(PL.pn.filter(inMenu).map((n) => urlOf(n.id, e.lang)));
  const missing = want.filter((u) => !hrefs.includes(u));
  const extra = hrefs.filter((u) => !want.includes(u));
  check(missing.length === 0, `${e.file}: tree is missing link(s) to ${missing.join(', ')}`);
  check(extra.length === 0, `${e.file}: tree has link(s) to unpublished or unknown page(s) ${extra.join(', ')}`);
  check(hrefs.length === want.length, `${e.file}: tree has ${hrefs.length} links, expected ${want.length} (hub + published nodes, no duplicates)`);
  const pre = e.lang === 'en' ? '/products/' : `/${e.lang}/products/`;
  const unpref = hrefs.filter((u) => !u.startsWith(pre));
  check(unpref.length === 0, `${e.file}: tree link(s) not under ${pre}: ${unpref.join(', ')}`);
  const cur = tree.find('[aria-current]');
  check(cur.length === 1 && cur.attr('aria-current') === 'page' && cur.attr('href') === e.url,
    `${e.file}: tree aria-current must be one link to the page itself (${e.url}); found ${cur.length}: ${cur.map((_, a) => `${$(a).attr('href')}=${$(a).attr('aria-current')}`).get().join(', ')}`);
}

// ── FILTER GRID (category whose filter narrows the grid of sizes) ──
SECTION = 'filter grid';
for (const cat of PL.pn.filter((n) => n.filterGrid)) {
  const sizes = PL.pn.filter((n) => n.parent === cat.id && !n.hubs).sort((a, b) => a.order - b.order);
  const hub = PL.pn.find((n) => n.parent === cat.id && n.hubs);
  for (const e of EXPECTED.filter((x) => x.url === urlOf(cat.id, x.lang))) {
    const { $ } = LOADED.get(e.file) || {};
    if (!$) { check(false, `${e.file}: missing`); continue; }
    let d = null;
    try { d = JSON.parse($('script#filter-defs').html()); } catch (err) { /* reported below */ }
    check(!!d && d.grid === true && d.columns.map((c) => c.key).join() === 'kind,units,type,bore,mbore', `${e.file}: grid filter definitions missing or wrong`);
    if (!d) continue;
    check($('.prod-rail').children().length === 0 && $('.tiles-first > .spec-filter-slot').length === 1, `${e.file}: the rail must be empty and the grid needs one .spec-filter-slot`);
    check($('script:not([type])').filter((_, el) => ($(el).html() || '').replace(/\r\n/g, '\n').trim() === FACET_SRC).length === 1, `${e.file}: filter script not inlined once`);
    check(swaps($), `${e.file}: products-swap.js missing or before the filter`);
    // The article under the tiles, complete, with the drawings of this language
    const art = cat.article[e.lang];
    const plain = (t) => t.replace(/\*/g, '');
    const said = $('.prod-main').text();
    const parts = art.body.flatMap((b) => (typeof b === 'string' ? [b] : b.h ? [b.h] : b.ul || (b.table ? b.table.flat() : [b.caption]))).concat(art.p1);
    const lost = parts.filter((t) => !said.includes(plain(t)));
    check($('.prod-main h1').text() === art.h1 && lost.length === 0, `${e.file}: article text missing: ${lost.slice(0, 2).join(' / ')}`);
    check($('.art-fig img').map((_, el) => $(el).attr('src')).get().join() === ['assembly', 'parts'].map((k) => `/assets/products/shaft-bushings/bushing-${k}${e.lang === 'en' ? '' : `-${e.lang}`}.svg`).join(), `${e.file}: article drawings`);
    check($('.art-fig[data-close]').length === 2 && $('script:not([type])').filter((_, el) => ($(el).html() || '').includes('.art-fig a')).length === 1, `${e.file}: Close button of the enlarged drawings`);
    const label = (n) => n.specs.facets.typeLabel;
    const tiles = $('.tiles > li[data-size]').map((_, el) => `${$(el).attr('data-size')} ${$(el).find('a').attr('href')}`).get();
    check(tiles.join() === sizes.map((n) => `${label(n)} ${urlOf(n.id, e.lang)}`).join(), `${e.file}: grid tiles do not match the sizes`);
    for (const n of sizes) {
      const t = d.types.find((x) => x.label === label(n));
      const inch = t && t.rows ? t.rows.filter((r) => r[1] === 'inch').map((r) => r[3]).join() : '';
      const mm = t && t.rows ? t.rows.filter((r) => r[1] === 'metric').map((r) => r[4]).join() : '';
      check(!!t && t.href === urlOf(n.id, e.lang) && inch === n.specs.rows.map((r) => r.bore).join() && mm === ((n.metric && n.metric.bores) || []).map((r) => r[0]).join(), `${e.file}: filter rows of size ${label(n)} differ from its page`);
    }
    // Hub tiles: one per size, in their own group, each opening the hub page at its size
    const want = hub.hubs.rows.map((r) => `${r.size} ${urlOf(hub.id, e.lang)}?size=${r.size} ${hub.hubs.tileLabel(r.size, e.lang)}`).join();
    check($('.tiles > li[data-hub]').map((_, el) => `${$(el).attr('data-hub')} ${$(el).find('a').attr('href')} ${$(el).find('.tile-name').text()}`).get().join() === want, `${e.file}: hub tiles do not match the hub sizes`);
    check(d.hubs.map((h) => `${h.label} ${h.href}`).join() === hub.hubs.rows.map((r) => `${r.size} ${urlOf(hub.id, e.lang)}?size=${r.size}`).join() && d.hubs.every((h) => JSON.stringify(h.rows) === '[["hubs","inch","1",null,null]]'), `${e.file}: hub entries of the filter`);
    check($('.tile-group').length === 2 && $('.tile-group').eq(0).find('li[data-hub]').length === 0 && $('.tile-group').eq(1).find('li[data-size]').length === 0
      && $('.tile-group-h').map((_, el) => $(el).text()).get().join('|') === `${UI.group_qd[e.lang]}|${UI.group_hubs[e.lang]}`, `${e.file}: tiles must be in two headed groups`);
    check(JSON.stringify(d.columns[0].names) === JSON.stringify({ qd: UI.facet_qd[e.lang], taper: UI.facet_taper[e.lang], hubs: UI.facet_hubs[e.lang] }) && d.columns[0].label === UI.facet_bushing[e.lang], `${e.file}: first filter list`);
    check(d.strings.count === UI.filter_count_sizes[e.lang] && d.strings.none === UI.filter_none_sizes[e.lang], `${e.file}: grid filter strings`);
  }
}

// ── HUB PAGE (all hub sizes in one place) ───────────────────
SECTION = 'hub page';
const HUB_DATA = require('./products-data/qd/hubs.json');
for (const hub of PL.pn.filter((n) => n.hubs)) {
  for (const e of EXPECTED.filter((x) => x.url === urlOf(hub.id, x.lang))) {
    const { $ } = LOADED.get(e.file) || {};
    if (!$) { check(false, `${e.file}: missing`); continue; }
    const cells = (tr) => $(tr).children().map((_, el) => $(el).text().trim()).get();
    const sizes = Object.keys(HUB_DATA);
    const dims = $('#dims tbody tr'), holes = $('#holes tbody tr');
    check(dims.length === sizes.length && holes.length === sizes.length, `${e.file}: a row per hub size is missing`);
    sizes.forEach((k, i) => {
      const h = HUB_DATA[k], a = cells(dims.eq(i)), b = cells(holes.eq(i));
      check(a.join('|') === [k, h.D, h.P, h.disc, h.B, h.W, h.S, h.BC, h.lb, h.kg].join('|') && dims.eq(i).attr('data-size') === k, `${e.file}: dimensions of hub ${k} are ${a.join('|')}`);
      check(b.slice(0, 4).join('|') === [k, h.tap, h.clear, h.screw].join('|') && b[4].startsWith(`${h.torque} lb·ft (`) && b[5] === h.gap.join(' – ') && holes.eq(i).attr('data-size') === k, `${e.file}: holes of hub ${k} are ${b.join('|')}`);
      const links = holes.eq(i).find('a').map((_, el) => $(el).attr('href')).get();
      const bushing = PL.pn.find((n) => n.hubSize === k);
      check(links.join() === `${urlOf(bushing.id, e.lang)},${e.lang === 'en' ? '' : `/${e.lang}`}/?service=reducers&item=${encodeURIComponent(`QD hub size ${k}`)}#contact`, `${e.file}: links of hub ${k}: ${links.join()}`);
    });
    for (const t of ['#dims', '#holes']) check($(`${t} thead th[scope="col"]`).length === $(`${t} tbody tr`).first().children().length, `${e.file}: ${t} headers and cells differ`);
    const pdf = $('#dims caption a.pdf-line');
    check(pdf.length === 1 && pdf.attr('href') === `/${hub.sheet}` && fs.existsSync(path.join(ROOT, hub.sheet)), `${e.file}: data sheet line`);
    check($('.hubs-side figure.geom-drawing').length === 1 && $('.hubs-side tbody th').map((_, el) => $(el).text()).get().join() === 'D,P,B,W,S,BC', `${e.file}: drawing with its letters`);
    check(!/\d mm\b/.test($('.prod-main').text()), `${e.file}: hub dimensions are in inches only (owner rule)`);
    let d = null;
    try { d = JSON.parse($('script#filter-defs').html()); } catch (err) { /* reported below */ }
    check(!!d && d.pick === true && d.home === urlOf(hub.parent, e.lang) && d.sizes.filter((s) => s.live).map((s) => s.label).join() === sizes.join() && d.sizes.length === 14, `${e.file}: size list of the filter`);
    check(!!d && JSON.stringify(d.groups.bushing) === JSON.stringify([{ label: UI.facet_qd[e.lang], href: `${urlOf(hub.parent, e.lang)}?kind=qd` }, { label: UI.facet_taper[e.lang] }, { label: UI.facet_hubs[e.lang], on: true }]), `${e.file}: first filter list`);
    check(swaps($) && $('.prod-rail').children().length === 0 && $('.spec-filter-slot').length === 1, `${e.file}: filter scripts or their places`);
  }
}

// ── TAKE-UP PAGE (inch and metric models in one place) ──────
SECTION = 'take-up page';
const TAKEUP_SRC = fs.readFileSync(path.join(__dirname, 'products-takeup-filter.js'), 'utf-8').replace(/\r\n/g, '\n').trim();
const TAKEUP_DATA = require('./products-data/takeup/takeup.json');
for (const fam of PL.pn.filter((n) => n.takeup)) {
  for (const e of EXPECTED.filter((x) => x.url === urlOf(fam.id, x.lang))) {
    const { $ } = LOADED.get(e.file) || {};
    if (!$) { check(false, `${e.file}: missing`); continue; }
    const order = $('.prod-main').children().map((_, el) => ($(el).attr('id') ? `#${$(el).attr('id')}` : $(el).attr('class').split(' ')[0])).get().join(' ');
    check(order === 'crumbs fam-top spec-filter-slot #sizes #dims #features bores-folds', `${e.file}: section order is "${order}"`);
    let d = null;
    try { d = JSON.parse($('script#filter-defs').html()); } catch (err) { /* reported below */ }
    check(!!d && d.units.map((u) => `${u.v} ${u.label}`).join() === `inch ${UI.facet_inch[e.lang]},metric ${UI.facet_metric[e.lang]}` && d.strings.shaft === UI.facet_shaft[e.lang] && d.strings.travel === UI.facet_travel[e.lang], `${e.file}: filter lists`);
    check($('script:not([type])').filter((_, el) => ($(el).html() || '').replace(/\r\n/g, '\n').trim() === TAKEUP_SRC).length === 1 && $('.prod-rail').children().length === 0, `${e.file}: filter script or its place`);
    for (const [u, frames] of Object.entries(TAKEUP_DATA)) {
      const trs = $(`#sizes .u-${u} tbody tr`);
      const rows = Object.entries(frames).flatMap(([f, s]) => s.rows.map((r) => ({ f, s, r })));
      check(trs.length === rows.length, `${e.file}: ${trs.length} ${u} models, data has ${rows.length}`);
      rows.forEach(({ f, s, r }, i) => {
        const tr = trs.eq(i), c = tr.children().map((_, el) => $(el).text().trim()).get();
        const want = [r.model, r.T, r.A, r.E, `${r.holes} × ${r.K}`, r.full, u === 'inch' ? r.lb : r.kg, u === 'inch' ? `${r.lbb} / ${r.kgb}` : r.kgb].join('|');
        const got = [c[0], ...c.slice(2, 9)].join('|');
        check(got === want && tr.attr('id') === r.model && tr.attr('data-units') === u && tr.attr('data-frame') === f && tr.attr('data-travel') === r.T, `${e.file}: model row is ${got}, expected ${want}`);
        const shafts = tr.find('.tu-fit').map((_, el) => $(el).attr('data-shaft')).get();
        check(shafts.length > 0 && shafts.join('|') === tr.attr('data-shaft') && shafts.every((b) => d && d.lists[u].shaft.includes(b)) && d.lists[u].travel.includes(r.T), `${e.file}: ${r.model}: shaft sizes or travel not in the filter`);
        const pdf = tr.find('a.ds-link').attr('href') || '';
        check(pdf.endsWith(`/${s.sheet}`) && fs.existsSync(path.join(ROOT, pdf)), `${e.file}: ${r.model}: data sheet ${pdf}`);
        check(tr.find('a').length === 1, `${e.file}: ${r.model}: only the data sheet link belongs in the row (owner request: no quote link)`);
      });
      for (const id of ['#dims', '#features']) check($(`${id} .u-${u} table`).length === 1 && $(`${id} .u-${u} thead th[data-frame]`).length === Object.keys(frames).length, `${e.file}: ${id} needs one ${u} table with a column per frame`);
      if (u === 'inch') check(!/\d mm\b/.test($('.u-inch').text()), `${e.file}: millimetres in the inch series (owner rule)`);
      else check(!/\d in\b/.test($('.u-metric table').text()), `${e.file}: inches in the metric tables (owner rule)`);
    }
  }
}

// ── UCT BEARING PAGE (same filter as the take-up page) ──────
SECTION = 'uct page';
const UCT_DATA = require('./products-data/uct/uct.json');
for (const fam of PL.pn.filter((n) => n.uct)) {
  for (const e of EXPECTED.filter((x) => x.url === urlOf(fam.id, x.lang))) {
    const { $ } = LOADED.get(e.file) || {};
    if (!$) { check(false, `${e.file}: missing`); continue; }
    const order = $('.prod-main').children().map((_, el) => ($(el).attr('id') ? `#${$(el).attr('id')}` : $(el).attr('class').split(' ')[0])).get().join(' ');
    check(order === 'crumbs fam-top spec-filter-slot #sizes #dims bores-folds', `${e.file}: section order is "${order}"`);
    let d = null;
    try { d = JSON.parse($('script#filter-defs').html()); } catch (err) { /* reported below */ }
    check(!!d && d.strings.shaft === UI.facet_shaft[e.lang] && !d.lists.inch.travel.length && !d.lists.metric.travel.length, `${e.file}: filter lists`);
    check($('script:not([type])').filter((_, el) => ($(el).html() || '').replace(/\r\n/g, '\n').trim() === TAKEUP_SRC).length === 1 && $('.prod-rail').children().length === 0, `${e.file}: filter script or its place`);
    check($('.uct-top .art-fig a img').length === 1 && $('script:not([type])').filter((_, el) => ($(el).html() || '').includes('.art-fig a')).length === 1, `${e.file}: enlarged picture`);
    check($('.uct-key dt').map((_, el) => $(el).text()).get().join() === ['d', ...Object.keys(UCT_DATA.housings[0].metric.dims)].join(), `${e.file}: key to the drawing letters`);
    const frames = urlOf('take-up-assemblies', e.lang);
    for (const u of ['inch', 'metric']) {
      const units = u === 'inch' ? UCT_DATA.inch : UCT_DATA.housings.map((h) => ({ unit: h.unit, shaft: h.d }));
      const trs = $(`#sizes .u-${u} tbody tr`);
      check(trs.length === units.length, `${e.file}: ${trs.length} ${u} units, data has ${units.length}`);
      units.forEach((r, i) => {
        const h = UCT_DATA.housings.find((x) => x.unit === r.unit.slice(0, 6)), tr = trs.eq(i);
        const got = tr.children().map((_, el) => $(el).text().trim()).get().join('|');
        const want = [r.shaft + (r.two ? ' *' : ''), r.unit, h[u].weight, h[u].C, h[u].C0, h.frame || '—'].join('|');
        check(got === want && tr.attr('id') === r.unit && tr.attr('data-units') === u && tr.attr('data-frame') === h.unit && tr.attr('data-shaft') === r.shaft && !!d && d.lists[u].shaft.includes(r.shaft), `${e.file}: unit row is ${got}, expected ${want}`);
        const a = tr.find('a');
        check(a.length === (h.frame ? 1 : 0) && (!h.frame || a.attr('href').split('?')[0] === frames), `${e.file}: ${r.unit}: frame link`);
      });
      const dims = $(`#dims .u-${u} tbody tr`).map((_, el) => $(el).children().map((__, c) => $(c).text()).get().join('|')).get().join('\n');
      check(dims === UCT_DATA.housings.map((h) => [h.unit, ...Object.values(h[u].dims)].join('|')).join('\n'), `${e.file}: ${u} dimensions differ from the data`);
      const pdf = $(`#sizes .u-${u} a.pdf-line`).attr('href') || '';
      check(pdf.endsWith(`/${UCT_DATA.sheet}`) && fs.existsSync(path.join(ROOT, pdf)), `${e.file}: data sheet ${pdf}`);
    }
    check(!/\d mm\b/.test($('.u-inch').text()) && !/\d in\b/.test($('.u-metric').text()), `${e.file}: units mixed in a series (owner rule)`);
  }
}

// ── BREADCRUMBS ─────────────────────────────────────────────
SECTION = 'breadcrumbs';
const urlToFile = (u) => { const p = u.replace(BASE, ''); return p.endsWith('/') ? `${p.slice(1)}index.html` : p.slice(1); };
for (const e of EXPECTED) {
  const pg = LOADED.get(e.file);
  if (!pg) { check(false, `${e.file}: missing`); continue; }
  const { $ } = pg;
  const lis = $('.crumbs li');
  const vis = lis.map((i, el) => {
    const a = $(el).children('a');
    const s = $(el).children('span[aria-current="page"]');
    return { name: $(el).text().trim(), url: a.length ? BASE + a.attr('href') : (s.length ? 'CURRENT' : null) };
  }).get();
  let bl = null;
  try {
    const ld = JSON.parse($('script[type="application/ld+json"]').html());
    bl = (ld['@graph'] || []).find((x) => x['@type'] === 'BreadcrumbList');
  } catch (err) { bl = null; }
  check(!!bl, `${e.file}: no BreadcrumbList in the JSON-LD`);
  if (!bl) continue;
  const items = bl.itemListElement || [];
  check(items.length === vis.length, `${e.file}: visible trail has ${vis.length} items, BreadcrumbList has ${items.length}`);
  items.forEach((it, i) => {
    const v = vis[i] || {};
    check(it.name === v.name, `${e.file}: breadcrumb ${i + 1} visible "${v.name}" != BreadcrumbList "${it.name}"`);
    if (i < items.length - 1) {
      check(it.item === v.url, `${e.file}: breadcrumb ${i + 1} visible link ${v.url} != BreadcrumbList item ${it.item}`);
      check(fs.existsSync(path.join(ROOT, urlToFile(it.item))), `${e.file}: breadcrumb ancestor ${it.item} has no file (${urlToFile(it.item)})`);
    } else {
      check(v.url === 'CURRENT', `${e.file}: last breadcrumb must be a <span aria-current="page">, not a link`);
      check(it.item === BASE + e.url, `${e.file}: last BreadcrumbList item ${it.item} is not the page ${BASE + e.url}`);
    }
  });
}

// ── POPULATED-ONLY / UNPUBLISHED ABSENCE / ORPHANS ──────────
SECTION = 'populated';
{
  // Independent oracle for spec §5: published iff rows or live copy, or a published descendant
  const own = (n) => !!((n.specs && Array.isArray(n.specs.rows) && n.specs.rows.length) || n.live === true);
  const pubFix = T.published(WITH_FIX);
  const desc = (id) => WITH_FIX.filter((n) => n.parent === id);
  const expectPub = (n) => own(n) || desc(n.id).some(expectPub);
  for (const n of WITH_FIX) check(pubFix.has(n.id) === expectPub(n), `${n.id}: published=${pubFix.has(n.id)}, expected ${expectPub(n)} (rows/live rule)`);
  check(!pubFix.has(FIXTURE.id), `fixture ${FIXTURE.id} (empty rows, live false) is published`);
  // The build's generators, run on data + fixture, produce exactly what they produce without it
  const ids = (pl) => pl.pages.map((pg) => `${pg.kind}:${pid(pg)}`).join(' ');
  check(ids(B.pageList(WITH_FIX)) === ids(PL), `pageList with the fixture differs: ${ids(B.pageList(WITH_FIX))}`);
  const lm = new Map();
  check(B.sitemapLines(WITH_FIX, lm, 'D').join('\n') === B.sitemapLines(NODES, lm, 'D').join('\n'), 'sitemap block generated with the fixture differs from the one without it');
  for (const full of [false, true]) check(B.llmsLines(WITH_FIX, full).join('\n') === B.llmsLines(NODES, full).join('\n'), `${full ? 'llms-full' : 'llms'} block generated with the fixture differs`);
  // On disk: no file, sitemap URL, llms line or tree link for any unpublished node (fixture included)
  const sm = readRoot('sitemap.xml') || '';
  const llms = [readRoot('llms.txt') || '', readRoot('llms-full.txt') || ''];
  const allTreeHrefs = new Set();
  for (const { $ } of LOADED.values()) $('.cat-tree a').each((_, a) => allTreeHrefs.add($(a).attr('href')));
  for (const n of WITH_FIX.filter((x) => !pubFix.has(x.id))) {
    for (const lang of LANGS) {
      const u = T.nodeUrl(WITH_FIX, n.id, lang);
      check(!fs.existsSync(path.join(ROOT, u.replace(/^\//, ''))), `unpublished ${n.id}: ${u} exists on disk`);
      check(!sm.includes(`<loc>${BASE}${u}</loc>`), `unpublished ${n.id}: ${BASE}${u} is in sitemap.xml`);
      check(!allTreeHrefs.has(u), `unpublished ${n.id}: tree link to ${u}`);
      llms.forEach((txt, k) => check(!txt.includes(BASE + u), `unpublished ${n.id}: ${BASE}${u} in ${k ? 'llms-full.txt' : 'llms.txt'}`));
    }
    llms.forEach((txt, k) => check(!hasWord(txt, n.name.en), `unpublished ${n.id}: name "${n.name.en}" in ${k ? 'llms-full.txt' : 'llms.txt'}`));
  }
  // Orphans: every file in the five products/ trees is an expected page (spec §10 stale output)
  const want = new Set(EXPECTED.map((e) => e.file));
  // Moved pages: the old address holds a redirect page to the new one and is not in the sitemap
  const { MOVED } = require('./products-categories');
  for (const [old, id] of Object.entries(MOVED)) {
    for (const lang of LANGS) {
      const f = `${lang === 'en' ? '' : `${lang}/`}products/${old}/index.html`;
      const to = BASE + urlOf(id, lang);
      want.add(f);
      const raw = readRoot(f) || '';
      check(raw.includes(`content="0; url=${to}"`) && raw.includes(`<link rel="canonical" href="${to}">`), `${f}: must redirect to ${to}`);
      check(!sm.includes(`<loc>${BASE}/${f.replace('index.html', '')}</loc>`), `${f}: old address still in sitemap.xml`);
    }
  }
  const walk = (dir, out) => {
    if (!fs.existsSync(dir)) return out;
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const abs = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(abs, out); else out.push(path.relative(ROOT, abs).replace(/\\/g, '/'));
    }
    return out;
  };
  const onDisk = LANGS.flatMap((l) => walk(path.join(ROOT, l === 'en' ? '' : l, 'products'), []));
  const orphans = onDisk.filter((f) => !want.has(f));
  check(orphans.length === 0, `orphan file(s) in the products trees: ${orphans.join(', ')}`);
}

// ── i18n ────────────────────────────────────────────────────
SECTION = 'i18n';
{
  // Data: every language map (an object with an "en" key) has all 5 languages, non-empty, and
  // language copies of objects have the same keys as English.
  const bad = [];
  const walkL = (v, where) => {
    if (!v || typeof v !== 'object') return;
    if (!Array.isArray(v) && Object.prototype.hasOwnProperty.call(v, 'en')) {
      for (const l of LANGS) {
        const x = v[l];
        const empty = x === undefined || x === null || (typeof x === 'string' && x.trim() === '') || (Array.isArray(x) && !x.length);
        if (empty) bad.push(`${where}.${l}`);
        else if (typeof x !== typeof v.en) bad.push(`${where}.${l} (type ${typeof x}, en is ${typeof v.en})`);
        else if (typeof x === 'object' && !Array.isArray(x)) {
          const k0 = Object.keys(v.en).sort().join(','); const k1 = Object.keys(x).sort().join(',');
          if (k0 !== k1) bad.push(`${where}.${l} keys differ from en`);
        }
      }
      for (const l of LANGS) walkL(v[l], `${where}.${l}`);
      return;
    }
    for (const [k, x] of Object.entries(v)) if (k !== 'rows') walkL(x, `${where}.${k}`);
  };
  walkL(UI, 'UI'); walkL(HUB, 'HUB');
  NODES.forEach((n) => walkL(n, n.id));
  check(bad.length === 0, `${bad.length} missing/empty language value(s) in the data: ${bad.slice(0, 6).join(', ')}`);
  // Pages: no data-i18n*; no English generated string on es/pt/nl/fr pages (visible text and the
  // alt / aria-label / title / placeholder attributes), compared against the English side of UI,
  // HUB and every published node's name and description.
  const strings = [];
  const addL = (m, key) => { if (m && typeof m.en === 'string') strings.push({ key, m }); };
  for (const [k, m] of Object.entries(UI)) addL(m, `UI.${k}`);
  for (const k of ['title', 'description', 'lead', 'moreLine']) addL(LANGS.reduce((o, l) => (o[l] = HUB[l][k], o), {}), `HUB.${k}`);
  for (const n of PL.pn) { addL(n.name, `${n.id}.name`); addL(n.description, `${n.id}.description`); if (n.tileImage) addL(n.tileImage.alt, `${n.id}.tileImage.alt`); }
  for (const e of EXPECTED) {
    const pg = LOADED.get(e.file);
    if (!pg) continue;
    const { $ } = pg;
    check($('[data-i18n],[data-i18n-html],[data-i18n-alt],[data-i18n-aria]').length === 0, `${e.file}: data-i18n attribute(s) left in the page`);
    if (e.lang === 'en') continue;
    const body = $('body').clone();
    body.find('script, style, noscript, .footer-langs').remove();
    const attrs = $('[alt],[aria-label],[title],[placeholder]').map((_, el) => ['alt', 'aria-label', 'title', 'placeholder'].map((a) => $(el).attr(a) || '').join(' | ')).get().join(' | ');
    const text = `${body.text().replace(/\s+/g, ' ')} | ${attrs} | ${$('title').text()} | ${$('meta[name="description"]').attr('content') || ''}`.replace(/Taper-Lock/g, '');   // trade name, the same in every language
    const hits = [];
    for (const { key, m } of strings) {
      const en = m.en;
      const loc = m[e.lang] || '';
      const pieces = en.split(/\{[^}]+\}/).map((s) => s.trim()).filter((s) => s.length >= 4);
      for (const p of pieces) if (!hasWord(loc, p) && hasWord(text, p)) hits.push(`${key} "${p}"`);
    }
    check(hits.length === 0, `${e.file}: English string(s) on a ${e.lang} page: ${hits.slice(0, 5).join('; ')}`);
  }
}

// ── SITEMAP ─────────────────────────────────────────────────
SECTION = 'sitemap';
{
  const sm = readRoot('sitemap.xml') || '';
  const locs = [...sm.matchAll(/<loc>\s*([^<]*?)\s*<\/loc>/g)].map((m) => m[1]);
  const isProd = (u) => /^https:\/\/www\.q2m\.io\/(?:(?:es|pt|nl|fr)\/)?products\//.test(u);
  const prod = locs.filter(isProd);
  const want = EXPECTED.map((e) => BASE + e.url);
  const missing = want.filter((u) => !prod.includes(u));
  const extra = prod.filter((u) => !want.includes(u));
  check(missing.length === 0, `sitemap.xml is missing ${missing.length} Products URL(s): ${missing.slice(0, 5).join(', ')}`);
  check(extra.length === 0, `sitemap.xml has ${extra.length} Products URL(s) that are not published pages: ${extra.slice(0, 5).join(', ')}`);
  check(prod.length === new Set(prod).size, `sitemap.xml lists a Products URL more than once`);
  check(new Set(locs).size === locs.length, `sitemap.xml has duplicate <loc> entries`);
  check(!/xhtml:link|xmlns:xhtml/.test(sm), 'sitemap.xml contains xhtml:link / xmlns:xhtml (plain <url> entries only)');
  const s = sm.indexOf(B.MARK.sitemap.start);
  const en = sm.indexOf(B.MARK.sitemap.end);
  check(sm.split(B.MARK.sitemap.start).length === 2 && sm.split(B.MARK.sitemap.end).length === 2 && s < en,
    `sitemap.xml needs exactly one ${B.MARK.sitemap.start} ... ${B.MARK.sitemap.end} block`);
  if (s !== -1 && en > s) {
    const inBlock = [...sm.slice(s, en).matchAll(/<loc>\s*([^<]*?)\s*<\/loc>/g)].map((m) => m[1]);
    check(inBlock.length === prod.length && inBlock.every(isProd), `sitemap.xml: ${prod.length - inBlock.filter(isProd).length} Products URL(s) outside the generated block, ${inBlock.filter((u) => !isProd(u)).length} other URL(s) inside it`);
    // Block is current: regenerating it from the data (keeping the file's dates) gives the same bytes
    const lastmods = new Map();
    for (const m of sm.matchAll(/<url>[\s\S]*?<loc>\s*([^<]*?)\s*<\/loc>[\s\S]*?<lastmod>\s*([^<]*?)\s*<\/lastmod>[\s\S]*?<\/url>/g)) lastmods.set(m[1], m[2]);
    const regen = B.spliceBlock(sm, 'sitemap.xml', B.MARK.sitemap, B.sitemapLines(NODES, lastmods, 'NO-DATE'), '</urlset>', 0);
    check(regen === sm, 'sitemap.xml products block is stale (differs from what build-product-pages.js generates); run npm run build-all');
    const bad = [...sm.slice(s, en).matchAll(/<lastmod>([^<]*)<\/lastmod>/g)].filter((m) => !/^\d{4}-\d{2}-\d{2}$/.test(m[1]));
    check(bad.length === 0, `sitemap.xml products block: ${bad.length} lastmod value(s) not YYYY-MM-DD`);
  }
  // Every hreflang alternate (and the canonical) on a Products page is itself a sitemap URL
  for (const e of EXPECTED) {
    const pg = LOADED.get(e.file);
    if (!pg) continue;
    const { $ } = pg;
    const alts = $('link[rel="alternate"][hreflang]').map((_, l) => $(l).attr('href')).get();
    check(alts.length === LANGS.length + 1, `${e.file}: ${alts.length} hreflang alternates (expected ${LANGS.length} + x-default)`);
    const notIn = [...new Set(alts.concat([$('link[rel="canonical"]').attr('href')]))].filter((u) => !locs.includes(u));
    check(notIn.length === 0, `${e.file}: hreflang/canonical URL(s) not in sitemap.xml: ${notIn.join(', ')}`);
  }
}

// ── LLMS ────────────────────────────────────────────────────
SECTION = 'llms';
for (const [rel, full] of [['llms.txt', false], ['llms-full.txt', true]]) {
  const txt = readRoot(rel) || '';
  const lines = txt.split(/\r?\n/);
  const si = lines.indexOf(B.MARK.llms.start);
  const ei = lines.indexOf(B.MARK.llms.end);
  const nStart = lines.filter((l) => l === B.MARK.llms.start).length;
  const nEnd = lines.filter((l) => l === B.MARK.llms.end).length;
  check(nStart === 1 && nEnd === 1 && si < ei, `${rel}: needs exactly one "${B.MARK.llms.start}" ... "${B.MARK.llms.end}" block (found ${nStart} / ${nEnd})`);
  const block = si !== -1 && ei > si ? lines.slice(si, ei + 1) : [];
  const urls = block.flatMap((l) => l.match(/https:\/\/www\.q2m\.io\/[^\s)]*/g) || []);
  const want = EXPECTED.filter((e) => e.lang === 'en').map((e) => BASE + e.url);
  const missing = want.filter((u) => !urls.includes(u));
  const extra = urls.filter((u) => !want.includes(u));
  check(missing.length === 0, `${rel}: products block is missing ${missing.join(', ')}`);
  check(extra.length === 0, `${rel}: products block lists URL(s) that are not published pages: ${extra.join(', ')}`);
  check(urls.length === want.length, `${rel}: products block has ${urls.length} URLs, expected ${want.length}`);
  for (const ent of B.llmsEntries(NODES)) {
    const line = block.find((l) => l.includes(`(${ent.url})`));
    check(!!line && line.includes(`[${ent.name}](${ent.url})`), `${rel}: no "[${ent.name}](${ent.url})" line in the products block`);
  }
  const outside = lines.filter((l, i) => (i < si || i > ei) && /q2m\.io\/(?:(?:es|pt|nl|fr)\/)?products\//.test(l));
  check(outside.length === 0, `${rel}: ${outside.length} Products URL line(s) outside the generated block: ${outside.slice(0, 2).join(' | ')}`);
  if (block.length) {
    const regen = B.spliceBlock(txt, rel, B.MARK.llms, B.llmsLines(NODES, full), '## About page and Privacy Policy', 1);
    check(regen === txt, `${rel}: products block is stale (differs from what build-product-pages.js generates); run npm run build-all`);
  }
}

// Fix wave D2: spliceBlock with BOTH markers gone must fail loudly when the file already has
// Products URLs/lines (no second block), and still insert into a file that has none.
{
  const cases = [
    ['sitemap.xml', B.MARK.sitemap, '</urlset>', 0, (l) => /\/products\//.test(l)],
    ['llms.txt', B.MARK.llms, '## About page and Privacy Policy', 1, (l) => /\/products\/|^## Products/.test(l)],
  ];
  for (const [rel, mark, anchor, gap, isProd] of cases) {
    const raw = readRoot(rel) || '';
    const noMarks = raw.split('\n').filter((l) => !l.includes(mark.start) && !l.includes(mark.end)).join('\n');
    let err = '';
    try { B.spliceBlock(noMarks, rel, mark, ['NEW BLOCK'], anchor, gap); } catch (e) { err = e.message; }
    check(err.startsWith(`${rel}:`) && /Products/.test(err), `${rel}: spliceBlock without markers but with Products content must throw (got ${err ? `"${err}"` : 'no error'})`);
    let s = raw.indexOf(mark.start); s = raw.lastIndexOf('\n', s) + 1;
    const e = raw.indexOf(mark.end) + mark.end.length;
    const clean = (raw.slice(0, s) + raw.slice(e)).split('\n').filter((l) => !isProd(l)).join('\n');
    let out = null;
    try { out = B.spliceBlock(clean, rel, mark, ['NEW BLOCK'], anchor, gap); } catch (x) { out = x.message; }
    check(typeof out === 'string' && out.split('NEW BLOCK').length === 2, `${rel}: spliceBlock into a file with no block and no Products content must insert once (got ${String(out).slice(0, 80)})`);
  }
}

// ── TRACKING ────────────────────────────────────────────────
// No storage, cookies, analytics, beacons or fetch in the Products pages or the filter script. The only
// third-party requests are the cloned shell's Google Fonts and the jsdelivr flag CSS (site-wide, allow-listed by URL).
SECTION = 'tracking';
{
  const GF = 'https://fonts.googleapis.com/css2?family=Oswald:wght@600;700&family=Barlow+Condensed:ital,wght@0,300;0,400;0,600;0,700;0,800;0,900;1,700&family=Barlow:wght@300;400;500;600&family=Share+Tech+Mono&display=swap';
  const ALLOW = new Set([GF, 'https://fonts.googleapis.com', 'https://fonts.gstatic.com', 'https://cdn.jsdelivr.net',
    'https://cdn.jsdelivr.net/gh/lipis/flag-icons@7.2.3/css/flag-icons.min.css']);
  const BAD = /localStorage|document\.cookie|gtag|analytics|sendBeacon|XMLHttpRequest|fetch\s*\(/i;
  const filt = readRoot('scripts/products-filters.js');
  check(filt !== null, 'scripts/products-filters.js: missing');
  const srcs = [...LOADED.entries()].map(([f, p]) => [f, p.raw]).concat(filt === null ? [] : [['scripts/products-filters.js', filt]]);
  // One exception: products-swap.js fetches the site's own bushing pages in place of a page load (same origin only)
  const code = SWAP_SRC.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
  check((code.match(new RegExp(BAD.source, 'gi')) || []).join() === 'fetch(' && code.includes('fetch(path)') && code.includes('a.origin === location.origin'),
    'scripts/products-swap.js: only one fetch, of a page of this site, is allowed');
  for (const [f, page] of srcs) {
    const raw = page.replace(/\r\n/g, '\n').replace(SWAP_SRC, () => '');
    const m = raw.match(new RegExp(BAD.source, 'gi')) || [];
    check(m.length === 0, `${f}: tracking/storage/network string(s): ${[...new Set(m)].join(', ')}`);
    if (!f.endsWith('.html')) continue;
    // Raw tag scan (also sees markup inside <noscript>): resource URLs of script/link/img/source/iframe/...
    const off = [];
    for (const t of raw.matchAll(/<(script|link|img|source|iframe|embed|object|audio|video|track)\b[^>]*>/gi)) {
      if (/^link$/i.test(t[1]) && /rel=["'](?:canonical|alternate)["']/i.test(t[0])) continue;
      for (const a of t[0].matchAll(/\s(?:src|href|srcset|data|poster)=["']([^"']+)["']/gi)) {
        const u = a[1].replace(/&amp;/g, '&');
        if (/^(https?:)?\/\//i.test(u) && !u.startsWith(`${BASE}/`) && !ALLOW.has(u)) off.push(u);
      }
    }
    check(off.length === 0, `${f}: third-party resource(s) not on the allow-list: ${off.slice(0, 3).join(', ')}`);
  }
}

// ── CONTRAST ────────────────────────────────────────────────
// The Products CSS never colours text with --text-3; and no shell rule that does matches anything
// inside main.products-page (the shell's .page-hero p.page-updated rule is removed with the hero).
SECTION = 'contrast';
{
  const TEXT3 = /(^|[{;\s])color\s*:\s*var\(\s*--text-3\s*\)/;
  const rules = (css) => [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ sel: m[1].trim(), body: m[2] }));
  for (const e of EXPECTED) {
    const pg = LOADED.get(e.file);
    if (!pg) continue;
    const { $ } = pg;
    const pc = $('style#products-css');
    check(pc.length === 1, `${e.file}: expected one <style id="products-css">, found ${pc.length}`);
    if (pc.length !== 1) continue;
    const prs = rules(pc.html());
    const unscoped = prs.filter((r) => r.sel.split(',').some((s) => !s.trim().startsWith('.products-page')));
    check(unscoped.length === 0, `${e.file}: products CSS rule(s) not scoped to .products-page: ${unscoped.map((r) => r.sel).slice(0, 3).join(' | ')}`);
    const t3 = prs.filter((r) => TEXT3.test(`;${r.body}`));
    check(t3.length === 0, `${e.file}: products CSS sets text colour with --text-3: ${t3.map((r) => r.sel).join(' | ')}`);
    const main = $('main.products-page');
    const shell = $('style').not('#products-css').map((_, s) => $(s).html()).get().join('\n');
    for (const r of rules(shell).filter((x) => TEXT3.test(`;${x.body}`))) {
      for (const sel of r.sel.split(',')) {
        const plain = sel.replace(/::?[a-z-]+(\([^)]*\))?/gi, '').trim();
        let n = 0;
        try { n = main.find(plain).length + (main.is(plain) ? 1 : 0); } catch (err) { n = -1; }
        check(n === 0, `${e.file}: shell rule "${sel.trim()}" sets color:var(--text-3) and matches ${n === -1 ? '(unparseable selector)' : n} element(s) in the Products content`);
      }
    }
  }
}

// ── ASSETS ──────────────────────────────────────────────────
SECTION = 'assets';
{
  const OIL = /\b(Agip|Aral|Castrol|Esso|Mobil|Shell|Texaco|Danfoss)\b/g;
  for (const e of EXPECTED) {
    const pg = LOADED.get(e.file);
    if (!pg) continue;
    const { $, raw } = pg;
    const refs = $('img[src]').map((_, el) => $(el).attr('src')).get()
      .concat($('source[srcset]').map((_, el) => $(el).attr('srcset').split(',').map((c) => c.trim().split(/\s+/)[0])).get());
    const dir = path.posix.dirname(e.file);
    const gone = refs.filter((u) => !/^(https?:|data:)/.test(u)).filter((u) => {
      const clean = u.split(/[?#]/)[0];
      const rel = clean.startsWith('/') ? clean.slice(1) : path.posix.join(dir, clean);
      return !fs.existsSync(path.join(ROOT, rel));
    });
    check(gone.length === 0, `${e.file}: ${gone.length} image reference(s) not found on disk: ${gone.slice(0, 3).join(', ')}`);
    if (e.lang !== 'en') {
      const bad = raw.match(/(^|[^/\w.-])assets\/[^"' )]*/g) || [];
      check(bad.length === 0, `${e.file}: ${bad.length} assets/ path(s) without a leading slash`);
    }
  }
  // Every file in the five products/ trees (not only the expected pages): no oil-maker names
  const walk = (dir, out) => {
    if (!fs.existsSync(dir)) return out;
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const abs = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(abs, out); else out.push(abs);
    }
    return out;
  };
  const files = LANGS.flatMap((l) => walk(path.join(ROOT, l === 'en' ? '' : l, 'products'), []));
  check(files.length > 0, 'no files in the products/ trees');
  for (const abs of files) {
    const m = fs.readFileSync(abs, 'utf-8').match(OIL) || [];
    check(m.length === 0, `${path.relative(ROOT, abs).replace(/\\/g, '/')}: names ${[...new Set(m)].join(', ')}`);
  }
}

for (const [s, t] of Object.entries(TALLY)) console.log(`  ${s.padEnd(12)} ${t.passed} passed, ${t.failed} failed`);
console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
