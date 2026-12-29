'use strict';
/**
 * Makes the Spanish, Portuguese, Dutch and French versions of the two drawings in the Bushings & Hubs article.
 * The English files are the owner's and stay as they are; only the labels change. The provenance record inside
 * them (metadata) is left out of the copies, since it is valid for the original file only.
 *
 * A label that stands on two lines in the drawing is written with | here; a translation may have one or two lines.
 *
 * Usage:  cd scripts && node build-bushing-figures.js
 */
const fs = require('fs');
const path = require('path');
const { ARTICLE, FIGURES } = require('./products-bushings-intro');

const DIR = path.resolve(__dirname, '..', 'assets', 'products', 'shaft-bushings');
const LANGS = ['es', 'pt', 'nl', 'fr'];
// English label: es, pt, nl, fr
const LABELS = {
  'QD bushing, reverse mounted': ['Buje QD, montaje invertido', 'Bucha QD, montagem invertida', 'QD-klembus, omgekeerd gemonteerd', 'Bague QD, montage inversé'],
  'QD bushing': ['Buje QD', 'Bucha QD', 'QD-klembus', 'Bague QD'],
  'Taper bushing': ['Buje cónico', 'Bucha cônica', 'Conische klembus', 'Bague conique'],
  'Weld-on hub (QD)': ['Cubo soldable (QD)', 'Cubo soldável (QD)', 'Lasnaaf (QD)', 'Moyeu à souder (QD)'],
  'End disc': ['Disco lateral', 'Disco lateral', 'Eindschijf', 'Flasque'],
  Weld: ['Soldadura', 'Solda', 'Las', 'Soudure'],
  Hub: ['Cubo', 'Cubo', 'Naaf', 'Moyeu'],
  Bushing: ['Buje', 'Bucha', 'Klembus', 'Bague'],
  Shaft: ['Eje', 'Eixo', 'As', 'Arbre'],
  'Cap screw': ['Tornillo', 'Parafuso', 'Bout', 'Vis'],
  Screw: ['Tornillo', 'Parafuso', 'Schroef', 'Vis'],
  Flange: ['Brida', 'Flange', 'Flens', 'Bride'],
  'Threaded hole|for removal': ['Agujero roscado|para retirar', 'Furo roscado|para retirar', 'Draadgat voor|demontage', 'Trou taraudé|de démontage'],
  'Gap must|stay open': ['La separación|no debe cerrar', 'A folga não|deve fechar', 'Spleet moet|open blijven', 'Le jeu doit|rester ouvert'],
  'Threads in|hub half only': ['Rosca solo en|el cubo', 'Rosca só|no cubo', 'Draad alleen|in de naaf', 'Filets côté|moyeu seul'],
  Keyway: ['Chavetero', 'Rasgo de|chaveta', 'Spiebaan', 'Rainure de|clavette'],
  'Clearance hole|for cap screw': ['Agujero pasante|para tornillo', 'Furo passante|para parafuso', 'Doorlopend gat|voor bout', 'Trou de passage|pour vis'],
  'Clearance hole': ['Agujero pasante', 'Furo passante', 'Doorlopend gat', 'Trou de passage'],
  'Threaded hole': ['Agujero roscado', 'Furo roscado', 'Draadgat', 'Trou taraudé'],
  'Saw cut': ['Corte', 'Corte', 'Zaagsnede', 'Fente'],
  Bore: ['Agujero', 'Furo', 'Boring', 'Alésage'],
  'Tapered barrel': ['Cuerpo cónico', 'Corpo cônico', 'Conisch lichaam', 'Corps conique'],
  'Half hole for|screw (plain)': ['Medio agujero|liso (tornillo)', 'Meio furo liso|(parafuso)', 'Half gat voor|schroef (glad)', 'Demi-trou lisse|(vis)'],
  'Half hole for removal|(threaded)': ['Medio agujero para|retirar (roscado)', 'Meio furo para|retirar (roscado)', 'Half gat voor demontage|(met draad)', 'Demi-trou de démontage|(taraudé)'],
  'Tapered surface,|no flange': ['Superficie cónica,|sin brida', 'Superfície cônica,|sem flange', 'Conisch oppervlak,|geen flens', 'Surface conique,|sans bride'],
  'Blind end the|screw bears on': ['Fondo ciego donde|apoya el tornillo', 'Fundo cego onde|apoia o parafuso', 'Blind uiteinde waar|de schroef op drukt', 'Fond borgne où|appuie la vis'],
  'Tapered bore': ['Agujero cónico', 'Furo cônico', 'Conische boring', 'Alésage conique'],
  'Shoulder, set|against end disc': ['Resalte, contra|el disco lateral', 'Ressalto, contra|o disco lateral', 'Schouder, tegen|de eindschijf', 'Épaulement, contre|le flasque'],
  'Welded to end|disc here': ['Se suelda aquí al|disco lateral', 'Soldado aqui ao|disco lateral', 'Hier aan de|eindschijf gelast', 'Soudé ici|au flasque'],
  'Left: face view. Right: section. Hatched areas are cut metal.': [
    'Izquierda: vista frontal. Derecha: sección. Las zonas rayadas son metal cortado.',
    'Esquerda: vista frontal. Direita: corte. As áreas hachuradas são metal cortado.',
    'Links: vooraanzicht. Rechts: doorsnede. Gearceerde delen zijn doorgesneden metaal.',
    'À gauche : vue de face. À droite : coupe. Les zones hachurées sont du métal coupé.'],
  'Q2 Machines': ['Q2 Machines', 'Q2 Machines', 'Q2 Machines', 'Q2 Machines'],
};
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

