#!/usr/bin/env node
/**
 * QD bushing page images, all types, from the data sheet artwork in products-data/qd/ (the drawings' English
 * captions are removed so one image serves all languages). The artwork comes from import-qd-type1-sheets.py and import-qd-hub-sheet.py.
 * The dimension drawings carry a faint Q2M logo behind the lines (owner request), so a copy of a drawing keeps it.
 * Run by hand:  cd scripts && node build-qd-images.js
 */
'use strict';
const path = require('path');
const sharp = require('sharp');

const SRC = path.join(__dirname, 'products-data', 'qd');
const ASSETS = path.resolve(__dirname, '..', 'assets', 'products');
const TYPES = ['ja', 'sh', 'sds', 'sd', 'sk', 'sf', 'e', 'f', 'j', 'm', 'n', 'p'].map((k) => ({
  out: k === 'e' ? 'qd-bushings' : `qd-${k}-bushings`, render: `${k}-render.png`, drawing: `${k}-drawing.png`,
}));
const WHITE = { r: 255, g: 255, b: 255 };

// Drawing at page size with the logo behind it: grey, so it is not taken for the blue dimension lines; multiplied, so black
// lines stay black. Strength as on the silo data sheets.
const LOGO = path.resolve(__dirname, '..', 'assets', 'branding', 'Q2M_Logo_blue.svg');
const STRENGTH = 0.1;
async function drawing(file) {
  const base = await sharp(path.join(SRC, file)).resize({ width: 1600 }).flatten({ background: WHITE }).png().toBuffer();
  const { height } = await sharp(base).metadata();
  const { data, info } = await sharp(LOGO, { density: 600 }).resize({ height: Math.round(height * 0.86) }).ensureAlpha().extractChannel(3).raw().toBuffer({ resolveWithObject: true });
  const logo = Buffer.alloc(info.width * info.height * 4);   // black, the logo's own transparency scaled down
  for (let i = 0; i < info.width * info.height; i++) logo[4 * i + 3] = Math.round(data[i] * STRENGTH);
  const mark = await sharp(logo, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer();
  return sharp(await sharp(base).composite([{ input: mark, gravity: 'centre', blend: 'multiply' }]).png().toBuffer());
}

async function save(img, dir, name) {
  await img.clone().webp({ quality: 88 }).toFile(path.join(dir, `${name}.webp`));
  await img.clone().jpeg({ quality: 88, mozjpeg: true }).toFile(path.join(dir, `${name}.jpg`));
}
async function main() {
  // One drawing for all Type 1 weld-on hubs (import-qd-hub-sheet.py)
  await save(await drawing('type-1-hub-drawing.png'), path.join(ASSETS, 'qd-hubs'), 'hub-drawing');
  for (const t of TYPES) {
    const dir = path.join(ASSETS, t.out);
    const render = path.join(SRC, t.render);
    await save(sharp(render), dir, 'render');
    await save(await drawing(t.drawing), dir, 'bushing-drawing');
    await sharp(render).resize({ width: 600, height: 600, fit: 'contain', background: WHITE }).webp({ quality: 86 }).toFile(path.join(dir, 'tile.webp'));
  }
}
main().catch((e) => { console.error(e.message); process.exit(1); });
