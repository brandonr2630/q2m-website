'use strict';
/**
 * Shaft bushings: the "shaft-bushings" category and one family page per QD type: "qd-bushings" (Type E, 39 inch bores),
 * "qd-f-bushings" (Type F, 43), "qd-sf-bushings" (Type SF, 31), "qd-sk-bushings" (Type SK, 29), and the metric only sizes JA, SH, SDS and SD. TYPES holds the figures of each type; family() writes the page from them,
 * so the text of all pages stays the same. Everything follows the owner's data sheets of 2026-12-23 (bushing and hub), Types E and SF bushings (inch and metric) and the metric sheets of the other sizes of 2026-12-25/26;
 * bores and weights are in products-data/qd/. Torque capacity is the bushing's own; no shaft or key limit note (owner decision).
 * Types E, SF and SK also have a metric series (TYPES.x.metric, section #metric). JA, SH, SDS and SD have only that series (no rows): it fills the
 * main sections of their pages instead. es, pt, nl and fr need native review.
 */
const l5 = (en, es, pt, nl, fr) => ({ en, es, pt, nl, fr });

const QD_UI = {
  col_bore: l5('Bore', 'Agujero', 'Furo', 'Boring', 'Alésage'),
  col_boremm: l5('Bore', 'Agujero', 'Furo', 'Boring', 'Alésage'),
  col_keywidth: l5('Keyway width', 'Ancho del chavetero', 'Largura do rasgo', 'Spiebaanbreedte', 'Largeur de rainure'),
  col_keydepth: l5('Keyway depth', 'Profundidad del chavetero', 'Profundidade do rasgo', 'Spiebaandiepte', 'Profondeur de rainure'),
  facet_bore: l5('Shaft Diameter', 'Diámetro del eje', 'Diâmetro do eixo', 'Asdiameter', "Diamètre d'arbre"),
  facet_units: l5('Units', 'Unidades', 'Unidades', 'Eenheden', 'Unités'),
  facet_inch: l5('Inch', 'Pulgadas', 'Polegadas', 'Inch', 'Pouces'),
  facet_metric: l5('Metric', 'Métrico', 'Métrico', 'Metrisch', 'Métrique'),
  facet_bushing: l5('Bushing', 'Buje', 'Bucha', 'Klembus', 'Bague'),
  facet_taper: l5('Taper', 'Cónico', 'Cônica', 'Conisch', 'Conique'),
  facet_type: l5('Type', 'Tipo', 'Tipo', 'Type', 'Type'),
  facet_class: l5('Size Class', 'Clase de tamaño', 'Classe de tamanho', 'Maatklasse', 'Classe de taille'),
  facet_results: l5('Show results ({n})', 'Ver resultados ({n})', 'Ver resultados ({n})', 'Resultaten tonen ({n})', 'Voir les résultats ({n})'),
  facet_more: l5('Select more', 'Seleccionar más', 'Selecionar mais', 'Meer selecteren', 'Sélectionner plus'),
  col_mbore: l5('Bore', 'Agujero', 'Furo', 'Boring', 'Alésage'),
  col_mkey: l5('Key', 'Chaveta', 'Chaveta', 'Spie', 'Clavette'),
  col_mkeyway: l5('Keyway', 'Chavetero', 'Rasgo', 'Spiebaan', 'Rainure'),
  col_lb: l5('Weight', 'Peso', 'Peso', 'Gewicht', 'Poids'),
  col_kg: l5('Weight', 'Peso', 'Peso', 'Gewicht', 'Poids'),
};

// Row ids use the decimal bore (QD-E-2.0625); an id can go in a ?item= quote link
const decimal = (b) => b.split('-').reduce((sum, p) => sum + p.split('/').map(Number).reduce((a, n) => a / n), 0);
const rowsOf = (k, bores) => bores.map(([bore, boremm, keyway, lb, kg]) => {
  const [keywidth, keydepth = '—'] = keyway.split(' × ');   // a shallow keyway keeps its † on the depth
  return { id: `QD-${k}-${decimal(bore)}`, model: `QD ${k} ${bore}`, bore, boremm, keywidth, keydepth, lb, kg };
});

// Per type: torque in lb·in and N·m (tq, nm in English format; tqi, nmi in the other languages), cap screw, set screw,
// tightening torque, and the bushing and hub dimensions as [in, mm]. Without hubDims the hub is on application (no hub
// section). gauge: on sheets that give B as the taper diameter at a distance from the flange, that distance in inches.
// sheet1: the "QD Type 1" sheet format (2026-12-25) and its MPTA standard: no tolerance or taper contact rows, lock washers, two hubs.
// metric: metric series, with its own bores, threads, dimensions and data sheet (section #metric, or the whole page of a size without rows).
// keyless: a bore without keyway, key or set screw; its keyway cells are '—' and its torque is on application.
const TYPES = {
  E: {
    k: 'E', img: 'assets/products/qd-bushings', rows: rowsOf('E', require('./products-data/qd/e-bores.json')), min: '7/8', max: '3-1/2',
    tq: '20,000', tqi: '20 000', nm: '2,260', nmi: '2260', wrenchFt: '60 lb·ft', wrench: '60 lb·ft (81 N·m)',
    screw: '1/2-13 UNC', screwL: '2-3/4', set: '3/8-16 UNC', setMin: '1', setMax: '1-1/2',
    dims: { A: ['0.750', '19.1'], B: ['3.834', '97.4'], D: ['6.000', '152.4'], E: ['1.875', '47.6'], F: ['1.563', '39.7'], L: ['2.625', '66.7'], BC: ['5.000', '127.0'] }, gauge: '0.313',
    sheet1: 'MPTA-B6c-2020', hubLb: '7.9 lb (3.6 kg)',
    metric: {
      bores: require('./products-data/qd/e-metric-bores.json'), min: '35', max: '75', gauge: '7.94', thread: 'M12 × 1.75', screwL: '70', set: 'M10 × 1.5', setL: ['25', '35'], wrench: '81 N·m', wrenchBoth: '81 N·m (60 lb·ft)', inchScrew: '1/2 in',
      dims: { A: '19.1', B: '97.38', D: '152.4', E: '47.63', F: '39.69', L: '66.73', BC: '127.0' },
    },
    hubDims: { A: ['0.325', '8.3'], B: ['3.832', '97.3'], C: ['3.730', '94.8'], D: ['6.250', '158.8'], P: ['6.000', '152.4'], L: ['1.625', '41.3'], BC: ['5.000', '127.0'] },
    render: [799, 874], drawing: [1600, 1050], hubDrawing: [1600, 910],
    view: l5('the taper end', 'el extremo del cono', 'da extremidade do cone', 'de conuszijde', "l'extrémité du cône"),
  },
  F: {
    k: 'F', img: 'assets/products/qd-f-bushings', rows: rowsOf('F', require('./products-data/qd/f-bores.json')), min: '1', max: '4', keyless: '4',
    tq: '30,000', tqi: '30 000', nm: '3,390', nmi: '3390', wrenchFt: '75 lb·ft', wrench: '75 lb·ft (102 N·m)',
    screw: '9/16-12 UNC', screwL: '3-5/8', set: '1/2-13 UNC', setMin: '1', setMax: '1-3/4',
    dims: { A: ['0.813', '20.6'], B: ['4.437', '112.7'], D: ['6.625', '168.3'], E: ['2.812', '71.4'], F: ['2.500', '63.5'], L: ['3.625', '92.1'], BC: ['5.625', '142.9'] }, gauge: '0.423',
    hubDims: { A: ['0.500', '12.7'], B: ['4.4375', '112.7'], C: ['4.281', '108.7'], D: ['7.000', '177.8'], P: ['6.750', '171.5'], L: ['2.500', '63.5'], BC: ['5.625', '142.9'] },
    render: [900, 906], drawing: [1600, 1002], hubDrawing: [1600, 910],
    view: l5('the taper end', 'el extremo del cono', 'da extremidade do cone', 'de conuszijde', "l'extrémité du cône"),
  },
  SK: {
    k: 'SK', img: 'assets/products/qd-sk-bushings', rows: rowsOf('SK', require('./products-data/qd/sk-bores.json')), min: '1/2', max: '2-7/16',
    tq: '7,000', tqi: '7000', nm: '791', nmi: '791', wrenchFt: '15 lb·ft', wrench: '15 lb·ft (20 N·m)',
    screw: '5/16-18 UNC', screwL: '2', set: '5/16-18 UNC', setMin: '5/8', setMax: '1-1/4',
    dims: { A: ['0.563', '14.3'], B: ['2.812', '71.4'], D: ['3.875', '98.4'], E: ['1.375', '34.9'], F: ['1.250', '31.8'], L: ['1.938', '49.2'], BC: ['3.313', '84.1'] }, gauge: '0.317',
    metric: {
      bores: require('./products-data/qd/sk-metric-bores.json'), min: '24', max: '55', gauge: '7.94', thread: 'M8 × 1.25', screwL: '50', set: 'M8 × 1.25', setL: ['16', '25'], wrench: '20 N·m', wrenchBoth: '20 N·m (15 lb·ft)', inchScrew: '5/16 in',
      dims: { A: '14.3', B: '71.44', D: '98.4', E: '31.75', F: '23.81', L: '46.04', BC: '84.14' },
    },
    hubDims: { A: ['0.250', '6.4'], B: ['2.8105', '71.4'], C: ['2.732', '69.4'], D: ['4.375', '111.1'], P: ['4.125', '104.8'], L: ['1.250', '31.8'], BC: ['3.3125', '84.1'] },
    render: [900, 928], drawing: [1600, 1035], hubDrawing: [1600, 910],
    view: l5('the taper end', 'el extremo del cono', 'da extremidade do cone', 'de conuszijde', "l'extrémité du cône"),
  },
  SF: {
    k: 'SF', img: 'assets/products/qd-sf-bushings', rows: rowsOf('SF', require('./products-data/qd/sf-bores.json')), min: '7/8', max: '2-3/4',
    tq: '11,000', tqi: '11 000', nm: '1,243', nmi: '1243', wrenchFt: '30 lb·ft', wrench: '30 lb·ft (41 N·m)',
    screw: '3/8-16 UNC', screwL: '2', set: '5/16-18 UNC', setMin: '3/4', setMax: '1-1/4',
    dims: { A: ['0.500', '12.7'], B: ['3.125', '79.4'], D: ['4.625', '117.5'], E: ['1.438', '36.5'], F: ['1.125', '28.6'], L: ['1.938', '49.2'], BC: ['3.875', '98.4'] }, gauge: '0.313',
    sheet1: 'MPTA-B6c-2020', hubLb: '3.7 lb (1.7 kg)',
    metric: {
      bores: require('./products-data/qd/sf-metric-bores.json'), min: '28', max: '60', gauge: '7.94', thread: 'M10 × 1.5', screwL: '50', set: 'M8 × 1.25', setL: ['20', '30'], wrench: '41 N·m', wrenchBoth: '41 N·m (30 lb·ft)', inchScrew: '3/8 in',
      dims: { A: '14.3', B: '79.38', D: '117.5', E: '36.51', F: '28.57', L: '50.80', BC: '98.43' },
    },
    hubDims: { A: ['0.250', '6.4'], B: ['3.121', '79.3'], C: ['3.043', '77.3'], D: ['5.000', '127.0'], P: ['4.750', '120.7'], L: ['1.250', '31.8'], BC: ['3.875', '98.4'] },
    render: [612, 664], drawing: [1600, 1073], hubDrawing: [1600, 939],
    view: l5('the taper end', 'el extremo del cono', 'da extremidade do cone', 'de conuszijde', "l'extrémité du cône"),
  },
  JA: {
    k: 'JA', img: 'assets/products/qd-ja-bushings', tq: '1,000', tqi: '1000', nm: '113', nmi: '113', wrenchFt: '7 N·m (5 lb·ft)', wrench: '7 N·m (5 lb·ft)',
    metric: {
      bores: require('./products-data/qd/ja-metric-bores.json'), min: '15', max: '22', gauge: '5.33', thread: 'M5 × 0.8', screwL: '25', set: 'M5 × 0.8', setL: ['10', '12'], wrench: '7 N·m', wrenchBoth: '7 N·m (5 lb·ft)', inchScrew: l5('No. 10', 'N.° 10', 'n.º 10', 'nr. 10', 'n° 10'),
      dims: { A: '9.5', B: '34.93', D: '50.80', E: '14.29', F: '8.96', L: '23.82', BC: '42.06' },
    },
    render: [848, 928], drawing: [1600, 1073],
    view: l5('the taper end', 'el extremo del cono', 'da extremidade do cone', 'de conuszijde', "l'extrémité du cône"),
  },
  SH: {
    k: 'SH', img: 'assets/products/qd-sh-bushings', tq: '3,500', tqi: '3500', nm: '395', nmi: '395', wrenchFt: '12 N·m (9 lb·ft)', wrench: '12 N·m (9 lb·ft)',
    metric: {
      bores: require('./products-data/qd/sh-metric-bores.json'), min: '24', max: '35', gauge: '6.35', thread: 'M6 × 1', screwL: '35', set: 'M6 × 1', setL: ['12', '16'], wrench: '12 N·m', wrenchBoth: '12 N·m (9 lb·ft)', inchScrew: '1/4 in',
      dims: { A: '11.1', B: '47.52', D: '68.26', E: '20.64', F: '14.29', L: '31.75', BC: '57.15' },
    },
    render: [848, 928], drawing: [1600, 1073],
    view: l5('the taper end', 'el extremo del cono', 'da extremidade do cone', 'de conuszijde', "l'extrémité du cône"),
  },
  SDS: {
    k: 'SDS', img: 'assets/products/qd-sds-bushings', tq: '5,000', tqi: '5000', nm: '565', nmi: '565', wrenchFt: '12 N·m (9 lb·ft)', wrench: '12 N·m (9 lb·ft)',
    metric: {
      bores: require('./products-data/qd/sds-metric-bores.json'), min: '24', max: '42', gauge: '6.35', thread: 'M6 × 1', screwL: '35', set: 'M6 × 1', setL: ['12', '20'], wrench: '12 N·m', wrenchBoth: '12 N·m (9 lb·ft)', inchScrew: '1/4 in',
      dims: { A: '12.7', B: '55.56', D: '80.96', E: '22.23', F: '15.88', L: '34.93', BC: '68.26' },
    },
    render: [848, 928], drawing: [1600, 1073],
    view: l5('the taper end', 'el extremo del cono', 'da extremidade do cone', 'de conuszijde', "l'extrémité du cône"),
  },
  SD: {
    k: 'SD', img: 'assets/products/qd-sd-bushings', tq: '5,000', tqi: '5000', nm: '565', nmi: '565', wrenchFt: '12 N·m (9 lb·ft)', wrench: '12 N·m (9 lb·ft)',
    metric: {
      bores: require('./products-data/qd/sd-metric-bores.json'), min: '24', max: '42', gauge: '6.35', thread: 'M6 × 1', screwL: '50', set: 'M6 × 1', setL: ['12', '20'], wrench: '12 N·m', wrenchBoth: '12 N·m (9 lb·ft)', inchScrew: '1/4 in',
      dims: { A: '12.7', B: '55.56', D: '80.96', E: '34.93', F: '28.58', L: '47.63', BC: '68.26' },
    },
    render: [848, 928], drawing: [1600, 1073],
    view: l5('the taper end', 'el extremo del cono', 'da extremidade do cone', 'de conuszijde', "l'extrémité du cône"),
  },
};
const MPTA = 'MPTA-B6c-2020';   // standard of the metric series
// Size classes of each QD type, from that standard, smallest to largest. The filter shows them all; those without a page are not clickable.
const QD_CLASSES = { 1: ['JA', 'SH', 'SDS', 'SD', 'SK', 'SF', 'E', 'F', 'J'], 2: ['M', 'N', 'P', 'W'], 3: ['S'] };