function translate(svg, i, fig) {
  const texts = [...svg.matchAll(/<text([^>]*)>([^<]*)<\/text>/g)];
  if (texts.length !== (svg.match(/<text/g) || []).length) throw new Error(`${fig}: a <text> element with markup inside`);
  let out = '';
  let at = 0;
  for (let k = 0; k < texts.length; k++) {
    const pair = texts[k + 1] && `${texts[k][2]}|${texts[k + 1][2]}`;
    const two = !!(pair && LABELS[pair]);
    const label = LABELS[two ? pair : texts[k][2]];
    if (!label) throw new Error(`${fig}: no translation for "${texts[k][2]}"`);
    const last = texts[two ? k + 1 : k];
    const y = (t) => Number(/ y="([\d.]+)"/.exec(t[1])[1]);
    const lines = label[i].split('|');
    const middle = (y(texts[k]) + y(last)) / 2;   // the leader line meets the middle of the label
    out += svg.slice(at, texts[k].index) + lines.map((line, n) => (
      `<text${texts[k][1].replace(/ y="[\d.]+"/, ` y="${middle + (n - (lines.length - 1) / 2) * 40}"`)}>${esc(line)}</text>`)).join('');
    at = last.index + last[0].length;
    if (two) k++;
  }
  return out + svg.slice(at);
}

for (const [fig, { file }] of Object.entries(FIGURES)) {
  const en = fs.readFileSync(path.join(DIR, `${file}.svg`), 'utf-8');
  LANGS.forEach((lang, i) => {
    const { alt, caption } = ARTICLE[lang].body.find((b) => b.fig === fig);
    const svg = translate(en, i, file)
      .replace(/<metadata>[\s\S]*?<\/metadata>/, '')
      .replace(/ xmlns:c2pa="[^"]*"/, '')
      .replace(/(<title[^>]*>)[^<]*/, (m, tag) => tag + esc(caption))
      .replace(/(<desc[^>]*>)[^<]*/, (m, tag) => tag + esc(alt));
    fs.writeFileSync(path.join(DIR, `${file}-${lang}.svg`), svg);
    console.log(`${file}-${lang}.svg  ${Math.round(svg.length / 1024)} KB`);
  });
}
