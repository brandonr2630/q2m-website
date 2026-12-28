'use strict';
// Every image of the built pages has alt text, and the texts are in the language of the page.
// Images that scripts add (projects, depot) are checked in the data they are made from.
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const cheerio = require('cheerio');

const ROOT = path.resolve(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf-8');
const LANGS = ['es', 'pt', 'nl', 'fr'];
const SAME = new Set(['Q2 Machines', 'Q2 Machines Logo']);   // names, not translated
const LIGHTBOX = '#lightbox-img';   // filled by script when a photo is opened
const files = execSync('git ls-files "*.html"', { cwd: ROOT }).toString().trim().split('\n').filter((f) => !/^(archives|docs|scripts|assets)\//i.test(f));

const alts = new Map(files.map((f) => {
  const $ = cheerio.load(read(f));
  return [f, $('img').not(LIGHTBOX).map((_, el) => {
    const alt = $(el).attr('alt');
    const icon = /\/icons\//.test($(el).attr('src') || '');   // an icon beside its label is decorative
    assert.ok(alt !== undefined && (alt.trim() !== '' || icon), `${f}: no alt text on ${$(el).attr('src') || $(el).attr('data-src')}`);
    return alt;
  }).get().concat($('meta[property="og:image:alt"]').attr('content') || [])];
}));
let compared = 0;
for (const [f, list] of alts) {
  const m = /^(es|pt|nl|fr)\/(.*)$/.exec(f);
  if (!m) continue;
  const en = alts.get(m[2]);
  assert.ok(en, `${f}: no English page to compare with`);
  assert.strictEqual(list.length, en.length, `${f}: other number of images than the English page`);
  list.forEach((alt, i) => { if (alt && !SAME.has(alt)) { compared++; assert.notStrictEqual(alt, en[i], `${f}: alt text in English: "${alt}"`); } });
}
assert.ok(compared > 400, `only ${compared} texts compared`);

const translated = (item, key, what) => LANGS.forEach((l) => assert.ok(item[`${key}_${l}`] && item[`${key}_${l}`] !== item[key], `${what}: ${key}_${l}`));
JSON.parse(read('listings.json')).filter((x) => x.photo).forEach((x) => ['alt', 'title', 'description'].forEach((k) => translated(x, k, `listing ${x.id}`)));
JSON.parse(read('listings.json')).forEach((x) => assert.ok(['new', 'used', 'refurbished'].includes(String(x.condition).toLowerCase()), `listing ${x.id}: no filter button for "${x.condition}"`));
const projects = JSON.parse(read('projects.json'));
const page = read('projects.html');
for (const p of projects.projects || projects) {
  for (const key of ['imageAlts', ...LANGS.map((l) => `imageAlts_${l}`)]) {
    assert.strictEqual(p[key].length, p.images.length, `${p.id}: ${key} does not match the photos`);
    assert.ok(p[key].every((a) => a.trim() && !a.includes('"')), `${p.id}: ${key}`);
    if (key !== 'imageAlts') p[key].forEach((a, i) => assert.notStrictEqual(a, p.imageAlts[i], `${p.id}: ${key} ${i}`));
    assert.ok(page.includes(`"${key}": ${JSON.stringify(p[key])}`), `${p.id}: ${key} differs between projects.json and projects.html`);
  }
}
// The scripts of the translated pages show the texts of their own language, and photos that exist (addresses from the site root)
for (const l of LANGS) for (const f of ['projects.html', 'depot.html']) {
  const html = read(`${l}/${f}`);
  assert.ok(html.includes(`let currentLang = '${l}';`), `${l}/${f}: starts in another language`);
  const $ = cheerio.load(html);
  $('a[href^="/"]').not('.footer-langs a').each((_, el) => assert.ok($(el).attr('href').startsWith(`/${l}/`), `${l}/${f}: link to the English site: ${$(el).attr('href')}`));
  assert.ok(html.includes('fromRoot('), `${l}/${f}: photo addresses are relative, so they break under /${l}/`);
}
for (const src of [...(projects.projects || projects).flatMap((p) => p.images), ...JSON.parse(read('listings.json')).flatMap((x) => x.photo || [])]) {
  assert.ok(fs.existsSync(path.join(ROOT, src)), `photo missing: ${src}`);
}
console.log(`alt texts: ${files.length} pages, ${compared} translated texts compared, all tests passed`);