// Smallest to largest, by the large end of the taper and then the length (owner request): the order of the tiles, the menu,
// the bushing type filter and the FAQ. A new type in TYPES takes its place by itself.
const mm = (t, ref) => Number(t.dims ? t.dims[ref][1] : t.metric.dims[ref]);
// Grid label (owner nomenclature): QD-TYP<type>-<size> SIZE; only the word SIZE is translated
const tileLabel = (k) => l5(...['SIZE', 'TAMAÑO', 'TAMANHO', 'MAAT', 'TAILLE'].map((w) => `QD-TYP${Object.keys(QD_CLASSES).find((n) => QD_CLASSES[n].includes(k))}-${k} ${w}`));
const BY_SIZE = Object.values(TYPES).sort((a, b) => mm(a, 'B') - mm(b, 'B') || mm(a, 'L') - mm(b, 'L'));
const typeList = (and) => `${BY_SIZE.slice(0, -1).map((t) => t.k).join(', ')} ${and} ${BY_SIZE[BY_SIZE.length - 1].k}`;

const tileAlt = l5('QD shaft bushing schematic', 'Esquema de buje QD', 'Esquema de bucha QD', 'Schema van QD-klembus', 'Schéma de moyeu amovible QD');

const HUB_ROW = l5('Hubs, optional', 'Cubos, opcionales', 'Cubos, opcionais', 'Naven, optioneel', 'Moyeux, en option');
const INTER = l5('Interchangeable with', 'Intercambiable con', 'Intercambiável com', 'Uitwisselbaar met', 'Interchangeable avec');

// Specification rows of the "QD Type 1" sheets, from the common rows F: type, material, finish, torque, taper, ..., flange holes
function sheet1Features(t, F, typeName) {
  return [
    ...F.slice(0, 5),
    [INTER, l5(`Any QD ${t.k} bushing or hub to ${t.sheet1}`, `Cualquier buje o cubo QD ${t.k} según ${t.sheet1}`, `Qualquer bucha ou cubo QD ${t.k} conforme ${t.sheet1}`, `Elke QD ${t.k}-bus of -naaf volgens ${t.sheet1}`, `Toute bague ou tout moyeu QD ${t.k} selon ${t.sheet1}`)],
    F[8],
    [F[9][0], l5(
      `3 cap screws ${t.screw} × ${t.screwL} in, Grade 5, fully threaded; 3 helical spring lock washers; set screw ${t.set} × ${t.setMin} to ${t.setMax} in, over the key; key for shallow keyways †`,
      `3 tornillos ${t.screw} × ${t.screwL} in, grado 5, rosca completa; 3 arandelas de presión helicoidales; prisionero ${t.set} × ${t.setMin} a ${t.setMax} in, sobre la chaveta; chaveta para chaveteros poco profundos †`,
      `3 parafusos ${t.screw} × ${t.screwL} in, grau 5, rosca total; 3 arruelas de pressão helicoidais; parafuso de fixação ${t.set} × ${t.setMin} a ${t.setMax} in, sobre a chaveta; chaveta para rasgos rasos †`,
      `3 bouten ${t.screw} × ${t.screwL} in, Grade 5, volledig van draad voorzien; 3 veerringen; stelschroef ${t.set} × ${t.setMin} tot ${t.setMax} in, boven de spie; spie voor ondiepe spiebanen †`,
      `3 vis ${t.screw} × ${t.screwL} in, grade 5, entièrement filetées ; 3 rondelles ressort hélicoïdales ; vis de pression ${t.set} × ${t.setMin} à ${t.setMax} in, sur la clavette ; clavette pour rainures peu profondes †`)],
    [HUB_ROW, l5(
      `Weld-on, ASTM A36, for standard or reverse mounting; the reverse mounting hub weighs ${t.hubLb}`,
      `Soldables, ASTM A36, para montaje estándar o invertido; el cubo de montaje invertido pesa ${t.hubLb}`,
      `Soldáveis, ASTM A36, para montagem padrão ou invertida; o cubo de montagem invertida pesa ${t.hubLb}`,
      `Lasnaven, ASTM A36, voor standaard of omgekeerde montage; de naaf voor omgekeerde montage weegt ${t.hubLb}`,
      `À souder, ASTM A36, pour montage standard ou inversé ; le moyeu à montage inversé pèse ${t.hubLb}`)],
  ];
}

