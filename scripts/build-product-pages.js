#!/usr/bin/env node
/**
 * build-product-pages.js
 *
 * Generates the Products catalogue from the node tree in scripts/products-data.js, in all five languages:
 *   products/index.html                                   hub (tile grid of published top-level nodes)
 *   products/<category>/index.html                        category (breadcrumb, intro, tile grid of children)
 *   products/<category>/<family>/index.html               family (breadcrumb, copy, CTA)
 *   {es,pt,nl,fr}/products/...                            same paths per language
 *
 * Only published nodes (products-tree.js published()) produce pages; stale generated .html files under the
 * five products/ trees are deleted. The page shell (head, CSS, nav, footer, CTA, scripts) is cloned from
 * about.html, like build-service-pages.js. Text is baked per language (no client-side translation).
 *
 * It also owns one generated block in each of sitemap.xml (<!-- products:start --> ... <!-- products:end -->,
 * one <url> per published page x language; lastmod is refreshed afterwards by update-sitemap-lastmod.js),
 * llms.txt and llms-full.txt (same markers, Markdown links, English). Edit the data,
 * not the blocks. Files are only rewritten when their bytes change; each file keeps its line endings.
 *
 * Usage:  cd scripts && node build-product-pages.js
 */

'use strict';

const fs      = require('fs');
const path    = require('path');
const vm      = require('vm');
const cheerio = require('cheerio');
const { setShareAlt } = require('./share-alts');
const T       = require('./products-tree');
const { UI, NODES, HUB } = require('./products-data');
const { MOVED } = require('./products-categories');

const ROOT = path.resolve(__dirname, '..');
const BASE = 'https://www.q2m.io';

const LANGS = [
  { code: 'en', htmlLang: 'en',    ogLocale: 'en_TT',  dir: ''    },
  { code: 'es', htmlLang: 'es',    ogLocale: 'es_419', dir: 'es/' },
  { code: 'pt', htmlLang: 'pt-BR', ogLocale: 'pt_BR',  dir: 'pt/' },
  { code: 'nl', htmlLang: 'nl',    ogLocale: 'nl_NL',  dir: 'nl/' },
  { code: 'fr', htmlLang: 'fr',    ogLocale: 'fr_FR',  dir: 'fr/' },
];
const HREFLANG = { en: 'en', es: 'es', pt: 'pt-BR', nl: 'nl', fr: 'fr' };
const PAGE_LINKS = new Set(['/depot.html', '/projects.html', '/about.html', '/privacy.html']);
const MAX_DESC = 160;
const FIRST_ROW = 4; // tiles per row on desktop; the first row loads eagerly

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const attr = (s) => esc(s).replace(/"/g, '&quot;');
const asset = (f) => (f.startsWith('/') ? f : `/${f}`);

function loadTranslations(raw) {
  const start = raw.indexOf('const translations = {');
  const fn    = raw.indexOf('function applyTranslations');
  if (start === -1 || fn === -1) throw new Error('could not locate the translations object');
  const end = raw.lastIndexOf('};', fn);
  // The object literal comes from this repository's own source page; evaluate it in an empty sandbox.
  return vm.runInNewContext(`(${raw.slice(start + 'const translations = '.length, end + 1)})`, Object.create(null));
}

// ── DATA: published set, image check (validate() runs first in main) ──
const PUB = T.published(NODES);
const PNODES = NODES.filter((n) => PUB.has(n.id));
const kids = (id) => T.childrenOf(PNODES, id);
const nodeById = new Map(NODES.map((n) => [n.id, n]));

function checkImages() {
  const missing = [];
  const need = (f, where) => { if (!f || !fs.existsSync(path.join(ROOT, f))) missing.push(`${where}: ${f}`); };
  for (const n of PNODES) {
    if (n.tileImage) need(n.tileImage.file, `${n.id}.tileImage.file`);
    (n.sheets || (n.sheet ? [{ file: n.sheet }] : [])).forEach((d) => need(d.file, `${n.id}.sheet`));
    if (n.drawing) { need(n.drawing.file, `${n.id}.drawing.file`); need(n.drawing.jpg, `${n.id}.drawing.jpg`); }
    (n.images || []).forEach((im, i) => { need(im.file, `${n.id}.images[${i}].file`); if (im.jpg) need(im.jpg, `${n.id}.images[${i}].jpg`); });
  }
  if (missing.length) throw new Error(`missing image file(s):\n  ${missing.join('\n  ')}`);
}

const aboutRaw = fs.readFileSync(path.join(ROOT, 'about.html'), 'utf-8');
const aboutT   = loadTranslations(aboutRaw);

// ── PAGES ───────────────────────────────────────────────────
// page: { kind: 'hub' | 'category' | 'family', node (null for hub) }
const nodeId = (page) => (page.node ? page.node.id : null);
const relUrl = (lang, page) => T.nodeUrl(PNODES, nodeId(page), lang.code);
const absUrl = (lang, page) => BASE + relUrl(lang, page);
const isFamily = (n) => !!(n.copy || (n.specs && n.specs.rows && n.specs.rows.length) || n.live);

function pageText(page, code) {
  if (page.kind === 'hub') {
    const h = HUB[code];
    return { title: h.title, description: h.description, h1Html: esc(UI.products[code]), lead: h.lead };
  }
  const n = page.node;
  if (page.kind === 'family' && n.copy) {
    const c = n.copy[code];
    return { title: c.title, description: c.description, h1Html: c.h1Html, lead: c.lead };
  }
  return {
    title: `${n.name[code]} — ${UI.products[code]} | Q2 Machines`,
    description: n.description[code],
    h1Html: esc(n.article ? n.article[code].h1 : n.name[code]),
    lead: n.intro ? n.intro[code] : n.description[code],
  };
}

// Visible breadcrumb trail (also the BreadcrumbList): Home › Products › ...ancestors › page
function trail(lang, page) {
  const code = lang.code;
  const items = [
    { name: UI.crumb_home[code], url: `${BASE}/${lang.dir}` },
    { name: UI.products[code], url: BASE + T.nodeUrl(PNODES, null, code) },
  ];
  if (page.node) for (const n of T.pathTo(PNODES, page.node.id)) items.push({ name: n.name[code], url: BASE + T.nodeUrl(PNODES, n.id, code) });
  return items;
}

function crumbsHtml(lang, page) {
  const items = trail(lang, page);
  const lis = items.map((x, i) => (i === items.length - 1
    ? `        <li><span aria-current="page">${esc(x.name)}</span></li>`
    : `        <li><a href="${attr(x.url.replace(BASE, ''))}">${esc(x.name)}</a></li>`)).join('\n');
  return `
      <div class="crumbs" role="navigation" aria-label="${attr(UI.crumbs_label[lang.code])}">
        <ol>
${lis}
        </ol>
      </div>`;
}

function breadcrumbSchema(lang, page, url) {
  return {
    '@type': 'BreadcrumbList',
    '@id': `${url}#breadcrumb`,
    itemListElement: trail(lang, page).map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.name, item: x.url })),
  };
}

function collectionSchema(lang, page, p, url) {
  const list = kids(nodeId(page));
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${url}#webpage`,
        url,
        name: p.title,
        description: p.description,
        inLanguage: lang.htmlLang,
        isPartOf: { '@id': `${BASE}/#website` },
        breadcrumb: { '@id': `${url}#breadcrumb` },
        about: { '@id': `${BASE}/#organization` },
        mainEntity: { '@id': `${url}#list` },
      },
      {
        '@type': 'ItemList',
        '@id': `${url}#list`,
        itemListElement: list.map((n, i) => ({ '@type': 'ListItem', position: i + 1, name: n.name[lang.code], url: BASE + T.nodeUrl(PNODES, n.id, lang.code) })),
      },
      breadcrumbSchema(lang, page, url),
    ],
  };
}

function familySchema(lang, page, p, url) {
  const n = page.node;
  const graph = [
    {
      '@type': 'WebPage',
      '@id': `${url}#webpage`,
      url,
      name: p.title,
      description: p.description,
      inLanguage: lang.htmlLang,
      isPartOf: { '@id': `${BASE}/#website` },
      breadcrumb: { '@id': `${url}#breadcrumb` },
      publisher: { '@id': `${BASE}/#organization` },
    },
  ];
  if (n.brand) {
    graph[0].about = { '@id': `${url}#brand` };
    graph.push({ '@type': 'Brand', '@id': `${url}#brand`, name: n.brand.name, url: n.brand.url });
  }
  graph.push(breadcrumbSchema(lang, page, url));
  const faq = n.copy && n.copy[lang.code].faq;
  if (faq && faq.length) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      inLanguage: lang.htmlLang,
      mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}

// ── TREE ────────────────────────────────────────────────────
function treeHtml(lang, page) {
  const code = lang.code;
  const current = nodeId(page);
  const onPath = new Set(current ? T.pathTo(PNODES, current).map((n) => n.id) : []);
  const cur = (id) => (id === current ? ' aria-current="page"' : '');
  const label = (n) => (n.menu || n.name)[code];   // short side panel label where the name would wrap
  const link = (id, name) => `<a href="${attr(T.nodeUrl(PNODES, id, code))}"${cur(id)}>${esc(name)}</a>`;
  const level = (parent, depth) => {
    const pad = '  '.repeat(depth);
    return kids(parent).map((n) => {
      const ch = n.filterGrid ? [] : kids(n.id);   // a grid with its own filter: its page lists the children
      if (!ch.length) return `${pad}<li>${link(n.id, label(n))}</li>`;
      // Branch: the link and the disclosure are siblings, so no link sits inside <summary> (axe nested-interactive).
      // The summary is a 44 px toggle named after the node; its children list sits below the link.
      return `${pad}<li class="tree-branch">${link(n.id, label(n))}<details${onPath.has(n.id) ? ' open' : ''}><summary class="tree-toggle"><span class="vh">${esc(label(n))}</span></summary>\n${pad}  <ul>\n${level(n.id, depth + 2)}\n${pad}  </ul>\n${pad}</details></li>`;
    }).join('\n');
  };
  return `
      <div class="cat-tree" role="navigation" aria-label="${attr(UI.categories[code])}">
        <details class="cat-tree-box"${page.kind === 'hub' ? ' open' : ''}>
          <summary class="cat-tree-head">${esc(UI.categories[code])}</summary>
          <ul class="cat-tree-root">
            <li>${link(null, UI.all_categories[code])}</li>
${level(null, 6)}
          </ul>
        </details>
      </div>`;
}

// ── TILES ───────────────────────────────────────────────────
// Grid with a filter: the bushing sizes and, under their own heading, one tile per hub size (all lead to the hub page)
const hubPage = (n) => kids(n.id).find((x) => x.hubs);
const hubHref = (hub, code, size) => `${T.nodeUrl(PNODES, hub.id, code)}${size ? `?size=${size}` : ''}`;
function groupsHtml(lang, n) {
  const code = lang.code;
  const hub = hubPage(n);
  const im = hub.tileImage;
  const group = (id, heading, list) => `
      <div class="tile-group">
        <p class="tile-group-h" id="${id}">${esc(heading)}</p>${list}
      </div>`;
  const hubs = hub.hubs.rows.map((r) => `        <li data-hub="${attr(r.size)}"><a class="tile" href="${attr(hubHref(hub, code, r.size))}"><span class="tile-img tile-img-sm"><img src="${attr(asset(im.file))}" width="${im.w}" height="${im.h}" alt="${attr(im.alt[code])}" loading="lazy" decoding="async"><span class="tile-size" aria-hidden="true">${esc(r.size)}</span></span><span class="tile-name">${esc(hub.hubs.tileLabel(r.size, code))}</span></a></li>`);
  return `
      <div class="tile-groups">${group('tiles-qd', UI.group_qd[code], tilesHtml(lang, n.id, 'tiles-qd'))}${group('tiles-hubs', UI.group_hubs[code], `
      <ul class="tiles" aria-labelledby="tiles-hubs">
${hubs.join('\n')}
      </ul>`)}
      </div>`;
}

function tilesHtml(lang, parent, labelledBy) {
  const code = lang.code;
  const { filterGrid } = (parent != null && nodeById.get(parent)) || {};
  const items = kids(parent).filter((n) => !n.hubs).map((n, i) => {
    const href = attr(T.nodeUrl(PNODES, n.id, code));
    const name = `<span class="tile-name">${esc((n.tileLabel || n.name)[code])}</span>`;
    if (!n.tileImage) return `        <li><a class="tile tile-text" href="${href}">${name}</a></li>`;
    const im = n.tileImage;
    const lazy = i >= FIRST_ROW ? ' loading="lazy"' : '';
    const size = n.tileLabel ? `<span class="tile-size" aria-hidden="true">${esc(n.specs.facets.typeLabel)}</span>` : '';   // the label already says it
    // The visible name is below the picture; the alt text says what the picture shows (owner request, for image search)
    return `        <li${filterGrid ? ` data-size="${attr(n.specs.facets.typeLabel)}"` : ''}><a class="tile" href="${href}"><span class="tile-img${n.tileLabel ? ' tile-img-sm' : ''}${im.fill ? ' tile-img-fill' : ''}"><img src="${attr(asset(im.file))}" width="${im.w}" height="${im.h}" alt="${attr(im.alt[code])}"${lazy} decoding="async">${size}</span>${name}</a></li>`;
  });
  return `
      <ul class="tiles" ${labelledBy ? `aria-labelledby="${labelledBy}"` : `aria-label="${attr(parent == null ? UI.all_categories[code] : nodeById.get(parent).name[code])}"`}>
${items.join('\n')}
      </ul>`;
}

// ── FAMILY SECTIONS ─────────────────────────────────────────
// "DCP^1.12" in the data becomes a superscript
const li = (arr) => arr.map((x) => `          <li>${esc(x).replace(/\^(\d+(?:[.,]\d+)?)/g, '<sup>$1</sup>')}</li>`).join('\n');
const sec = (id, heading, inner) => `
      <section id="${id}" class="content-block">
        <h2>${esc(heading)}</h2>
${inner}
      </section>`;

const pictureHtml = (im, code) => `<picture><source type="image/webp" srcset="${attr(asset(im.file))}"><img src="${attr(asset(im.jpg))}" width="${im.w}" height="${im.h}" alt="${attr(im.alt[code])}" decoding="async"></picture>`;

function heroHtml(lang, n) {
  const ims = n.images || [];
  if (!ims.length) return '';
  const figs = ims.map((im, i) => {
    const lazy = i > 0 ? ' loading="lazy"' : '';
    const img = `<img src="${attr(asset(im.jpg || im.file))}" width="${im.w}" height="${im.h}" alt="${attr(im.alt[lang.code])}"${lazy} decoding="async">`;
    const pic = im.jpg ? `<picture><source type="image/webp" srcset="${attr(asset(im.file))}">${img}</picture>` : img;
    return `        ${pic}`;
  });
  return `
      <figure class="fam-hero">
${figs.join('\n')}${n.copy && n.copy[lang.code].heroCaption ? `
        <figcaption>${esc(n.copy[lang.code].heroCaption)}</figcaption>` : ''}
      </figure>`;
}

// ── SPEC TABLE (spec §7.1) ──────────────────────────────────
// Full table in the static HTML. Each row carries data-* equal to its visible cells; units live in
// the headers only. The filter UI is built by products-filters.js: in the rail on desktop, in
// .spec-filter-slot on phones. On these pages the Categories tree moves into #specs (spec revision).
const hasRows = (n) => !!(n && n.specs && n.specs.rows && n.specs.rows.length);
const colLabel = (c, code) => UI[`col_${c.key}`][code];
// Imperial equivalent of a metric table figure; a footprint "A × B" converts both sides.
// Lengths round to the nearest 1/2 in, as on the silo data sheets.
function imperial(unit, value) {
  if (unit === 'lb') return `${Math.round(value * 2.20462262)} lb`;
  return String(value).split(' × ').map((mm) => {
    const half = Math.round(mm / 25.4 * 2);
    const inches = (half % 24) / 2;
    return `${Math.floor(half / 24)}'-${Math.floor(inches)}${inches % 1 ? ' 1/2' : ''}"`;
  }).join(' × ');
}
const datasheetHref = (n, size, code) => (n.datasheet ? asset(n.datasheet.replace('{size}', size).replace('{lang}', code === 'en' ? '' : `-${code}`)) : null);
const DS_ICON = '/assets/products/icons/pdf-datasheet.webp';
// Filters are shown only when a column asks for one; a short table keeps the Categories tree in the rail.
const hasFilters = (n) => hasRows(n) && n.specs.columns.some((c) => c.filter);
const quoteHref = (n, r) => `/?service=${n.serviceParam}&item=${encodeURIComponent(r.id)}#contact`;

function rowLink(n, r, code) {
  const ds = datasheetHref(n, r.size, code);
  if (ds) return `<a class="ds-link" href="${attr(ds)}" download title="${attr(UI.datasheet_download[code])}"><img src="${DS_ICON}" width="28" height="28" alt="" loading="lazy" decoding="async"><span class="vh">${esc(UI.datasheet_download[code])} ${esc(r.model)}</span></a>`;
  return `<a href="${attr(quoteHref(n, r))}">${esc(UI.request_quote[code])}</a>`;
}

