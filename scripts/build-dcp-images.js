#!/usr/bin/env node
/**
 * Draws the DCP schematic (page image and square tile) into assets/products/dcp/.
 * Our own drawing of the ASTM D6951/D6951M configuration; figures only, so one image serves all languages.
 * Replace with the Q2M drawing or photo when it is ready.
 * Run by hand:  cd scripts && node build-dcp-images.js
 */
'use strict';
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const OUT = path.resolve(__dirname, '..', 'assets', 'products', 'dcp');
const NAVY = '#0f2650';
const GOLD = '#b07a10';
const STEEL = '#8d9bb0';
const S = 0.5;            // px per mm on the main view
const CX = 480;           // centre line
const TOP = 60;           // top of handle
const HAMMER_H = 150 * S;
const DROP = 575 * S;     // hammer travel, handle contact to anvil contact
const handleB = TOP + 18;
const anvilT = handleB + HAMMER_H + DROP;
const anvilB = anvilT + 26;
const coneBase = anvilB + 1000 * S;
const GROUND = 690;

const rect = (cx, y, w, h, fill, extra = '') => `<rect x="${cx - w / 2}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
const text = (x, y, s, size = 40, anchor = 'start') => `<text x="${x}" y="${y}" font-family="Liberation Sans, Arial, sans-serif" font-weight="700" font-size="${size}" fill="${NAVY}" text-anchor="${anchor}">${s}</text>`;
const dim = (d) => `<path d="${d}" stroke="${GOLD}" stroke-width="3" fill="none"/>`;
const arrow = (d) => `<path d="${d}" stroke="${GOLD}" stroke-width="3" fill="none" marker-start="url(#a)" marker-end="url(#a)"/>`;
const defs = `<defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${GOLD}"/></marker></defs>`;

function instrument() {
  const coneH = 20 * S * 0.866;
  const layers = [[GROUND, 90, '#d9cdb8'], [GROUND + 90, 120, '#c9b597'], [GROUND + 210, 200, '#b89f7c']]
    .map(([y, h, f]) => `<rect x="60" y="${y}" width="840" height="${h}" fill="${f}"/>`).join('');
  return `${layers}<path d="M60 ${GROUND}H900" stroke="${NAVY}" stroke-width="4"/>
${rect(CX, handleB, 8, anvilT - handleB, STEEL)}
${rect(CX, anvilB, 8, coneBase - anvilB, STEEL)}
${rect(CX, TOP, 150, 18, NAVY, 'rx="8"')}
${rect(CX, handleB, 46, HAMMER_H, 'none', `stroke="${NAVY}" stroke-width="3" stroke-dasharray="9 7"`)}
${rect(CX, anvilT - HAMMER_H, 46, HAMMER_H, NAVY, 'rx="3"')}
${rect(CX, anvilT, 34, 26, GOLD, 'rx="2"')}
<path d="M${CX - 5} ${coneBase}h10l-5 ${coneH}z" fill="${NAVY}"/>`;
}

function hero() {
  const dx = CX + 110;
  const y1 = handleB + HAMMER_H;
  // Cone detail, 13 px per mm
  const K = 13;
  const X = 1230;
  const Y = 560;
  const rb = 10 * K;
  const rr = 8 * K;
  const h = rb / Math.tan(Math.PI / 6);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1040" viewBox="0 0 1600 1040">${defs}
<rect width="1600" height="1040" fill="#fff"/>
${instrument()}
${dim(`M${CX + 30} ${y1}H${dx + 16}M${CX + 30} ${anvilT}H${dx + 16}`)}${arrow(`M${dx} ${y1}V${anvilT}`)}
${text(dx + 24, (y1 + anvilT) / 2 + 14, '575 mm')}
${dim(`M${CX - 30} ${anvilT - HAMMER_H / 2}H${CX - 110}`)}${text(CX - 122, anvilT - HAMMER_H / 2 + 14, '8 kg', 40, 'end')}
<circle cx="${CX}" cy="${coneBase}" r="26" fill="none" stroke="${GOLD}" stroke-width="3"/>
${dim(`M${CX + 23} ${coneBase - 12}L${X - 312} ${Y + 60}`)}
<circle cx="${X}" cy="${Y}" r="330" fill="#f4f6fa" stroke="${GOLD}" stroke-width="4"/>
<path d="M${X - rr} ${Y - 200}q${rr / 2} -26 ${rr} 0t${rr} 0V${Y - 30}h${-2 * rr}z" fill="${STEEL}"/>
<path d="M${X - rb} ${Y - 30}h${2 * rb}v26l${-rb} ${h}l${-rb} ${-h}z" fill="${NAVY}"/>
${dim(`M${X - rr} ${Y - 218}v-46M${X + rr} ${Y - 218}v-46`)}${arrow(`M${X - rr} ${Y - 246}H${X + rr}`)}${text(X, Y - 262, 'Ø 16 mm', 34, 'middle')}
${dim(`M${X - rb} ${Y - 42}v-64M${X + rb} ${Y - 42}v-64`)}${dim(`M${X - rb} ${Y - 90}h-30M${X + rb} ${Y - 90}h30`)}${text(X + rb + 22, Y - 108, 'Ø 20 mm', 34)}
${arrow(`M${X - 95} ${Y - 4 + h - 95 * 1.732}`.concat(` A190 190 0 0 0 ${X + 95} ${Y - 4 + h - 95 * 1.732}`))}
<text x="${X}" y="${Y + 58}" font-family="Liberation Sans, Arial, sans-serif" font-weight="700" font-size="44" fill="#fff" text-anchor="middle">60°</text>
</svg>`;
}

// Thumbnail: the cone in the ground (the whole instrument is too thin to read at 170 px)
const tile = () => `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
<rect width="600" height="600" fill="#fff"/>
<rect y="210" width="600" height="130" fill="#d9cdb8"/><rect y="340" width="600" height="130" fill="#c9b597"/><rect y="470" width="600" height="130" fill="#b89f7c"/>
<path d="M0 210H600" stroke="${NAVY}" stroke-width="8"/>
${rect(300, 0, 96, 330, STEEL)}
${rect(300, 40, 210, 96, NAVY, 'rx="8"')}${rect(300, 136, 150, 40, GOLD, 'rx="4"')}
<path d="M240 325h120v24l-60 104l-60 -104z" fill="${NAVY}"/>
</svg>`;

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const h = sharp(Buffer.from(hero()));
  await h.clone().webp({ quality: 90 }).toFile(path.join(OUT, 'hero.webp'));
  await h.clone().flatten({ background: '#fff' }).jpeg({ quality: 88, mozjpeg: true }).toFile(path.join(OUT, 'hero.jpg'));
  const t = sharp(Buffer.from(tile()));
  await t.clone().webp({ quality: 90 }).toFile(path.join(OUT, 'tile.webp'));
  await t.clone().flatten({ background: '#fff' }).jpeg({ quality: 88, mozjpeg: true }).toFile(path.join(OUT, 'tile.jpg'));
}
main().catch((e) => { console.error(e.message); process.exit(1); });
