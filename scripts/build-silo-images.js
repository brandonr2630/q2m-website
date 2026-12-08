#!/usr/bin/env node
/**
 * Builds assets/products/silos/ (page image and square tile) from the 6010 rendering.
 * Run by hand:  cd scripts && node build-silo-images.js
 */
'use strict';
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const SRC = path.join(__dirname, 'products-data', 'silos', '6010-render.png');
const OUT = path.resolve(__dirname, '..', 'assets', 'products', 'silos');
const WHITE = { r: 255, g: 255, b: 255 };

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const base = () => sharp(SRC).flatten({ background: WHITE });
  const hero = base().resize({ height: 1000 });
  await hero.clone().webp({ quality: 82 }).toFile(path.join(OUT, 'hero.webp'));
  const info = await hero.clone().jpeg({ quality: 85, mozjpeg: true }).toFile(path.join(OUT, 'hero.jpg'));
  await base().resize({ width: 600, height: 600, fit: 'contain', background: WHITE }).webp({ quality: 82 }).toFile(path.join(OUT, 'tile.webp'));
  console.log(`hero ${info.width}x${info.height}, tile 600x600`);
}

main().catch((e) => { console.error(e.message); process.exit(1); });