// opts: heading / note override the defaults; before is extra HTML above the table.
function specsHtml(lang, page, opts = {}) {
  const code = lang.code;
  const n = page.node;
  const cols = n.specs.columns;
  const capId = `spec-cap-${n.id}`;
  const head = cols.map((c) => {
    const conv = n.capUnits && c.key === 'cap';
    const unit = c.unit ? ` <span class="unit"${conv ? ' data-cap-unit' : ''}>(${esc(c.unit)}${c.impUnit ? ` / ${esc(c.impUnit)}` : ''})</span>` : '';
    const cls = c.key === 'model' ? 'col-model' : 'num';
    // Speed symbols n2 / n1 keep their case (.sym is excluded from the header's uppercase)
    const name = esc(colLabel(c, code)).replace(/(^|\s)(n[12])$/, '$1<span class="sym">$2</span>');
    return `<th scope="col" class="${cls}"><span class="col-name">${name}</span>${unit}</th>`;
  }).join('');
  const body = n.specs.rows.map((r) => {
    const data = (n.specs.facets ? ` data-units="${n.specs.facets.units}"` : '') + cols.filter((c) => c.key !== 'model').map((c) => ` data-${c.key}="${attr(r[c.key])}"`).join('');
    const cells = cols.map((c) => (c.key === 'model'
      ? `<th scope="row">${esc(r.model)}</th>`
      : `<td class="num"${n.capUnits && c.key === 'cap' ? ` data-t="${attr(r.cap)}" data-bare` : ''}>${esc(r[c.key])}${c.impUnit ? `<span class="imp">${esc(imperial(c.impUnit, r[c.key]))}</span>` : ''}</td>`)).join('');
    return `            <tr id="${attr(r.id)}"${data}>${cells}${n.rowLinks === false ? '' : `<td class="quote">${rowLink(n, r, code)}</td>`}</tr>`;
  }).join('\n');
  return `
      <section id="specs" class="content-block">
        <h2>${esc(opts.heading || UI.specs_heading[code])}</h2>${opts.before || ''}${hasFilters(n) ? `
        <div class="spec-filter-slot"></div>` : ''}
        <div class="spec-scroll" tabindex="0" role="region" aria-labelledby="${capId}">
          <table class="spec-table${cols.some((c) => c.impUnit) ? ' dual' : ''}">
            <caption id="${capId}"><span class="cap-title">${esc(n.name[code])}: ${esc(UI.specs_heading[code])}</span> <span class="cap-note">${esc(opts.note || UI.spec_caption[code])}</span></caption>
            <thead><tr>${head}${n.rowLinks === false ? '' : n.datasheet
              ? `<th scope="col" class="col-quote col-ds"><span class="col-name">${esc(UI.col_datasheet[code])}</span></th>`
              : `<th scope="col" class="col-quote"><span class="vh">${esc(UI.request_quote[code])}</span></th>`}</tr></thead>
            <tbody>
${body}
            </tbody>
          </table>
        </div>
      </section>`;
}

// Inline filter definitions and strings (spec §7.2, §9): read by products-filters.js, no extra request.
function filterDefs(lang, n) {
  const code = lang.code;
  const rows = n.specs.rows;
  const columns = n.specs.columns.filter((c) => c.filter).map((c) => {
    const d = { key: c.key, type: c.filter === 'range' ? 'range' : 'enum', label: c.filterLabel ? UI[c.filterLabel][code] : colLabel(c, code), unit: c.unit || null };
    if (d.type === 'enum') {
      d.options = [...new Set(rows.map((r) => String(r[c.key])))].filter((v) => v !== '—');   // '—': not applicable, no filter value
      if (!c.rowOrder) d.options.sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
    } else {
      const v = rows.map((r) => Number(r[c.key]));
      if (v.some((x) => !Number.isFinite(x))) throw new Error(`${n.id}: column ${c.key} has a non-numeric value`);
      d.min = Math.min(...v);
      d.max = Math.max(...v);
    }
    return d;
  });
  const strings = {
    models: UI.filter_models[code], all: UI.filter_all[code], clear: UI.filter_clear[code], count: UI.filter_count[code],
    none: UI.filter_none[code], min: UI.filter_min[code], max: UI.filter_max[code], active: UI.filter_active[code],
  };
  if (!n.specs.facets) return JSON.stringify({ columns, strings }).replace(/</g, '\\u003c');
  // List filters: the sibling types come with their rows, so a type shows only while it has a match
  Object.assign(strings, { bushing: UI.facet_bushing[code], type: UI.facet_type[code], size: UI.facet_class[code] });
  strings.more = UI.facet_more[code];
  strings.results = UI.facet_results[code];
  // Units: rows of the main table and, where the size has both series, of the #metric section, each unit with its own lists
  // (set: the unit a list belongs to). Every size offers both units (owner request): one it does not have
  // shows no rows here, and the bushing type list then shows the sizes that have it.
  const siblings = kids(n.parent).filter((s) => s.specs && s.specs.facets);
  const metric = (s) => (s.metric && s.metric.bores) || [];
  const mm = metric(n);
  columns.forEach((c) => { c.set = n.specs.facets.units; });
  columns.unshift({
    key: 'units', type: 'enum', label: UI.facet_units[code], unit: null, single: true,
    options: ['inch', 'metric'], names: { inch: UI.facet_inch[code], metric: UI.facet_metric[code] },
  });
  if (mm.length) {
    columns.push({ key: 'mbore', type: 'enum', label: UI.facet_bore[code], unit: 'mm', set: 'metric', options: [...new Set(mm.map((r) => r[0]))] });
  }
  const tuples = (s) => [...s.specs.rows.map((r) => ({ ...r, units: s.specs.facets.units })), ...metric(s).map((r) => ({ units: 'metric', mbore: r[0] }))]
    .map((r) => columns.map((c) => (r[c.key] === undefined ? null : r[c.key])));
  // Groups in the owner's order (bushing, units, type, size class): on = this page, neither on nor rows nor sizes = nothing to show yet.
  // A type with pages (sizes) links to its smallest size that has a match
  const { classes, typeLabel } = n.specs.facets;
  const groups = {
    bushing: [{ label: UI.facet_qd[code], on: true }, { label: UI.facet_taper[code] }, { label: UI.facet_hubs[code], href: hubHref(hubPage(nodeById.get(n.parent)), code, n.hubSize) }],
    type: Object.keys(classes).map((k) => {
      const sizes = classes[k].filter((c) => siblings.some((s) => s.specs.facets.typeLabel === c));
      return { label: `${UI.facet_type[code]} ${k}`, ...(classes[k].includes(typeLabel) ? { on: true } : sizes.length && { sizes }) };
    }),
  };
  const link = (s) => (s.id === n.id
    ? { label: typeLabel, on: true }
    : { label: s.specs.facets.typeLabel, href: T.nodeUrl(PNODES, s.id, code), rows: tuples(s) });
  const all = Object.values(classes).flat();
  const lost = siblings.filter((s) => !all.includes(s.specs.facets.typeLabel));
  if (lost.length) throw new Error(`${lost.map((s) => s.id)}: size class missing from the filter`);
  const types = all.map((label) => { const s = siblings.find((x) => x.specs.facets.typeLabel === label); return s ? link(s) : { label }; });
  return JSON.stringify({ home: T.nodeUrl(PNODES, n.parent, code), columns, strings, groups, types }).replace(/</g, '\\u003c');
}

// The same filter over a grid of sizes (category with filterGrid): type is a list, and every size comes with its rows.
const boreValue = (b) => {
  const m = /^(?:(\d+)-)?(\d+)\/(\d+)$/.exec(b);
  const v = m ? Number(m[1] || 0) + m[2] / m[3] : Number(b);
  if (!Number.isFinite(v)) throw new Error(`bore "${b}" is not a number or a fraction`);
  return v;
};
function gridDefs(lang, n) {
  const code = lang.code;
  const sizes = kids(n.id).filter((s) => s.specs && s.specs.facets);
  const hub = hubPage(n);
  const { classes } = sizes[0].specs.facets;
  const typeOf = (s) => Object.keys(classes).find((k) => classes[k].includes(s.specs.facets.typeLabel));
  const lost = sizes.filter((s) => !typeOf(s));
  if (lost.length) throw new Error(`${lost.map((s) => s.id)}: size class missing from the filter`);
  const tuples = (s) => [...s.specs.rows.map((r) => ['qd', s.specs.facets.units, typeOf(s), r.bore, null]),
    ...((s.metric && s.metric.bores) || []).map((r) => ['qd', 'metric', typeOf(s), null, String(r[0])])];
  const all = sizes.flatMap(tuples);
  const bores = (i) => [...new Set(all.map((r) => r[i]).filter((v) => v !== null))].sort((a, b) => boreValue(a) - boreValue(b));
  const columns = [
    { key: 'kind', type: 'enum', label: UI.facet_bushing[code], unit: null, single: true, options: ['qd', 'taper', 'hubs'], names: { qd: UI.facet_qd[code], taper: UI.facet_taper[code], hubs: UI.facet_hubs[code] } },
    { key: 'units', type: 'enum', label: UI.facet_units[code], unit: null, single: true, options: ['inch', 'metric'], names: { inch: UI.facet_inch[code], metric: UI.facet_metric[code] } },
    { key: 'type', type: 'enum', label: UI.facet_type[code], unit: null, single: true, options: Object.keys(classes), names: Object.fromEntries(Object.keys(classes).map((k) => [k, `${UI.facet_type[code]} ${k}`])) },
    { key: 'bore', type: 'enum', label: UI.facet_bore[code], unit: 'in', set: 'inch', options: bores(3) },
    { key: 'mbore', type: 'enum', label: UI.facet_bore[code], unit: 'mm', set: 'metric', options: bores(4) },
  ];
  const strings = {
    models: UI.filter_models[code], clear: UI.filter_clear[code], count: UI.filter_count_sizes[code], none: UI.filter_none_sizes[code], active: UI.filter_active[code],
    type: UI.facet_type[code], size: UI.facet_class[code], more: UI.facet_more[code], results: UI.facet_results[code],
  };
  const types = Object.values(classes).flat().map((label) => {
    const s = sizes.find((x) => x.specs.facets.typeLabel === label);
    return s ? { label, href: T.nodeUrl(PNODES, s.id, code), rows: tuples(s) } : { label };
  });
  // The hubs are in inches, for Type 1, and have no shaft diameter: that belongs to the bushing
  const hubs = hub.hubs.rows.map((r) => ({ label: r.size, href: hubHref(hub, code, r.size), rows: [['hubs', 'inch', '1', null, null]] }));
  return JSON.stringify({ grid: true, columns, strings, groups: {}, types, hubs }).replace(/</g, '\\u003c');
}
// Hub page: the same lists, of which only the size is a choice; it marks the row in the tables
function hubDefs(lang, n) {
  const code = lang.code;
  const { rows, classes } = n.hubs;
  return JSON.stringify({
    pick: true,
    home: T.nodeUrl(PNODES, n.parent, code),
    strings: { models: UI.filter_models[code], clear: UI.filter_clear[code], bushing: UI.facet_bushing[code], units: UI.facet_units[code], type: UI.facet_type[code], size: UI.facet_class[code] },
    groups: {
      bushing: [{ label: UI.facet_qd[code], href: `${T.nodeUrl(PNODES, n.parent, code)}?kind=qd` }, { label: UI.facet_taper[code] }, { label: UI.facet_hubs[code], on: true }],
      units: [{ label: UI.facet_inch[code], on: true }, { label: UI.facet_metric[code] }],
      type: Object.keys(classes).map((k) => ({ label: `${UI.facet_type[code]} ${k}`, ...(k === '1' && { on: true }) })),
    },
    sizes: Object.values(classes).flat().map((label) => ({ label, live: rows.some((r) => r.size === label) })),
  }).replace(/</g, '\\u003c');
}

const { FIGURES, ENLARGE, CLOSE } = require('./products-bushings-intro');
const ENLARGE_JS = fs.readFileSync(path.join(__dirname, 'products-enlarge.js'), 'utf-8').replace(/\r\n/g, '\n').trim();
const { GEARBOX } = require('./products-gear-intro');
const GEARBOX_JS = fs.readFileSync(path.join(__dirname, 'products-gearbox.js'), 'utf-8').replace(/\r\n/g, '\n').trim();
if (/<\/script/i.test(GEARBOX_JS)) throw new Error('products-gearbox.js must not contain "</script"');
const CUTAWAY_JS = fs.readFileSync(path.join(__dirname, 'products-silo-cutaway.js'), 'utf-8').replace(/\r\n/g, '\n').trim();
if (/<\/script/i.test(CUTAWAY_JS)) throw new Error('products-silo-cutaway.js must not contain "</script"');
const FILTERS_JS = fs.readFileSync(path.join(__dirname, 'products-filters.js'), 'utf-8').replace(/\r\n/g, '\n').trim();
if (/<\/script/i.test(FILTERS_JS)) throw new Error('products-filters.js must not contain "</script"');

const FACETS_JS = fs.readFileSync(path.join(__dirname, 'products-facets.js'), 'utf-8').replace(/\r\n/g, '\n').trim();
if (/<\/script/i.test(FACETS_JS)) throw new Error('products-facets.js must not contain "</script"');
const SWAP_JS = fs.readFileSync(path.join(__dirname, 'products-swap.js'), 'utf-8').replace(/\r\n/g, '\n').trim();
if (/<\/script/i.test(SWAP_JS)) throw new Error('products-swap.js must not contain "</script"');

const UNITS_JS = fs.readFileSync(path.join(__dirname, 'products-units.js'), 'utf-8').replace(/\r\n/g, '\n').trim();
if (/<\/script/i.test(UNITS_JS)) throw new Error('products-units.js must not contain "</script"');
function unitDefs(lang, n) {
  const cap = n.specs.columns.find((c) => c.key === 'cap');
  return JSON.stringify({ strings: n.capUnits[lang.code], capLabel: colLabel(cap, lang.code), decimal: lang.code === 'en' ? '.' : ',' }).replace(/</g, '\\u003c');
}
// Wraps "60 t" or "40–100 t" so the unit selector can rewrite it.
const capSpans = (text) => esc(text).replace(/(\d+)(?:–(\d+))? t(?![\w/])/, (m, a, b) => `<span data-t="${a}"${b ? ` data-t2="${b}"` : ''}>${m}</span>`);

// ── SILO LAYOUT (nodes with layout: 'silo') ─────────────────
// Elevations of every size on one scale, drawn from the geometry in products-data/silos.json (mm).
function elevationsSvg(sizes, aria) {
  const S = 0.019;
  const base = 300;
  const step = 118;
  const width = sizes.length * step + 6;
  const px = (v) => Number(v.toFixed(1));
  const items = sizes.map((s, i) => {
    const cx = 62 + i * step;
    const r = (s.ID / 2) * S;
    const G = s.geo;
    const y = (mm) => px(base - mm * S);
    const leg = G.r_leg * S;
    return `            <a href="#SILO-${s.code}-AC" data-size="${s.code}" data-model="Q2M ${s.code}" aria-label="Q2M ${s.code}, ${s.cap} t">
              <rect class="hit" x="${cx - step / 2 + 4}" y="0" width="${step - 8}" height="346"/>
              <path class="sil" d="M${px(cx - r)} ${y(G.barrel_top)}h${px(2 * r)}V${y(G.barrel_bot)}L${cx + 4} ${y(G.outlet)}h-8L${px(cx - r)} ${y(G.barrel_bot)}Z"/>
              <rect class="sil" x="${px(cx - r * 0.35)}" y="${y(G.top)}" width="${px(r * 0.7)}" height="${px((G.top - G.barrel_top) * S)}"/>
              <path class="leg" d="M${px(cx - leg)} ${y(G.barrel_bot)}V${base}M${px(cx + leg)} ${y(G.barrel_bot)}V${base}M${px(cx - leg)} ${base}L${px(cx + leg)} ${y(G.barrel_bot * 0.55)}M${px(cx + leg)} ${base}L${px(cx - leg)} ${y(G.barrel_bot * 0.55)}"/>
              <text class="m" x="${cx}" y="322">${s.code}</text><text class="c" x="${cx}" y="340" data-t="${s.cap}">${s.cap} t</text>
            </a>`;
  }).join('\n');
  return `
        <div class="silo-range">
          <svg viewBox="0 0 ${width} 346" role="group" aria-label="${attr(aria)}">
            <line class="grade" x1="0" y1="${base}" x2="${width}" y2="${base}"/>
${items}
          </svg>
        </div>`;
}

// Fades the drawings whose table rows the filters have hidden; the link goes to the first row still shown.
const DRAWINGS_JS = `(function () {
  var links = document.querySelectorAll('a[data-size]'), table = document.querySelector('.spec-table');
  if (!links.length || !table || !window.MutationObserver) return;
  function sync() {
    [].forEach.call(links, function (a) {
      var size = a.getAttribute('data-size'), row = document.getElementById('SILO-' + size + '-AC');
      if (!row || row.hidden) row = document.getElementById('SILO-' + size + '-D');
      var off = !!row && row.hidden;
      if (row) a.setAttribute('href', '#' + row.id);
      a.classList.toggle('off', off);
      a.setAttribute('tabindex', off ? '-1' : '0');
    });
  }
  new MutationObserver(sync).observe(table, { subtree: true, attributes: true, attributeFilter: ['hidden'] });
  sync();
})();`;