// Text and tables of the metric series, one language (section #metric). F: the feature rows common to all types; dimNames: [ref, name]
function metricCopy(t, l, F, dimNames) {
  const m = t.metric, inchScrew = m.inchScrew[l] || m.inchScrew, tq = l === 'en' ? `${t.nm} N·m (${t.tq} lb·in)` : `${t.nmi} N·m (${t.tqi} lb·in)`;
  const pick = (...a) => l5(...a)[l];
  // Dimensions that differ from the inch series by more than rounding
  const diff = t.dims ? dimNames.map(([ref]) => ref).filter((ref) => Math.abs(m.dims[ref] - t.dims[ref][1]) > 0.15) : [];
  const refs = (and) => `${diff.slice(0, -1).join(', ')} ${and} ${diff[diff.length - 1]}`;
  const differ = diff.length > 1 ? pick(
    ` Dimensions ${refs('and')} differ from the inch series.`, ` Las dimensiones ${refs('y')} difieren de la serie en pulgadas.`, ` As dimensões ${refs('e')} diferem da série em polegadas.`,
    ` De maten ${refs('en')} wijken af van de inch-serie.`, ` Les cotes ${refs('et')} diffèrent de la série en pouces.`) : '';
  // The middle part (torque) is left out where the dimensions note above already gives it
  const note = pick(
    `Key is width × height; keyway is width × depth from the bore. Keys are not included. Weights are calculated for ductile iron, without hardware.| Torque capacity is for the bushing in its hub, with a clean dry taper and bolts at ${m.wrenchBoth}, before any drive service factor.| Other bores on application.`,
    `Chaveta: ancho × altura; chavetero: ancho × profundidad desde el agujero. Las chavetas no están incluidas. Pesos calculados para hierro dúctil, sin tornillería; decimales con punto.| La capacidad de par es la del buje en su cubo, con cono limpio y seco y tornillos a ${m.wrenchBoth}, antes de aplicar el factor de servicio.| Otros agujeros a consultar.`,
    `Chaveta: largura × altura; rasgo: largura × profundidade a partir do furo. As chavetas não estão incluídas. Pesos calculados para ferro dúctil, sem ferragens; decimais com ponto.| A capacidade de torque é a da bucha no cubo, com cone limpo e seco e parafusos a ${m.wrenchBoth}, antes do fator de serviço.| Outros furos sob consulta.`,
    `Spie: breedte × hoogte; spiebaan: breedte × diepte vanaf de boring. Spieën zijn niet inbegrepen. Gewichten berekend voor nodulair gietijzer, zonder bevestigingsmateriaal; decimalen met punt.| De koppelcapaciteit geldt voor de bus in de naaf, met een schone, droge conus en bouten op ${m.wrenchBoth}, vóór toepassing van een bedrijfsfactor.| Andere boringen op aanvraag.`,
    `Clavette : largeur × hauteur ; rainure : largeur × profondeur depuis l'alésage. Les clavettes ne sont pas incluses. Poids calculés pour la fonte ductile, sans visserie ; décimales avec un point.| La capacité de couple est celle de la bague dans son moyeu, cône propre et sec et vis à ${m.wrenchBoth}, avant tout facteur de service.| Autres alésages sur demande.`);
  return {
    h: pick(`Metric series, ${m.min} to ${m.max} mm bore`, `Serie métrica, agujeros de ${m.min} a ${m.max} mm`, `Série métrica, furos de ${m.min} a ${m.max} mm`, `Metrische serie, boring ${m.min} tot ${m.max} mm`, `Série métrique, alésages de ${m.min} à ${m.max} mm`),
    text: pick(
      `The Type ${t.k} bushing is also made in ${m.bores.length} metric bores, with metric keyways and screws. The letters are those of the drawing above.${differ}`,
      `El buje tipo ${t.k} se fabrica también en ${m.bores.length} agujeros métricos, con chaveteros y tornillos métricos. Las letras son las del plano anterior.${differ}`,
      `A bucha tipo ${t.k} também é fabricada em ${m.bores.length} furos métricos, com rasgos e parafusos métricos. As letras são as do desenho acima.${differ}`,
      `De klembus type ${t.k} is er ook in ${m.bores.length} metrische boringen, met metrische spiebanen en bouten. De letters zijn die van de tekening hierboven.${differ}`,
      `La bague type ${t.k} existe aussi en ${m.bores.length} alésages métriques, avec rainures et vis métriques. Les lettres sont celles du plan ci-dessus.${differ}`),
    warning: pick(
      `The threaded holes are ${m.thread.split(' ')[0]}. Do not fit ${inchScrew} screws in them.`,
      `Los agujeros roscados son ${m.thread.split(' ')[0]}. No coloque en ellos tornillos de ${inchScrew}.`,
      `Os furos roscados são ${m.thread.split(' ')[0]}. Não coloque neles parafusos de ${inchScrew}.`,
      `De draadgaten zijn ${m.thread.split(' ')[0]}. Draai er geen bouten van ${inchScrew} in.`,
      `Les trous taraudés sont en ${m.thread.split(' ')[0]}. N'y montez pas de vis de ${inchScrew}.`),
    features: [
      [F[0][0][l], pick(`QD Type 1, ${t.k} size metric, split taper with flange`, `QD Tipo 1, tamaño ${t.k} métrico, cono partido con brida`, `QD Tipo 1, tamanho ${t.k} métrico, cone bipartido com flange`, `QD Type 1, maat ${t.k} metrisch, gespleten conus met flens`, `QD Type 1, taille ${t.k} métrique, cône fendu avec bride`)],
      [F[1][0][l], F[1][1][l]], [F[2][0][l], F[2][1][l]],
      [F[3][0][l], pick(`${tq}, all bores`, `${tq}, todos los agujeros`, `${tq}, todos os furos`, `${tq}, alle boringen`, `${tq}, tous les alésages`)],
      [F[4][0][l], pick('1:16 on diameter (1°47\'24" ±2\' per side)', '1:16 en el diámetro (1°47\'24" ±2\' por lado)', '1:16 no diâmetro (1°47\'24" ±2\' por lado)', '1:16 op de diameter (1°47\'24" ±2\' per zijde)', '1:16 sur le diamètre (1°47\'24" ±2\' par côté)')],
      [INTER[l], pick(`Any QD ${t.k} metric bushing or hub to ${MPTA}`, `Cualquier buje o cubo QD ${t.k} métrico según ${MPTA}`, `Qualquer bucha ou cubo QD ${t.k} métrico conforme ${MPTA}`, `Elke metrische QD ${t.k}-bus of -naaf volgens ${MPTA}`, `Toute bague ou tout moyeu QD ${t.k} métrique selon ${MPTA}`)],
      [F[8][0][l], pick(`3 clearance + 3 tapped ${m.thread} (jacking off)`, `3 pasantes + 3 roscados ${m.thread} (extracción)`, `3 passantes + 3 roscados ${m.thread} (extração)`, `3 doorlopend + 3 met draad ${m.thread} (afdrukken)`, `3 lisses + 3 taraudés ${m.thread} (extraction)`)],
      [F[9][0][l], pick(
        `3 cap screws ${m.thread} × ${m.screwL} mm, Class 8.8, fully threaded; 3 helical spring lock washers ${m.thread.split(' ')[0]}; set screw ${m.set} × ${m.setL[0]} to ${m.setL[1]} mm, over the key`,
        `3 tornillos ${m.thread} × ${m.screwL} mm, clase 8.8, rosca completa; 3 arandelas de presión helicoidales ${m.thread.split(' ')[0]}; prisionero ${m.set} × ${m.setL[0]} a ${m.setL[1]} mm, sobre la chaveta`,
        `3 parafusos ${m.thread} × ${m.screwL} mm, classe 8.8, rosca total; 3 arruelas de pressão helicoidais ${m.thread.split(' ')[0]}; parafuso de fixação ${m.set} × ${m.setL[0]} a ${m.setL[1]} mm, sobre a chaveta`,
        `3 bouten ${m.thread} × ${m.screwL} mm, klasse 8.8, volledig van draad voorzien; 3 veerringen ${m.thread.split(' ')[0]}; stelschroef ${m.set} × ${m.setL[0]} tot ${m.setL[1]} mm, boven de spie`,
        `3 vis ${m.thread} × ${m.screwL} mm, classe 8.8, entièrement filetées ; 3 rondelles ressort hélicoïdales ${m.thread.split(' ')[0]} ; vis de pression ${m.set} × ${m.setL[0]} à ${m.setL[1]} mm, sur la clavette`)],
      [HUB_ROW[l], pick(`Weld-on, ASTM A36, for standard or reverse mounting, tapped ${m.thread}`, `Soldables, ASTM A36, para montaje estándar o invertido, con rosca ${m.thread}`, `Soldáveis, ASTM A36, para montagem padrão ou invertida, com rosca ${m.thread}`, `Lasnaven, ASTM A36, voor standaard of omgekeerde montage, met draad ${m.thread}`, `À souder, ASTM A36, pour montage standard ou inversé, taraudés ${m.thread}`)],
    ],
    dimsH: pick('Metric dimensions', 'Dimensiones métricas', 'Dimensões métricas', 'Metrische afmetingen', 'Cotes métriques'),
    dims: dimNames.map(([ref, name]) => [ref, ref === 'B' ? pick(`Taper diameter, ${m.gauge} mm from flange`, `Diámetro del cono, a ${m.gauge} mm de la brida`, `Diâmetro do cone, a ${m.gauge} mm do flange`, `Conusdiameter, op ${m.gauge} mm van de flens`, `Diamètre du cône, à ${m.gauge} mm de la bride`) : name[l], m.dims[ref]]),
    boresH: pick(`${m.bores.length} metric bores, keys and weights`, `${m.bores.length} agujeros métricos, chavetas y pesos`, `${m.bores.length} furos métricos, chavetas e pesos`, `${m.bores.length} metrische boringen, spieën en gewichten`, `${m.bores.length} alésages métriques, clavettes et poids`),
    boreCols: [`${QD_UI.col_bore[l]} (mm)`, pick('Key (mm)', 'Chaveta (mm)', 'Chaveta (mm)', 'Spie (mm)', 'Clavette (mm)'), pick('Keyway (mm)', 'Chavetero (mm)', 'Rasgo (mm)', 'Spiebaan (mm)', 'Rainure (mm)'), `${QD_UI.col_kg[l]} (kg)`, `${QD_UI.col_lb[l]} (lb)`],
    bores: m.bores,
    note: note.replace(/\|/g, ''),
    specNote: note.split('|').filter((_, i) => i !== 1).join(''),
    button: SHEET_LABELS.metric[l],
  };
}
const SHEET_LABELS = {
  inch: l5('Inch data sheet', 'Ficha técnica, pulgadas', 'Ficha técnica, polegadas', 'Datasheet inch-maten', 'Fiche technique, pouces'),
  metric: l5('Metric data sheet', 'Ficha técnica, métrica', 'Ficha técnica, métrica', 'Datasheet metrisch', 'Fiche technique, métrique'),
};

