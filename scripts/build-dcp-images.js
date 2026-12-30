#!/usr/bin/env node
/**
 * DCP-Basic page images from products-data/dcp/ (import-dcp-sheet.py). The drawing has letters only, so one image serves
 * all languages; it carries the faint Q2M logo like the QD drawings (helpers in build-qd-images.js).
 * Run by hand:  cd scripts && node build-dcp-images.js
 */
'use strict';
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const { drawing, save } = require('./build-qd-images');

const SRC = path.join(__dirname, 'products-data', 'dcp');
const OUT = path.resolve(__dirname, '..', 'assets', 'products', 'dcp');
const WHITE = { r: 255, g: 255, b: 255 };
const src = (name) => path.join(SRC, `${name}.webp`);
const DETAILS = { hammer: 'hammer-and-handle', anvil: 'anvil-and-pin', extension: 'extension-joint', cone: 'cone-tip-and-depth-rings' };

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const dims = await sharp(await (await drawing(path.join(SRC, 'drawing.png'))).png().toBuffer()).metadata();
  console.log(`drawing ${dims.width} x ${dims.height}`);
  await save(await drawing(path.join(SRC, 'drawing.png')), OUT, 'drawing');
  // 2700 x 1800, instrument between x 80 and 2430, y 350 and 1490
  await save(sharp(src('kit-with-extension')).extract({ left: 40, top: 230, width: 2440, height: 1373 }).resize(1600, 900), OUT, 'kit');
  // 1224 x 3600, instrument between x 530 and 695
  await save(sharp(src('full-unit')).extract({ left: 294, top: 72, width: 636, height: 3392 }).resize(300, 1600), OUT, 'unit');
  for (const [name, file] of Object.entries(DETAILS)) {
    await save(sharp(src(file)).extract({ left: 300, top: 0, width: 1800, height: 2400 }).resize(900, 1200), OUT, name);
  }
  await sharp(src('kit-with-extension')).extract({ left: 40, top: 0, width: 2440, height: 1800 })
    .resize({ width: 600, height: 600, fit: 'contain', background: WHITE }).webp({ quality: 88 }).toFile(path.join(OUT, 'tile.webp'));
}
main().catch((e) => { console.error(e.message); process.exit(1); });