function siloHtml(lang, page) {
  const code = lang.code;
  const n = page.node;
  const c = n.copy[code];
  const im = n.images[0];
  const list = (arr) => `        <ul class="facts-list">\n${li(arr)}\n        </ul>`;
  const cta = `<a class="cta-btn cta-btn-primary" href="${attr(ctaHref(page))}">${esc(UI.request_quote[code])}</a>`;
  return [crumbsHtml(lang, page), `
      <div class="silo-top">
        <div>
          <h1>${c.h1Html}</h1>
          <p class="fam-desc">${esc(c.lead)}</p>
          <div class="silo-facts">
${c.facts.map(([v, l]) => `            <div class="fact"><strong>${capSpans(v)}</strong><span>${esc(l)}</span></div>`).join('\n')}
          </div>
          <p class="silo-cta">${cta} <a class="silo-jump" href="#specs">${esc(c.compare)}</a></p>
        </div>
        <figure class="silo-render">
          <picture><source type="image/webp" srcset="${attr(asset(im.file))}"><img src="${attr(asset(im.jpg))}" width="${im.w}" height="${im.h}" alt="${attr(im.alt[code])}" decoding="async"></picture>
          <figcaption>${capSpans(c.renderCaption)}</figcaption>
        </figure>
      </div>`,
    specsHtml(lang, page, { heading: c.rangeH, note: c.caption, before: `
        <p>${esc(c.rangeHint)}</p>${elevationsSvg(n.sizes, c.rangeAria)}` }),
    sec('equipment', c.equipH, `        <div class="silo-equip">
${c.equip.map(([h, items]) => `        <div>\n        <h3>${esc(h)}</h3>\n${list(items)}\n        </div>`).join('\n')}
        </div>`),
    sec('build', c.buildH, list(c.build)),
    sec('delivery', c.deliveryH, list(c.delivery)),
    sec('apps', c.appH, list(c.apps)),
    `
      <p class="fam-cta">${cta}</p>`].join('');
}

// rowAttrs: optional function, extra attributes of a body row
const plainTable = (label, cols, data, rowAttrs = () => '', caption = '') => `
        <div class="geom-scroll" tabindex="0" role="region" aria-label="${attr(label)}">
          <table class="geom-table">${caption}
            <thead><tr>${cols.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead>
            <tbody>
${data.map((r) => `            <tr${rowAttrs(r)}><th scope="row">${esc(r[0])}</th>${r.slice(1).map((v) => `<td>${esc(v)}</td>`).join('')}</tr>`).join('\n')}
            </tbody>
          </table>
        </div>`;

// Requirements table of a test standard (optional copy.geom: [item, requirement, tolerance] rows).
// With node.drawing the drawing sits beside the first table, so its letters can be read against the figures.
function geometryHtml(c, n, code) {
  const table = (cols, data) => plainTable(c.geomH, cols, data);
  return sec('geometry', c.geomH, `        <p>${esc(c.geomNote)}</p>${n.drawing ? `
        <div class="geom-side">
          <figure class="geom-drawing">
            ${pictureHtml(n.drawing, code)}
            <figcaption>${esc(c.heroCaption)}</figcaption>
          </figure>${table(c.geomCols, c.geom)}
        </div>` : table(c.geomCols, c.geom)}`);
}

// ── BUSHING SIZE PAGE (node.layout 'bores') ─────────────────
// Bore table beside the filter, then the dimensions table with the drawing at the far right (owner request) and the
// specifications below them; the other sections folded.
// The inch series and, where there is one, the metric series are both in the HTML: products-facets.js shows one at
// a time (data-units on .prod-main; .u-inch / .u-metric are the parts that belong to one series).
const pdfCaption = (file, label, code) => `<caption><a class="pdf-line" href="${attr(asset(file))}" download><img src="${DS_ICON}" width="28" height="28" alt="" decoding="async"><span>${esc(label)} (PDF${code === 'en' ? '' : ', EN'})</span></a></caption>`;
const foldHtml = (id, heading, inner) => `
      <details id="${id}" class="fold">
        <summary><h2>${esc(heading)}</h2></summary>
        <div class="content-block">
${inner}
        </div>
      </details>`;
const keyway = (r) => (r.keywidth === '—' ? '—' : `${r.keywidth} × ${r.keydepth}`);

function boreTable(id, heading, before, caption, head, body, note) {
  return `
      <section id="${id}" class="content-block">
        <h2 id="${id}-h">${esc(heading)}</h2>${before}
        <div class="bore-scroll" tabindex="-1" role="region" aria-labelledby="${id}-h">
          <table class="spec-table">
            ${caption}
            <thead><tr>${head}</tr></thead>
            <tbody>
${body.join('\n')}
            </tbody>
          </table>
        </div>
        <p class="bore-note">${esc(note)}</p>
      </section>`;
}

function boresHtml(lang, page) {
  const code = lang.code;
  const n = page.node;
  const c = n.copy[code];
  const m = n.metric && c.metric;
  const p = pageText(page, code);
  const th = (label, unit) => `<th scope="col"><span class="col-name">${esc(label)}</span> <span class="unit">(${esc(unit)})</span></th>`;
  const inch = boreTable('specs', c.specH, '', pdfCaption(n.sheet, n.sheets[0].label[code], code),
    th(UI.col_bore[code], 'in') + th(UI.col_mkeyway[code], 'in') + th(UI.col_lb[code], 'lb') + th(UI.col_kg[code], 'kg'),
    n.specs.rows.map((r) => `            <tr id="${attr(r.id)}" data-units="inch"${['bore', 'keywidth', 'keydepth', 'lb', 'kg'].map((k) => ` data-${k}="${attr(r[k])}"`).join('')}><th scope="row">${esc(r.bore)}</th><td>${esc(keyway(r))}</td><td>${esc(r.lb)}</td><td>${esc(r.kg)}</td></tr>`),
    `${UI.keyway_note[code]} ${c.specNote}`);
  const metric = !m ? '' : boreTable('metric', m.boresH, `
        <p class="bore-warn"><strong>${esc(m.warning)}</strong></p>`, pdfCaption(n.metric.sheet, m.button, code),
    [['col_mbore', 'mm'], ['col_mkey', 'mm'], ['col_mkeyway', 'mm'], ['col_kg', 'kg'], ['col_lb', 'lb']].map(([k, u]) => th(UI[k][code], u)).join(''),
    m.bores.map((r) => `            <tr data-units="metric" data-mbore="${attr(r[0])}"><th scope="row">${esc(r[0])}</th>${r.slice(1).map((v) => `<td>${esc(v)}</td>`).join('')}</tr>`),
    m.note);
  // One part per series; a size with the inch series only needs no switch
  const series = (a, b) => (m ? `
        <div class="u-inch">${a}
        </div>${b && `
        <div class="u-metric">${b}
        </div>`}` : a);
  const specsH = UI.specs_heading[code];
  const [general, torque] = c.geomNote.split(' ‡ ');   // the torque note names the inch screws; the metric one is in m.note
  if (!torque) throw new Error(`${n.id}/${code}: geomNote without the ‡ torque note`);
  const figure = (im, caption) => `
          <figure class="geom-drawing">
            ${pictureHtml(im, code)}
            <figcaption>${esc(caption)}</figcaption>
          </figure>`;
  const para = (t) => `        <p>${esc(t)}</p>`;
  const list = (a) => `        <ul class="facts-list">\n${li(a)}\n        </ul>`;
  return `${crumbsHtml(lang, page)}
      <div class="fam-top fam-top-sm">
        <div>
          <h1>${p.h1Html}</h1>
          <p class="fam-desc">${esc(p.lead)}</p>
        </div>
        <figure>${pictureHtml(n.images[0], code)}</figure>
      </div>
      <div class="bores-duo">
      <div class="bores-main">
      <div class="spec-filter-slot"></div>${inch}${metric}
      </div>
      <div class="bores-side">${sec('geometry', c.geomH, `        <div class="dims-duo">
        <div>${series(plainTable(c.geomH, c.geomCols, c.geom), m && plainTable(m.dimsH, [c.geomCols[0], c.geomCols[1], 'mm'], m.dims))}
        </div>${figure(n.drawing, c.heroCaption)}
        </div>
        <p class="bore-note">${esc(general)}</p>${series(`
        <p class="bore-note">‡ ${esc(torque)}</p>`, m && m.text && `
        <p class="bore-note">${esc(m.text)}</p>`)}`)}${sec('features', specsH, series(plainTable(specsH, c.geomExtraCols, c.geomExtra), m && plainTable(specsH, c.geomExtraCols, m.features)) + (n.hubSize ? `
        <p class="bore-note hub-line"><a class="swap-link" href="${attr(hubHref(hubPage(nodeById.get(n.parent)), code, n.hubSize))}">${esc(UI.hub_match[code].replace('{size}', n.hubSize))}</a></p>` : ''))}
      </div>
      </div>
      <div class="bores-folds">${foldHtml('how', c.howH, para(c.how))}${foldHtml('build', c.buildH, `${list(c.build)}\n${para(c.buildNote)}`)}${foldHtml('apps', c.appH, list(c.apps))}${foldHtml('support', c.supportH, `        <p>${c.supportHtml}</p>`)}${foldHtml('faq', c.faqH, c.faq.map(([q, a]) => `        <h3>${esc(q)}</h3>\n${para(a)}`).join('\n'))}
      </div>`;
}

// ── HUB PAGE (node.layout 'hubs') ───────────────────────────
// All hub sizes in two tables, one row per size; ?size= marks a row (products-facets.js). Drawing and its letters at the right.
function hubsHtml(lang, page) {
  const code = lang.code;
  const n = page.node;
  const c = n.copy[code];
  const { rows } = n.hubs;
  const th = (label, unit, title) => `<th scope="col"${title ? ` title="${attr(title)}"` : ''}><span class="col-name">${esc(label)}</span>${unit ? ` <span class="unit">(${esc(unit)})</span>` : ''}</th>`;
  const letter = Object.fromEntries(c.legend);
  const table = (id, heading, caption, head, cells, note) => `
      <section id="${id}" class="content-block">
        <h2 id="${id}-h">${esc(heading)}</h2>
        <div class="hub-scroll" tabindex="0" role="region" aria-labelledby="${id}-h">
          <table class="spec-table">${caption}
            <thead><tr>${th(UI.hub_size[code])}${head}</tr></thead>
            <tbody>
${rows.map((r) => `            <tr data-size="${attr(r.size)}"${id === 'dims' ? ` id="HUB-${attr(r.size)}"` : ''}><th scope="row">${esc(r.size)}</th>${cells(r).map((v) => `<td>${v}</td>`).join('')}</tr>`).join('\n')}
            </tbody>
          </table>
        </div>
        <p class="bore-note">${esc(note)}</p>
      </section>`;
  const para = (t) => `        <p>${esc(t)}</p>`;
  const list = (a) => `        <ul class="facts-list">\n${li(a)}\n        </ul>`;
  const refs = ['D', 'P', 'disc', 'B', 'W', 'S', 'BC'];
  const p = pageText(page, code);
  const quote = (r) => `/?service=${n.serviceParam}&item=${encodeURIComponent(`QD hub size ${r.size}`)}#contact`;
  return `${crumbsHtml(lang, page)}
      <div class="fam-top fam-top-sm">
        <div>
          <h1>${p.h1Html}</h1>
          <p class="fam-desc">${esc(p.lead)}</p>
        </div>
        <figure>${pictureHtml(n.images[0], code)}</figure>
      </div>
      <div class="spec-filter-slot"></div>
      <div class="hubs-duo">
      <div class="hubs-main">${table('dims', c.dimsH, pdfCaption(n.sheet, c.button, code),
    refs.map((k) => (k === 'disc' ? th(UI.hub_disc[code], 'in') : th(k, 'in', letter[k]))).join('') + th(UI.col_lb[code], 'lb') + th(UI.col_kg[code], 'kg'),
    (r) => [...refs, 'lb', 'kg'].map((k) => esc(r[k])), c.dimsNote)}
      </div>
      <div class="hubs-side">
          <figure class="geom-drawing">
            ${pictureHtml(n.drawing, code)}
            <figcaption>${esc(c.caption)}</figcaption>
          </figure>${plainTable(c.dimsH, c.legendCols, c.legend)}
      </div>
      </div>${table('holes', c.holesH, '',
    th(UI.hub_tap[code]) + th(UI.hub_clear[code], 'in') + th(UI.hub_screw[code]) + th(UI.hub_torque[code]) + th(UI.hub_gap[code], 'in') + th(UI.hub_fits[code]) + th(UI.hub_quote[code]),
    (r) => [esc(r.tap), esc(r.clear), esc(r.screw), esc(r.wrench), esc(r.gap.join(' – ')),
      `<a class="swap-link" href="${attr(T.nodeUrl(PNODES, r.bushing, code))}">QD ${esc(r.size)}</a>`,
      `<a href="${attr(quote(r))}">${esc(UI.request_quote[code])}<span class="vh"> QD ${esc(r.size)}</span></a>`], c.holesNote)}${sec('features', c.featuresH, plainTable(c.featuresH, c.featureCols, c.features))}
      <div class="bores-folds">${foldHtml('build', c.buildH, `${list(c.build)}\n${para(c.buildNote)}`)}${foldHtml('how', c.howH, para(c.how))}${foldHtml('apps', c.appH, list(c.apps))}${foldHtml('support', c.supportH, `        <p>${c.supportHtml}</p>`)}${foldHtml('faq', c.faqH, c.faq.map(([q, a]) => `        <h3>${esc(q)}</h3>\n${para(a)}`).join('\n'))}
      </div>`;
}

// ── TAKE-UP PAGE (node.layout 'takeup') ─────────────────────
// All models in one page. Every section has both series (.u-inch / .u-metric); products-takeup-filter.js shows one at a time.
// Without the script both show, each under its own heading.
const TAKEUP_JS = fs.readFileSync(path.join(__dirname, 'products-takeup-filter.js'), 'utf-8').replace(/\r\n/g, '\n').trim();
if (/<\/script/i.test(TAKEUP_JS)) throw new Error('products-takeup-filter.js must not contain "</script"');

function takeupHtml(lang, page) {
  const code = lang.code;
  const n = page.node;
  const c = n.copy[code];
  const { series, frames, dimNames, featureNames, common } = n.takeup;
  const p = pageText(page, code);
  const both = (fn) => ['inch', 'metric'].map((u) => `
        <div class="u-${u}">
        <h3>${esc(UI[`tu_${u}`][code])}</h3>${fn(u, series[u])}
        </div>`).join('');
  const section = (id, heading, inner) => `
      <section id="${id}" class="content-block">
        <h2>${esc(heading)}</h2>${inner}
      </section>`;
  const scroll = (label, table) => `
        <div class="hub-scroll" tabindex="0" role="region" aria-label="${attr(label)}">
          <table class="spec-table tu-table">${table}
          </table>
        </div>`;
  const note = (t) => `
        <p class="bore-note">${esc(t)}</p>`;
  const th = (label, unit, title) => `<th scope="col"${title ? ` title="${attr(title)}"` : ''}><span class="col-name">${esc(label)}</span>${unit ? ` <span class="unit">(${esc(unit)})</span>` : ''}</th>`;
  const sizes = both((u, s) => {
    const inch = u === 'inch';
    const dim = (k) => th(`${dimNames[k][code]} ${k}`, s.unit);
    const head = th(UI.col_model[code]) + th(UI.tu_shaft[code], s.unit) + dim('T') + dim('A') + dim('E') + th(UI.tu_holes[code], s.unit) + th(UI.tu_full[code], s.unit)
      + th(UI.tu_frame[code], inch ? 'lb' : 'kg') + th(UI.tu_with[code], inch ? 'lb / kg' : 'kg')
      + `<th scope="col" class="col-ds"><span class="col-name">PDF</span></th>`;
    const row = (r) => {
      const cells = [r.fits.map(([bore, b]) => `<span class="tu-fit" data-shaft="${attr(bore)}"><strong>${esc(bore)}</strong> ${esc(b)}</span>`).join(''),
        esc(r.T), esc(r.A), esc(r.E), `${r.holes} × ${esc(r.K)}`, esc(r.full), esc(inch ? r.lb : r.kg), esc(inch ? `${r.lbb} / ${r.kgb}` : r.kgb),
        `<a class="ds-link" href="${attr(asset(r.sheet))}" download title="${attr(UI.datasheet_download[code])}"><img src="${DS_ICON}" width="28" height="28" alt="" loading="lazy" decoding="async"><span class="vh">${esc(UI.datasheet_download[code])} ${esc(r.model)}</span></a>`];
      return `              <tr id="${attr(r.model)}" data-units="${u}" data-frame="${r.frame}" data-shaft="${attr(r.fits.map((f) => f[0]).join('|'))}" data-travel="${attr(r.T)}"><th scope="row">${esc(r.model)}</th>${cells.map((v) => `<td>${v}</td>`).join('')}</tr>`;
    };
    return `${inch ? '' : `
        <p class="bore-warn"><strong>${esc(c.warn)}</strong></p>`}${scroll(`${c.sizesH}, ${UI[`tu_${u}`][code]}`, `
            <thead><tr>${head}</tr></thead>
            <tbody>
${s.rows.map(row).join('\n')}
            </tbody>`)}${note(c.sizesNote[u])}`;
  });
  const frameHead = frames.map((f) => `<th scope="col" data-frame="${f}">${f}</th>`).join('');
  const cell = (f, v) => `<td data-frame="${f}">${v}</td>`;
  const dims = both((u, s) => scroll(`${c.dimsH}, ${UI[`tu_${u}`][code]}`, `
            <thead><tr>${th(UI.tu_ref[code])}${th(UI.tu_dim[code], s.unit)}${frameHead}</tr></thead>
            <tbody>
${s.dims.map(([k, vals]) => `              <tr><th scope="row">${k}</th><td class="tu-name">${esc(dimNames[k][code])}</td>${vals.map((v, i) => cell(frames[i], v.map(([bore, x]) => (bore ? `<span class="tu-s">${esc(x)} (${esc(bore)})</span>` : esc(x))).join(''))).join('')}</tr>`).join('\n')}
            </tbody>`) + note(c.dimsNote[u]));
  const features = both((u, s) => scroll(`${c.featuresH}, ${UI[`tu_${u}`][code]}`, `
            <thead><tr>${th(UI.tu_feature[code])}${frameHead}</tr></thead>
            <tbody>
${Object.keys(featureNames).map((k) => `              <tr><th scope="row" class="tu-name">${esc(featureNames[k][code])}</th>${s.features[k].map((v, i) => cell(frames[i], esc(v))).join('')}</tr>`).join('\n')}
${common.map(([name, value]) => `              <tr><th scope="row" class="tu-name">${esc(name[code])}</th><td colspan="${frames.length}">${esc(value(u, code))}</td></tr>`).join('\n')}
            </tbody>`));
  const para = (t) => `        <p>${esc(t)}</p>`;
  const list = (a) => `        <ul class="facts-list">\n${li(a)}\n        </ul>`;
  return `${crumbsHtml(lang, page)}
      <div class="fam-top fam-top-sm tu-top">
        <div>
          <h1>${p.h1Html}</h1>
          <p class="fam-desc">${esc(p.lead)}</p>
        </div>
        <figure>${pictureHtml(n.images[0], code)}</figure>
      </div>
      <div class="spec-filter-slot"></div>${section('sizes', c.sizesH, sizes)}${section('dims', c.dimsH, `
        <div class="tu-duo">
          <div class="tu-main">${dims}
          </div>
          <figure class="geom-drawing">
            ${pictureHtml(n.drawing, code)}
            <figcaption>${esc(c.caption)}</figcaption>
          </figure>
        </div>`)}${section('features', c.featuresH, features + note(c.featuresNote))}
      <div class="bores-folds">${foldHtml('build', c.buildH, `${list(c.build)}\n${para(c.buildNote)}`)}${foldHtml('how', c.howH, para(c.how))}${foldHtml('apps', c.appH, list(c.apps))}${foldHtml('support', c.supportH, `        <p>${c.supportHtml}</p>`)}${foldHtml('faq', c.faqH, c.faq.map(([q, a]) => `        <h3>${esc(q)}</h3>\n${para(a)}`).join('\n'))}
      </div>`;
}

