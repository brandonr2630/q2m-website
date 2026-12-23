#!/usr/bin/env node
/**
 * QD bushing page images from the Type E data sheet artwork in products-data/qd/ (e-render.png, e-drawing.png;
 * the drawing's English captions are removed so one image serves all languages).
 * Run by hand:  cd scripts && node build-qd-images.js
 */
'use strict';
const path = require('path');
const sharp = require('sharp');

const SRC = path.join(__dirname, 'products-data', 'qd');
const OUT = path.resolve(__dirname, '..', 'assets', 'products', 'qd-bushings');
const WHITE = { r: 255, g: 255, b: 255 };

async function save(img, name) {
  await img.clone().webp({ quality: 88 }).toFile(path.join(OUT, `${name}.webp`));
  await img.clone().jpeg({ quality: 88, mozjpeg: true }).toFile(path.join(OUT, `${name}.jpg`));
}
async function main() {
  const render = path.join(SRC, 'e-render.png');
  await save(sharp(render), 'render');
  await save(sharp(path.join(SRC, 'e-drawing.png')).resize({ width: 1600 }), 'bushing-drawing');
  await save(sharp(path.join(SRC, 'hub-drawing.png')).resize({ width: 1600 }), 'hub-drawing');
  await sharp(render).resize({ width: 600, height: 600, fit: 'contain', background: WHITE }).webp({ quality: 86 }).toFile(path.join(OUT, 'tile.webp'));
}
main().catch((e) => { console.error(e.message); process.exit(1); });
