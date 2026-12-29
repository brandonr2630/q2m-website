#!/usr/bin/env node
/**
 * build-listings.js
 *
 * Writes the depot stock (listings.json) and the projects (window.__PROJECTS__)
 * into the HTML, so that crawlers that do not run JavaScript can read them.
 *
 * The cards come from the page's own functions (listingsHtml / projectsHtml),
 * run here in a sandbox: there is one template, used by the build and the browser.
 *
 * Run directly it updates ../depot.html and ../projects.html (English), between
 * the "cards:start" and "cards:end" comments. The es/pt/nl/fr builders call
 * renderCards() for their own language. Run it before them (see build-all).
 *
 * It also makes the small WebP card copies of the depot photos (assets/products/cards/)
 * and of the project photos (assets/projects/<project>/cards/)
 * that are missing or whose photo changed.
 */

'use strict';

const fs   = require('fs');
const path = require('path');
const vm   = require('vm');
const crypto = require('crypto');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..');

const COPIES_LOG = path.join(__dirname, 'card-photos.json');   // photo -> sha1 its copies were made from

const PAGES = {
  depot: {
    file:    'depot.html',
    grid:    'listings-grid',
    prepare: 'allListings = prepareListings(__data)',
    data:    () => JSON.parse(fs.readFileSync(path.join(ROOT, 'listings.json'), 'utf-8')),
    html:    'listingsHtml(allListings)',
    count:   'countText(allListings)',
    copyBox: width => ({ width }),
  },
  projects: {
    file:    'projects.html',
    grid:    'projects-grid',
    prepare: 'void 0',              // the page fills allProjects itself, from its inline data
    data:    () => null,
    html:    'projectsHtml(allProjects)',
    count:   'countText(allProjects)',
    copyBox: width => ({ width, height: Math.round(width * 0.87), fit: 'inside' }),   // the carousel is 552 x 480 px
  },
};

// Stands in for any browser object: every property, call and "new" gives it back
const stub = new Proxy(function () {}, {
  get:       (_, key) => (key === Symbol.toPrimitive ? () => '' : key === Symbol.iterator ? undefined : stub),
  set:       () => true,
  apply:     () => stub,
  construct: () => stub,
});

/** Cards and item count of a page in one language: { grid, html, count } */
function renderCards(pageName, lang, rawHtml) {
  const page = PAGES[pageName];
  const raw  = rawHtml || fs.readFileSync(path.join(ROOT, page.file), 'utf-8');
  // Only the page's main script and the inline project data; not the language redirect in <head>
  const scripts = [...raw.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1])
    .filter(code => /const translations = \{|window\.__PROJECTS__ = /.test(code));
  const sandbox = {
    document: stub, IntersectionObserver: stub, setInterval: () => 0, clearInterval: () => {},
    setTimeout: () => 0, console, fetch: () => new Promise(() => {}), __data: page.data(),
  };
  sandbox.window = sandbox;
  sandbox.addEventListener = () => {};
  vm.createContext(sandbox);
  scripts.forEach(code => vm.runInContext(code, sandbox, { filename: page.file }));
  vm.runInContext(`currentLang = ${JSON.stringify(lang)}; ${page.prepare};`, sandbox);
  return {
    grid:  page.grid,
    html:  vm.runInContext(page.html, sandbox),
    count: vm.runInContext(page.count, sandbox),
  };
}

function buildEnglish(pageName) {
  const file = path.join(ROOT, PAGES[pageName].file);
  const raw  = fs.readFileSync(file, 'utf-8');
  const { grid, html, count } = renderCards(pageName, 'en', raw);
  const cards = /(<!-- cards:start[^>]*-->)[\s\S]*?(<!-- cards:end -->)/;
  const total = /(<span class="filter-count" id="filter-count">)[^<]*(<\/span>)/;
  if (!cards.test(raw) || !total.test(raw)) throw new Error(`${pageName}: card markers or count not found`);
  const eol = raw.includes('\r\n') ? '\r\n' : '\n';
  const block = `<div class="${grid}" id="${grid}">${html}</div>`;
  const out = raw
    .replace(cards, (_, a, b) => [a, block, b].join('\n    ').replace(/\r?\n/g, eol))
    .replace(total, (_, a, b) => a + count + b);
  if (out !== raw) fs.writeFileSync(file, out, 'utf-8');
  console.log(`${out === raw ? '=' : '✓'}  ${PAGES[pageName].file} (${count})`);
}

/** Every card copy the two pages ask for: [{ photo, copy, box }], paths from the site root (photo = the onerror fallback) */
function cardCopies() {
  return Object.keys(PAGES).flatMap(name =>
    [...renderCards(name, 'en').html.matchAll(/srcset="([^"]+)"[^>]*this\.src='([^']+)'/g)].flatMap(([, srcset, photo]) =>
      srcset.split(', ').map(entry => {
        const [copy, width] = entry.split(' ');
        return { photo, copy, box: PAGES[name].copyBox(parseInt(width, 10)) };
      })));
}

/** Makes the copies that are missing or whose photo changed (by hash: git does not keep file dates) */
async function buildCardCopies() {
  const hashOf = file => crypto.createHash('sha1').update(fs.readFileSync(file)).digest('hex');
  const known  = fs.existsSync(COPIES_LOG) ? JSON.parse(fs.readFileSync(COPIES_LOG, 'utf-8')) : {};
  const log    = {};
  for (const { photo, copy, box } of cardCopies()) {
    const from = path.join(ROOT, photo), to = path.join(ROOT, copy);
    log[photo] = log[photo] || hashOf(from);
    if (fs.existsSync(to) && known[photo] === log[photo]) continue;
    fs.mkdirSync(path.dirname(to), { recursive: true });
    await sharp(from).rotate().resize({ ...box, withoutEnlargement: true }).webp({ quality: 78 }).toFile(to);
    console.log(`✓  ${copy}`);
  }
  fs.writeFileSync(COPIES_LOG, JSON.stringify(log, null, 2) + '\n', 'utf-8');
}

module.exports = { renderCards, cardCopies, COPIES_LOG };

if (require.main === module) {
  Object.keys(PAGES).forEach(buildEnglish);
  buildCardCopies().catch(e => { console.error(e); process.exit(1); });
}