// Page text and tables of one QD type (t: an entry of TYPES)
function content(t) {
  const k0 = t.keyless;
  // Bore count and range of the main series
  const N = t.rows ? { n: t.rows.length, min: t.min, max: t.max, u: 'in' } : { n: t.metric.bores.length, min: t.metric.min, max: t.metric.max, u: 'mm' };
  const typeName = t.sheet1 ? l5(`QD Type 1, ${t.k} size`, `QD Tipo 1, tamaño ${t.k}`, `QD Tipo 1, tamanho ${t.k}`, `QD Type 1, maat ${t.k}`, `QD Type 1, taille ${t.k}`) : l5(`QD Type ${t.k}`, ...['tipo', 'tipo', 'type', 'type'].map((w) => `QD ${w} ${t.k}`));
  // Keyless bore: note under the bore table, torque note, and the "all bores" wording
  const noKey = k0 ? l5(` The ${k0} in bore has no keyway, key or set screw.`, ` El agujero de ${k0} in no lleva chavetero, chaveta ni prisionero.`, ` O furo de ${k0} in não tem rasgo, chaveta nem parafuso de fixação.`, ` De boring van ${k0} in heeft geen spiebaan, spie of stelschroef.`, ` L'alésage de ${k0} in n'a ni rainure, ni clavette, ni vis de pression.`) : l5('', '', '', '', '');
  const noKeyTq = k0 ? l5(` The torque capacity of the ${k0} in bore, which has no key, is on application.`, ` La capacidad de par del agujero de ${k0} in, sin chaveta, es a consultar.`, ` A capacidade de torque do furo de ${k0} in, sem chaveta, é sob consulta.`, ` De koppelcapaciteit van de boring van ${k0} in, zonder spie, is op aanvraag.`, ` La capacité de couple de l'alésage de ${k0} in, sans clavette, est sur demande.`) : l5('', '', '', '', '');
  const allBores = k0 ? l5('all keyed bores', 'todos los agujeros con chavetero', 'todos os furos com rasgo', 'alle boringen met spiebaan', 'tous les alésages rainurés') : l5('all bores', 'todos los agujeros', 'todos os furos', 'alle boringen', 'tous les alésages');
  // Data sheet dimensions: [ref, name per language]; the figures are in t.dims
  const DIMS = [
    ['A', l5('Flange thickness', 'Espesor de la brida', 'Espessura do flange', 'Flensdikte', 'Épaisseur de la bride')],
    ['B', t.gauge ? l5(`Taper diameter, ${t.gauge} in from flange`, `Diámetro del cono, a ${t.gauge} in de la brida`, `Diâmetro do cone, a ${t.gauge} in do flange`, `Conusdiameter, op ${t.gauge} in van de flens`, `Diamètre du cône, à ${t.gauge} in de la bride`)
      : l5('Large end of taper', 'Extremo mayor del cono', 'Extremidade maior do cone', 'Grootste conusdiameter', 'Grand diamètre du cône')],
    ['D', l5('Flange diameter', 'Diámetro de la brida', 'Diâmetro do flange', 'Flensdiameter', 'Diamètre de la bride')],
    ['E', l5('Length behind flange', 'Longitud detrás de la brida', 'Comprimento atrás do flange', 'Lengte achter de flens', 'Longueur derrière la bride')],
    ['F', l5('Taper length', 'Longitud del cono', 'Comprimento do cone', 'Conuslengte', 'Longueur du cône')],
    ['L', l5('Overall length', 'Longitud total', 'Comprimento total', 'Totale lengte', 'Longueur totale')],
    ['BC', l5('Bolt circle', 'Círculo de pernos', 'Círculo de furos', 'Steekcirkel', 'Cercle de perçage')],
  ];
  const FEATURES = [
    [l5('Type', 'Tipo', 'Tipo', 'Type', 'Type'), l5(`${typeName.en}, split taper with flange`, `${typeName.es}, cono partido con brida`, `${typeName.pt}, cone bipartido com flange`, `${typeName.nl}, gespleten conus met flens`, `${typeName.fr}, cône fendu avec bride`)],
    [l5('Material', 'Material', 'Material', 'Materiaal', 'Matériau'), l5('Ductile iron, ASTM A536 65-45-12', 'Hierro dúctil, ASTM A536 65-45-12', 'Ferro dúctil, ASTM A536 65-45-12', 'Nodulair gietijzer, ASTM A536 65-45-12', 'Fonte ductile, ASTM A536 65-45-12')],
    [l5('Finish', 'Acabado', 'Acabamento', 'Afwerking', 'Finition'), l5('Black oxide', 'Óxido negro', 'Óxido negro', 'Zwart geoxideerd', 'Oxyde noir')],
    [l5('Torque capacity', 'Capacidad de par', 'Capacidade de torque', 'Koppelcapaciteit', 'Capacité de couple'), l5(`${t.tq} lb·in (${t.nm} N·m), ${allBores.en} ‡`, `${t.tqi} lb·in (${t.nmi} N·m), ${allBores.es} ‡`, `${t.tqi} lb·in (${t.nmi} N·m), ${allBores.pt} ‡`, `${t.tqi} lb·in (${t.nmi} N·m), ${allBores.nl} ‡`, `${t.tqi} lb·in (${t.nmi} N·m), ${allBores.fr} ‡`)],
    [l5('Taper', 'Conicidad', 'Conicidade', 'Coniciteit', 'Conicité'), l5('3/4 in per ft on diameter (1°47\'24" ±2\' per side)', '3/4 in por pie en el diámetro (1°47\'24" ±2\' por lado)', '3/4 in por pé no diâmetro (1°47\'24" ±2\' por lado)', '3/4 in per voet op de diameter (1°47\'24" ±2\' per zijde)', '3/4 in par pied sur le diamètre (1°47\'24" ±2\' par côté)')],
    [l5('Taper contact', 'Contacto del cono', 'Contato do cone', 'Conuscontact', 'Portée du cône'), l5(`80% minimum on ring gauge (ref. MPTA-B6i)`, `80 % mínimo con calibre de anillo (ref. MPTA-B6i)`, `Mínimo de 80% com calibrador anel (ref. MPTA-B6i)`, `Minimaal 80% op ringkaliber (ref. MPTA-B6i)`, `80 % minimum à la bague calibre (réf. MPTA-B6i)`)],
    [l5('Bore tolerance', 'Tolerancia del agujero', 'Tolerância do furo', 'Boringtolerantie', "Tolérance d'alésage"), l5(...Array(5).fill('+0.002 / -0.000 in (+0.05 / -0.00 mm)'))],
    [l5('Keyway tolerance', 'Tolerancia del chavetero', 'Tolerância do rasgo', 'Spiebaantolerantie', 'Tolérance de la rainure'), l5('Width +0.002 in (+0.003 over 1/2 in), height +0.010 in', 'Ancho +0.002 in (+0.003 en más de 1/2 in), altura +0.010 in', 'Largura +0.002 in (+0.003 acima de 1/2 in), altura +0.010 in', 'Breedte +0.002 in (+0.003 boven 1/2 in), hoogte +0.010 in', 'Largeur +0.002 in (+0.003 au-delà de 1/2 in), hauteur +0.010 in')],
    [l5('Flange holes', 'Agujeros de la brida', 'Furos do flange', 'Flensgaten', 'Trous de la bride'), l5(`3 clearance + 3 tapped ${t.screw} (jacking off)`, `3 pasantes + 3 roscados ${t.screw} (extracción)`, `3 passantes + 3 roscados ${t.screw} (extração)`, `3 doorlopend + 3 met draad ${t.screw} (afdrukken)`, `3 lisses + 3 taraudés ${t.screw} (extraction)`)],
    [l5('Hardware included', 'Tornillería incluida', 'Ferragens incluídas', 'Meegeleverd', 'Visserie fournie'), l5(
      `3 cap screws ${t.screw} × ${t.screwL} in, Grade 5; set screw ${t.set} × ${t.setMin} to ${t.setMax} in, over the key; key for shallow keyways †`,
      `3 tornillos ${t.screw} × ${t.screwL} in, grado 5; prisionero ${t.set} × ${t.setMin} a ${t.setMax} in, sobre la chaveta; chaveta para chaveteros poco profundos †`,
      `3 parafusos ${t.screw} × ${t.screwL} in, grau 5; parafuso de fixação ${t.set} × ${t.setMin} a ${t.setMax} in, sobre a chaveta; chaveta para rasgos rasos †`,
      `3 bouten ${t.screw} × ${t.screwL} in, Grade 5; stelschroef ${t.set} × ${t.setMin} tot ${t.setMax} in, boven de spie; spie voor ondiepe spiebanen †`,
      `3 vis ${t.screw} × ${t.screwL} in, grade 5 ; vis de pression ${t.set} × ${t.setMin} à ${t.setMax} in, sur la clavette ; clavette pour rainures peu profondes †`)],
  ];
  const COMMON = FEATURES.slice();
  if (t.sheet1) FEATURES.splice(0, FEATURES.length, ...sheet1Features(t, FEATURES, typeName));
  else if (t.gauge) FEATURES.splice(6, 0, [l5('Taper size', 'Tamaño del cono', 'Tamanho do cone', 'Conusmaat', 'Taille du cône'), l5(`To MPTA-B6i, for any maker's QD ${t.k} hub`, `Según MPTA-B6i, para cubos QD ${t.k} de cualquier fabricante`, `Conforme MPTA-B6i, para cubos QD ${t.k} de qualquer fabricante`, `Volgens MPTA-B6i, voor QD ${t.k}-naven van elk merk`, `Selon MPTA-B6i, pour moyeux QD ${t.k} de tout fabricant`)]);
  if (!t.hubDims) FEATURES.push([l5('Options', 'Opciones', 'Opções', 'Opties', 'Options'), l5(`Weld-on hub, Type ${t.k}, on application`, `Cubo soldable tipo ${t.k}, a consultar`, `Cubo soldável tipo ${t.k}, sob consulta`, `Lasnaaf type ${t.k}, op aanvraag`, `Moyeu à souder type ${t.k}, sur demande`)]);
  const dims = (l) => t.dims && DIMS.map(([ref, name]) => [ref, name[l], ...t.dims[ref]]);
  const features = (l) => FEATURES.map(([k, v]) => [k[l], v[l]]);

  // Matching weld-on hub (data sheets Q2M-QD-Hub-Type-*; owner's FreeCAD models QD-*_HUB, ASTM A36): [ref, name]
  const HUB_DIMS = [
    ['A', DIMS[0][1]],
    ['B', l5('Bore, large end', 'Agujero, extremo mayor', 'Furo, extremidade maior', 'Boring, grootste diameter', 'Alésage, grand diamètre')],
    ['C', l5('Bore, small end', 'Agujero, extremo menor', 'Furo, extremidade menor', 'Boring, kleinste diameter', 'Alésage, petit diamètre')],
    ['D', DIMS[2][1]],
    ['P', l5('Body diameter', 'Diámetro del cuerpo', 'Diâmetro do corpo', 'Diameter van het lichaam', 'Diamètre du corps')],
    ['L', DIMS[5][1]],
    ['BC', DIMS[6][1]],
  ];
  const hubDims = (l) => t.hubDims && HUB_DIMS.map(([ref, name]) => [ref, name[l], ...t.hubDims[ref]]);
  const hubAlt = l5(
    `Drawing of the weld-on hub for QD Type ${t.k} bushings: view on the bushing side and section through a bolt hole, with dimension letters A, B, C, D, P, L and BC`,
    `Plano del cubo soldable para bujes QD tipo ${t.k}: vista del lado del buje y sección por un agujero, con las cotas A, B, C, D, P, L y BC`,
    `Desenho do cubo soldável para buchas QD tipo ${t.k}: vista do lado da bucha e corte por um furo, com as cotas A, B, C, D, P, L e BC`,
    `Tekening van de lasnaaf voor QD-klembussen type ${t.k}: aanzicht op de buszijde en doorsnede door een boutgat, met maatletters A, B, C, D, P, L en BC`,
    `Plan du moyeu à souder pour bagues QD type ${t.k} : vue côté bague et coupe par un trou, avec les cotes A, B, C, D, P, L et BC`);

  const renderAlt = l5(
    `Q2M QD Type ${t.k} bushing with keyway, saw cut, set screw hole and six flange holes`,
    `Buje QD tipo ${t.k} de Q2M con chavetero, corte, agujero para prisionero y seis agujeros en la brida`,
    `Bucha QD tipo ${t.k} da Q2M com rasgo de chaveta, corte, furo para parafuso de fixação e seis furos no flange`,
    `Q2M QD-klembus type ${t.k} met spiebaan, zaagsnede, gat voor stelschroef en zes flensgaten`,
    `Moyeu amovible QD type ${t.k} Q2M avec rainure de clavette, fente, trou de vis de pression et six trous de bride`);
  const drawingAlt = l5(
    `Drawing of the QD Type ${t.k} bushing: view on ${t.view.en} and section through the bolt holes, with dimension letters A, B, D, E, F, L and BC`,
    `Plano del buje QD tipo ${t.k}: vista de ${t.view.es} y sección por los agujeros, con las cotas A, B, D, E, F, L y BC`,
    `Desenho da bucha QD tipo ${t.k}: vista ${t.view.pt} e corte pelos furos, com as cotas A, B, D, E, F, L e BC`,
    `Tekening van de QD-klembus type ${t.k}: aanzicht op ${t.view.nl} en doorsnede door de boutgaten, met maatletters A, B, D, E, F, L en BC`,
    `Plan du moyeu amovible QD type ${t.k} : vue de ${t.view.fr} et coupe par les trous, avec les cotes A, B, D, E, F, L et BC`);

  const mt = t.metric, both = mt && t.rows;
  const description = !t.rows ? l5(
    `Q2M QD Type ${t.k} bushings in ${N.n} metric bores from ${N.min} to ${N.max} mm, ductile iron, ${t.nm} N·m. Dimensions, keyways, weights and data sheet. Made in Trinidad.`,
    `Bujes QD tipo ${t.k} de Q2M en ${N.n} agujeros métricos de ${N.min} a ${N.max} mm, hierro dúctil, ${t.nmi} N·m. Dimensiones, chaveteros, pesos y ficha. Hechos en Trinidad.`,
    `Buchas QD tipo ${t.k} da Q2M em ${N.n} furos métricos de ${N.min} a ${N.max} mm, ferro dúctil, ${t.nmi} N·m. Dimensões, rasgos, pesos e ficha técnica. Feitas em Trinidad.`,
    `Q2M QD-klembussen type ${t.k} in ${N.n} metrische boringen van ${N.min} tot ${N.max} mm, nodulair gietijzer, ${t.nmi} N·m. Maten, spiebanen, gewichten en datasheet.`,
    `Moyeux amovibles QD type ${t.k} Q2M en ${N.n} alésages métriques de ${N.min} à ${N.max} mm, fonte ductile, ${t.nmi} N·m. Cotes, rainures, poids et fiche technique.`) : l5(
    `Q2M QD Type ${t.k} bushings in ${t.rows.length} inch bores from ${t.min} to ${t.max} in, ductile iron, ${t.tq} lb·in. Dimensions, keyways, weights and data sheet. Made in Trinidad.`,
    `Bujes QD tipo ${t.k} de Q2M en ${t.rows.length} agujeros de ${t.min} a ${t.max} in, hierro dúctil, ${t.tqi} lb·in. Dimensiones, chaveteros, pesos y ficha. Hechos en Trinidad.`,
    `Buchas QD tipo ${t.k} da Q2M em ${t.rows.length} furos de ${t.min} a ${t.max} in, ferro dúctil, ${t.tqi} lb·in. Dimensões, rasgos, pesos e ficha técnica. Feitas em Trinidad.`,
    `Q2M QD-klembussen type ${t.k} in ${t.rows.length} boringen van ${t.min} tot ${t.max} in, nodulair gietijzer, ${t.tqi} lb·in. Maten, spiebanen, gewichten en datasheet.`,
    `Moyeux amovibles QD type ${t.k} Q2M en ${t.rows.length} alésages de ${t.min} à ${t.max} in, fonte ductile, ${t.tqi} lb·in. Cotes, rainures, poids et fiche technique.`);

  if (both) Object.assign(description, l5(
    `Q2M QD Type ${t.k} bushings in ${t.rows.length} inch bores from ${t.min} to ${t.max} in and ${mt.bores.length} metric bores from ${mt.min} to ${mt.max} mm, ductile iron, ${t.tq} lb·in. Made in Trinidad.`,
    `Bujes QD tipo ${t.k} de Q2M: ${t.rows.length} agujeros de ${t.min} a ${t.max} in y ${mt.bores.length} métricos de ${mt.min} a ${mt.max} mm, hierro dúctil, ${t.tqi} lb·in. Hechos en Trinidad.`,
    `Buchas QD tipo ${t.k} da Q2M: ${t.rows.length} furos de ${t.min} a ${t.max} in e ${mt.bores.length} métricos de ${mt.min} a ${mt.max} mm, ferro dúctil, ${t.tqi} lb·in. Feitas em Trinidad.`,
    `Q2M QD-klembussen type ${t.k}: ${t.rows.length} boringen van ${t.min} tot ${t.max} in en ${mt.bores.length} metrische van ${mt.min} tot ${mt.max} mm, nodulair gietijzer, ${t.tqi} lb·in.`,
    `Moyeux amovibles QD type ${t.k} Q2M : ${t.rows.length} alésages de ${t.min} à ${t.max} in et ${mt.bores.length} métriques de ${mt.min} à ${mt.max} mm, fonte ductile, ${t.tqi} lb·in.`));
  const more = (l) => (both ? l5(` and ${mt.bores.length} metric`, ` y ${mt.bores.length} métricos`, ` e ${mt.bores.length} métricos`, ` en ${mt.bores.length} metrisch`, ` et ${mt.bores.length} métriques`)[l] : '');

  const LINK = '/services/fabrication-and-machining.html';
  const copy = {
    en: {
      title: `QD Bushings, Type ${t.k} — Trinidad | Q2 Machines`,
      description: description.en,
      h1Html: `QD Bushings<br><span>Type ${t.k}</span>`,
      lead: `Split taper bushings that lock a hub to a shaft and come off again without damage. Q2 Machines makes them in its own workshop, in ductile iron, to the standard QD Type ${t.k} size, for pulleys, sheaves, sprockets, couplings and any other hub bored for a QD bushing.`,
      facts: [[`Type ${t.k}`, "standard QD size"], [`${N.n} bores`, `${N.min} to ${N.max} ${N.u}${more('en')}`], [`${t.tq} lb·in`, "bushing torque capacity"], ["3/4 in per ft", "taper on diameter"], ["3 bolts", "to fit or remove"]],
      heroCaption: "Letters refer to the dimensions table.",
      specH: `${N.n} bores, keyways and weights`,
      specNote: "Keyway width is the key width; depth is the keyseat depth in the bushing. † Shallow keyway: rectangular key supplied, for a standard depth shaft keyseat. Keys for standard keyways are not included. Weights are calculated for ductile iron, without hardware. Other bores on application." + noKey.en,
      geomH: "Dimensions",
      geomNote: `Dimensions are for selection. Confirm the mating hub, shaft and key sizes before ordering. ‡ Torque capacity is for the bushing in its hub, with a clean dry taper and bolts at ${t.wrenchFt}, before any drive service factor.${noKeyTq.en}`,
      geomCols: ["Ref", "Dimension", "in", "mm"],
      geom: dims('en'),
      geomExtraCols: ["Feature", "Specification"],
      geomExtra: features('en'),
      hub: t.hubDims && { h: "Matching weld-on hub", text: `A hub for Type ${t.k} bushings, made to order in ASTM A36 steel, for welding into conveyor pulleys and other fabricated parts. The body locates in the end disc, and the bushing fits from the flange side. Three ${t.screw} holes are tapped through for the bushing bolts, and the taper matches the bushing. Finish the taper after welding.`, caption: "Letters refer to the hub table.", button: "Hub data sheet", rows: hubDims('en') },
      howH: 'How a QD bushing works',
      how: 'The bushing is split and has a tapered barrel that fits a matching taper in the hub. Three cap screws pull the two together, and the taper closes the bushing onto the shaft with an even grip. To remove it, the same screws go into the threaded holes and push the hub off the taper.',
      buildH: 'Fitting and removal',
      build: ['Clean the shaft, bore and both tapers. Leave them dry: do not use oil or anti-seize', 'Fit the key and slide the bushing and hub into position', `Tighten the screws evenly, a little at a time in turn, to ${t.wrench}`, 'Leave the gap between flange and hub open: a closed gap means the taper is not gripping', 'To remove, move the screws to the threaded holes and tighten them evenly'],
      buildNote: 'Isolate and lock out the drive before fitting or removing a bushing.',
      appH: 'Applications',
      apps: ['Conveyor head, tail and bend pulleys', 'V-belt sheaves and timing pulleys', 'Roller chain sprockets', 'Couplings, fans and mixers', `Any other hub bored for a QD ${t.k} bushing`],
      supportH: 'Support from Q2 Machines',
      supportHtml: `We machine the bushings in our own workshop, and we can also make or repair the shaft and hub they go with. See our <a href="${LINK}">fabrication and machining service</a>.`,
      faqH: 'Frequently asked questions',
      faq: [
        ['Will these fit my existing QD hub?', `Yes, if the hub is bored for QD size ${t.k}. Ours is the standard type and is interchangeable with it.`],
        ['Do you make other QD sizes?', `Yes. Types ${typeList('and')} are listed under Shaft Bushings. Contact us if you need another size.`],
        ['What torque can it carry?', `The bushing carries ${t.tq} lb·in (${t.nm} N·m) in its hub, before any drive service factor.${noKeyTq.en} Send us the shaft size, power and speed and we will check it.`],
        ['How do I order?', 'Send us the bore, key size and any options, such as the hub, or a photo and measurements of the old bushing.'],
      ],
    },
    es: {
      title: `Bujes QD, Tipo ${t.k} — Trinidad | Q2 Machines`,
      description: description.es,
      h1Html: `Bujes QD<br><span>Tipo ${t.k}</span>`,
      lead: `Bujes cónicos partidos que fijan un cubo a un eje y se retiran sin dañarlo. Q2 Machines los fabrica en su propio taller, en hierro dúctil, en el tamaño QD estándar tipo ${t.k}, para poleas, piñones, acoples y cualquier otro cubo mecanizado para buje QD.`,
      facts: [[`Tipo ${t.k}`, "tamaño QD estándar"], [`${N.n} agujeros`, `de ${N.min} a ${N.max} ${N.u}${more('es')}`], [`${t.tqi} lb·in`, "par del buje"], ["3/4 in por pie", "conicidad en el diámetro"], ["3 tornillos", "para montar o retirar"]],
      heroCaption: "Las letras corresponden a la tabla de dimensiones.",
      specH: `${N.n} agujeros, chaveteros y pesos`,
      specNote: "Ancho del chavetero: ancho de la chaveta; profundidad: la del chavetero en el buje. † Chavetero poco profundo: se incluye chaveta rectangular, para un chavetero de profundidad estándar en el eje. Las chavetas para chaveteros estándar no están incluidas. Pesos calculados para hierro dúctil, sin tornillería; decimales con punto. Otros agujeros a consultar." + noKey.es,
      geomH: "Dimensiones",
      geomNote: `Dimensiones para selección. Confirme las medidas del cubo, el eje y la chaveta antes de pedir. Decimales con punto. ‡ La capacidad de par es la del buje en su cubo, con cono limpio y seco y tornillos a ${t.wrenchFt}, antes de aplicar el factor de servicio.${noKeyTq.es}`,
      geomCols: ["Ref.", "Dimensión", "in", "mm"],
      geom: dims('es'),
      geomExtraCols: ["Característica", "Especificación"],
      geomExtra: features('es'),
      hub: t.hubDims && { h: "Cubo soldable a juego", text: `Un cubo para bujes tipo ${t.k}, fabricado bajo pedido en acero ASTM A36, para soldar en poleas de transportadores y otras piezas fabricadas. El cuerpo se centra en el disco lateral y el buje entra por el lado de la brida. Tres agujeros ${t.screw} roscados pasantes reciben los tornillos del buje, y el cono coincide con el del buje. Termine el cono después de soldar.`, caption: "Las letras corresponden a la tabla del cubo.", button: "Ficha técnica del cubo", rows: hubDims('es') },
      howH: 'Cómo funciona un buje QD',
      how: 'El buje está partido y tiene un cuerpo cónico que encaja en un cono igual en el cubo. Tres tornillos juntan ambas piezas y el cono cierra el buje sobre el eje con un agarre uniforme. Para retirarlo, los mismos tornillos se colocan en los agujeros roscados y empujan el cubo fuera del cono.',
      buildH: 'Montaje y desmontaje',
      build: ['Limpie el eje, el agujero y ambos conos. Déjelos secos: no use aceite ni antiagarrotante', 'Coloque la chaveta y deslice el buje y el cubo a su posición', `Apriete los tornillos por igual, poco a poco y por turnos, hasta ${t.wrench}`, 'Deje abierta la separación entre brida y cubo: si se cierra, el cono no está agarrando', 'Para retirar, pase los tornillos a los agujeros roscados y apriételos por igual'],
      buildNote: 'Aísle y bloquee el accionamiento antes de montar o retirar un buje.',
      appH: 'Aplicaciones',
      apps: ['Poleas motrices, de cola y de desvío de transportadores', 'Poleas para correas en V y dentadas', 'Piñones para cadena de rodillos', 'Acoples, ventiladores y mezcladores', `Cualquier otro cubo mecanizado para buje QD ${t.k}`],
      supportH: 'Soporte de Q2 Machines',
      supportHtml: `Mecanizamos los bujes en nuestro propio taller y también podemos fabricar o reparar el eje y el cubo correspondientes. Consulte nuestro <a href="${LINK}">servicio de fabricación y mecanizado</a>.`,
      faqH: 'Preguntas frecuentes',
      faq: [
        ['¿Encajan en mi cubo QD actual?', `Sí, si el cubo está mecanizado para QD tamaño ${t.k}. El nuestro es el tipo estándar y es intercambiable con él.`],
        ['¿Fabrican otros tamaños QD?', `Sí. Los tipos ${typeList('y')} figuran en Bujes para Eje. Contáctenos si necesita otro tamaño.`],
        ['¿Qué par soporta?', `El buje transmite ${t.tqi} lb·in (${t.nmi} N·m) en su cubo, antes de aplicar el factor de servicio.${noKeyTq.es} Envíenos el diámetro del eje, la potencia y la velocidad y lo verificamos.`],
        ['¿Cómo hago un pedido?', 'Envíenos el agujero, la chaveta y las opciones, como el cubo, o una foto y las medidas del buje anterior.'],
      ],
    },
    pt: {
      title: `Buchas QD, Tipo ${t.k} — Trinidad | Q2 Machines`,
      description: description.pt,
      h1Html: `Buchas QD<br><span>Tipo ${t.k}</span>`,
      lead: `Buchas cônicas bipartidas que fixam um cubo a um eixo e podem ser retiradas sem danos. A Q2 Machines as fabrica na própria oficina, em ferro dúctil, no tamanho QD padrão tipo ${t.k}, para polias, rodas dentadas, acoplamentos e qualquer outro cubo usinado para bucha QD.`,
      facts: [[`Tipo ${t.k}`, "tamanho QD padrão"], [`${N.n} furos`, `de ${N.min} a ${N.max} ${N.u}${more('pt')}`], [`${t.tqi} lb·in`, "torque da bucha"], ["3/4 in por pé", "conicidade no diâmetro"], ["3 parafusos", "para montar ou retirar"]],
      heroCaption: "As letras correspondem à tabela de dimensões.",
      specH: `${N.n} furos, rasgos e pesos`,
      specNote: "Largura do rasgo: largura da chaveta; profundidade: a do rasgo na bucha. † Rasgo raso: chaveta retangular incluída, para rasgo de profundidade padrão no eixo. Chavetas para rasgos padrão não estão incluídas. Pesos calculados para ferro dúctil, sem ferragens; decimais com ponto. Outros furos sob consulta." + noKey.pt,
      geomH: "Dimensões",
      geomNote: `Dimensões para seleção. Confirme as medidas do cubo, do eixo e da chaveta antes de pedir. Decimais com ponto. ‡ A capacidade de torque é a da bucha no cubo, com cone limpo e seco e parafusos a ${t.wrenchFt}, antes do fator de serviço.${noKeyTq.pt}`,
      geomCols: ["Ref.", "Dimensão", "in", "mm"],
      geom: dims('pt'),
      geomExtraCols: ["Característica", "Especificação"],
      geomExtra: features('pt'),
      hub: t.hubDims && { h: "Cubo soldável correspondente", text: `Um cubo para buchas tipo ${t.k}, fabricado sob encomenda em aço ASTM A36, para soldar em tambores de transportadores e outras peças fabricadas. O corpo se centra no disco lateral e a bucha entra pelo lado do flange. Três furos ${t.screw} roscados passantes recebem os parafusos da bucha, e o cone corresponde ao da bucha. Faça o acabamento do cone depois de soldar.`, caption: "As letras correspondem à tabela do cubo.", button: "Ficha técnica do cubo", rows: hubDims('pt') },
      howH: 'Como funciona uma bucha QD',
      how: 'A bucha é bipartida e tem um corpo cônico que se encaixa em um cone igual no cubo. Três parafusos aproximam as duas peças e o cone fecha a bucha sobre o eixo com aperto uniforme. Para retirá-la, os mesmos parafusos vão nos furos roscados e empurram o cubo para fora do cone.',
      buildH: 'Montagem e desmontagem',
      build: ['Limpe o eixo, o furo e os dois cones. Deixe-os secos: não use óleo nem antiengripante', 'Coloque a chaveta e deslize a bucha e o cubo até a posição', `Aperte os parafusos por igual, aos poucos e alternadamente, até ${t.wrench}`, 'Deixe aberta a folga entre flange e cubo: se fechar, o cone não está prendendo', 'Para retirar, passe os parafusos para os furos roscados e aperte-os por igual'],
      buildNote: 'Isole e bloqueie o acionamento antes de montar ou retirar uma bucha.',
      appH: 'Aplicações',
      apps: ['Tambores de acionamento, retorno e desvio de transportadores', 'Polias para correias em V e sincronizadas', 'Rodas dentadas para corrente de rolos', 'Acoplamentos, ventiladores e misturadores', `Qualquer outro cubo usinado para bucha QD ${t.k}`],
      supportH: 'Suporte da Q2 Machines',
      supportHtml: `Usinamos as buchas em nossa própria oficina e também podemos fabricar ou reparar o eixo e o cubo correspondentes. Veja nosso <a href="${LINK}">serviço de fabricação e usinagem</a>.`,
      faqH: 'Perguntas frequentes',
      faq: [
        ['Servem no meu cubo QD atual?', `Sim, se o cubo for usinado para QD tamanho ${t.k}. A nossa é do tipo padrão e é intercambiável com ele.`],
        ['Vocês fabricam outros tamanhos QD?', `Sim. Os tipos ${typeList('e')} estão em Buchas para Eixo. Fale conosco se precisar de outro tamanho.`],
        ['Que torque ela suporta?', `A bucha transmite ${t.tqi} lb·in (${t.nmi} N·m) no cubo, antes do fator de serviço.${noKeyTq.pt} Envie o diâmetro do eixo, a potência e a rotação e nós verificamos.`],
        ['Como faço o pedido?', 'Envie o furo, a chaveta e as opções, como o cubo, ou uma foto e as medidas da bucha antiga.'],
      ],
    },
    nl: {
      title: `QD-klembussen, type ${t.k} — Trinidad | Q2 Machines`,
      description: description.nl,
      h1Html: `QD-klembussen<br><span>Type ${t.k}</span>`,
      lead: `Gespleten conische klembussen die een naaf op een as vastzetten en zonder schade weer loskomen. Q2 Machines maakt ze in de eigen werkplaats van nodulair gietijzer, in de standaard QD-maat type ${t.k}, voor trommels, riemschijven, kettingwielen, koppelingen en elke andere naaf met QD-boring.`,
      facts: [[`Type ${t.k}`, "standaard QD-maat"], [`${N.n} boringen`, `van ${N.min} tot ${N.max} ${N.u}${more('nl')}`], [`${t.tqi} lb·in`, "koppel van de bus"], ["3/4 in per voet", "coniciteit op de diameter"], ["3 bouten", "voor montage en demontage"]],
      heroCaption: "De letters verwijzen naar de maattabel.",
      specH: `${N.n} boringen, spiebanen en gewichten`,
      specNote: "Spiebaanbreedte: breedte van de spie; diepte: van de spiebaan in de bus. † Ondiepe spiebaan: rechthoekige spie meegeleverd, voor een spiebaan van standaarddiepte in de as. Spieën voor standaard spiebanen zijn niet inbegrepen. Gewichten berekend voor nodulair gietijzer, zonder bevestigingsmateriaal; decimalen met punt. Andere boringen op aanvraag." + noKey.nl,
      geomH: "Afmetingen",
      geomNote: `Maten voor selectie. Controleer naaf, as en spie voordat u bestelt. Decimalen met punt. ‡ De koppelcapaciteit geldt voor de bus in de naaf, met een schone, droge conus en bouten op ${t.wrenchFt}, vóór toepassing van een bedrijfsfactor.${noKeyTq.nl}`,
      geomCols: ["Ref.", "Maat", "in", "mm"],
      geom: dims('nl'),
      geomExtraCols: ["Kenmerk", "Specificatie"],
      geomExtra: features('nl'),
      hub: t.hubDims && { h: "Bijpassende lasnaaf", text: `Een naaf voor klembussen type ${t.k}, op bestelling gemaakt van staal ASTM A36, om in transportbandtrommels en andere constructies te lassen. Het lichaam centreert in de eindschijf en de bus gaat er vanaf de flenszijde in. Drie doorlopend getapte gaten ${t.screw} zijn voor de busbouten, en de conus past bij die van de bus. Werk de conus na het lassen af.`, caption: "De letters verwijzen naar de naaftabel.", button: "Datasheet naaf", rows: hubDims('nl') },
      howH: 'Hoe een QD-klembus werkt',
      how: 'De bus is gespleten en heeft een conisch lichaam dat in een gelijke conus in de naaf past. Drie bouten trekken beide delen samen en de conus klemt de bus gelijkmatig op de as. Voor demontage gaan dezelfde bouten in de draadgaten en drukken ze de naaf van de conus.',
      buildH: 'Montage en demontage',
      build: ['Maak de as, boring en beide conussen schoon. Houd ze droog: gebruik geen olie of montagepasta', 'Plaats de spie en schuif de bus en naaf op hun plaats', `Draai de bouten gelijkmatig en om beurten aan tot ${t.wrench}`, 'Houd de spleet tussen flens en naaf open: is die dicht, dan klemt de conus niet', 'Zet voor demontage de bouten in de draadgaten en draai ze gelijkmatig aan'],
      buildNote: 'Schakel de aandrijving uit en vergrendel deze voordat u een bus monteert of verwijdert.',
      appH: 'Toepassingen',
      apps: ['Aandrijf-, keer- en ombuigtrommels van transportbanden', 'V-snaarschijven en tandriemschijven', 'Kettingwielen voor rollenketting', 'Koppelingen, ventilatoren en mengers', `Elke andere naaf met een QD-boring ${t.k}`],
      supportH: 'Ondersteuning door Q2 Machines',
      supportHtml: `Wij bewerken de bussen in onze eigen werkplaats en kunnen ook de bijbehorende as en naaf maken of repareren. Bekijk onze <a href="${LINK}">dienst fabricage en bewerking</a>.`,
      faqH: 'Veelgestelde vragen',
      faq: [
        ['Passen ze in mijn bestaande QD-naaf?', `Ja, als de naaf voor QD-maat ${t.k} is geboord. Onze bus is het standaardtype en is daarmee uitwisselbaar.`],
        ['Maken jullie andere QD-maten?', `Ja. Type ${typeList('en')} staan onder Klembussen. Neem contact met ons op als u een andere maat nodig hebt.`],
        ['Welk koppel kan de bus overbrengen?', `De bus brengt in de naaf ${t.tqi} lb·in (${t.nmi} N·m) over, vóór toepassing van een bedrijfsfactor.${noKeyTq.nl} Stuur ons de asmaat, het vermogen en het toerental, dan controleren wij het.`],
        ['Hoe bestel ik?', 'Stuur ons de boring, de spiemaat en eventuele opties, zoals de naaf, of een foto met de maten van de oude bus.'],
      ],
    },
    fr: {
      title: `Moyeux Amovibles QD, Type ${t.k} — Trinidad | Q2 Machines`,
      description: description.fr,
      h1Html: `Moyeux Amovibles QD<br><span>Type ${t.k}</span>`,
      lead: `Des bagues coniques fendues qui bloquent un moyeu sur un arbre et se retirent sans dommage. Q2 Machines les fabrique dans son atelier, en fonte ductile, à la taille QD standard type ${t.k}, pour tambours, poulies, pignons, accouplements et tout autre moyeu alésé pour bague QD.`,
      facts: [[`Type ${t.k}`, "taille QD standard"], [`${N.n} alésages`, `de ${N.min} à ${N.max} ${N.u}${more('fr')}`], [`${t.tqi} lb·in`, "couple de la bague"], ["3/4 in par pied", "conicité sur le diamètre"], ["3 vis", "pour monter ou retirer"]],
      heroCaption: "Les lettres renvoient au tableau des cotes.",
      specH: `${N.n} alésages, rainures et poids`,
      specNote: "Largeur de rainure : largeur de la clavette ; profondeur : celle de la rainure dans la bague. † Rainure peu profonde : clavette rectangulaire fournie, pour une rainure d'arbre de profondeur standard. Les clavettes pour rainures standard ne sont pas fournies. Poids calculés pour la fonte ductile, sans visserie ; décimales avec point. Autres alésages sur demande." + noKey.fr,
      geomH: "Cotes",
      geomNote: `Cotes pour la sélection. Vérifiez le moyeu, l'arbre et la clavette avant de commander. Décimales avec point. ‡ La capacité de couple est celle de la bague dans son moyeu, cône propre et sec, vis à ${t.wrenchFt}, avant tout facteur de service.${noKeyTq.fr}`,
      geomCols: ["Réf.", "Cote", "in", "mm"],
      geom: dims('fr'),
      geomExtraCols: ["Caractéristique", "Spécification"],
      geomExtra: features('fr'),
      hub: t.hubDims && { h: "Moyeu à souder assorti", text: `Un moyeu pour bagues type ${t.k}, fabriqué sur commande en acier ASTM A36, à souder dans les tambours de convoyeurs et autres pièces fabriquées. Le corps se centre dans le flasque et la bague s'introduit côté bride. Trois trous ${t.screw} taraudés débouchants reçoivent les vis de la bague, et le cône correspond à celui de la bague. Finissez le cône après soudage.`, caption: "Les lettres renvoient au tableau du moyeu.", button: "Fiche technique du moyeu", rows: hubDims('fr') },
      howH: 'Fonctionnement d’un moyeu QD',
      how: "La bague est fendue et son corps conique s'ajuste dans un cône identique du moyeu. Trois vis rapprochent les deux pièces et le cône referme la bague sur l'arbre avec un serrage uniforme. Pour la retirer, les mêmes vis se placent dans les trous taraudés et repoussent le moyeu hors du cône.",
      buildH: 'Montage et démontage',
      build: ["Nettoyez l'arbre, l'alésage et les deux cônes. Laissez-les secs : ni huile ni antigrippant", 'Placez la clavette et glissez la bague et le moyeu en position', `Serrez les vis également, peu à peu et à tour de rôle, jusqu'à ${t.wrench}`, 'Laissez ouvert le jeu entre bride et moyeu : s’il se ferme, le cône ne serre pas', 'Pour démonter, placez les vis dans les trous taraudés et serrez-les également'],
      buildNote: "Isolez et consignez l'entraînement avant de monter ou de retirer une bague.",
      appH: 'Applications',
      apps: ['Tambours de tête, de pied et de contrainte de convoyeurs', 'Poulies pour courroies trapézoïdales et crantées', 'Pignons pour chaînes à rouleaux', 'Accouplements, ventilateurs et mélangeurs', `Tout autre moyeu alésé pour bague QD ${t.k}`],
      supportH: 'Le soutien de Q2 Machines',
      supportHtml: `Nous usinons les bagues dans notre propre atelier et pouvons aussi fabriquer ou réparer l'arbre et le moyeu associés. Voir notre <a href="${LINK}">service de fabrication et d'usinage</a>.`,
      faqH: 'Questions fréquentes',
      faq: [
        ['Conviennent-elles à mon moyeu QD actuel ?', `Oui, si le moyeu est alésé pour la taille QD ${t.k}. La nôtre est du type standard et est interchangeable avec lui.`],
        ['Fabriquez-vous d’autres tailles QD ?', `Oui. Les types ${typeList('et')} figurent dans Moyeux Amovibles pour Arbre. Contactez-nous si vous avez besoin d’une autre taille.`],
        ['Quel couple peut-elle transmettre ?', `La bague transmet ${t.tqi} lb·in (${t.nmi} N·m) dans son moyeu, avant tout facteur de service.${noKeyTq.fr} Envoyez-nous le diamètre d'arbre, la puissance et la vitesse et nous vérifierons.`],
        ['Comment commander ?', "Envoyez-nous l'alésage, la clavette et les options, comme le moyeu, ou une photo et les cotes de l'ancienne bague."],
      ],
    },
  };

  if (mt) for (const l of Object.keys(copy)) copy[l].metric = metricCopy(t, l, COMMON, DIMS);
  // Metric only: the series takes the main sections of the page
  if (!t.rows) for (const [l, c] of Object.entries(copy)) {
    const m = c.metric;
    delete c.metric;
    c.facts[2][0] = `${l === 'en' ? t.nm : t.nmi} N·m`;
    c.facts[3][0] = '1:16';
    Object.assign(c, {
      specH: m.boresH, specNote: m.specNote, geom: m.dims, geomCols: [c.geomCols[0], c.geomCols[1], 'mm'], geomExtra: m.features,
      geomNote: `${c.geomNote.replace('‡ ', '')} ${m.warning}`,
    });
    c.faq[0][1] = l5(
      `Yes, if it is a QD ${t.k} metric hub to ${MPTA}. ${m.warning}`, `Sí, si es un cubo QD ${t.k} métrico según ${MPTA}. ${m.warning}`, `Sim, se for um cubo QD ${t.k} métrico conforme ${MPTA}. ${m.warning}`,
      `Ja, als het een metrische QD ${t.k}-naaf volgens ${MPTA} is. ${m.warning}`, `Oui, si c'est un moyeu QD ${t.k} métrique selon ${MPTA}. ${m.warning}`)[l];
  }

  return { copy, description, renderAlt, drawingAlt, hubAlt };
}