// ── UCT BEARING PAGE (node.layout 'uct') ────────────────────
// Built like the take-up page and with its filter: a shaft size leaves its unit numbers and marks their housing in the dimensions.
function uctHtml(lang, page) {
  const code = lang.code;
  const n = page.node;
  const c = n.copy[code];
  const { series, dims, dimNames, frames } = n.uct;
  const p = pageText(page, code);
  const both = (fn) => ['inch', 'metric'].map((u) => `
        <div class="u-${u}">
        <h3>${esc(UI[`tu_${u}`][code])}</h3>${fn(u, series[u])}
        </div>`).join('');
  const table = (label, caption, head, rows) => `
        <div class="hub-scroll" tabindex="0" role="region" aria-label="${attr(label)}">
          <table class="spec-table tu-table">${caption}
            <thead><tr>${head}</tr></thead>
            <tbody>
${rows.join('\n')}
            </tbody>
          </table>
        </div>`;
  const th = (label, unit, title) => `<th scope="col"${title ? ` title="${attr(title)}"` : ''}><span class="col-name">${esc(label)}</span>${unit ? ` <span class="unit">(${esc(unit)})</span>` : ''}</th>`;
  const note = (t) => `
        <p class="bore-note">${esc(t)}</p>`;
  const framesUrl = `${code === 'en' ? '' : `/${code}`}${frames}`;
  const sizes = both((u, s) => table(`${c.sizesH}, ${UI[`tu_${u}`][code]}`, pdfCaption(n.sheet, UI.datasheet_download[code], code),
    th(UI.uct_shaft[code], s.unit) + th(UI.uct_unit[code]) + th(UI.uct_weight[code], s.mass) + th(UI.uct_dynamic[code], s.force) + th(UI.uct_static[code], s.force) + th(UI.uct_frame[code]),
    s.rows.map((r) => `              <tr id="${attr(r.unit)}" data-units="${u}" data-frame="${r.housing}" data-shaft="${attr(r.shaft)}"><th scope="row">${esc(r.shaft)}${r.two ? ' *' : ''}</th><td><strong>${esc(r.unit)}</strong></td>${[r.weight, r.C, r.C0].map((v) => `<td>${esc(v)}</td>`).join('')}<td>${r.frame ? `<a href="${attr(framesUrl + r.frameQuery)}">${esc(r.frame)}</a>` : '—'}</td></tr>`))
    + note(c.sizesNote[u]));
  const dimTables = both((u, s) => table(`${c.dimsH}, ${UI[`tu_${u}`][code]}`, '',
    th(UI.uct_housing[code], s.unit) + dims.map((k) => th(k, '', dimNames[k][code])).join(''),
    s.dims.map(([unit, vals]) => `              <tr><th scope="row" data-frame="${unit}">${unit}</th>${vals.map((v) => `<td data-frame="${unit}">${esc(v)}</td>`).join('')}</tr>`)));
  const para = (t) => `        <p>${esc(t)}</p>`;
  const list = (a) => `        <ul class="facts-list">\n${li(a)}\n        </ul>`;
  return `${crumbsHtml(lang, page)}
      <div class="fam-top fam-top-sm tu-top uct-top">
        <div>
          <h1>${p.h1Html}</h1>
          <p class="fam-desc">${esc(p.lead)}</p>
        </div>
        <figure class="art-fig" data-close="${attr(CLOSE[code])}"><a href="${attr(asset(n.images[0].jpg))}" title="${attr(ENLARGE[code])}">${pictureHtml(n.images[0], code)}</a></figure>
      </div>
      <div class="spec-filter-slot"></div>
      <section id="sizes" class="content-block">
        <h2>${esc(c.sizesH)}</h2>${sizes}
      </section>
      <section id="dims" class="content-block">
        <h2>${esc(c.dimsH)}</h2>
        <div class="tu-duo">
          <figure class="geom-drawing">
            ${pictureHtml(n.drawing, code)}
            <figcaption>${esc(c.caption)}</figcaption>
          </figure>
          <dl class="uct-key">
${['d', ...dims].map((k) => `            <div><dt>${k}</dt><dd>${esc(dimNames[k][code])}</dd></div>`).join('\n')}
          </dl>
        </div>${dimTables}${note(c.dimsNote)}
      </section>
      <div class="bores-folds">${foldHtml('build', c.buildH, `${list(c.build)}\n${para(c.buildNote)}`)}${foldHtml('how', c.howH, para(c.how))}${foldHtml('apps', c.appH, list(c.apps))}${foldHtml('support', c.supportH, `        <p>${c.supportHtml}</p>`)}${foldHtml('faq', c.faqH, c.faq.map(([q, a]) => `        <h3>${esc(q)}</h3>\n${para(a)}`).join('\n'))}
      </div>`;
}

// ── INSTRUMENT PAGE (node.layout 'instrument') ──────────────
// One model with its own data sheet (DCP-Basic): dimension drawing above its two tables, kit and options, detail pictures.
function instrumentHtml(lang, page) {
  const code = lang.code;
  const n = page.node;
  const c = n.copy[code];
  const list = (a) => `        <ul class="facts-list">\n${li(a)}\n        </ul>`;
  const zoom = (im, caption) => `
          <figure class="art-fig" data-close="${attr(CLOSE[code])}"><a href="${attr(asset(im.jpg))}" title="${attr(ENLARGE[code])}">${pictureHtml(im, code)}</a>${caption ? `<figcaption>${esc(caption)}</figcaption>` : ''}</figure>`;
  if (c.details.length !== n.details.length) throw new Error(`${n.id}/${code}: ${c.details.length} captions for ${n.details.length} detail pictures`);
  return [crumbsHtml(lang, page), `
      <div class="fam-top ins-top">
        <div>
          <h1>${c.h1Html}</h1>
          <p class="fam-desc">${esc(c.lead)}</p>
          <p class="fam-sheet"><a class="cta-btn cta-btn-primary" href="${attr(asset(n.sheet))}" download>${esc(UI.datasheet_download[code])} (PDF${code === 'en' ? '' : ', EN'})</a></p>
        </div>${zoom(n.images[0], c.kitCaption)}
      </div>
      <section id="facts" class="facts-strip">
${c.facts.map(([v, l]) => `        <div class="fact"><strong>${esc(v)}</strong><span>${esc(l)}</span></div>`).join('\n')}
      </section>`,
    sec('geometry', c.geomH, `        <p>${esc(c.geomNote)}</p>
        <figure class="geom-drawing ins-drawing">
          <div class="ins-scroll" tabindex="0" role="region" aria-label="${attr(c.geomH)}">${pictureHtml(n.drawing, code)}</div>
          <figcaption>${esc(c.heroCaption)}</figcaption>
        </figure>
        <div class="ins-duo">${plainTable(c.geomH, c.geomCols, c.geom)}${plainTable(c.specCols[1], c.specCols, c.spec)}
        </div>`),
    sec('kit', c.kitH, `        <div class="ins-duo">${plainTable(c.kitCols[0], c.kitCols, c.kit)}${plainTable(c.optCols[0], c.optCols, c.opts)}
        </div>`),
    sec('details', c.detailsH, `        <div class="ins-details">${n.details.map((im, i) => zoom(im, c.details[i])).join('')}
        </div>`),
    sec('how', c.howH, `        <div class="ins-how">
          <div>
            <p>${esc(c.how)}</p>
            <ul class="facts-list">
${c.use.map(([k, t]) => `              <li><strong>${esc(k)}${code === 'fr' ? '\u00a0' : ''}:</strong> ${esc(t)}</li>`).join('\n')}
            </ul>
          </div>${zoom(n.unit)}
        </div>`),
    sec('build', c.buildH, `${list(c.build)}\n        <p>${esc(c.buildNote)}</p>`),
    sec('apps', c.appH, list(c.apps)),
    sec('support', c.supportH, `        <p>${c.supportHtml}</p>`),
    sec('faq', c.faqH, c.faq.map(([q, a]) => `        <h3>${esc(q)}</h3>\n        <p>${esc(a)}</p>`).join('\n')), `
      <p class="fam-cta"><a class="cta-btn cta-btn-primary" href="${attr(ctaHref(page))}">${esc(UI.request_quote[code])}</a></p>`].join('');
}

// Filter lists in the owner's order: units, shaft size (bearing bore), travel (take-up assemblies only)
function takeupDefs(lang, n) {
  const code = lang.code;
  const uniq = (a) => [...new Set(a)];
  const lists = Object.fromEntries(Object.entries((n.takeup || n.uct).series).map(([u, s]) => [u, {
    shaft: uniq(s.rows.flatMap((r) => r.fits.map((f) => f[0]))), travel: uniq(s.rows.map((r) => r.T).filter(Boolean)).sort((a, b) => a - b),
  }]));
  return JSON.stringify({
    units: [{ v: 'inch', label: UI.facet_inch[code] }, { v: 'metric', label: UI.facet_metric[code] }],
    lists,
    strings: { models: UI.filter_models[code], clear: UI.filter_clear[code], count: UI.filter_count[code], active: UI.filter_active[code], units: UI.facet_units[code], shaft: UI.facet_shaft[code], travel: UI.facet_travel[code] },
  }).replace(/</g, '\\u003c');
}

function familyHtml(lang, page) {
  const code = lang.code;
  const n = page.node;
  const c = n.copy ? n.copy[code] : null;
  const p = pageText(page, code);
  // node.compact: small product image beside the title instead of the full-width hero
  const parts = [crumbsHtml(lang, page), n.compact ? `
      <div class="fam-top${n.tileLabel ? ' fam-top-sm' : ''}">
        <div>
          <h1>${p.h1Html}</h1>
          <p class="fam-desc">${esc(p.lead)}</p>
        </div>
        <figure>${pictureHtml(n.images[0], code)}</figure>
      </div>` : `
      <h1>${p.h1Html}</h1>
      <p class="fam-desc">${esc(p.lead)}</p>`];
  // Spec §7: the facts strip is the summary, directly under the description and above the hero
  if (c) {
    parts.push(`
      <section id="facts" class="facts-strip">
${c.facts.map(([v, l]) => `        <div class="fact"><strong>${esc(v)}</strong><span>${esc(l)}</span></div>`).join('\n')}
      </section>`);
  }
  if (!n.compact) parts.push(heroHtml(lang, n));
  const sheet = !n.sheet ? '' : `
      <p class="fam-sheet"><a class="cta-btn cta-btn-primary" href="${attr(asset(n.sheet))}" download>${esc(UI.datasheet_download[code])} (PDF${code === 'en' ? '' : ', EN'})</a></p>`;
  const specs = hasRows(n) ? specsHtml(lang, page, { heading: c && c.specH, note: c && c.specNote }) : '';
  const geom = c && c.geom ? geometryHtml(c, n, code) : '';
  parts.push(sheet, specs, geom);
  if (c) {
    parts.push(sec('how', c.howH, `        <p>${esc(c.how)}</p>`));
    parts.push(sec('build', c.buildH, `        <ul class="facts-list">\n${li(c.build)}\n        </ul>\n        <p>${esc(c.buildNote)}</p>`));
    parts.push(sec('apps', c.appH, `        <ul class="facts-list">\n${li(c.apps)}\n        </ul>`));
    const brand = n.brand ? `\n        <p><a href="${attr(n.brand.url)}" rel="noopener external">${esc(UI.brand_link[code])}: ${esc(n.brand.name)}</a></p>` : '';
    parts.push(sec('support', c.supportH, `        <p>${c.supportHtml}</p>${brand}`));
    parts.push(sec('faq', c.faqH, c.faq.map(([q, a]) => `        <h3>${esc(q)}</h3>\n        <p>${esc(a)}</p>`).join('\n')));
  }
  parts.push(`
      <p class="fam-cta"><a class="cta-btn cta-btn-primary" href="${attr(ctaHref(page))}">${esc(UI.request_quote[code])}</a></p>`);
  return parts.join('');
}

// Category narrative (Gear Reducers, Silos): further paragraphs, an interactive 3D figure, headed
// blocks and the sizing checklist. The figure stays hidden until its script runs.
// node.figure (silos) selects the silo cutaway; without it the figure is the gearbox.
function narrativeHtml(code, nar, node) {
  const silo = node.figure;
  const G = silo ? silo.strings[code] : GEARBOX[code];
  const paras = (list) => list.map((t) => `
        <p class="cat-intro cat-narr">${esc(t)}</p>`).join('');
  const block = (cls, h, list) => `
      <section class="content-block ${cls}">
        <h2>${esc(h)}</h2>${paras(list)}
      </section>`;
  const blocks = nar.blocks
    ? nar.blocks.map(([h, list]) => block('cat-topic', h, list)).join('')
    : block('cat-ratio', nar.ratioH, [...nar.ratioParas, nar.closing]) + block('cat-svc', nar.svcH, nar.svcParas);
  return `${paras(nar.paras)}
      <figure class="gbx${silo ? ' silo3d' : ''}" id="${silo ? 'silo3d' : 'gbx'}" hidden>
        <div class="gbx-stage" role="img" aria-label="${attr(G.aria)}">
          <canvas></canvas><div class="gbx-nogl">${esc(G.nogl)}</div>
        </div>
        <figcaption>${esc(G.caption)}</figcaption>
      </figure>${blocks}
      <section class="content-block cat-sizing">
        <h2>${esc(nar.sizeH)}</h2>
        <ul class="size-list">${nar.sizeItems.map((t) => `
          <li>${esc(t)}</li>`).join('')}
        </ul>
      </section>`;
}

// Category article (Bushings & Hubs): the parts of products-bushings-intro.js in order; each heading opens a section
function articleHtml(code, art) {
  const rich = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>');
  let open = false;
  const html = art.body.map((b) => {
    if (typeof b === 'string') return `
        <p class="cat-intro cat-narr">${rich(b)}</p>`;
    if (b.h) {
      const end = open ? `
      </section>` : '';
      open = true;
      return `${end}
      <section class="content-block cat-topic">
        <h2>${esc(b.h)}</h2>`;
    }
    if (b.ul) return `
        <ul class="size-list art-list">${b.ul.map((t) => `
          <li>${rich(t)}</li>`).join('')}
        </ul>`;
    if (b.table) return `
        <table class="geom-table art-table">
          <thead><tr>${b.table[0].map((t) => `<th scope="col">${esc(t)}</th>`).join('')}</tr></thead>
          <tbody>${b.table.slice(1).map(([a, ...r]) => `
            <tr><th scope="row">${esc(a)}</th>${r.map((t) => `<td>${esc(t)}</td>`).join('')}</tr>`).join('')}
          </tbody>
        </table>`;
    const f = FIGURES[b.fig];
    const src = `/assets/products/shaft-bushings/${f.file}${code === 'en' ? '' : `-${code}`}.svg`;
    return `
        <figure class="art-fig" style="max-width:${f.show + 34}px" data-close="${attr(CLOSE[code])}">
          <a href="${src}"><img src="${src}" width="${f.w}" height="${f.h}" alt="${attr(b.alt)}" loading="lazy" decoding="async"></a>
          <figcaption>${esc(b.caption)} <a class="art-zoom" href="${src}">${esc(ENLARGE[code])}</a></figcaption>
        </figure>`;
  }).join('');
  return html + (open ? `
      </section>` : '');
}

