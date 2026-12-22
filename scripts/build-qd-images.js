#!/usr/bin/env node
/**
 * Draws the QD bushing schematic (section + front view, letters only) into assets/products/qd-bushings/.
 * and converts the CAD renders in products-data/qd/ (Q2M FreeCAD model, size E, 2 1/16 in bore) to the hero and tile.
 * Run by hand:  cd scripts && node build-qd-images.js
 */
'use strict';
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const OUT = path.resolve(__dirname, '..', 'assets', 'products', 'qd-bushings');
const NAVY = '#0f2650';
const GOLD = '#b07a10';
const STEEL = '#8d9bb0';
const HUB = '#d5dbe6';
const S = 88; // px per inch
const f = (n) => Number(n.toFixed(1));
const text = (x, y, s) => `<text x="${f(x)}" y="${f(y)}" font-family="Liberation Sans, Arial, sans-serif" font-weight="700" font-size="44" fill="${NAVY}" text-anchor="middle">${s}</text>`;
const line = (d) => `<path d="${d}" stroke="${GOLD}" stroke-width="3" fill="none"/>`;
const arrow = (d) => `<path d="${d}" stroke="${GOLD}" stroke-width="3" fill="none" marker-start="url(#a)" marker-end="url(#a)"/>`;
const defs = `<defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${GOLD}"/></marker>
<pattern id="h" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="14" height="14" fill="${STEEL}"/><path d="M0 0V14" stroke="${NAVY}" stroke-width="3"/></pattern>
<pattern id="k" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="14" height="14" fill="${HUB}"/><path d="M0 0V14" stroke="${STEEL}" stroke-width="3"/></pattern></defs>`;

// Front view: flange, six holes on the bolt circle, bore, keyway and split
function front(cx, cy, s) {
  const holes = [0, 1, 2, 3, 4, 5].map((i) => {
    const t = (i * 60 * Math.PI) / 180;
    const x = f(cx + 2.5 * s * Math.cos(t));
    const y = f(cy + 2.5 * s * Math.sin(t));
    return `<circle cx="${x}" cy="${y}" r="${f(0.28 * s)}" fill="#fff" stroke="${NAVY}" stroke-width="4"/>${i % 2 ? `<circle cx="${x}" cy="${y}" r="${f(0.2 * s)}" fill="none" stroke="${NAVY}" stroke-width="2" stroke-dasharray="5 4"/>` : ''}`;
  }).join('');
  const r = 1.1 * s;
  const kw = 0.5 * s;
  return `<circle cx="${cx}" cy="${cy}" r="${3 * s}" fill="${STEEL}" stroke="${NAVY}" stroke-width="5"/>
<circle cx="${cx}" cy="${cy}" r="${2.5 * s}" fill="none" stroke="${NAVY}" stroke-width="2" stroke-dasharray="16 7 3 7"/>${holes}
<circle cx="${cx}" cy="${cy}" r="${1.917 * s}" fill="none" stroke="${NAVY}" stroke-width="2" stroke-dasharray="9 7"/>
<rect x="${f(cx - 0.05 * s)}" y="${f(cy + r - 4)}" width="${f(0.1 * s)}" height="${f(3 * s - r + 8)}" fill="#fff" stroke="${NAVY}" stroke-width="3"/>
<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" stroke="${NAVY}" stroke-width="5"/>
<path d="M${f(cx - kw / 2)} ${f(cy - r + 12)}V${f(cy - r - 0.25 * s)}h${kw}V${f(cy - r + 12)}" fill="#fff" stroke="${NAVY}" stroke-width="5"/>
<rect x="${f(cx - kw / 2 + 3)}" y="${f(cy - r + 2)}" width="${kw - 6}" height="16" fill="#fff"/>`;
}

// Section, axis horizontal: flange on the left, barrel tapering to the right, hub on the taper
function section(x0, cy) {
  const x1 = x0 + 0.875 * S;
  const xe = x0 + 2.75 * S;
  const c = 1.917 * S;
  const e = c - ((2.75 - 0.875) * S * 0.0625) / 2;
  const b = 1.1 * S;
  const g = 0.2 * S;                       // gap flange to hub
  const hx = x1 + g;
  const hw = 1.625 * S;
  const hr = c - (g * 0.0625) / 2;
  const he = c - ((g + hw) * 0.0625) / 2;
  const half = (m) => {
    const y = (v) => f(cy + m * v);
    return `<path d="M${x0} ${y(3 * S)}H${x1}V${y(c)}L${xe} ${y(e)}V${y(b)}H${x0}Z" fill="url(#h)" stroke="${NAVY}" stroke-width="5" stroke-linejoin="round"/>
<path d="M${f(hx)} ${y(3.125 * S)}H${f(hx + hw)}V${y(he)}L${f(hx)} ${y(hr)}Z" fill="url(#k)" stroke="${NAVY}" stroke-width="4" stroke-linejoin="round"/>
<rect x="${f(x0 - 0.34 * S)}" y="${f(cy + m * 2.5 * S - 0.36 * S)}" width="${f(0.34 * S)}" height="${f(0.72 * S)}" fill="${NAVY}"/>
<rect x="${x0}" y="${f(cy + m * 2.5 * S - 0.22 * S)}" width="${f(2.2 * S)}" height="${f(0.44 * S)}" fill="${GOLD}" stroke="${NAVY}" stroke-width="3"/>`;
  };
  return `${half(-1)}${half(1)}<path d="M${x0 - 70} ${cy}H${f(xe + 70)}" stroke="${NAVY}" stroke-width="2" stroke-dasharray="22 8 4 8"/>`;
}

function hero() {
  const cy = 430;
  const x0 = 300;
  const xe = x0 + 2.75 * S;
  const c = 1.917 * S;
  const fx = 1130;
  const R = 3 * S;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">${defs}<rect width="1600" height="900" fill="#fff"/>
${section(x0, cy)}
${line(`M${x0 - 6} ${cy - R}H170M${x0 - 6} ${cy + R}H170`)}${arrow(`M186 ${cy - R}V${cy + R}`)}${text(146, cy + 15, 'A')}
${line(`M${x0} ${cy + R + 12}V800M${xe} ${cy + c + 6}V800`)}${arrow(`M${x0} 784H${xe}`)}${text((x0 + xe) / 2, 840, 'L')}
${front(fx, cy, S)}
${line(`M${f(fx - 2.5 * S)} ${cy}V800M${f(fx + 2.5 * S)} ${cy}V800`)}${arrow(`M${f(fx - 2.5 * S)} 784H${f(fx + 2.5 * S)}`)}${text(fx, 840, 'B')}
</svg>`;
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const h = sharp(Buffer.from(hero()));
  await h.clone().webp({ quality: 90 }).toFile(path.join(OUT, 'section.webp'));
  await h.clone().flatten({ background: '#fff' }).jpeg({ quality: 88, mozjpeg: true }).toFile(path.join(OUT, 'section.jpg'));
  const SRC = path.join(__dirname, 'products-data', 'qd');
  const r = sharp(path.join(SRC, 'e-2_0625-render.png')).resize({ width: 1600 });
  await r.clone().webp({ quality: 86 }).toFile(path.join(OUT, 'hero.webp'));
  await r.clone().jpeg({ quality: 86, mozjpeg: true }).toFile(path.join(OUT, 'hero.jpg'));
  await sharp(path.join(SRC, 'e-2_0625-tile.png')).resize({ width: 600 }).webp({ quality: 86 }).toFile(path.join(OUT, 'tile.webp'));
}
main().catch((e) => { console.error(e.message); process.exit(1); });
