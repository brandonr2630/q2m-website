#!/usr/bin/env node
/**
 * verify-listings.js
 *
 * Checks that depot.html and projects.html carry every item in their HTML, in all
 * 5 languages, and that the cards match a fresh render (a page is stale when
 * listings.json changed and build-all was not run). Must report "0 failed".
 */

'use strict';

const fs      = require('fs');
const path    = require('path');
const cheerio = require('cheerio');
const crypto  = require('crypto');
const { renderCards, cardCopies, COPIES_LOG } = require('./build-listings');

const ROOT     = path.resolve(__dirname, '..');
const listings = require('../listings.json');
const projects = require('../projects.json');
const PAGES = {
  depot:    { items: listings, card: '.listing-card', title: 'h2.listing-title', text: 'description', textSel: '.listing-desc' },
  projects: { items: projects, card: '.project-card', title: 'h2.project-title', text: 'summary', textSel: '.project-summary' },
};

let passed = 0, failed = 0;
function check(name, ok) { if (ok) passed++; else { failed++; console.error('FAIL ' + name); } }

for (const [name, page] of Object.entries(PAGES)) {
  for (const lang of ['en', 'es', 'pt', 'nl', 'fr']) {
    const file = path.join(lang === 'en' ? '' : lang, name + '.html');
    const $ = cheerio.load(fs.readFileSync(path.join(ROOT, file), 'utf-8').replace(/\r\n/g, '\n'));
    const cards = $(page.card);
    check(`${file}: ${page.items.length} cards`, cards.length === page.items.length);
    check(`${file}: one h1`, $('h1').length === 1);
    [...page.items].reverse().forEach((item, i) => {
      const card = cards.eq(i);
      const want = key => (lang !== 'en' && item[`${key}_${lang}`]) || item[key];
      check(`${file}: title "${want('title')}"`, card.find(page.title).text() === want('title'));
      check(`${file}: text of "${want('title')}"`, card.find(page.textSel).text() === want(page.text));
      card.find('img').each((_, img) => {
        const src = $(img).attr('src');
        check(`${file}: image ${src}`, src.startsWith('/') && fs.existsSync(path.join(ROOT, decodeURI(src))) && !!$(img).attr('alt'));
      });
    });
    const fresh = renderCards(name, lang);
    check(`${file}: cards are up to date`, $('#' + fresh.grid).html() === cheerio.load(`<div id="x">${fresh.html}</div>`)('#x').html());
    check(`${file}: count is up to date`, $('#filter-count').text() === fresh.count);
  }
}

const madeFrom = JSON.parse(fs.readFileSync(COPIES_LOG, 'utf-8'));
const copies   = cardCopies();
const photos   = [...listings.filter(item => item.photo).map(item => item.photo), ...projects.flatMap(p => p.images)];
check('3 card copies per depot and project photo', copies.length === photos.length * 3 && photos.every(p => copies.some(c => c.photo === '/' + p)));
check('card copies have different names', new Set(copies.map(c => c.copy)).size === new Set(copies.map(c => c.photo + c.box.width)).size);
for (const { photo, copy } of copies) {
  check(`${copy} exists`, fs.existsSync(path.join(ROOT, copy)));
  check(`${copy} is up to date`, madeFrom[photo] === crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, photo))).digest('hex'));
}

console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