function listingHtml(lang, page) {
  const code = lang.code;
  const p = pageText(page, code);
  const parts = [crumbsHtml(lang, page)];
  const nar = page.node && page.node.narrative && page.node.narrative[code];
  // The tiles come first on every listing page, above the heading and text (owner request)
  parts.push(`
      <div class="tiles-first">${page.node && page.node.filterGrid ? `
      <div class="spec-filter-slot"></div>${groupsHtml(lang, page.node)}` : tilesHtml(lang, nodeId(page))}
      </div>`);
  const art = page.node && page.node.article && page.node.article[code];
  parts.push(`
      <h1>${p.h1Html}</h1>
      <p class="cat-intro${nar || art ? ' cat-wide' : ''}">${esc(p.lead)}</p>`);
  if (nar) parts.push(narrativeHtml(code, nar, page.node));
  if (art) parts.push(articleHtml(code, art));
  if (page.kind === 'hub') parts.push(`
      <div class="cat-note">
        <p>${esc(HUB[code].moreLine)}</p>
        <p>${HUB[code].linksHtml}</p>
      </div>`);
  return parts.join('');
}

const ctaHref = (page) => (page.kind === 'family' && page.node.serviceParam
  ? `/?service=${page.node.serviceParam}${page.node.quoteItem ? `&item=${encodeURIComponent(page.node.quoteItem)}` : ''}#contact` : '/#contact');

