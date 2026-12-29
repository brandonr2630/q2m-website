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

// Drawing at page size with the logo behind it, in the logo's own blue and gold. The tint is worked out per pixel (each
// channel only darkens, so black lines stay black): sharp's own blending turns such faint colours grey.
const LOGO = path.resolve(__dirname, '..', 'assets', 'branding', 'Q2M_Logo_blue.svg');
const STRENGTH = 0.12;
async function drawing(file) {
  const { data: px, info } = await sharp(path.resolve(SRC, file)).resize({ width: 1600 }).flatten({ background: WHITE })
    .toColourspace('srgb').removeAlpha().raw().toBuffer({ resolveWithObject: true });
  if (info.channels !== 3) throw new Error(`${file}: ${info.channels} channels, expected 3`);
  const { data: logo, info: l } = await sharp(LOGO, { density: 600 }).resize({ height: Math.round(info.height * 0.86) })
    .ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const left = Math.round((info.width - l.width) / 2), top = Math.round((info.height - l.height) / 2);
  for (let y = 0; y < l.height; y++) {
    for (let x = 0; x < l.width; x++) {
      const from = 4 * (y * l.width + x), to = 3 * ((y + top) * info.width + x + left);
      const strength = logo[from + 3] / 255 * STRENGTH;
      for (let k = 0; k < 3; k++) px[to + k] = Math.round(px[to + k] * (1 - strength * (1 - logo[from + k] / 255)));
    }
  }
  return sharp(px, { raw: info });
}

async function save(img, dir, name) {
  await img.clone().webp({ quality: 88 }).toFile(path.join(dir, `${name}.webp`));
  await img.clone().jpeg({ quality: 88, mozjpeg: true }).toFile(path.join(dir, `${name}.jpg`));
}
async function main() {
  // One drawing for all Type 1 weld-on hubs (import-qd-hub-sheet.py)
  await save(await drawing('type-1-hub-drawing.png'), path.join(ASSETS, 'qd-hubs'), 'hub-drawing');
  // Isometric picture of the hub, the same for all sizes (render-qd-hub.py)
  const hub = path.join(SRC, 'type-1-hub-render.png');
  await save(sharp(hub), path.join(ASSETS, 'qd-hubs'), 'render');
  await sharp(hub).resize({ width: 600, height: 600 }).webp({ quality: 86 }).toFile(path.join(ASSETS, 'qd-hubs', 'tile.webp'));
  for (const t of TYPES) {
    const dir = path.join(ASSETS, t.out);
    const render = path.join(SRC, t.render);
    await save(sharp(render), dir, 'render');
    await save(await drawing(t.drawing), dir, 'bushing-drawing');
    await sharp(render).resize({ width: 600, height: 600, fit: 'contain', background: WHITE }).webp({ quality: 86 }).toFile(path.join(dir, 'tile.webp'));
  }
}
module.exports = { drawing, save };

if (require.main === module) main().catch((e) => { console.error(e.message); process.exit(1); });
