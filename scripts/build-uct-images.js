#!/usr/bin/env node
/**
 * UCT bearing page images from products-data/uct/ (import-uct-sheet.py). The drawing has letters only, so one image serves all
 * languages; it carries the faint Q2M logo like the QD drawings (helpers in build-qd-images.js).
 * Run by hand:  cd scripts && node build-uct-images.js
 */
'use strict';
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const { drawing, save } = require('./build-qd-images');

const SRC = path.join(__dirname, 'products-data', 'uct');
const OUT = path.resolve(__dirname, '..', 'assets', 'products', 'uct-bearings');
const WHITE = { r: 255, g: 255, b: 255 };

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const render = path.join(SRC, 'render.webp');
  await save(await drawing(path.join(SRC, 'drawing.png')), OUT, 'drawing');
  await save(sharp(render).resize({ width: 1600 }), OUT, 'render');
  await sharp(render).resize({ width: 520, height: 520, fit: 'contain', background: WHITE }).extend({ top: 40, bottom: 40, left: 40, right: 40, background: WHITE })
    .webp({ quality: 86 }).toFile(path.join(OUT, 'tile.webp'));
}
main().catch((e) => { console.error(e.message); process.exit(1); });