// First filter list (.facet-kind, owner request): Hubs stands under the same column as Metric, Taper is centred between QD and Hubs.
// ── CSS / JS ────────────────────────────────────────────────
// Scoped under .products-page. Text colours use --text / --text-2 only (never --text-3).
const PRODUCTS_CSS = `
.products-page.page-section{padding-top:200px;padding-left:28px;padding-right:28px;}
.products-page .prod-layout{max-width:1680px;margin:0;display:grid;grid-template-columns:264px minmax(0,1fr);gap:40px;align-items:start;}
.products-page .prod-rail{position:sticky;top:130px;max-height:calc(100vh - 150px);overflow-y:auto;scrollbar-gutter:stable;scrollbar-width:thin;scrollbar-color:var(--border) transparent;padding-right:14px;box-sizing:border-box;}
.products-page .prod-main{min-width:0;max-width:900px;}
.products-page .crumbs ol{list-style:none;display:flex;flex-wrap:wrap;gap:6px;margin:0 0 18px;padding:0;font-family:'Barlow Condensed','Barlow Condensed Arial','Barlow Condensed Roboto',sans-serif;font-size:14px;letter-spacing:.5px;color:var(--text-2);}
.products-page .crumbs li+li::before{content:'›';margin-right:6px;color:var(--text-2);}
.products-page .crumbs a{color:var(--text-2);text-decoration:none;}
.products-page .crumbs a:hover,.products-page .crumbs a:focus-visible{color:var(--gold);text-decoration:underline;text-underline-offset:3px;}
.products-page .crumbs [aria-current]{color:var(--text);}
.products-page h1{font-family:'Oswald','Oswald Arial','Oswald Roboto',sans-serif;font-size:clamp(32px,4.5vw,52px);font-weight:700;letter-spacing:-.5px;line-height:1.1;text-wrap:balance;overflow-wrap:break-word;margin:0 0 14px;color:var(--text);}
.products-page h1 span{color:var(--gold);}
.products-page .cat-intro,.products-page .fam-desc{font-size:16px;color:var(--text-2);line-height:1.7;max-width:720px;margin:0 0 32px;}
.products-page .tiles{list-style:none;margin:0 0 40px;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(136px,1fr));gap:12px;}
.products-page .tile{display:flex;flex-direction:column;aspect-ratio:1/1.618;background:var(--ink-3);border:1px solid var(--border);border-radius:2px;text-decoration:none;color:var(--text);transition:border-color .2s,box-shadow .2s;}
.products-page .tile:hover,.products-page .tile:focus-visible{border-color:var(--gold);outline:none;}
.products-page .tile:hover,.products-page .tile:focus-visible{box-shadow:0 0 0 2px var(--gold);}
.products-page .tile-img{position:relative;display:block;flex:1;min-height:0;background:#fff;overflow:hidden;}
.products-page .tile-img img{position:absolute;inset:0;margin:auto;width:100%;height:100%;object-fit:contain;}
.products-page .tile-name{display:grid;align-content:center;flex:none;box-sizing:border-box;min-height:64px;padding:5px 4px;background:var(--ivory-buff);text-align:center;font-family:'Barlow Condensed','Barlow Condensed Arial','Barlow Condensed Roboto',sans-serif;font-size:14px;font-weight:700;line-height:1.25;color:var(--ink);overflow-wrap:break-word;}
.products-page .tile-size{position:absolute;top:0;left:0;min-width:30px;padding:3px 7px;background:var(--ivory-buff);color:var(--ink);font-family:'Oswald','Oswald Arial','Oswald Roboto',sans-serif;font-size:16px;font-weight:700;line-height:1.3;text-align:center;}
.products-page .tile-img-sm img{width:85%;height:85%;}
.products-page .tile-img-fill img{object-fit:cover;}
.products-page .tile-text .tile-name{flex:1;}
.products-page .cat-narr{margin:0 0 18px;}
.products-page .tiles-first{margin:0 0 36px;}
.products-page .tile-groups:focus{outline:none;}
.products-page .tile-group-h{margin:0 0 10px;font-family:'Oswald','Oswald Arial','Oswald Roboto',sans-serif;font-size:19px;font-weight:700;line-height:1.3;color:var(--text);}
.products-page .tile-group[hidden]{display:none;}
.products-page .tiles-none{padding:16px 0;font-size:16px;color:var(--text);}
.products-page .tiles-none[hidden]{display:none;}
.products-page .cat-wide,.products-page .cat-narr,.products-page .cat-ratio,.products-page .cat-svc,.products-page .cat-topic,.products-page .cat-sizing{max-width:860px;}
.products-page .cat-ratio h2,.products-page .cat-svc h2,.products-page .cat-topic h2,.products-page .cat-sizing h2{margin-top:36px;}
.products-page .size-list{margin:0 0 32px;padding-left:20px;color:var(--text-2);font-size:15px;line-height:1.7;}
.products-page .size-list li{margin-bottom:4px;}
.products-page .art-list{margin:0 0 18px;font-size:16px;}
.products-page .art-list strong,.products-page .cat-narr strong{color:var(--text);}
.products-page .art-table{max-width:560px;margin:0 0 18px;border:1px solid var(--border);}
.products-page .art-fig{margin:24px 0 28px;padding:16px;background:#fff;border:1px solid var(--border);}
.products-page .art-fig>a{display:block;cursor:zoom-in;}
.products-page .art-fig a:focus-visible{outline:2px solid var(--gold);outline-offset:2px;}
.products-page .art-fig img{display:block;width:100%;height:auto;}
.products-page .art-fig figcaption{color:#444;font-size:13px;line-height:1.45;margin-top:10px;}
.products-page .art-box{box-sizing:border-box;width:100vw;height:100vh;height:100dvh;max-width:none;max-height:none;margin:0;padding:12px;border:0;background:rgba(15,28,64,.88);}
.products-page .art-box[open]{display:flex;align-items:center;justify-content:center;}
.products-page .art-box::backdrop{background:transparent;}
.products-page .art-frame{position:relative;display:flex;width:min(100%,(100vh - 24px)*var(--ratio));max-height:100%;background:#fff;}
.products-page .art-view{flex:1;min-width:0;overflow:auto;overscroll-behavior:contain;}
.products-page .art-view img{display:block;width:100%;height:auto;}
.products-page .art-close{position:absolute;z-index:1;top:10px;right:10px;min-height:44px;padding:8px 16px;border:1px solid var(--ink);border-radius:2px;background:var(--gold);color:var(--ink);font-family:'Barlow Condensed','Barlow Condensed Arial','Barlow Condensed Roboto',sans-serif;font-size:18px;font-weight:700;letter-spacing:1px;cursor:pointer;}
.products-page .art-close:focus-visible{outline:3px solid var(--ink);outline-offset:2px;}
@media(max-width:599px){.products-page .art-frame{width:100%;}.products-page .art-view img{width:760px;max-width:none;}}
.products-page .art-zoom{white-space:nowrap;color:#1C4286;}
.products-page .art-table td{white-space:nowrap;}
@media(max-width:599px){.products-page .art-fig{padding:10px;}.products-page .geom-table.art-table{font-size:14px;}.products-page .geom-table.art-table th,.products-page .geom-table.art-table td{padding:8px;}}
.products-page .gbx{margin:28px 0 36px;padding:12px;background:var(--ink-3);border:1px solid var(--border);border-radius:2px;max-width:860px;}
.products-page .gbx[hidden]{display:none;}
.products-page .gbx-stage{position:relative;height:440px;overflow:hidden;border:1px solid var(--border);background:radial-gradient(ellipse at 50% 35%,#1c4286,#0f2650);touch-action:pan-y;}
.products-page .gbx-stage canvas{position:absolute;inset:0;width:100%;height:100%;display:block;}
.products-page .gbx-nogl{display:none;position:absolute;inset:0;align-items:center;justify-content:center;text-align:center;padding:24px;color:var(--text-2);font-size:15px;}
.products-page .gbx-stage.nogl .gbx-nogl{display:flex;}
.products-page .gbx-stage.nogl canvas{display:none;}
.products-page .gbx-lbl{position:absolute;left:0;top:0;pointer-events:none;white-space:nowrap;will-change:transform;opacity:0;background:rgba(15,38,80,.85);color:var(--text);border:1px solid var(--border);padding:2px 8px;font:600 13px/1.3 'Barlow Condensed','Barlow Condensed Arial','Barlow Condensed Roboto',sans-serif;letter-spacing:.5px;}
.products-page .gbx-lbl.on{opacity:1;}
.products-page .gbx-lbl.gbx-stage-lbl{border-color:var(--gold);color:var(--gold);}
.products-page .silo3d .gbx-stage{height:600px;}
.products-page .silo3d-status{position:absolute;left:12px;top:12px;font-family:'Barlow Condensed','Barlow Condensed Arial','Barlow Condensed Roboto',sans-serif;font-size:15px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:var(--gold);}
@media (max-width:600px){.products-page .silo3d .gbx-stage{height:480px;}.products-page .silo3d-extra{display:none;}}
.products-page .gbx figcaption{font-size:14px;color:var(--text-2);line-height:1.5;margin-top:10px;}
@media (max-width:600px){.products-page .gbx-stage{height:340px;}.products-page .gbx-lbl{font-size:12px;padding:1px 6px;}.products-page .gbx-lbl.gbx-stage-lbl{display:none;}}
.products-page .cat-note p{font-size:15px;color:var(--text-2);line-height:1.7;margin:0 0 8px;}
.products-page .cat-note a{color:var(--gold);text-decoration:underline;text-underline-offset:3px;}
.products-page .cat-tree-head{font-family:'Oswald','Oswald Arial','Oswald Roboto',sans-serif;font-size:15px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:var(--text);cursor:pointer;padding:6px 0 10px;border-bottom:1px solid var(--border);margin-bottom:10px;}
.products-page .cat-tree ul{list-style:none;margin:0;padding:0;}
.products-page .cat-tree ul ul{padding-left:14px;border-left:1px solid var(--border);margin:2px 0 4px 4px;}
.products-page .cat-tree li{margin:0;}
.products-page .cat-tree a{display:inline-block;padding:5px 0;min-height:24px;font-size:14px;line-height:1.35;color:var(--text-2);text-decoration:none;overflow-wrap:break-word;}
.products-page .cat-tree a:hover,.products-page .cat-tree a:focus-visible{color:var(--gold);text-decoration:underline;text-underline-offset:3px;}
.products-page .cat-tree a[aria-current="page"]{color:var(--gold);font-weight:600;}
.products-page .cat-tree-root>li>a{font-family:'Oswald','Oswald Arial','Oswald Roboto',sans-serif;font-size:15px;letter-spacing:.3px;color:var(--text);}
.products-page .cat-tree-root>li>a[aria-current="page"]{color:var(--gold);}
.products-page .cat-tree summary{cursor:pointer;}
.products-page .cat-tree-head::marker{color:var(--text-2);}
.products-page .vh{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0;}
.products-page .tree-branch{position:relative;}
.products-page .tree-branch>a{display:block;padding-right:40px;}
.products-page .tree-toggle{position:absolute;top:0;right:0;width:36px;height:32px;display:flex;align-items:center;justify-content:center;list-style:none;color:var(--text-2);border-radius:2px;}
.products-page .tree-toggle::-webkit-details-marker{display:none;}
.products-page .tree-toggle::before{content:'';width:7px;height:7px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(-45deg);transition:transform .2s;}
.products-page details[open]>.tree-toggle::before{transform:rotate(45deg);}
.products-page .tree-toggle:hover{color:var(--gold);}
.products-page .tree-toggle:focus-visible{color:var(--gold);outline:2px solid var(--gold);outline-offset:-2px;}
.products-page .fam-hero{margin:0 0 40px;background:#fff;border:1px solid var(--border);}
.products-page .fam-hero img{display:block;width:100%;height:auto;}
.products-page .fam-hero figcaption{color:#444;font-size:13px;line-height:1.45;padding:10px 14px 12px;border-top:1px solid #ddd;}
.products-page .fam-sheet{margin:0 0 44px;}
.products-page .fam-top{display:grid;grid-template-columns:minmax(0,1fr) 240px;gap:32px;align-items:center;margin:0 0 32px;}
.products-page .fam-top-sm{grid-template-columns:minmax(0,1fr) 150px;margin:0 0 28px;}
.products-page .fam-top-sm h1{font-size:clamp(22px,2.6vw,32px);letter-spacing:0;line-height:1.2;margin:0 0 10px;}
.products-page .fam-top-sm h1 span{display:inline-block;}
.products-page .fam-top .fam-desc{margin:0;}
.products-page .fam-top figure{margin:0;padding:10px;background:#fff;border:1px solid var(--border);}
.products-page .fam-top img,.products-page .geom-drawing img{display:block;width:100%;height:auto;}
.products-page .geom-side{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:16px;align-items:stretch;margin:16px 0 0;}
.products-page .geom-side .geom-scroll{margin:0;}
.products-page .geom-side .geom-table{height:100%;font-size:14px;}
.products-page .geom-side .geom-table th,.products-page .geom-side .geom-table td{padding:6px 10px;}
@media (max-width:1100px){.products-page .geom-side .geom-table{font-size:13px;}.products-page .geom-side .geom-table th,.products-page .geom-side .geom-table td{padding:6px;}.products-page .geom-side .geom-table thead th{font-size:12px;letter-spacing:.3px;}}
.products-page .geom-drawing{margin:0;padding:12px;background:#fff;border:1px solid var(--border);display:flex;flex-direction:column;justify-content:center;}
.products-page .geom-drawing figcaption{color:#444;font-size:12px;line-height:1.4;margin-top:8px;}
.products-page .fam-sheet .cta-btn{display:inline-block;}
.products-page .geom-scroll{overflow-x:auto;border:1px solid var(--border);margin:16px 0 0;}
.products-page .geom-scroll:focus-visible{outline:2px solid var(--gold);outline-offset:2px;}
.products-page .geom-table{width:100%;border-collapse:collapse;font-size:15px;font-variant-numeric:tabular-nums;}
.products-page .geom-table th,.products-page .geom-table td{padding:10px 14px;text-align:left;color:var(--text);border-bottom:1px solid var(--border);font-weight:400;}
.products-page .geom-table thead th{background:var(--ink-3);font-family:'Barlow Condensed','Barlow Condensed Arial','Barlow Condensed Roboto',sans-serif;font-size:14px;font-weight:700;letter-spacing:1px;text-transform:uppercase;}
.products-page .geom-table tbody tr:last-child>*{border-bottom:0;}
.products-page .content-block h3{font-family:'Barlow Condensed','Barlow Condensed Arial','Barlow Condensed Roboto',sans-serif;font-size:19px;font-weight:700;letter-spacing:.5px;color:var(--text);margin:22px 0 8px;text-transform:none;}
.products-page .facts-strip{display:grid;grid-template-columns:repeat(5,1fr);gap:1px;background:var(--border);border:1px solid var(--border);border-top:2px solid var(--gold);margin:0 0 48px;}
.products-page .fact{background:var(--ink-3);padding:18px 14px;display:flex;flex-direction:column;gap:6px;min-width:0;}
.products-page .fact strong{font-family:'Oswald','Oswald Arial','Oswald Roboto',sans-serif;font-size:21px;color:var(--gold);line-height:1.15;overflow-wrap:break-word;font-variant-numeric:tabular-nums;}
.products-page .fact span{font-size:13px;color:var(--text-2);line-height:1.4;}
.products-page .fam-cta{margin:8px 0 0;}
.products-page .silo-top{display:grid;grid-template-columns:minmax(0,1fr) 250px;gap:32px;align-items:start;margin:0 0 48px;}
.products-page .silo-facts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1px;background:var(--border);border:1px solid var(--border);border-top:2px solid var(--gold);margin:0 0 28px;}
.products-page .silo-cta{display:flex;flex-wrap:wrap;align-items:center;gap:20px;margin:0;}
.products-page .silo-jump{color:var(--text-2);text-underline-offset:3px;}
.products-page .silo-jump:hover,.products-page .silo-jump:focus-visible{color:var(--gold);}
.products-page .silo-render{margin:0;background:#fff;border:1px solid var(--border);padding:16px;text-align:center;}
.products-page .silo-render img{display:block;width:100%;height:520px;object-fit:contain;}
.products-page .silo-render figcaption{color:#444;font-size:13px;margin-top:8px;}
.products-page .silo-range{border:1px solid var(--border);background:var(--ink-3);padding:16px 8px 8px;margin:0 0 16px;overflow-x:auto;}
.products-page .silo-range svg{display:block;width:100%;min-width:640px;height:auto;}
.products-page .silo-range .hit{fill:transparent;}
.products-page .silo-range .sil{fill:var(--text-2);opacity:.55;}
.products-page .silo-range .leg{stroke:var(--text-2);stroke-width:1.5;fill:none;}
.products-page .silo-range .grade{stroke:var(--border);stroke-width:2;}
.products-page .silo-range text{text-anchor:middle;font-family:'Barlow Condensed','Barlow Condensed Arial','Barlow Condensed Roboto',sans-serif;}
.products-page .silo-range .m{fill:var(--text);font-size:17px;font-weight:700;}
.products-page .silo-range .c{fill:var(--text-2);font-size:14px;}
.products-page .silo-range a:hover .sil,.products-page .silo-range a:focus-visible .sil{fill:var(--gold);opacity:1;}
.products-page .silo-range a:hover .m,.products-page .silo-range a:focus-visible .m{fill:var(--gold);}
.products-page .silo-range a.off{opacity:.18;pointer-events:none;}
.products-page .filters .f-note{margin:8px 0 0;font-size:13px;line-height:1.45;color:var(--text-2);}
.products-page .silo-equip{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px;}
.products-page .spec-table tbody tr:target>*{background:linear-gradient(var(--gold-dim),var(--gold-dim)),var(--ink);}
.products-page .spec-table tbody tr{scroll-margin-top:220px;}
.products-page .fam-cta .cta-btn{display:inline-block;}
.products-page .filters{border:1px solid var(--border);background:var(--ink-3);padding:4px 20px;}
.products-page .filters>summary{font-family:'Oswald','Oswald Arial','Oswald Roboto',sans-serif;font-size:15px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:var(--text);cursor:pointer;padding:12px 0;min-height:44px;}
.products-page .filters[open]>summary{border-bottom:1px solid var(--border);margin-bottom:12px;}
.products-page .filters>summary:focus-visible{outline:2px solid var(--gold);outline-offset:2px;}
.products-page .filters-n{font-family:'Barlow Condensed','Barlow Condensed Arial','Barlow Condensed Roboto',sans-serif;font-weight:400;letter-spacing:.5px;text-transform:none;color:var(--gold);margin-left:4px;}
.products-page .filters-body{padding-bottom:14px;}
.products-page .f-field,.products-page .f-range{margin:0 0 14px;padding:0;border:0;min-width:0;}
.products-page .f-field>label,.products-page .f-range>legend{display:block;padding:0;margin:0 0 6px;font-family:'Barlow Condensed','Barlow Condensed Arial','Barlow Condensed Roboto',sans-serif;font-size:15px;font-weight:700;letter-spacing:.5px;color:var(--text);}
.products-page .f-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;}
.products-page .f-pair label{display:block;font-size:13px;color:var(--text-2);margin:0 0 4px;}
.products-page .filters select,.products-page .filters input{display:block;width:100%;min-height:44px;padding:8px 10px;background:var(--ink);color:var(--text);border:1px solid var(--border);border-radius:2px;font:inherit;font-size:15px;font-variant-numeric:tabular-nums;}
.products-page .filters input::placeholder{color:var(--text-2);opacity:1;}
.products-page .filters select:focus-visible,.products-page .filters input:focus-visible{outline:2px solid var(--gold);outline-offset:1px;border-color:var(--gold);}
.products-page .filters .filters-count{font-size:15px;line-height:1.4;color:var(--gold);margin:0 0 10px;min-height:1.4em;font-variant-numeric:tabular-nums;}
.products-page .filters-clear{min-height:44px;padding:8px 14px;background:transparent;border:1px solid var(--gold);border-radius:2px;color:var(--gold);font-family:'Barlow Condensed','Barlow Condensed Arial','Barlow Condensed Roboto',sans-serif;font-size:15px;font-weight:700;letter-spacing:1px;text-transform:uppercase;cursor:pointer;}
.products-page .filters-clear:hover{background:var(--gold-dim);}
.products-page .filters-clear:focus-visible{outline:2px solid var(--gold);outline-offset:2px;}
.products-page a.filters-clear{display:inline-block;box-sizing:border-box;text-decoration:none;}
.products-page .filters-box{position:relative;}
.products-page .filters-all{position:absolute;z-index:1;top:5px;right:10px;padding:0 10px;border-color:transparent;line-height:42px;}
.products-page .filters-all[hidden],.products-page .filters[open] .filters-n{display:none;}
.products-page .facets{padding:0 14px;}
.products-page .facets>summary{padding:8px 0;min-height:0;}
.products-page .facets[open]>summary{margin-bottom:6px;}
.products-page .facets .filters-body{padding-bottom:10px;}
.products-page .facets .filters-count{margin:0 0 4px;line-height:1.3;}
.products-page .facet-v,.products-page .facet-more{appearance:none;background:none;border:0;margin:0;padding:1px 0;min-height:24px;font:inherit;font-size:15px;line-height:1.4;text-align:left;text-decoration:none;color:var(--text-2);cursor:pointer;}
.products-page .facet-more{color:var(--gold);white-space:nowrap;}
.products-page .facet{border-top:1px solid var(--border);padding:6px 0;}
.products-page .facet:first-child{border-top:0;}
.products-page .facet .facet-h{margin:0;font-family:'Barlow Condensed','Barlow Condensed Arial','Barlow Condensed Roboto',sans-serif;font-size:16px;font-weight:700;letter-spacing:.5px;line-height:1.3;color:var(--text);}
.products-page .facet-list{columns:2;column-gap:12px;}
.products-page .facet-v{display:block;box-sizing:border-box;width:100%;padding-left:18px;position:relative;break-inside:avoid;font-variant-numeric:tabular-nums;}
.products-page .facet-more{padding-left:4px;}
.products-page .facet-v[hidden],.products-page .facet-more[hidden]{display:none;}
.products-page .facet-v.on{color:var(--text);font-weight:600;}
.products-page span.facet-v{cursor:default;}
.products-page .facet-v.off,.products-page a.facet-v.off:hover{opacity:.45;cursor:default;color:inherit;text-decoration:none;}
.products-page .facet-v.on::before{content:'\\2713';position:absolute;left:0;color:var(--gold);}
.products-page a.facet-v:hover,.products-page button.facet-v:hover,.products-page .facet-more:hover{color:var(--gold);text-decoration:underline;}
.products-page .facet-go{position:sticky;bottom:0;z-index:1;display:block;width:100%;min-height:40px;margin:4px 0 0;padding:6px 12px;border:1px solid var(--gold);border-radius:2px;background:var(--ink);color:var(--gold);font-family:'Barlow Condensed','Barlow Condensed Arial','Barlow Condensed Roboto',sans-serif;font-size:16px;font-weight:700;letter-spacing:1px;cursor:pointer;}
.products-page .facet-go.on,.products-page .facet-go:hover{background:var(--gold);color:var(--ink);}
.products-page .facet-go[hidden]{display:none;}
.products-page .facet-types{columns:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(56px,1fr));}
.products-page .facet-wide{grid-template-columns:repeat(auto-fill,minmax(80px,1fr));}
.products-page #specs .spec-scroll{scroll-margin-top:140px;}
@media(min-width:900px){.products-page .prod-rail:has(.facets){max-height:calc(100vh - 220px);}}
.products-page .facets a:focus-visible,.products-page .facets button:focus-visible{outline:2px solid var(--gold);outline-offset:1px;}
@media(max-width:899px){.products-page .facet-v,.products-page .facet-more{min-height:36px;padding-top:6px;padding-bottom:6px;}.products-page .facets>summary{padding:12px 0;}.products-page .facet-list{columns:3;}}
.products-page .spec-scroll{position:relative;overflow:auto;max-height:75vh;border:1px solid var(--border);background:var(--ink);}
.products-page .spec-scroll:focus-visible{outline:2px solid var(--gold);outline-offset:2px;}
.products-page .spec-table{width:100%;border-collapse:separate;border-spacing:0;font-size:14px;font-variant-numeric:tabular-nums;}
.products-page .spec-table caption{caption-side:top;text-align:left;padding:12px;background:var(--ink);}
.products-page .cap-title{display:block;font-family:'Barlow Condensed','Barlow Condensed Arial','Barlow Condensed Roboto',sans-serif;font-size:17px;font-weight:700;letter-spacing:.5px;color:var(--text);}
.products-page .cap-note{display:block;font-size:14px;line-height:1.5;color:var(--text-2);}
.products-page .spec-table th,.products-page .spec-table td{padding:8px 12px;border-bottom:1px solid var(--border);white-space:nowrap;text-align:center;color:var(--text);font-weight:400;}
.products-page .spec-table thead th{position:sticky;top:0;z-index:2;background:var(--ink-3);vertical-align:bottom;font-family:'Barlow Condensed','Barlow Condensed Arial','Barlow Condensed Roboto',sans-serif;font-size:13px;font-weight:700;letter-spacing:1px;text-transform:uppercase;line-height:1.25;}
.products-page .spec-table .unit{text-transform:none;color:var(--text-2);}
.products-page .spec-table .sym{text-transform:none;}
.products-page .spec-table .imp{display:block;font-size:12px;color:var(--text-2);}
/* Two-unit tables are wide: headings wrap, units take their own line, cells pack closer */
.products-page .spec-table.dual th,.products-page .spec-table.dual td{padding-left:7px;padding-right:7px;}
.products-page .spec-table.dual thead th{white-space:normal;}
.products-page .spec-table.dual thead .unit{display:block;white-space:nowrap;}
.products-page .spec-table tbody th{position:sticky;left:0;z-index:1;background:var(--ink);font-weight:600;}
.products-page .spec-table thead th.col-model{left:0;z-index:3;}
.products-page .spec-table tbody tr:hover>*{background:linear-gradient(var(--gold-dim),var(--gold-dim)),var(--ink);}
.products-page .spec-table .quote a{display:inline-block;padding:2px 0;}
.products-page .spec-table .col-ds,.products-page .spec-table td.quote:has(.ds-link){text-align:center;}
.products-page .spec-table .ds-link{display:inline-flex;padding:3px;background:#fff;border-radius:6px;line-height:0;outline-offset:2px;}
.products-page .spec-table .ds-link:hover,.products-page .spec-table .ds-link:focus-visible{box-shadow:0 0 0 2px var(--gold);}
.products-page .spec-table .ds-link img{display:block;width:28px;height:28px;}
.products-page .spec-none td{white-space:normal;padding:16px 12px;}
.products-page .spec-none .filters-clear{margin-left:8px;}
@media(max-width:1024px){.products-page.page-section{padding-top:170px;}}
@media(max-width:899px){
.products-page .prod-layout{grid-template-columns:minmax(0,1fr);gap:0;}
.products-page .prod-rail{position:static;max-height:none;overflow:visible;order:2;margin-bottom:24px;padding-right:0;scrollbar-gutter:auto;}
.products-page .prod-main{order:3;}
.products-page .prod-rail:empty{display:none;}
.products-page .spec-filter-slot .filters{margin:0 0 12px;}
.products-page .spec-scroll{max-height:70vh;}
.products-page .cat-tree-box{border:1px solid var(--border);background:var(--ink-3);padding:4px 20px;}
.products-page .cat-tree-head{border-bottom:none;margin:0;padding:12px 0;min-height:44px;}
.products-page .cat-tree-box[open] .cat-tree-head{border-bottom:1px solid var(--border);margin-bottom:8px;}
.products-page .cat-tree-root{padding-bottom:10px;}
.products-page .cat-tree a{padding:10px 0;min-height:44px;}
.products-page .tree-branch>a{padding-right:52px;}
.products-page .tree-toggle{width:44px;height:44px;}
.products-page .facts-strip{grid-template-columns:repeat(2,1fr);}
.products-page .facts-strip .fact:last-child{grid-column:1/-1;}
.products-page .silo-top,.products-page .silo-equip,.products-page .geom-side{grid-template-columns:minmax(0,1fr);}
.products-page .geom-side{gap:8px;}
.products-page .geom-drawing{padding:8px;}
.products-page .fam-top{grid-template-columns:minmax(0,1fr) 110px;gap:16px;align-items:start;}
.products-page .fam-top-sm{grid-template-columns:minmax(0,1fr) 88px;}
.products-page .fam-top figure{padding:6px;}
.products-page .silo-render img{height:380px;}
}
@media(max-width:768px){.products-page.page-section{padding-top:140px;}}
@media(max-width:340px){.products-page .cat-tree-box{padding:4px 12px;}.products-page .cat-tree-root>li>a{font-size:14px;letter-spacing:0;}.products-page .tree-branch>a{padding-right:44px;}}
/* Bushing size pages (layout 'bores') */
.products-page .prod-main:has(.bores-duo){max-width:1080px;}
.products-page .prod-main:has(.bores-duo) .fam-top{grid-template-columns:minmax(0,1fr) 120px;gap:24px;margin:0 0 18px;}
.products-page .prod-main:has(.bores-duo) .fam-desc{font-size:15px;line-height:1.5;}
.products-page .bores-duo{display:grid;grid-template-columns:minmax(330px,2fr) minmax(0,3fr);gap:28px;align-items:start;}
.products-page .bores-main,.products-page .bores-side{min-width:0;}
.products-page .bores-duo .content-block{margin:0 0 22px;}
.products-page .bores-duo h2{font-size:19px;margin:0 0 8px;}
.products-page .bore-scroll{border:1px solid var(--border);}
.products-page .bore-scroll:focus{outline:none;}
.products-page .bores-duo .spec-table th,.products-page .bores-duo .spec-table td{padding:2px 8px;line-height:21px;}
.products-page .bores-duo .spec-table thead th{top:var(--nav-h,102px);padding:5px 6px;letter-spacing:.4px;white-space:normal;}
.products-page .bores-duo .spec-table .unit{white-space:nowrap;}
.products-page .bores-duo .spec-table caption{padding:0;border-bottom:1px solid var(--border);}
.products-page .bores-duo .spec-none td{white-space:normal;padding:12px;}
.products-page .pdf-line{display:flex;align-items:center;gap:10px;min-height:44px;box-sizing:border-box;padding:5px 8px;color:var(--text);font-size:14px;font-weight:600;text-align:left;text-decoration:none;}
.products-page .pdf-line img{padding:2px;background:#fff;border-radius:5px;}
.products-page .pdf-line:hover,.products-page .pdf-line:focus-visible{color:var(--gold);text-decoration:underline;}
.products-page .pdf-line:focus-visible{outline:2px solid var(--gold);outline-offset:-2px;}
.products-page .bores-duo .geom-scroll{margin:0;}
.products-page .bores-duo .geom-table{font-size:14px;}
.products-page .bores-duo .geom-table th,.products-page .bores-duo .geom-table td,.products-page .fold .geom-table th,.products-page .fold .geom-table td{padding:3px 10px;line-height:20px;vertical-align:top;}
.products-page #features .geom-table tbody th{width:32%;color:var(--text-2);}
.products-page .dims-duo{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;align-items:start;}
.products-page .bores-duo .geom-drawing{padding:8px;margin:0;}
.products-page .content-block .bore-note{max-width:none;margin:8px 0 0;font-size:13px;line-height:1.5;color:var(--text-2);}
.products-page .content-block .bore-warn{margin:0 0 8px;padding:6px 10px;border:1px solid var(--gold);font-size:14px;line-height:1.4;}
.products-page [data-units="inch"] .u-metric,.products-page [data-units="metric"] .u-inch{display:none;}
.products-page .prod-main:has(.hubs-duo){max-width:1080px;}
.products-page .prod-main:has(.hubs-duo) .fam-top{grid-template-columns:minmax(0,1fr) 120px;gap:24px;margin:0 0 18px;}
.products-page .prod-main:has(.hubs-duo) .fam-desc{font-size:15px;line-height:1.5;}
@media(max-width:899px){.products-page .prod-main:has(.hubs-duo) .fam-top{grid-template-columns:minmax(0,1fr) 88px;gap:16px;}}
.products-page .hubs-duo{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr);gap:28px;align-items:start;}
.products-page .hubs-main,.products-page .hubs-side{min-width:0;}
.products-page .hubs-side .geom-table th,.products-page .hubs-side .geom-table td,.products-page #features .geom-table th,.products-page #features .geom-table td{padding:3px 10px;line-height:20px;font-size:14px;}
.products-page .prod-main:has(.hubs-duo) .content-block{margin:0 0 24px;}
.products-page .prod-main:has(.hubs-duo) .content-block h2{font-size:19px;margin:0 0 8px;}
.products-page .hub-scroll{position:relative;overflow-x:auto;border:1px solid var(--border);background:var(--ink);}
.products-page .hub-scroll:focus-visible{outline:2px solid var(--gold);outline-offset:2px;}
.products-page .hub-scroll .spec-table th,.products-page .hub-scroll .spec-table td{padding:5px 8px;}
.products-page .hubs-main .spec-table th,.products-page .hubs-main .spec-table td{padding-left:6px;padding-right:6px;}
.products-page .hub-scroll .spec-table thead th{white-space:normal;letter-spacing:.4px;}
.products-page .hub-scroll .spec-table thead th:first-child{left:0;z-index:3;}
.products-page .hub-scroll .spec-table .unit{white-space:nowrap;}
.products-page .hub-scroll .spec-table caption{padding:0;border-bottom:1px solid var(--border);}
.products-page .hub-scroll .spec-table a:not(.pdf-line){color:var(--gold);text-underline-offset:3px;}
.products-page .hub-scroll tbody tr.on>*{background:linear-gradient(var(--gold-dim),var(--gold-dim)),var(--ink);font-weight:700;box-shadow:inset 0 1px var(--gold),inset 0 -1px var(--gold);}
.products-page .hub-line a{color:var(--gold);font-size:15px;text-underline-offset:3px;}
.products-page .facet-kind{--gap:12px;--qd:calc(18px + 1.2em);columns:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(80px,1fr));font-size:15px;}
.products-page .facet-kind>.facet-v{grid-area:1/1;width:auto;justify-self:start;}
.products-page .facet-kind>.facet-v:nth-child(2){justify-self:center;margin:0 calc(-1*var(--gap)) 0 var(--qd);}
.products-page .facet-kind>.facet-v:nth-child(3){grid-area:1/2;}
@media(max-width:899px){.products-page .facet-kind,.products-page .facet[aria-labelledby="fc-units"] .facet-list{grid-template-columns:repeat(3,1fr);}}
@media(max-width:599px){.products-page .facet-kind,.products-page .facet[aria-labelledby="fc-units"] .facet-list{columns:2;grid-template-columns:repeat(2,1fr);}}
@media(max-width:1180px){.products-page .hubs-duo{grid-template-columns:minmax(0,1fr);gap:0;}.products-page .hubs-side{margin:0 0 24px;}}
/* Take-up assemblies (layout 'takeup') */
.products-page .prod-main:has(.tu-duo){max-width:1180px;}
.products-page .prod-main .tu-top{grid-template-columns:minmax(0,1fr) 250px;gap:28px;margin:0 0 22px;}
.products-page .prod-main:has(.tu-duo) .content-block{margin:0 0 28px;}
.products-page .prod-main:has(.tu-duo) .content-block h2{font-size:19px;margin:0 0 8px;}
.products-page .prod-main:has(.tu-duo)>.content-block h3{margin:0 0 8px;font-size:16px;color:var(--gold);}
.products-page .tu-duo{display:grid;grid-template-columns:minmax(0,6fr) minmax(0,5fr);gap:24px;align-items:start;}
.products-page .tu-duo .geom-drawing{margin:32px 0 0;}
.products-page .tu-main{min-width:0;}
.products-page .hub-scroll .tu-table td.tu-name,.products-page .hub-scroll .tu-table th.tu-name{white-space:normal;text-align:left;min-width:150px;}
.products-page .tu-fit{display:block;}
.products-page .tu-fit[hidden]{display:none;}
.products-page .tu-s{display:block;}
.products-page .tu-table [data-frame].on:not(tr){background:linear-gradient(var(--gold-dim),var(--gold-dim)),var(--ink);font-weight:700;}
/* Instrument with its own data sheet (layout 'instrument') */
.products-page .ins-top{grid-template-columns:minmax(0,1fr) minmax(0,1fr);}
.products-page .ins-top .fam-sheet{margin:20px 0 0;}
.products-page .ins-top .art-fig,.products-page .ins-how .art-fig,.products-page .ins-details .art-fig{margin:0;padding:10px;}
.products-page .ins-drawing{margin:16px 0 0;}
.products-page .ins-scroll{overflow-x:auto;}
.products-page .ins-scroll:focus-visible{outline:2px solid var(--gold);outline-offset:2px;}
.products-page .ins-scroll img{min-width:760px;}
.products-page .ins-duo{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;align-items:start;}
.products-page .ins-duo .geom-table{font-size:14px;}
.products-page .ins-duo .geom-table th,.products-page .ins-duo .geom-table td{padding:7px 10px;}
.products-page .ins-details{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;margin:16px 0 0;}
.products-page .ins-how{display:grid;grid-template-columns:minmax(0,1fr) 88px;gap:28px;align-items:start;}
.products-page .ins-how .facts-list{grid-template-columns:minmax(0,1fr);columns:1;}
@media(max-width:1100px){.products-page .ins-duo{grid-template-columns:minmax(0,1fr);gap:0;}}
@media(max-width:767px){.products-page .prod-main .ins-top{grid-template-columns:minmax(0,1fr);}.products-page .ins-details{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;}.products-page .ins-how{grid-template-columns:minmax(0,1fr) 76px;gap:14px;}.products-page .ins-how .art-fig{padding:4px;}}
/* UCT bearings (layout 'uct'): small picture (owner request), opens enlarged; key to the letters beside the drawing */
.products-page .prod-main .uct-top{grid-template-columns:minmax(0,1fr) 200px;align-items:start;}
@media(min-width:600px){.products-page .uct-top h1{margin-top:-.21em;}}   /* capitals level with the top of the picture (owner request) */
.products-page .uct-top .art-fig{margin:0;padding:10px;}
.products-page #dims>.tu-duo{margin:0 0 20px;}
.products-page #dims>.tu-duo .geom-drawing{margin:0;}
.products-page .uct-key{margin:0;columns:2;column-gap:20px;font-size:13px;line-height:1.35;}
.products-page .uct-key div{display:flex;gap:8px;padding:4px 0;break-inside:avoid;}
.products-page .uct-key dt{flex:0 0 24px;font-weight:700;color:var(--gold);}
.products-page .uct-key dd{margin:0;color:var(--text-2);}
@media(max-width:1280px){.products-page .tu-duo{grid-template-columns:minmax(0,1fr);gap:16px;}.products-page .tu-duo .geom-drawing{margin:0;max-width:620px;}}
@media(max-width:899px){.products-page .prod-main .tu-top{grid-template-columns:minmax(0,1fr) 110px;gap:16px;}}
@media(max-width:599px){.products-page .prod-main .uct-top{grid-template-columns:minmax(0,1fr);}.products-page .uct-top .art-fig{max-width:220px;}}
.products-page .bores-folds{border-top:1px solid var(--border);}
.products-page .fold{border-bottom:1px solid var(--border);scroll-margin-top:140px;}
.products-page .fold>summary{cursor:pointer;padding:10px 0;min-height:44px;box-sizing:border-box;color:var(--gold);}
.products-page .fold>summary h2{display:inline;margin:0;font-size:18px;}
.products-page .fold>summary:focus-visible{outline:2px solid var(--gold);outline-offset:2px;}
.products-page .fold .content-block{margin:4px 0 18px;}
@media(max-width:1180px){.products-page .bores-duo{grid-template-columns:minmax(0,1fr);gap:8px;}}
@media(max-width:599px){.products-page .dims-duo{grid-template-columns:minmax(0,1fr);gap:8px;}}
@media(max-width:899px){.products-page .prod-main:has(.bores-duo) .fam-top{grid-template-columns:minmax(0,1fr) 88px;gap:16px;}.products-page .bores-duo .spec-table th,.products-page .bores-duo .spec-table td{padding:4px 5px;}}
@media(max-width:374px){.products-page .bores-duo .spec-table thead th{padding:4px 2px;font-size:12px;letter-spacing:0;}}
/* Side panels on desktop: text one size smaller, the filters two, tighter spacing (owner requests). Phones keep the larger touch targets. */
@media(min-width:900px){
.products-page .prod-rail .cat-tree-head{font-size:14px;padding:4px 0 6px;margin-bottom:6px;}
.products-page .prod-rail .cat-tree a{padding:3px 0;font-size:13px;}
.products-page .prod-rail .cat-tree-root>li>a{font-size:14px;}
.products-page .prod-rail .cat-tree ul ul{padding-left:12px;margin:0 0 2px 4px;}
.products-page .prod-rail .tree-toggle{height:26px;}
.products-page .prod-rail .filters{padding:2px 12px;}
.products-page .prod-rail .filters>summary{padding:6px 0;min-height:0;font-size:13px;}
.products-page .prod-rail .filters[open]>summary{margin-bottom:8px;}
.products-page .prod-rail .filters-body{padding-bottom:8px;}
.products-page .prod-rail .f-field,.products-page .prod-rail .f-range{margin-bottom:9px;}
.products-page .prod-rail .f-field>label,.products-page .prod-rail .f-range>legend{margin-bottom:3px;font-size:13px;}
.products-page .prod-rail .f-pair{gap:6px;}
.products-page .prod-rail .f-pair label{margin-bottom:2px;font-size:12px;}
.products-page .prod-rail .filters select,.products-page .prod-rail .filters input{min-height:32px;padding:3px 8px;font-size:13px;}
.products-page .prod-rail .filters .f-note{font-size:12px;}
.products-page .prod-rail .filters .filters-count{margin-bottom:6px;font-size:13px;}
.products-page .prod-rail .filters-clear{min-height:28px;padding:0 6px;font-size:13px;line-height:26px;}
.products-page .prod-rail .filters-all{top:3px;right:6px;}
.products-page .prod-rail .facets{padding:0 10px;}
.products-page .prod-rail .facets>summary{padding:5px 0;}
.products-page .prod-rail .facets[open]>summary{margin-bottom:3px;}
.products-page .prod-rail .facets .filters-body{padding-bottom:6px;}
.products-page .prod-rail .facets .filters-count{margin-bottom:2px;}
.products-page .prod-rail .facet{padding:4px 0;}
.products-page .prod-rail .facet .facet-h{font-size:14px;line-height:1.25;}
.products-page .prod-rail .facet-v,.products-page .prod-rail .facet-more{min-height:22px;padding-top:0;padding-bottom:0;font-size:13px;line-height:22px;}
.products-page .prod-rail .facet-v{padding-left:16px;}
.products-page .prod-rail .facet-list{column-gap:8px;}
.products-page .prod-rail .facet-kind{--gap:8px;--qd:calc(16px + 1.2em);font-size:13px;}
.products-page .prod-rail .facet-go{min-height:32px;padding:3px 10px;font-size:14px;}
}
`;

