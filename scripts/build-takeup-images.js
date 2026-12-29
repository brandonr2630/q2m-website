#!/usr/bin/env node
/**
 * Take-up assembly page images from the data sheet artwork in products-data/takeup/ (import-takeup-sheets.py). The drawing
 * has letters only, so one image serves all languages; it carries the faint Q2M logo like the QD drawings (helpers in build-qd-images.js).
 * Run by hand:  cd scripts && node build-takeup-images.js
 */
'use strict';
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const { drawing, save } = require('./build-qd-images');

const SRC = path.join(__dirname, 'products-data', 'takeup');
const OUT = path.resolve(__dirname, '..', 'assets', 'products', 'take-up-assemblies');
const WHITE = { r: 255, g: 255, b: 255 };

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const render = path.join(SRC, 'render.png');
  await save(await drawing(path.join(SRC, 'drawing.png')), OUT, 'drawing');
  await save(sharp(render), OUT, 'render');
  await sharp(render).resize({ width: 560, height: 560, fit: 'contain', background: WHITE }).extend({ top: 20, bottom: 20, left: 20, right: 20, background: WHITE })
    .webp({ quality: 86 }).toFile(path.join(OUT, 'tile.webp'));
}
main().catch((e) => { console.error(e.message); process.exit(1); });
