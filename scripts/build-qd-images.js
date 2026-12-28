#!/usr/bin/env node
/**
 * QD bushing page images, all types, from the data sheet artwork in products-data/qd/ (the drawings' English
 * captions are removed so one image serves all languages). The artwork comes from import-qd-type1-sheets.py and import-qd-hub-sheet.py.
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

async function save(img, dir, name) {
  await img.clone().webp({ quality: 88 }).toFile(path.join(dir, `${name}.webp`));
  await img.clone().jpeg({ quality: 88, mozjpeg: true }).toFile(path.join(dir, `${name}.jpg`));
}
async function main() {
  // One drawing for all Type 1 weld-on hubs (import-qd-hub-sheet.py)
  await save(sharp(path.join(SRC, 'type-1-hub-drawing.png')).resize({ width: 1600 }), path.join(ASSETS, 'qd-hubs'), 'hub-drawing');
  for (const t of TYPES) {
    const dir = path.join(ASSETS, t.out);
    const render = path.join(SRC, t.render);
    await save(sharp(render), dir, 'render');
    await save(sharp(path.join(SRC, t.drawing)).resize({ width: 1600 }), dir, 'bushing-drawing');
    await sharp(render).resize({ width: 600, height: 600, fit: 'contain', background: WHITE }).webp({ quality: 86 }).toFile(path.join(dir, 'tile.webp'));
  }
}
main().catch((e) => { console.error(e.message); process.exit(1); });