// No flash between catalogue pages (owner request): the old page stays on screen until the new one is parsed to #page-end, so
// with its filter in place, then the two cross-fade; tiles and menu links load the page ahead on hover. Browsers without these
// features load the page as before. The grid of sizes has its own exchange (products-swap.js) and needs no loading ahead.
const STEADY_HEAD = `
<link rel="expect" href="#page-end" blocking="render">
<style id="steady-css">@view-transition{navigation:auto;}::view-transition-group(*),::view-transition-old(*),::view-transition-new(*){animation-duration:.15s;}@media(prefers-reduced-motion:reduce){::view-transition-group(*),::view-transition-old(*),::view-transition-new(*){animation:none!important;}}</style>`;
const AHEAD = `<script type="speculationrules">{"prerender":[{"where":{"selector_matches":"main a.tile, main .cat-tree a"},"eagerness":"moderate"}]}</script>
`;

const FLAG_SCRIPT = `// ── LANGUAGE FLAGS ────────────────────────────────────────
document.querySelectorAll('.lang-flag').forEach(btn => {
  btn.addEventListener('click', () => {
    try { sessionStorage.setItem('q2m-lang-redir', '1'); } catch (e) {}
    location.href = btn.getAttribute('data-href');
  });
});

// ── PRODUCTS TREE: open the categories disclosure on desktop (rail only; closed above a spec table) ──
(function () {
  var box = document.querySelector('.prod-rail .cat-tree-box');
  if (box && window.matchMedia && window.matchMedia('(min-width: 900px)').matches) box.open = true;
})();

`;

// ── PER-PAGE CONTENT CHECKS (run for all pages before anything is rendered or written) ──
function checkPage(page, lang) {
  const code = lang.code;
  const label = `${page.node ? page.node.id : 'hub'}/${code}`;
  const p = pageText(page, code);
  for (const k of ['title', 'description', 'h1Html', 'lead']) {
    if (typeof p[k] !== 'string' || p[k].trim() === '') throw new Error(`${label}: ${k} missing or empty`);
  }
  if (p.description.length > MAX_DESC) throw new Error(`${label}: description is ${p.description.length} characters (max ${MAX_DESC})`);
  if (page.kind === 'family' && page.node.copy) {
    const c = page.node.copy[code];
    const silo = page.node.layout === 'silo';
    const texts = silo
      ? ['compare', 'renderCaption', 'rangeH', 'rangeHint', 'rangeAria', 'caption', 'equipH', 'buildH', 'deliveryH', 'appH']
      : ['howH', 'how', 'buildH', 'buildNote', 'appH', 'supportH', 'supportHtml', 'faqH'];
    for (const k of texts) {
      if (typeof c[k] !== 'string' || c[k].trim() === '') throw new Error(`${label}: copy.${k} missing or empty`);
    }
    for (const k of silo ? ['facts', 'equip', 'build', 'delivery', 'apps'] : [...(['bores', 'hubs', 'takeup', 'uct'].includes(page.node.layout) ? [] : ['facts']), 'build', 'apps', 'faq']) {
      if (!Array.isArray(c[k]) || !c[k].length) throw new Error(`${label}: copy.${k} missing or empty`);
    }
  }
}