// Family node of one type; all use the same layout
function family(t) {
  const id = t.img.split('/').pop();   // the page slug is the image folder's name
  const { copy, description, renderAlt, drawingAlt, hubAlt } = content(t);
  const sheetFile = (u) => `${t.img}/datasheets/Q2M-QD-Bushing-Type-1-${t.k}-size-${u}-data-sheet.pdf`;   // the owner's file names
  const sheet = !t.rows ? sheetFile('metric') : t.sheet1 ? sheetFile('inch') : `${t.img}/datasheets/Q2M-QD-Bushing-Type-${t.k}-data-sheet.pdf`;   // English only
  const both = t.metric && t.rows;
  const img = (name, [w, h], alt) => ({ file: `${t.img}/${name}.webp`, jpg: `${t.img}/${name}.jpg`, w, h, alt });
  return {
    id,
    parent: 'shaft-bushings',
    slug: id,
    order: 10 * (BY_SIZE.indexOf(t) + 1),
    live: true,
    serviceParam: 'reducers',
    quoteItem: `QD ${t.k} bushing`,
    tileLabel: tileLabel(t.k),
    name: l5(`QD Bushings, Type ${t.k}`, `Bujes QD, Tipo ${t.k}`, `Buchas QD, Tipo ${t.k}`, `QD-klembussen, Type ${t.k}`, `Moyeux Amovibles QD, Type ${t.k}`),
    menu: l5(`QD Type ${t.k}`, `QD Tipo ${t.k}`, `QD Tipo ${t.k}`, `QD Type ${t.k}`, `QD Type ${t.k}`),
    description,
    tileImage: { file: `${t.img}/tile.webp`, w: 600, h: 600, alt: tileAlt },
    compact: true,   // render beside the title; the drawing sits beside the dimensions table
    images: [img('render', t.render, renderAlt)],
    drawing: img('bushing-drawing', t.drawing, drawingAlt),
    sheet,
    // Two series: one button each, and the metric section (copy.metric)
    sheets: both && [{ file: sheet, label: SHEET_LABELS.inch }, { file: sheetFile('metric'), label: SHEET_LABELS.metric }],
    metric: both && { sheet: sheetFile('metric'), bores: t.metric.bores },
    rowLinks: false,   // no quote column (owner request); the quote button stays at the foot of the page
    // Matching weld-on hub section (copy.hub)
    hub: t.hubDims && { drawing: img('hub-drawing', t.hubDrawing, hubAlt), sheet: `${t.img}/datasheets/Q2M-QD-Hub-Type-${t.k}-data-sheet.pdf` },
    geomFirst: true,   // dimensions table before the bore table
    specs: {
      // List filters (products-facets.js), by shaft diameter only: no key or keyway lists (owner request); typeLabel names this family in the bushing type list.
      // rowOrder keeps the options in table order (fractions do not sort as text)
      // units: the unit of the main table
      facets: { typeLabel: t.k, units: t.rows ? 'inch' : 'metric', classes: QD_CLASSES },
      columns: t.rows ? [
        { key: 'model', type: 'text', sticky: true },
        { key: 'bore', type: 'text', unit: 'in', filter: 'list', rowOrder: true, filterLabel: 'facet_bore' },
        { key: 'boremm', type: 'number', unit: 'mm' },
        { key: 'keywidth', type: 'text', unit: 'in' },
        { key: 'keydepth', type: 'text', unit: 'in' },
        { key: 'lb', type: 'number', unit: 'lb' },
        { key: 'kg', type: 'number', unit: 'kg' },
      ] : [
        { key: 'model', type: 'text', sticky: true },
        { key: 'mbore', type: 'number', unit: 'mm', filter: 'list', rowOrder: true, filterLabel: 'facet_bore' },
        { key: 'mkey', type: 'text', unit: 'mm' },
        { key: 'mkeyway', type: 'text', unit: 'mm' },
        { key: 'kg', type: 'number', unit: 'kg' },
        { key: 'lb', type: 'number', unit: 'lb' },
      ],
      rows: t.rows || t.metric.bores.map(([mbore, mkey, mkeyway, kg, lb]) => ({ id: `QD-${t.k}-${mbore}MM`, model: `QD ${t.k} ${mbore} mm`, mbore, mkey, mkeyway, kg, lb })),
    },
    copy,
  };
}