// ── BUILD ONE PAGE ──────────────────────────────────────────
function build(page, lang) {
  const code = lang.code;
  const t = aboutT[code];
  const p = pageText(page, code);

  const url = absUrl(lang, page);
  const $ = cheerio.load(aboutRaw, { decodeEntities: false });

  $('html').attr('lang', lang.htmlLang);

  // Language auto-redirect: keep on the English page only (language pages are already localised)
  $('head script:not([type])').each((_, el) => {
    const txt = $(el).html() || '';
    if (!txt.includes('q2m-lang-redir')) return;
    if (code !== 'en') { $(el).remove(); return; }
    const dest = '/$1' + relUrl(LANGS[0], page);
    $(el).html(txt.replace(/\/(es|pt|nl|fr)\/about\.html/g, dest));
  });

  $('title').text(p.title);
  $('meta[name="description"]').attr('content', p.description);
  $('meta[property="og:title"]').attr('content', p.title);
  $('meta[property="og:description"]').attr('content', p.description);
  $('meta[property="og:url"]').attr('content', url);
  $('meta[property="og:locale"]').attr('content', lang.ogLocale);
  setShareAlt($, 'firm', lang.code);
  $('meta[name="twitter:title"]').attr('content', p.title);
  $('meta[name="twitter:description"]').attr('content', p.description);
  // Canonical: replace the shell's existing tag in place (never append a second one)
  const canon = $('link[rel="canonical"]');
  if (canon.length !== 1) throw new Error(`about.html has ${canon.length} canonical links (expected 1)`);
  canon.attr('href', url);
  $('link[rel="alternate"][hreflang]').remove();
  canon.after(
    '\n' + LANGS.map((l) => `<link rel="alternate" hreflang="${HREFLANG[l.code]}" href="${absUrl(l, page)}">`).join('\n') +
    `\n<link rel="alternate" hreflang="x-default" href="${absUrl(LANGS[0], page)}">`
  );

  const schema = page.kind === 'family' ? familySchema(lang, page, p, url) : collectionSchema(lang, page, p, url);
  const ld = $('script[type="application/ld+json"]');
  if (ld.length !== 1) throw new Error(`about.html has ${ld.length} JSON-LD blocks (expected 1)`);
  ld.html(`\n${JSON.stringify(schema, null, 2)}\n`);

  // CSS: one scoped block for the catalogue, after the shell styles
  $('style').first().after(`\n<style id="products-css">${PRODUCTS_CSS}</style>${STEADY_HEAD}`);

  // Shared strings (nav, footer, CTA) from about.html translations
  $('[data-i18n]').each((_, el) => {
    const key = $(el).attr('data-i18n');
    if (t[key] !== undefined) $(el).text(t[key]);
  });
  $('[data-i18n-html]').each((_, el) => {
    const key = $(el).attr('data-i18n-html');
    if (t[key] !== undefined) $(el).html(t[key]);
  });

  // Body: replace the about hero, divider and content section with the catalogue layout
  const hero = $('section.page-hero');
  const content = $('section.page-section');
  if (hero.length !== 1 || content.length !== 1) throw new Error('about.html no longer has one .page-hero and one .page-section');
  hero.next('.gold-divider').remove();
  hero.remove();
  const main = page.kind !== 'family' ? listingHtml(lang, page)
    : page.node.layout === 'silo' ? siloHtml(lang, page) : page.node.layout === 'bores' ? boresHtml(lang, page) : page.node.layout === 'hubs' ? hubsHtml(lang, page) : page.node.layout === 'takeup' ? takeupHtml(lang, page) : page.node.layout === 'uct' ? uctHtml(lang, page) : page.node.layout === 'instrument' ? instrumentHtml(lang, page) : familyHtml(lang, page);
  // Family or category with filters: the rail is left empty for them (breadcrumbs carry the navigation); otherwise the tree.
  const withTable = page.kind === 'family' && hasFilters(page.node);
  const withGrid = !!(page.node && page.node.filterGrid);
  const withHubs = !!(page.node && page.node.hubs);
  const withTakeup = !!(page.node && (page.node.takeup || page.node.uct));
  const rail = withTable || withGrid || withHubs || withTakeup ? '<div class="prod-rail"></div>' : `<div class="prod-rail">${treeHtml(lang, page)}
    </div>`;
  content.replaceWith(`<main class="page-section products-page">
  <div class="prod-layout">
    ${rail}
    <div class="prod-main">${main}
    </div>
  </div>
</main>`);

  // CTA: enquiry opens the home-page contact form (service pre-selected on family pages)
  $('.cta-section .cta-btn-primary').attr('href', ctaHref(page));

  // About is not the current page; Products is. Nav/footer "Services" opens the services hub.
  $('a[href="/about.html"]').removeClass('active');
  $('.mobile-menu a[href="/about.html"]').removeAttr('style');
  $('a[href="/#services"]').attr('href', '/services/');
  $('.nav-links a[href="/products/"]').addClass('active');
  $('.mobile-menu a[href="/products/"]').attr('style', 'color:var(--gold);');

  // Language flags: current language active, buttons navigate to the same page in each language
  $('.lang-flag').each((_, el) => {
    const l = LANGS.find((x) => x.code === $(el).attr('data-lang'));
    $(el).attr('data-href', relUrl(l, page));
    $(el).toggleClass('active', l.code === code);
  });
  $('.footer-langs a').each((_, el) => {
    const l = LANGS.find((x) => x.code === $(el).attr('lang'));
    $(el).attr('href', relUrl(l, page));
  });

  // Links stay inside the language directory (not the footer language row). Catalogue links are
  // already language-prefixed (/es/products/...) and do not match these rules.
  if (code !== 'en') {
    $('a[href]').not('.footer-langs a').each((_, el) => {
      const href = $(el).attr('href');
      if (href === '/') $(el).attr('href', `/${code}/`);
      else if (href.startsWith('/#') || href.startsWith('/?')) $(el).attr('href', `/${code}/${href.slice(1)}`);
      else if (PAGE_LINKS.has(href) || href.startsWith('/services/') || href.startsWith('/products/')) $(el).attr('href', `/${code}${href}`);
    });
  }

  // Root-relative asset paths (pages live two to four directories deep)
  $('img[src]').each((_, el) => {
    const src = $(el).attr('src');
    if (src && !src.startsWith('/') && !src.startsWith('http') && !src.startsWith('data:')) $(el).attr('src', '/' + src);
  });

  // Scripts: drop the client-side translation block, add flag navigation and the tree opener
  let patched = 0;
  $('script:not([type])').each((_, el) => {
    const txt = $(el).html() || '';
    const a = txt.indexOf('// ── i18n');
    const b = txt.indexOf('// ── REVEAL');
    if (a === -1 || b === -1) return;
    $(el).html(txt.slice(0, a) + FLAG_SCRIPT + txt.slice(b));
    patched++;
  });
  if (patched !== 1) throw new Error(`about.html: expected one script with the i18n and REVEAL markers, found ${patched}`);

  // Spec-table filters: definitions + strings as inline JSON, then the client script, at the end of <body>
  if (withTable || withGrid || withHubs) {
    $('body').append(`<script type="application/json" id="filter-defs">${withGrid ? gridDefs(lang, page.node) : withHubs ? hubDefs(lang, page.node) : filterDefs(lang, page.node)}</script>
<script>
${withGrid || withHubs || page.node.specs.facets ? `${FACETS_JS}\n</script>\n<script>\n${SWAP_JS}` : FILTERS_JS}
</script>
`);
  }

  if (withTakeup) $('body').append(`<script type="application/json" id="filter-defs">${takeupDefs(lang, page.node)}</script>
<script>
${TAKEUP_JS}
</script>
`);

  // Table header under the site header, whose height changes with scrolling; a link to a folded section opens it
  // (on the category page too: a size opened from there is exchanged in place, see products-swap.js)
  if (page.node && (page.node.layout === 'bores' || withGrid || withHubs || withTakeup)) $('body').append(`<script>
(function () {
  var nav = document.getElementById('navbar'), root = document.documentElement;
  function height() { root.style.setProperty('--nav-h', Math.round(nav.getBoundingClientRect().height) + 'px'); }
  function unfold() { var d = document.getElementById(location.hash.slice(1)); if (d && d.tagName === 'DETAILS') d.open = true; }
  height(); unfold();
  if (window.ResizeObserver) new ResizeObserver(height).observe(nav);
  window.addEventListener('hashchange', unfold);
})();
</script>
<script>
${ENLARGE_JS}
</script>
`);

  if (page.node && page.node.layout === 'instrument') $('body').append(`<script>
${ENLARGE_JS}
</script>
`);

  if (page.node && page.node.capUnits) $('body').append(`<script type="application/json" id="unit-defs">${unitDefs(lang, page.node)}</script>
<script>
${UNITS_JS}
</script>
`);

  if (page.node && page.node.layout === 'silo') $('body').append(`<script>
${DRAWINGS_JS}
</script>
`);

  // Silo cutaway: strings and geometry as inline JSON, then the client script
  if (page.node && page.node.figure) {
    const { ID, geo } = page.node.figure.size;
    $('body').append(`<script type="application/json" id="silo3d-data">${JSON.stringify({ s: page.node.figure.strings[code], g: { ID, geo }, mesh: asset(page.node.figure.mesh) }).replace(/</g, '\\u003c')}</script>
<script>
${CUTAWAY_JS}
</script>
`);
  }

  // Gearbox figure: strings as inline JSON, then the client script (three.js loads from /assets/vendor on demand)
  if (page.node && page.node.narrative && !page.node.figure) {
    $('body').append(`<script type="application/json" id="gbx-data">${JSON.stringify({ s: GEARBOX[code] }).replace(/</g, '\\u003c')}</script>
<script>
${GEARBOX_JS}
</script>
`);
  }

  // Last in <body>: see STEADY_HEAD
  $('body').append(`${withGrid ? '' : AHEAD}<div id="page-end" hidden></div>\n`);

  $('[data-i18n]').removeAttr('data-i18n');
  $('[data-i18n-html]').removeAttr('data-i18n-html');
  $('[data-i18n-alt]').removeAttr('data-i18n-alt');
  $('[data-i18n-aria]').removeAttr('data-i18n-aria');

  // Rendered in memory only; main() writes after every page has rendered without error
  const rel = relUrl(lang, page).replace(/^\//, '') + 'index.html';
  return { rel, html: $.html().replace(/\r?\n/g, '\r\n') };
}

// ── MOVED PAGES ─────────────────────────────────────────────
// Redirect page at each old address (see MOVED in products-categories.js), one per language.
function movedPages() {
  return Object.entries(MOVED).flatMap(([old, id]) => LANGS.map((lang) => {
    const url = BASE + T.nodeUrl(PNODES, id, lang.code);
    const name = esc(nodeById.get(id).name[lang.code]);
    const html = `<!DOCTYPE html>
<html lang="${lang.htmlLang}">
<head>
<meta charset="UTF-8">
<title>${name} | Q2 Machines</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="canonical" href="${url}">
<meta http-equiv="refresh" content="0; url=${url}">
</head>
<body><p><a href="${url}">${name}</a></p></body>
</html>
`;
    return { rel: `${lang.dir}products/${old}/index.html`, html: html.replace(/\n/g, '\r\n') };
  }));
}

// ── STALE OUTPUT ────────────────────────────────────────────
// Deletes generated .html files that are no longer in the published set, inside the five products/ trees only.
function removeStale(written) {
  const keep = new Set(written.map((r) => path.join(ROOT, r)));
  const removed = [];
  const walk = (dir) => {
    if (!fs.existsSync(dir)) return;
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const abs = path.join(dir, ent.name);
      if (ent.isDirectory()) {
        walk(abs);
        if (fs.readdirSync(abs).length === 0) fs.rmdirSync(abs);
      } else if (ent.name.endsWith('.html') && !keep.has(abs)) {
        fs.unlinkSync(abs);
        removed.push(path.relative(ROOT, abs).replace(/\\/g, '/'));
      }
    }
  };
  for (const l of LANGS) walk(path.join(ROOT, l.dir, 'products'));
  return removed;
}

// ── PAGE LIST (hub, then categories and families depth-first in tree order) ──
// Takes the node list as a parameter so verify-products.js can run it on the data plus an
// in-memory unpublished fixture node and prove the fixture never reaches a page, sitemap or llms line.
function pageList(nodes) {
  const pub = T.published(nodes);
  const pn = nodes.filter((n) => pub.has(n.id));
  const pages = [{ kind: 'hub', node: null }];
  const visit = (parent) => {
    for (const n of T.childrenOf(pn, parent)) {
      const ch = T.childrenOf(pn, n.id);
      if (ch.length) { pages.push({ kind: 'category', node: n }); visit(n.id); }
      else if (isFamily(n)) pages.push({ kind: 'family', node: n });
      else throw new Error(`${n.id}: published leaf without family content`);
    }
  };
  visit(null);
  return { pages, pn };
}

// ── GENERATED BLOCKS IN sitemap.xml, llms.txt, llms-full.txt (spec §10) ──
// Each file holds one delimited block, regenerated from the published set; everything outside the
// block is left byte for byte. Markers: XML comments in sitemap.xml
// and HTML comments in the llms files (Markdown, where a "#" line would be a heading).
const MARK = {
  sitemap: { start: '<!-- products:start -->', end: '<!-- products:end -->', indent: '  ' },
  llms: { start: '<!-- products:start -->', end: '<!-- products:end -->', indent: '' },
};
// Same changefreq as every neighbouring entry; priorities as the removed Products entries had them
// (hub 0.7, pages below it 0.6, the same in every language).
const SITEMAP_PRIORITY = { hub: '0.7', category: '0.6', family: '0.6' };

function todayLocal() { // same rule as update-sitemap-lastmod.js
  const d = new Date();
  const p = (x) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

// Lines of the sitemap block. lastmod: kept from the current file for a URL already listed (the dates
// belong to update-sitemap-lastmod.js, which runs after this script in build-all), else today.
function sitemapLines(nodes, lastmods, today) {
  const { pages, pn } = pageList(nodes);
  const i = MARK.sitemap.indent;
  const out = [i + MARK.sitemap.start];
  for (const pg of pages) {
    for (const l of LANGS) {
      const loc = BASE + T.nodeUrl(pn, pg.node ? pg.node.id : null, l.code);
      out.push(`${i}<url>`, `${i}  <loc>${loc}</loc>`, `${i}  <lastmod>${lastmods.get(loc) || today}</lastmod>`,
        `${i}  <changefreq>monthly</changefreq>`, `${i}  <priority>${SITEMAP_PRIORITY[pg.kind]}</priority>`, `${i}</url>`);
    }
  }
  out.push(i + MARK.sitemap.end);
  return out;
}

// English entries for the llms files (the files are written in English): hub, categories, families.
function llmsEntries(nodes) {
  const { pages, pn } = pageList(nodes);
  return pages.map((pg) => ({
    id: pg.node ? pg.node.id : null,
    name: pg.node ? pg.node.name.en : UI.products.en,
    url: BASE + T.nodeUrl(pn, pg.node ? pg.node.id : null, 'en'),
    desc: pg.node ? pg.node.description.en : HUB.en.description,
    depth: pg.node ? T.pathTo(pn, pg.node.id).length : 0,
  }));
}

function llmsLines(nodes, full) {
  const es = llmsEntries(nodes);
  const body = [];
  es.forEach((e, k) => {
    if (!full) { body.push(`${'  '.repeat(e.depth)}- [${e.name}](${e.url}): ${e.desc}`); return; }
    if (k) body.push('');
    body.push(`[${e.name}](${e.url})`, e.desc);
  });
  return [MARK.llms.start, '## Products', ...body, MARK.llms.end];
}

const count = (s, sub) => s.split(sub).length - 1;

function eolOf(raw, file) {
  const crlf = count(raw, '\r\n');
  const lf = count(raw, '\n');
  if (crlf && crlf !== lf) throw new Error(`${file}: mixed line endings (${crlf} CRLF, ${lf - crlf} LF)`);
  return crlf ? '\r\n' : '\n';
}

// Replaces the block between the markers (whole lines), or, on the first run, inserts it before the
// anchor line (followed by `gap` blank lines). Throws if a marker or the anchor is not found exactly once.
function spliceBlock(raw, file, mark, lines, anchor, gap) {
  const eol = eolOf(raw, file);
  const block = lines.join(eol);
  const ns = count(raw, mark.start);
  const ne = count(raw, mark.end);
  if (ns !== ne || ns > 1) throw new Error(`${file}: expected 0 or 1 "${mark.start}" / "${mark.end}" pair, found ${ns} / ${ne}`);
  if (ns === 1) {
    const s = raw.lastIndexOf('\n', raw.indexOf(mark.start)) + 1;
    const e = raw.indexOf(mark.end) + mark.end.length;
    if (e < s) throw new Error(`${file}: "${mark.end}" comes before "${mark.start}"`);
    return raw.slice(0, s) + block + raw.slice(e);
  }
  // No markers: refuse to add a second Products block next to existing (hand-edited) Products content.
  const stray = raw.split(/\r?\n/).filter((l) => /q2m\.io\/(?:[a-z]{2}\/)?products\/|^## Products\s*$/.test(l));
  if (stray.length) {
    throw new Error(`${file}: no "${mark.start}" / "${mark.end}" markers but ${stray.length} Products line(s) already present ` +
      `(first: "${stray[0].trim().slice(0, 80)}"); restore the markers around them or remove them, then rebuild`);
  }
  const quoted = anchor.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp('^' + quoted + '\\r?$', 'gm');
  const hits = raw.match(re) || [];
  if (hits.length !== 1) throw new Error(`${file}: anchor line "${anchor}" found ${hits.length} times (expected 1)`);
  const at = raw.search(re);
  return raw.slice(0, at) + block + eol.repeat(1 + gap) + raw.slice(at);
}

function blockFiles(nodes) {
  const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf-8');
  const sm = read('sitemap.xml');
  const lastmods = new Map();
  for (const m of sm.matchAll(/<url>[\s\S]*?<loc>\s*([^<]*?)\s*<\/loc>[\s\S]*?<lastmod>\s*([^<]*?)\s*<\/lastmod>[\s\S]*?<\/url>/g)) lastmods.set(m[1], m[2]);
  return [
    { rel: 'sitemap.xml', before: sm, html: spliceBlock(sm, 'sitemap.xml', MARK.sitemap, sitemapLines(nodes, lastmods, todayLocal()), '</urlset>', 0) },
    { rel: 'llms.txt', before: read('llms.txt'), html: spliceBlock(read('llms.txt'), 'llms.txt', MARK.llms, llmsLines(nodes, false), '## About page and Privacy Policy', 1) },
    { rel: 'llms-full.txt', before: read('llms-full.txt'), html: spliceBlock(read('llms-full.txt'), 'llms-full.txt', MARK.llms, llmsLines(nodes, true), '## About page and Privacy Policy', 1) },
  ];
}

// Writes only when the bytes differ, so a no-op build leaves every file (and its mtime) alone.
function writeIfChanged(rel, content) {
  const out = path.join(ROOT, rel);
  if (fs.existsSync(out) && fs.readFileSync(out, 'utf-8') === content) return false;
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, content, 'utf-8');
  return true;
}

function main() {
  T.validate(NODES); // a data error aborts the build before anything is written
  checkImages();
  const { pages } = pageList(NODES);
  for (const pg of pages) if (pg.node && !nodeById.has(pg.node.id)) throw new Error(`${pg.node.id}: unknown node`);

  // 1. Per-page content checks for every page and language, 2. render all pages and blocks in memory,
  // 3. only then write and clean up. A late data error therefore never leaves a partial write.
  for (const pg of pages) for (const lang of LANGS) checkPage(pg, lang);
  const rendered = [];
  for (const pg of pages) for (const lang of LANGS) rendered.push(build(pg, lang));
  const moved = movedPages();
  const blocks = blockFiles(NODES);
  let changed = 0;
  for (const r of rendered) {
    const w = writeIfChanged(r.rel, r.html);
    if (w) changed++;
    console.log(`${w ? '✓ ' : '= '} ${r.rel}`);
  }
  for (const m of moved) writeIfChanged(m.rel, m.html);
  for (const b of blocks) {
    const w = writeIfChanged(b.rel, b.html);
    console.log(`${w ? '✓ ' : '= '} ${b.rel} (products block${w ? ' updated' : ' unchanged'})`);
  }
  const written = rendered.map((r) => r.rel);
  const removed = removeStale(written.concat(moved.map((m) => m.rel)));
  for (const r of removed) console.log(`✗  removed stale ${r}`);
  console.log(`Done: ${written.length} pages (${pages.length} × ${LANGS.length} languages), ${changed} rewritten, ${written.length - changed} unchanged.`);
}

module.exports = { pageList, sitemapLines, llmsEntries, llmsLines, spliceBlock, MARK, BASE, LANGS, PRODUCTS_CSS };

if (require.main === module) {
  try {
    main();
  } catch (err) {
    console.error(`build-product-pages: ${err.message}`);
    process.exit(1);
  }
}