const BUSHING_NODES = [
  {
    id: 'shaft-bushings',
    parent: 'power-transmission-equipment',
    slug: 'shaft-bushings',
    order: 20,
    name: l5('Shaft Bushings', 'Bujes para Eje', 'Buchas para Eixo', 'Klembussen', "Moyeux Amovibles pour Arbre"),
    menu: l5('Shaft Bushings', 'Bujes para Eje', 'Buchas para Eixo', 'Klembussen', 'Moyeux Amovibles'),
    description: l5(
      'Bushings that secure pulleys, sprockets and other hubs to a shaft, made by Q2 Machines in Trinidad.',
      'Bujes que fijan poleas, piñones y otros cubos a un eje, fabricados por Q2 Machines en su taller de Trinidad.',
      'Buchas que fixam polias, rodas dentadas e outros cubos a um eixo, fabricadas pela Q2 Machines em Trinidad.',
      'Klembussen die trommels, kettingwielen en andere naven op een as vastzetten, gemaakt door Q2 Machines in Trinidad.',
      "Bagues qui fixent poulies, pignons et autres moyeux sur un arbre, fabriquées par Q2 Machines à Trinidad."),
    intro: l5(
      'A shaft bushing secures a hub to a shaft: a conveyor pulley, sheave, sprocket or coupling. It grips evenly, holds without welding or a press fit, and lets you change the shaft size by changing the bushing instead of the hub. Q2 Machines makes them in its own workshop in Trinidad.',
      'Un buje fija un cubo a un eje: una polea de transportador, una polea de correa, un piñón o un acople. Agarra de manera uniforme, sin soldadura ni ajuste a presión, y permite cambiar el tamaño del eje cambiando el buje y no el cubo. Q2 Machines los fabrica en su propio taller en Trinidad.',
      'Uma bucha fixa um cubo a um eixo: um tambor de transportador, uma polia, uma roda dentada ou um acoplamento. Prende por igual, sem solda nem montagem por pressão, e permite mudar o tamanho do eixo trocando a bucha e não o cubo. A Q2 Machines as fabrica em sua própria oficina em Trinidad.',
      'Een klembus zet een naaf op een as vast: een transportbandtrommel, riemschijf, kettingwiel of koppeling. De bus klemt gelijkmatig, zonder lassen of perspassing, en bij een andere asmaat vervangt u de bus in plaats van de naaf. Q2 Machines maakt ze in de eigen werkplaats in Trinidad.',
      "Une bague de fixation bloque un moyeu sur un arbre : tambour de convoyeur, poulie, pignon ou accouplement. Elle serre uniformément, sans soudure ni emmanchement à la presse, et permet de changer de diamètre d'arbre en changeant la bague et non le moyeu. Q2 Machines les fabrique dans son propre atelier à Trinidad."),
    tileImage: { file: `${TYPES.E.img}/tile.webp`, w: 600, h: 600, alt: tileAlt },
  },
  ...BY_SIZE.map(family),
];

module.exports = { BUSHING_NODES, QD_UI };
