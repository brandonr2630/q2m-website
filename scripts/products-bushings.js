'use strict';
/**
 * Shaft bushings: the "shaft-bushings" category and one family page per QD size, Type 1 (JA to J) and Type 2 (M, N, P) ("qd-bushings" is size E, the others "qd-<size>-bushings").
 * TYPES holds the figures of each size; family() writes the page from them, so the text of all pages stays the same. Everything follows the owner's
 * data sheets: Type 1, inch and metric, and Type 2, inch only, all of 2026-12-28; bores and weights are in products-data/qd/ (import-qd-type1-sheets.py). The hubs follow the
 * combined Type 1 hub sheet of 2026-12-28 (import-qd-hub-sheet.py). Torque capacity is the bushing's own; no shaft or key limit note (owner decision).
 * The inch series fills the main sections of a page, the metric series (TYPES.x.metric) its section #metric. es, pt, nl and fr need native review.
 */
const l5 = (en, es, pt, nl, fr) => ({ en, es, pt, nl, fr });

const QD_UI = {
  col_bore: l5('Bore', 'Agujero', 'Furo', 'Boring', 'Alésage'),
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
  filter_count_sizes: l5('Showing {n} of {total} sizes', 'Mostrando {n} de {total} tamaños', 'Mostrando {n} de {total} tamanhos', '{n} van {total} maten getoond', '{n} tailles sur {total} affichées'),
  filter_none_sizes: l5('No sizes match these filters.', 'Ningún tamaño coincide con estos filtros.', 'Nenhum tamanho corresponde a estes filtros.', 'Geen maten voldoen aan deze filters.', 'Aucune taille ne correspond à ces filtres.'),
  facet_more: l5('Select more', 'Seleccionar más', 'Selecionar mais', 'Meer selecteren', 'Sélectionner plus'),
  col_mbore: l5('Bore', 'Agujero', 'Furo', 'Boring', 'Alésage'),
  col_mkey: l5('Key', 'Chaveta', 'Chaveta', 'Spie', 'Clavette'),
  col_mkeyway: l5('Keyway', 'Chavetero', 'Rasgo', 'Spiebaan', 'Rainure'),
  col_lb: l5('Weight', 'Peso', 'Peso', 'Gewicht', 'Poids'),
  col_kg: l5('Weight', 'Peso', 'Peso', 'Gewicht', 'Poids'),
};

// All sheets: the same view, picture size and drawing size
const VIEW = l5('the taper end', 'el extremo del cono', 'da extremidade do cone', 'de conuszijde', "l'extrémité du cône");
const RENDER = [848, 928], DRAWING = { 1: [1600, 1073], 2: [1600, 977] };   // drawing size by QD type

// Row ids use the decimal bore (QD-E-2.0625); an id can go in a ?item= quote link
const decimal = (b) => b.split('-').reduce((sum, p) => sum + p.split('/').map(Number).reduce((a, n) => a / n), 0);
const rowsOf = (k, bores) => bores.map(([bore, , keyway, lb, kg]) => {
  const [keywidth, keydepth = '—'] = keyway.split(' × ');   // a shallow keyway keeps its † on the depth
  return { id: `QD-${k}-${decimal(bore)}`, model: `QD ${k} ${bore}`, bore, keywidth, keydepth, lb, kg };
});

// Units (owner rule, 2026-12-28): the inch series and the hubs give dimensions in inches only, the metric series in mm only; weights and torque are in both units.
// The mm figures in dims are not shown; they serve the size order and the tests.
// Per size: torque in lb·in and N·m (tq, nm in English format; tqi, nmi in the other languages), cap screw, set screw,
// tightening torque, and the bushing and hub dimensions as [in, mm]. Without metric the page has no metric section. The weld-on hubs (Type 1) are in products-data/qd/hubs.json.
// gauge: distance from the flange at which B, the taper diameter, is given. metric: the metric series, with its own bores, threads and dimensions.
// The page order comes from BY_SIZE, not from here.
const HUBS = require('./products-data/qd/hubs.json');
const HUB_IMG = 'assets/products/qd-hubs';   // one drawing and one data sheet for all Type 1 hubs
const TYPES = {
  JA: {
    k: 'JA', img: 'assets/products/qd-ja-bushings', rows: rowsOf('JA', require('./products-data/qd/ja-bores.json')), min: '3/8', max: '1-1/4',
    tq: '1,000', tqi: '1000', nm: '113', nmi: '113', wrenchFt: '5 lb·ft', wrench: '5 lb·ft (7 N·m)',
    screw: '#10-24 UNC', screwL: '1', set: '#10-24 UNC', setMin: '1/4', setMax: '1/2',
    dims: { A: ['0.375', '9.5'], B: ['1.375', '34.9'], D: ['2.000', '50.8'], E: ['0.563', '14.3'], F: ['0.353', '9.0'], L: ['0.938', '23.8'], BC: ['1.656', '42.1'] }, gauge: '0.210',
    metric: {
      bores: require('./products-data/qd/ja-metric-bores.json'), min: '15', max: '22', gauge: '5.33', thread: 'M5 × 0.8', screwL: '25', set: 'M5 × 0.8', setL: ['10', '12'], wrench: '7 N·m (5 lb·ft)', inchScrew: l5('No. 10', 'N.° 10', 'n.º 10', 'nr. 10', 'n° 10'),
      dims: { A: '9.5', B: '34.93', D: '50.80', E: '14.29', F: '8.96', L: '23.82', BC: '42.06' },
    },
  },
  SH: {
    k: 'SH', img: 'assets/products/qd-sh-bushings', rows: rowsOf('SH', require('./products-data/qd/sh-bores.json')), min: '1/2', max: '1-11/16',
    tq: '3,500', tqi: '3500', nm: '395', nmi: '395', wrenchFt: '9 lb·ft', wrench: '9 lb·ft (12 N·m)',
    screw: '1/4-20 UNC', screwL: '1-3/8', set: '1/4-20 UNC', setMin: '3/8', setMax: '3/4',
    dims: { A: ['0.438', '11.1'], B: ['1.871', '47.5'], D: ['2.688', '68.3'], E: ['0.813', '20.6'], F: ['0.563', '14.3'], L: ['1.250', '31.8'], BC: ['2.250', '57.2'] }, gauge: '0.250',
    metric: {
      bores: require('./products-data/qd/sh-metric-bores.json'), min: '24', max: '35', gauge: '6.35', thread: 'M6 × 1', screwL: '35', set: 'M6 × 1', setL: ['12', '16'], wrench: '12 N·m (9 lb·ft)', inchScrew: '1/4 in',
      dims: { A: '11.1', B: '47.52', D: '68.26', E: '20.64', F: '14.29', L: '31.75', BC: '57.15' },
    },
  },
  SDS: {
    k: 'SDS', img: 'assets/products/qd-sds-bushings', rows: rowsOf('SDS', require('./products-data/qd/sds-bores.json')), min: '1/2', max: '2',
    tq: '5,000', tqi: '5000', nm: '565', nmi: '565', wrenchFt: '9 lb·ft', wrench: '9 lb·ft (12 N·m)',
    screw: '1/4-20 UNC', screwL: '1-3/8', set: '1/4-20 UNC', setMin: '1/2', setMax: '1',
    dims: { A: ['0.500', '12.7'], B: ['2.1875', '55.6'], D: ['3.188', '81.0'], E: ['0.875', '22.2'], F: ['0.625', '15.9'], L: ['1.375', '34.9'], BC: ['2.688', '68.3'] }, gauge: '0.250',
    metric: {
      bores: require('./products-data/qd/sds-metric-bores.json'), min: '24', max: '42', gauge: '6.35', thread: 'M6 × 1', screwL: '35', set: 'M6 × 1', setL: ['12', '20'], wrench: '12 N·m (9 lb·ft)', inchScrew: '1/4 in',
      dims: { A: '12.7', B: '55.56', D: '80.96', E: '22.23', F: '15.88', L: '34.93', BC: '68.26' },
    },
  },
  SD: {
    k: 'SD', img: 'assets/products/qd-sd-bushings', rows: rowsOf('SD', require('./products-data/qd/sd-bores.json')), min: '1/2', max: '2',
    tq: '5,000', tqi: '5000', nm: '565', nmi: '565', wrenchFt: '9 lb·ft', wrench: '9 lb·ft (12 N·m)',
    screw: '1/4-20 UNC', screwL: '1-7/8', set: '1/4-20 UNC', setMin: '1/2', setMax: '1',
    dims: { A: ['0.500', '12.7'], B: ['2.1875', '55.6'], D: ['3.188', '81.0'], E: ['1.375', '34.9'], F: ['1.125', '28.6'], L: ['1.875', '47.6'], BC: ['2.688', '68.3'] }, gauge: '0.250',
    metric: {
      bores: require('./products-data/qd/sd-metric-bores.json'), min: '24', max: '42', gauge: '6.35', thread: 'M6 × 1', screwL: '50', set: 'M6 × 1', setL: ['12', '20'], wrench: '12 N·m (9 lb·ft)', inchScrew: '1/4 in',
      dims: { A: '12.7', B: '55.56', D: '80.96', E: '34.93', F: '28.58', L: '47.63', BC: '68.26' },
    },
  },
  SK: {
    k: 'SK', img: 'assets/products/qd-sk-bushings', rows: rowsOf('SK', require('./products-data/qd/sk-bores.json')), min: '1/2', max: '2-5/8',
    tq: '7,000', tqi: '7000', nm: '791', nmi: '791', wrenchFt: '15 lb·ft', wrench: '15 lb·ft (20 N·m)',
    screw: '5/16-18 UNC', screwL: '2', set: '5/16-18 UNC', setMin: '1/2', setMax: '1-1/4',
    dims: { A: ['0.563', '14.3'], B: ['2.8125', '71.4'], D: ['3.875', '98.4'], E: ['1.250', '31.8'], F: ['0.938', '23.8'], L: ['1.813', '46.0'], BC: ['3.313', '84.1'] }, gauge: '0.313',
    metric: {
      bores: require('./products-data/qd/sk-metric-bores.json'), min: '24', max: '55', gauge: '7.94', thread: 'M8 × 1.25', screwL: '50', set: 'M8 × 1.25', setL: ['16', '25'], wrench: '20 N·m (15 lb·ft)', inchScrew: '5/16 in',
      dims: { A: '14.3', B: '71.44', D: '98.4', E: '31.75', F: '23.81', L: '46.04', BC: '84.14' },
    },
  },
  SF: {
    k: 'SF', img: 'assets/products/qd-sf-bushings', rows: rowsOf('SF', require('./products-data/qd/sf-bores.json')), min: '1/2', max: '2-15/16',
    tq: '11,000', tqi: '11 000', nm: '1,243', nmi: '1243', wrenchFt: '30 lb·ft', wrench: '30 lb·ft (41 N·m)',
    screw: '3/8-16 UNC', screwL: '2', set: '5/16-18 UNC', setMin: '3/4', setMax: '1-1/4',
    dims: { A: ['0.563', '14.3'], B: ['3.125', '79.4'], D: ['4.625', '117.5'], E: ['1.438', '36.5'], F: ['1.125', '28.6'], L: ['2.000', '50.8'], BC: ['3.875', '98.4'] }, gauge: '0.313',
    metric: {
      bores: require('./products-data/qd/sf-metric-bores.json'), min: '28', max: '60', gauge: '7.94', thread: 'M10 × 1.5', screwL: '50', set: 'M8 × 1.25', setL: ['20', '30'], wrench: '41 N·m (30 lb·ft)', inchScrew: '3/8 in',
      dims: { A: '14.3', B: '79.38', D: '117.5', E: '36.51', F: '28.57', L: '50.80', BC: '98.43' },
    },
  },
  E: {
    k: 'E', img: 'assets/products/qd-bushings', rows: rowsOf('E', require('./products-data/qd/e-bores.json')), min: '7/8', max: '3-1/2',
    tq: '20,000', tqi: '20 000', nm: '2,260', nmi: '2260', wrenchFt: '60 lb·ft', wrench: '60 lb·ft (81 N·m)',
    screw: '1/2-13 UNC', screwL: '2-3/4', set: '3/8-16 UNC', setMin: '1', setMax: '1-1/2',
    dims: { A: ['0.750', '19.1'], B: ['3.834', '97.4'], D: ['6.000', '152.4'], E: ['1.875', '47.6'], F: ['1.563', '39.7'], L: ['2.625', '66.7'], BC: ['5.000', '127.0'] }, gauge: '0.313',
    metric: {
      bores: require('./products-data/qd/e-metric-bores.json'), min: '35', max: '75', gauge: '7.94', thread: 'M12 × 1.75', screwL: '70', set: 'M10 × 1.5', setL: ['25', '35'], wrench: '81 N·m (60 lb·ft)', inchScrew: '1/2 in',
      dims: { A: '19.1', B: '97.38', D: '152.4', E: '47.63', F: '39.69', L: '66.73', BC: '127.0' },
    },
  },
  F: {
    k: 'F', img: 'assets/products/qd-f-bushings', rows: rowsOf('F', require('./products-data/qd/f-bores.json')), min: '1', max: '4',
    tq: '30,000', tqi: '30 000', nm: '3,390', nmi: '3390', wrenchFt: '75 lb·ft', wrench: '75 lb·ft (102 N·m)',
    screw: '9/16-12 UNC', screwL: '3-5/8', set: '1/2-13 UNC', setMin: '1', setMax: '1-3/4',
    dims: { A: ['0.813', '20.6'], B: ['4.4375', '112.7'], D: ['6.625', '168.3'], E: ['2.750', '69.9'], F: ['2.327', '59.1'], L: ['3.563', '90.5'], BC: ['5.625', '142.9'] }, gauge: '0.423',
    metric: {
      bores: require('./products-data/qd/f-metric-bores.json'), min: '48', max: '90', gauge: '10.74', thread: 'M16 × 2', screwL: '100', set: 'M12 × 1.75', setL: ['30', '40'], wrench: '149 N·m (110 lb·ft)', inchScrew: l5('9/16 or 5/8 in', '9/16 o 5/8 in', '9/16 ou 5/8 in', '9/16 of 5/8 in', '9/16 ou 5/8 in'),
      dims: { A: '20.6', B: '112.71', D: '168.3', E: '69.85', F: '59.11', L: '90.49', BC: '142.88' },
    },
  },
  J: {
    k: 'J', img: 'assets/products/qd-j-bushings', rows: rowsOf('J', require('./products-data/qd/j-bores.json')), min: '1-1/4', max: '4-1/2',
    tq: '45,000', tqi: '45 000', nm: '5,084', nmi: '5084', wrenchFt: '135 lb·ft', wrench: '135 lb·ft (183 N·m)',
    screw: '5/8-11 UNC', screwL: '4-1/2', set: '5/8-11 UNC', setMin: '1', setMax: '2',
    dims: { A: ['1.000', '25.4'], B: ['5.1484', '130.8'], D: ['7.250', '184.2'], E: ['3.500', '88.9'], F: ['3.077', '78.2'], L: ['4.500', '114.3'], BC: ['6.250', '158.8'] }, gauge: '0.423',
    metric: {
      bores: require('./products-data/qd/j-metric-bores.json'), min: '50', max: '100', gauge: '10.74', thread: 'M16 × 2', screwL: '120', set: 'M16 × 2', setL: ['30', '45'], wrench: '183 N·m (135 lb·ft)', inchScrew: '5/8 in',
      dims: { A: '25.4', B: '130.77', D: '184.2', E: '88.90', F: '78.16', L: '114.30', BC: '158.75' },
    },
  },
  // Type 2: four cap screws go through the hub into the threaded flange holes; two threaded holes in the hub push it off (MPTA-B6c-2020)
  M: {
    k: 'M', img: 'assets/products/qd-m-bushings', rows: rowsOf('M', require('./products-data/qd/m-bores.json')), min: '1-15/16', max: '5-1/2',
    tq: '85,000', tqi: '85 000', nm: '9,604', nmi: '9604', wrenchFt: '225 lb·ft', wrench: '225 lb·ft (305 N·m)',
    screw: '3/4-10 UNC', screwL: '6-3/4', set: '3/4-10 UNC', setMin: '1-1/2', setMax: '2-1/4',
    dims: { A: ['1.250', '31.8'], B: ['6.500', '165.1'], D: ['9.000', '228.6'], E: ['5.500', '139.7'], F: ['5.077', '129.0'], L: ['6.750', '171.5'], BC: ['7.875', '200.0'] }, gauge: '0.423',
  },
  N: {
    k: 'N', img: 'assets/products/qd-n-bushings', rows: rowsOf('N', require('./products-data/qd/n-bores.json')), min: '2-7/16', max: '6',
    tq: '150,000', tqi: '150 000', nm: '16,948', nmi: '16 948', wrenchFt: '300 lb·ft', wrench: '300 lb·ft (407 N·m)',
    screw: '7/8-9 UNC', screwL: '8', set: '7/8-9 UNC', setMin: '1-1/2', setMax: '2-1/2',
    dims: { A: ['1.500', '38.1'], B: ['7.000', '177.8'], D: ['10.000', '254.0'], E: ['6.625', '168.3'], F: ['6.202', '157.5'], L: ['8.125', '206.4'], BC: ['8.500', '215.9'] }, gauge: '0.423',
  },
  P: {
    k: 'P', img: 'assets/products/qd-p-bushings', rows: rowsOf('P', require('./products-data/qd/p-bores.json')), min: '2-15/16', max: '7',
    tq: '250,000', tqi: '250 000', nm: '28,246', nmi: '28 246', wrenchFt: '450 lb·ft', wrench: '450 lb·ft (610 N·m)',
    screw: '1-8 UNC', screwL: '9-1/2', set: '7/8-9 UNC', setMin: '1-3/4', setMax: '2-3/4',
    dims: { A: ['1.750', '44.5'], B: ['8.250', '209.6'], D: ['11.750', '298.5'], E: ['7.625', '193.7'], F: ['7.202', '182.9'], L: ['9.375', '238.1'], BC: ['10.000', '254.0'] }, gauge: '0.423',
  },
};
const MPTA = 'MPTA-B6c-2020';   // standard of both series
// Size classes of each QD type, from that standard, smallest to largest. The filter shows them all; those without a page are not clickable.
const QD_CLASSES = { 1: ['JA', 'SH', 'SDS', 'SD', 'SK', 'SF', 'E', 'F', 'J'], 2: ['M', 'N', 'P', 'W'], 3: ['S'] };

// Smallest to largest, by the large end of the taper and then the length (owner request): the order of the tiles, the menu,
// the bushing type filter and the FAQ. A new type in TYPES takes its place by itself.
const mm = (t, ref) => Number(t.dims[ref][1]);
// Grid label (owner nomenclature): QD-TYP<type>-<size> SIZE; only the word SIZE is translated
const typeNo = (k) => Object.keys(QD_CLASSES).find((n) => QD_CLASSES[n].includes(k));
const tileLabel = (k) => l5(...['SIZE', 'TAMAÑO', 'TAMANHO', 'MAAT', 'TAILLE'].map((w) => `QD-TYP${typeNo(k)}-${k} ${w}`));
// The same nomenclature in running text, table titles, menu and breadcrumb: Type 1 - Size JA
const sizeName = (k) => l5(...[['Type', 'Size'], ['Tipo', 'Tamaño'], ['Tipo', 'Tamanho'], ['Type', 'Maat'], ['Type', 'Taille']].map(([type, size]) => `${type} ${typeNo(k)} - ${size} ${k}`));
// Page header (owner nomenclature): QD Bushings | Type 1 - Size JA
const pageHeader = (product, l, k) => `${product}\u00a0| <span>${sizeName(k)[l]}</span>`;
const BY_SIZE = Object.values(TYPES).sort((a, b) => mm(a, 'B') - mm(b, 'B') || mm(a, 'L') - mm(b, 'L'));
const typeList = (and) => `${BY_SIZE.slice(0, -1).map((t) => t.k).join(', ')} ${and} ${BY_SIZE[BY_SIZE.length - 1].k}`;

const tileAlt = l5('QD shaft bushing schematic', 'Esquema de buje QD', 'Esquema de bucha QD', 'Schema van QD-klembus', 'Schéma de moyeu amovible QD');

const HUB_ROW = l5('Weld-on hub, optional', 'Cubo soldable, opcional', 'Cubo soldável, opcional', 'Lasnaaf, optioneel', 'Moyeu à souder, en option');
// Type 1: one hub serves both mountings. Type 2: hub on application, and reverse mounting needs a bushing drilled to order (sheets of 2026-12-28)
const hubText = (thread) => l5(`ASTM A36, for standard or reverse mounting, tapped ${thread}`, `ASTM A36, para montaje estándar o invertido, con rosca ${thread}`, `ASTM A36, para montagem padrão ou invertida, com rosca ${thread}`, `ASTM A36, voor standaard of omgekeerde montage, met draad ${thread}`, `ASTM A36, pour montage standard ou inversé, taraudé ${thread}`);
const HUB_ROWS_2 = [
  [HUB_ROW, l5('On application', 'A consultar', 'Sob consulta', 'Op aanvraag', 'Sur demande')],
  [l5('Reverse mounting, optional', 'Montaje invertido, opcional', 'Montagem invertida, opcional', 'Omgekeerde montage, optioneel', 'Montage inversé, en option'), l5('Bushing drilled to order', 'Buje taladrado bajo pedido', 'Bucha furada sob encomenda', 'Bus op bestelling geboord', 'Bague percée sur commande')],
];
// Material by QD type: Type 1 in ductile iron or steel, Type 2 in ductile iron only. Weights are always those of ductile iron.
const MATERIAL = {
  1: l5('Ductile iron, ASTM A536 65-45-12, or steel, AISI 1045', 'Hierro dúctil, ASTM A536 65-45-12, o acero, AISI 1045', 'Ferro dúctil, ASTM A536 65-45-12, ou aço, AISI 1045', 'Nodulair gietijzer, ASTM A536 65-45-12, of staal, AISI 1045', 'Fonte ductile, ASTM A536 65-45-12, ou acier, AISI 1045'),
  2: l5('Ductile iron, ASTM A536 65-45-12', 'Hierro dúctil, ASTM A536 65-45-12', 'Ferro dúctil, ASTM A536 65-45-12', 'Nodulair gietijzer, ASTM A536 65-45-12', 'Fonte ductile, ASTM A536 65-45-12'),
};
const IRON = {
  1: l5('ductile iron or steel', 'hierro dúctil o acero', 'ferro dúctil ou aço', 'nodulair gietijzer of staal', 'fonte ductile ou acier'),
  2: l5('ductile iron', 'hierro dúctil', 'ferro dúctil', 'nodulair gietijzer', 'fonte ductile'),
};
const WEIGHTS = {
  1: l5('Weights are for ductile iron, without hardware. Steel is about 9% heavier.', 'Pesos para hierro dúctil, sin tornillería; el acero pesa alrededor de un 9% más. Decimales con punto.', 'Pesos para ferro dúctil, sem ferragens; o aço pesa cerca de 9% a mais. Decimais com ponto.', 'Gewichten gelden voor nodulair gietijzer, zonder bevestigingsmateriaal; staal is ongeveer 9% zwaarder. Decimalen met punt.', "Poids pour la fonte ductile, sans visserie ; l'acier est environ 9 % plus lourd. Décimales avec point."),
  2: l5('Weights are calculated for ductile iron, without hardware.', 'Pesos calculados para hierro dúctil, sin tornillería; decimales con punto.', 'Pesos calculados para ferro dúctil, sem ferragens; decimais com ponto.', 'Gewichten berekend voor nodulair gietijzer, zonder bevestigingsmateriaal; decimalen met punt.', 'Poids calculés pour la fonte ductile, sans visserie ; décimales avec point.'),
};
// Type 2, how it works and removal (the last fitting step): the screws go through the hub, and the threaded holes for removal are in the hub
const HOW_2 = l5(
  'The bushing is split and has a tapered barrel that fits a matching taper in the hub. Four cap screws go through the hub into the threaded holes of the bushing flange and pull the two together, and the taper closes the bushing onto the shaft with an even grip. To remove it, two of the screws go into the threaded holes of the hub and push against the flange until the taper lets go.',
  'El buje está partido y tiene un cuerpo cónico que encaja en un cono igual en el cubo. Cuatro tornillos atraviesan el cubo, entran en los agujeros roscados de la brida del buje y juntan ambas piezas; el cono cierra el buje sobre el eje con un agarre uniforme. Para retirarlo, dos de los tornillos se colocan en los agujeros roscados del cubo y empujan contra la brida hasta soltar el cono.',
  'A bucha é bipartida e tem um corpo cônico que se encaixa em um cone igual no cubo. Quatro parafusos atravessam o cubo, entram nos furos roscados do flange da bucha e aproximam as duas peças; o cone fecha a bucha sobre o eixo com aperto uniforme. Para retirá-la, dois dos parafusos vão nos furos roscados do cubo e empurram o flange até soltar o cone.',
  'De bus is gespleten en heeft een conisch lichaam dat in een gelijke conus in de naaf past. Vier bouten gaan door de naaf in de draadgaten van de busflens en trekken beide delen samen; de conus klemt de bus gelijkmatig op de as. Voor demontage gaan twee van de bouten in de draadgaten van de naaf en drukken ze tegen de flens tot de conus loskomt.',
  "La bague est fendue et son corps conique s'ajuste dans un cône identique du moyeu. Quatre vis traversent le moyeu, se vissent dans les trous taraudés de la bride et rapprochent les deux pièces ; le cône referme la bague sur l'arbre avec un serrage uniforme. Pour la retirer, deux des vis se placent dans les trous taraudés du moyeu et poussent contre la bride jusqu'à libérer le cône.");
const REMOVE_2 = l5(
  'To remove, take out all four screws, put two of them in the threaded holes of the hub and tighten them evenly',
  'Para retirar, saque los cuatro tornillos, coloque dos de ellos en los agujeros roscados del cubo y apriételos por igual',
  'Para retirar, tire os quatro parafusos, coloque dois deles nos furos roscados do cubo e aperte-os por igual',
  'Verwijder voor demontage alle vier de bouten, zet er twee in de draadgaten van de naaf en draai ze gelijkmatig aan',
  'Pour démonter, retirez les quatre vis, placez-en deux dans les trous taraudés du moyeu et serrez-les également');
const INTER = l5('Interchangeable with', 'Intercambiable con', 'Intercambiável com', 'Uitwisselbaar met', 'Interchangeable avec');

// Text and tables of the metric series, one language (section #metric). F: the feature rows common to all types; dimNames: [ref, name]
function metricCopy(t, l, F, dimNames) {
  const S = sizeName(t.k)[l];   // Type 1 - Size JA
  const m = t.metric, inchScrew = m.inchScrew[l] || m.inchScrew, tq = l === 'en' ? `${t.nm} N·m (${t.tq} lb·in)` : `${t.nmi} N·m (${t.tqi} lb·in)`;
  const pick = (...a) => l5(...a)[l];
  // Dimensions that differ from the inch series by more than rounding
  const diff = dimNames.map(([ref]) => ref).filter((ref) => Math.abs(m.dims[ref] - t.dims[ref][1]) > 0.15);
  const refs = (and) => `${diff.slice(0, -1).join(', ')} ${and} ${diff[diff.length - 1]}`;
  const differ = diff.length > 1 ? pick(
    ` Dimensions ${refs('and')} differ from the inch series.`, ` Las dimensiones ${refs('y')} difieren de la serie en pulgadas.`, ` As dimensões ${refs('e')} diferem da série em polegadas.`,
    ` De maten ${refs('en')} wijken af van de inch-serie.`, ` Les cotes ${refs('et')} diffèrent de la série en pouces.`) : '';
  const note = pick(
    `Key is width × height; keyway is width × depth from the bore. Keys are not included. ${WEIGHTS[1].en} Torque capacity is for the bushing in its hub, with a clean dry taper and bolts at ${m.wrench}, before any drive service factor. Other bores on application.`,
    `Chaveta: ancho × altura; chavetero: ancho × profundidad desde el agujero. Las chavetas no están incluidas. ${WEIGHTS[1].es} La capacidad de par es la del buje en su cubo, con cono limpio y seco y tornillos a ${m.wrench}, antes de aplicar el factor de servicio. Otros agujeros a consultar.`,
    `Chaveta: largura × altura; rasgo: largura × profundidade a partir do furo. As chavetas não estão incluídas. ${WEIGHTS[1].pt} A capacidade de torque é a da bucha no cubo, com cone limpo e seco e parafusos a ${m.wrench}, antes do fator de serviço. Outros furos sob consulta.`,
    `Spie: breedte × hoogte; spiebaan: breedte × diepte vanaf de boring. Spieën zijn niet inbegrepen. ${WEIGHTS[1].nl} De koppelcapaciteit geldt voor de bus in de naaf, met een schone, droge conus en bouten op ${m.wrench}, vóór toepassing van een bedrijfsfactor. Andere boringen op aanvraag.`,
    `Clavette : largeur × hauteur ; rainure : largeur × profondeur depuis l'alésage. Les clavettes ne sont pas incluses. ${WEIGHTS[1].fr} La capacité de couple est celle de la bague dans son moyeu, cône propre et sec et vis à ${m.wrench}, avant tout facteur de service. Autres alésages sur demande.`);
  return {
    h: pick(`Metric series, ${m.min} to ${m.max} mm bore`, `Serie métrica, agujeros de ${m.min} a ${m.max} mm`, `Série métrica, furos de ${m.min} a ${m.max} mm`, `Metrische serie, boring ${m.min} tot ${m.max} mm`, `Série métrique, alésages de ${m.min} à ${m.max} mm`),
    text: pick(
      `The ${S} bushing is also made in ${m.bores.length} metric bores, with metric keyways and screws. The letters are those of the drawing above.${differ}`,
      `El buje ${S} se fabrica también en ${m.bores.length} agujeros métricos, con chaveteros y tornillos métricos. Las letras son las del plano anterior.${differ}`,
      `A bucha ${S} também é fabricada em ${m.bores.length} furos métricos, com rasgos e parafusos métricos. As letras são as do desenho acima.${differ}`,
      `De klembus ${S} is er ook in ${m.bores.length} metrische boringen, met metrische spiebanen en bouten. De letters zijn die van de tekening hierboven.${differ}`,
      `La bague ${S} existe aussi en ${m.bores.length} alésages métriques, avec rainures et vis métriques. Les lettres sont celles du plan ci-dessus.${differ}`),
    warning: pick(
      `The threaded holes are ${m.thread.split(' ')[0]}. Do not fit ${inchScrew} screws in them.`,
      `Los agujeros roscados son ${m.thread.split(' ')[0]}. No coloque en ellos tornillos de ${inchScrew}.`,
      `Os furos roscados são ${m.thread.split(' ')[0]}. Não coloque neles parafusos de ${inchScrew}.`,
      `De draadgaten zijn ${m.thread.split(' ')[0]}. Draai er geen bouten van ${inchScrew} in.`,
      `Les trous taraudés sont en ${m.thread.split(' ')[0]}. N'y montez pas de vis de ${inchScrew}.`),
    features: [
      [F[0][0][l], pick(`QD ${S}, metric, split taper with flange`, `QD ${S}, métrico, cono partido con brida`, `QD ${S}, métrico, cone bipartido com flange`, `QD ${S}, metrisch, gespleten conus met flens`, `QD ${S}, métrique, cône fendu avec bride`)],
      [F[1][0][l], F[1][1][l]], [F[2][0][l], F[2][1][l]],
      [F[3][0][l], pick(`${tq}, all bores`, `${tq}, todos los agujeros`, `${tq}, todos os furos`, `${tq}, alle boringen`, `${tq}, tous les alésages`)],
      [F[4][0][l], pick('1:16 on diameter (1°47\'24" ±2\' per side)', '1:16 en el diámetro (1°47\'24" ±2\' por lado)', '1:16 no diâmetro (1°47\'24" ±2\' por lado)', '1:16 op de diameter (1°47\'24" ±2\' per zijde)', '1:16 sur le diamètre (1°47\'24" ±2\' par côté)')],
      [INTER[l], pick(`Any QD ${t.k} metric bushing or hub to ${MPTA}`, `Cualquier buje o cubo QD ${t.k} métrico según ${MPTA}`, `Qualquer bucha ou cubo QD ${t.k} métrico conforme ${MPTA}`, `Elke metrische QD ${t.k}-bus of -naaf volgens ${MPTA}`, `Toute bague ou tout moyeu QD ${t.k} métrique selon ${MPTA}`)],
      [F[6][0][l], pick(`3 clearance + 3 tapped ${m.thread} (jacking off)`, `3 pasantes + 3 roscados ${m.thread} (extracción)`, `3 passantes + 3 roscados ${m.thread} (extração)`, `3 doorlopend + 3 met draad ${m.thread} (afdrukken)`, `3 lisses + 3 taraudés ${m.thread} (extraction)`)],
      [F[7][0][l], pick(
        `3 cap screws ${m.thread} × ${m.screwL} mm, Class 8.8, fully threaded; 3 helical spring lock washers ${m.thread.split(' ')[0]}; set screw ${m.set} × ${m.setL[0]} to ${m.setL[1]} mm, over the key`,
        `3 tornillos ${m.thread} × ${m.screwL} mm, clase 8.8, rosca completa; 3 arandelas de presión helicoidales ${m.thread.split(' ')[0]}; prisionero ${m.set} × ${m.setL[0]} a ${m.setL[1]} mm, sobre la chaveta`,
        `3 parafusos ${m.thread} × ${m.screwL} mm, classe 8.8, rosca total; 3 arruelas de pressão helicoidais ${m.thread.split(' ')[0]}; parafuso de fixação ${m.set} × ${m.setL[0]} a ${m.setL[1]} mm, sobre a chaveta`,
        `3 bouten ${m.thread} × ${m.screwL} mm, klasse 8.8, volledig van draad voorzien; 3 veerringen ${m.thread.split(' ')[0]}; stelschroef ${m.set} × ${m.setL[0]} tot ${m.setL[1]} mm, boven de spie`,
        `3 vis ${m.thread} × ${m.screwL} mm, classe 8.8, entièrement filetées ; 3 rondelles ressort hélicoïdales ${m.thread.split(' ')[0]} ; vis de pression ${m.set} × ${m.setL[0]} à ${m.setL[1]} mm, sur la clavette`)],
      [HUB_ROW[l], hubText(m.thread)[l]],
    ],
    dimsH: pick('Metric dimensions', 'Dimensiones métricas', 'Dimensões métricas', 'Metrische afmetingen', 'Cotes métriques'),
    dims: dimNames.map(([ref, name]) => [ref, ref === 'B' ? pick(`Taper diameter, ${m.gauge} mm from flange`, `Diámetro del cono, a ${m.gauge} mm de la brida`, `Diâmetro do cone, a ${m.gauge} mm do flange`, `Conusdiameter, op ${m.gauge} mm van de flens`, `Diamètre du cône, à ${m.gauge} mm de la bride`) : name[l], m.dims[ref]]),
    boresH: pick(`${m.bores.length} metric bores, keys and weights`, `${m.bores.length} agujeros métricos, chavetas y pesos`, `${m.bores.length} furos métricos, chavetas e pesos`, `${m.bores.length} metrische boringen, spieën en gewichten`, `${m.bores.length} alésages métriques, clavettes et poids`),
    boreCols: [`${QD_UI.col_bore[l]} (mm)`, pick('Key (mm)', 'Chaveta (mm)', 'Chaveta (mm)', 'Spie (mm)', 'Clavette (mm)'), pick('Keyway (mm)', 'Chavetero (mm)', 'Rasgo (mm)', 'Spiebaan (mm)', 'Rainure (mm)'), `${QD_UI.col_kg[l]} (kg)`, `${QD_UI.col_lb[l]} (lb)`],
    bores: m.bores,
    note,
    button: SHEET_LABELS.metric[l],
  };
}
const SHEET_LABELS = {
  inch: l5('Inch data sheet', 'Ficha técnica, pulgadas', 'Ficha técnica, polegadas', 'Datasheet inch-maten', 'Fiche technique, pouces'),
  metric: l5('Metric data sheet', 'Ficha técnica, métrica', 'Ficha técnica, métrica', 'Datasheet metrisch', 'Fiche technique, métrique'),
};

// Page text and tables of one QD type (t: an entry of TYPES)
function content(t) {
  const two = typeNo(t.k) === '2', bolts = two ? 4 : 3;
  const iron = IRON[typeNo(t.k)], weights = WEIGHTS[typeNo(t.k)];
  const plain = t.rows.filter((row) => row.keywidth === '—').map((row) => row.bore);   // bores without keyway
  const k0 = plain.length > 0, many = plain.length > 1;
  const K = (and) => (many ? `${plain.slice(0, -1).join(', ')} ${and} ` : '') + plain[plain.length - 1];
  // Bore count and range of the main series
  const N = { n: t.rows.length, min: t.min, max: t.max, u: 'in' };
  const S = sizeName(t.k);   // Type 1 - Size JA
  const typeName = l5(...Object.values(S).map((name) => `QD ${name}`));
  // Keyless bore: note under the bore table, torque note, and the "all bores" wording
  const noKey = !k0 ? l5('', '', '', '', '') : many ? l5(` The ${K('and')} in bores have no keyway, key or set screw.`, ` Los agujeros de ${K('y')} in no llevan chavetero, chaveta ni prisionero.`, ` Os furos de ${K('e')} in não têm rasgo, chaveta nem parafuso de fixação.`, ` De boringen van ${K('en')} in hebben geen spiebaan, spie of stelschroef.`, ` Les alésages de ${K('et')} in n'ont ni rainure, ni clavette, ni vis de pression.`)
    : l5(` The ${K()} in bore has no keyway, key or set screw.`, ` El agujero de ${K()} in no lleva chavetero, chaveta ni prisionero.`, ` O furo de ${K()} in não tem rasgo, chaveta nem parafuso de fixação.`, ` De boring van ${K()} in heeft geen spiebaan, spie of stelschroef.`, ` L'alésage de ${K()} in n'a ni rainure, ni clavette, ni vis de pression.`);
  const noKeyTq = !k0 ? l5('', '', '', '', '') : many ? l5(` The torque capacity of the ${K('and')} in bores, which have no key, is on application.`, ` La capacidad de par de los agujeros de ${K('y')} in, sin chaveta, es a consultar.`, ` A capacidade de torque dos furos de ${K('e')} in, sem chaveta, é sob consulta.`, ` De koppelcapaciteit van de boringen van ${K('en')} in, zonder spie, is op aanvraag.`, ` La capacité de couple des alésages de ${K('et')} in, sans clavette, est sur demande.`)
    : l5(` The torque capacity of the ${K()} in bore, which has no key, is on application.`, ` La capacidad de par del agujero de ${K()} in, sin chaveta, es a consultar.`, ` A capacidade de torque do furo de ${K()} in, sem chaveta, é sob consulta.`, ` De koppelcapaciteit van de boring van ${K()} in, zonder spie, is op aanvraag.`, ` La capacité de couple de l'alésage de ${K()} in, sans clavette, est sur demande.`);
  const allBores = k0 ? l5('all keyed bores', 'todos los agujeros con chavetero', 'todos os furos com rasgo', 'alle boringen met spiebaan', 'tous les alésages rainurés') : l5('all bores', 'todos los agujeros', 'todos os furos', 'alle boringen', 'tous les alésages');
  // Data sheet dimensions: [ref, name per language]; the figures are in t.dims
  const DIMS = [
    ['A', l5('Flange thickness', 'Espesor de la brida', 'Espessura do flange', 'Flensdikte', 'Épaisseur de la bride')],
    ['B', l5(`Taper diameter, ${t.gauge} in from flange`, `Diámetro del cono, a ${t.gauge} in de la brida`, `Diâmetro do cone, a ${t.gauge} in do flange`, `Conusdiameter, op ${t.gauge} in van de flens`, `Diamètre du cône, à ${t.gauge} in de la bride`)],
    ['D', l5('Flange diameter', 'Diámetro de la brida', 'Diâmetro do flange', 'Flensdiameter', 'Diamètre de la bride')],
    ['E', l5('Length behind flange', 'Longitud detrás de la brida', 'Comprimento atrás do flange', 'Lengte achter de flens', 'Longueur derrière la bride')],
    ['F', l5('Taper length', 'Longitud del cono', 'Comprimento do cone', 'Conuslengte', 'Longueur du cône')],
    ['L', l5('Overall length', 'Longitud total', 'Comprimento total', 'Totale lengte', 'Longueur totale')],
    ['BC', l5('Bolt circle', 'Círculo de pernos', 'Círculo de furos', 'Steekcirkel', 'Cercle de perçage')],
  ];
  const FEATURES = [
    [l5('Type', 'Tipo', 'Tipo', 'Type', 'Type'), l5(`${typeName.en}, split taper with flange`, `${typeName.es}, cono partido con brida`, `${typeName.pt}, cone bipartido com flange`, `${typeName.nl}, gespleten conus met flens`, `${typeName.fr}, cône fendu avec bride`)],
    [l5('Material', 'Material', 'Material', 'Materiaal', 'Matériau'), MATERIAL[typeNo(t.k)]],
    [l5('Finish', 'Acabado', 'Acabamento', 'Afwerking', 'Finition'), l5('Black oxide', 'Óxido negro', 'Óxido negro', 'Zwart geoxideerd', 'Oxyde noir')],
    [l5('Torque capacity', 'Capacidad de par', 'Capacidade de torque', 'Koppelcapaciteit', 'Capacité de couple'), l5(`${t.tq} lb·in (${t.nm} N·m), ${allBores.en} ‡`, `${t.tqi} lb·in (${t.nmi} N·m), ${allBores.es} ‡`, `${t.tqi} lb·in (${t.nmi} N·m), ${allBores.pt} ‡`, `${t.tqi} lb·in (${t.nmi} N·m), ${allBores.nl} ‡`, `${t.tqi} lb·in (${t.nmi} N·m), ${allBores.fr} ‡`)],
    [l5('Taper', 'Conicidad', 'Conicidade', 'Coniciteit', 'Conicité'), l5('3/4 in per ft on diameter (1°47\'24" ±2\' per side)', '3/4 in por pie en el diámetro (1°47\'24" ±2\' por lado)', '3/4 in por pé no diâmetro (1°47\'24" ±2\' por lado)', '3/4 in per voet op de diameter (1°47\'24" ±2\' per zijde)', '3/4 in par pied sur le diamètre (1°47\'24" ±2\' par côté)')],
    [INTER, l5(`Any QD ${t.k} bushing or hub to ${MPTA}`, `Cualquier buje o cubo QD ${t.k} según ${MPTA}`, `Qualquer bucha ou cubo QD ${t.k} conforme ${MPTA}`, `Elke QD ${t.k}-bus of -naaf volgens ${MPTA}`, `Toute bague ou tout moyeu QD ${t.k} selon ${MPTA}`)],
    [l5('Flange holes', 'Agujeros de la brida', 'Furos do flange', 'Flensgaten', 'Trous de la bride'), two ? l5(`4 tapped ${t.screw}, for the cap screws`, `4 roscados ${t.screw}, para los tornillos`, `4 roscados ${t.screw}, para os parafusos`, `4 met draad ${t.screw}, voor de bouten`, `4 taraudés ${t.screw}, pour les vis`)
      : l5(`3 clearance + 3 tapped ${t.screw} (jacking off)`, `3 pasantes + 3 roscados ${t.screw} (extracción)`, `3 passantes + 3 roscados ${t.screw} (extração)`, `3 doorlopend + 3 met draad ${t.screw} (afdrukken)`, `3 lisses + 3 taraudés ${t.screw} (extraction)`)],
    [l5('Hardware included', 'Tornillería incluida', 'Ferragens incluídas', 'Meegeleverd', 'Visserie fournie'), l5(
      `${bolts} cap screws ${t.screw} × ${t.screwL} in, Grade 5${two ? '' : ', fully threaded'}; ${bolts} helical spring lock washers; set screw ${t.set} × ${t.setMin} to ${t.setMax} in, over the key; key for shallow keyways †`,
      `${bolts} tornillos ${t.screw} × ${t.screwL} in, grado 5${two ? '' : ', rosca completa'}; ${bolts} arandelas de presión helicoidales; prisionero ${t.set} × ${t.setMin} a ${t.setMax} in, sobre la chaveta; chaveta para chaveteros poco profundos †`,
      `${bolts} parafusos ${t.screw} × ${t.screwL} in, grau 5${two ? '' : ', rosca total'}; ${bolts} arruelas de pressão helicoidais; parafuso de fixação ${t.set} × ${t.setMin} a ${t.setMax} in, sobre a chaveta; chaveta para rasgos rasos †`,
      `${bolts} bouten ${t.screw} × ${t.screwL} in, Grade 5${two ? '' : ', volledig van draad voorzien'}; ${bolts} veerringen; stelschroef ${t.set} × ${t.setMin} tot ${t.setMax} in, boven de spie; spie voor ondiepe spiebanen †`,
      `${bolts} vis ${t.screw} × ${t.screwL} in, grade 5${two ? '' : ', entièrement filetées'} ; ${bolts} rondelles ressort hélicoïdales ; vis de pression ${t.set} × ${t.setMin} à ${t.setMax} in, sur la clavette ; clavette pour rainures peu profondes †`)],
    ...(two ? HUB_ROWS_2 : [[HUB_ROW, hubText(t.screw)]]),
  ];
  const dims = (l) => DIMS.map(([ref, name]) => [ref, name[l], t.dims[ref][0]]);
  const features = (l) => FEATURES.map(([k, v]) => [k[l], v[l]]);

  // Matching weld-on hub, Type 1 (combined hub sheet, ASTM A36). The large bore is given at the bushing side.
  const h = HUBS[t.k];
  const HUB_DIMS = h && [
    ['D', l5('Outside diameter', 'Diámetro exterior', 'Diâmetro externo', 'Buitendiameter', 'Diamètre extérieur'), h.D],
    ['P', l5('Pilot diameter', 'Diámetro de centrado', 'Diâmetro de centragem', 'Centreerdiameter', 'Diamètre de centrage'), h.P],
    ['—', l5('End disc hole', 'Agujero del disco lateral', 'Furo do disco lateral', 'Gat in de eindschijf', 'Trou du flasque'), h.disc],
    ['B', l5('Large bore', 'Agujero, extremo mayor', 'Furo, extremidade maior', 'Boring, grootste diameter', 'Alésage, grand diamètre'), h.B],
    ['W', l5('Width', 'Ancho', 'Largura', 'Breedte', 'Largeur'), h.W],
    ['S', l5('Shoulder', 'Resalte', 'Ressalto', 'Schouder', 'Épaulement'), h.S],
    ['BC', DIMS[6][1], h.BC],
  ];
  const hubDims = (l) => HUB_DIMS.map(([ref, name, inch]) => [ref, name[l], inch]);
  const HUB_FEATURES = h && [
    [FEATURES[1][0], l5('Steel, ASTM A36', 'Acero, ASTM A36', 'Aço, ASTM A36', 'Staal, ASTM A36', 'Acier, ASTM A36')],
    [FEATURES[2][0], l5('Oiled', 'Aceitado', 'Oleado', 'Geolied', 'Huilé')],
    [FEATURES[4][0], FEATURES[4][1]],
    [l5('Holes', 'Agujeros', 'Furos', 'Gaten', 'Trous'), l5(
      `3 tapped ${h.tap} + 3 clearance ${h.clear} in, 45° from the tapped holes`,
      `3 roscados ${h.tap} + 3 pasantes de ${h.clear} in, a 45° de los roscados`,
      `3 roscados ${h.tap} + 3 passantes de ${h.clear} in, a 45° dos roscados`,
      `3 met draad ${h.tap} + 3 doorlopend ${h.clear} in, op 45° van de draadgaten`,
      `3 taraudés ${h.tap} + 3 lisses de ${h.clear} in, à 45° des trous taraudés`)],
    [l5('Cap screws', 'Tornillos', 'Parafusos', 'Bouten', 'Vis'), l5(
      `${h.screw}, Grade 5, supplied with the bushing, tightened to ${t.wrench}`,
      `${h.screw}, grado 5, incluidos con el buje, apretados a ${t.wrench}`,
      `${h.screw}, grau 5, fornecidos com a bucha, apertados a ${t.wrench}`,
      `${h.screw}, Grade 5, meegeleverd met de bus, aangedraaid tot ${t.wrench}`,
      `${h.screw}, grade 5, fournies avec la bague, serrées à ${t.wrench}`)],
    [l5('Flange gap before tightening', 'Separación de la brida antes de apretar', 'Folga do flange antes do aperto', 'Flensspleet vóór het aandraaien', 'Jeu de bride avant serrage'), l5(...['to', 'a', 'a', 'tot', 'à'].map((w) => `${h.gap[0]} ${w} ${h.gap[1]} in`))],
    [QD_UI.col_kg, l5(...Array(5).fill(`${h.lb} lb (${h.kg} kg)`))],
    [l5('Standard mounting', 'Montaje estándar', 'Montagem padrão', 'Standaardmontage', 'Montage standard'), l5('Screws through the hub, into the bushing flange', 'Tornillos a través del cubo, en la brida del buje', 'Parafusos através do cubo, no flange da bucha', 'Bouten door de naaf, in de busflens', 'Vis à travers le moyeu, dans la bride de la bague')],
    [l5('Reverse mounting', 'Montaje invertido', 'Montagem invertida', 'Omgekeerde montage', 'Montage inversé'), l5('Screws through the flange, into the hub (pulleys)', 'Tornillos a través de la brida, en el cubo (poleas)', 'Parafusos através do flange, no cubo (tambores)', 'Bouten door de flens, in de naaf (trommels)', 'Vis à travers la bride, dans le moyeu (tambours)')],
    [l5('Removal', 'Desmontaje', 'Desmontagem', 'Demontage', 'Démontage'), l5('Screws in the free tapped holes push the parts apart', 'Los tornillos en los agujeros roscados libres separan las piezas', 'Os parafusos nos furos roscados livres separam as peças', 'Bouten in de vrije draadgaten drukken de delen uit elkaar', 'Les vis placées dans les trous taraudés libres écartent les pièces')],
    [l5('Welding service', 'Servicio de soldadura', 'Serviço de soldagem', 'Lasservice', 'Service de soudage'), l5('Send us your pulley: hub welded in, taper finished true', 'Envíenos su polea: soldamos el cubo y terminamos el cono centrado', 'Envie seu tambor: soldamos o cubo e acabamos o cone centrado', 'Stuur ons uw trommel: wij lassen de naaf in en werken de conus zuiver af', 'Envoyez-nous votre tambour : moyeu soudé, cône fini bien centré')],
    [l5('Rough taper, optional', 'Cono en bruto, opcional', 'Cone em bruto, opcional', 'Voorbewerkte conus, optioneel', 'Cône ébauché, en option'), l5('0.060 in under size, to finish after welding', '0.060 in por debajo de la medida, para terminar después de soldar', '0.060 in abaixo da medida, para acabar depois de soldar', '0.060 in onder de maat, na het lassen af te werken', '0.060 in sous la cote, à finir après soudage')],
    [l5('Metric threads, optional', 'Roscas métricas, opcionales', 'Roscas métricas, opcionais', 'Metrische draad, optioneel', 'Filetages métriques, en option'), l5('For metric bushings in reverse mounting', 'Para bujes métricos en montaje invertido', 'Para buchas métricas em montagem invertida', 'Voor metrische bussen in omgekeerde montage', 'Pour bagues métriques en montage inversé')],
  ];
  const hubFeatures = (l) => HUB_FEATURES.map(([k, v]) => [k[l], v[l]]);
  const hubAlt = l5(
    'Drawing of the weld-on hub for QD Type 1 bushings: view on the bushing side with three tapped and three clearance holes, and section, with dimension letters P, B, D, S, W and BC',
    'Plano del cubo soldable para bujes QD Tipo 1: vista del lado del buje con tres agujeros roscados y tres pasantes, y sección, con las cotas P, B, D, S, W y BC',
    'Desenho do cubo soldável para buchas QD Tipo 1: vista do lado da bucha com três furos roscados e três passantes, e corte, com as cotas P, B, D, S, W e BC',
    'Tekening van de lasnaaf voor QD-klembussen Type 1: aanzicht op de buszijde met drie draadgaten en drie doorlopende gaten, en doorsnede, met maatletters P, B, D, S, W en BC',
    'Plan du moyeu à souder pour bagues QD Type 1 : vue côté bague avec trois trous taraudés et trois trous lisses, et coupe, avec les cotes P, B, D, S, W et BC');

  const renderAlt = l5(
    `Q2M QD ${S.en} bushing with keyway, saw cut, set screw hole and ${two ? 'four threaded' : 'six'} flange holes`,
    `Buje QD ${S.es} de Q2M con chavetero, corte, agujero para prisionero y ${two ? 'cuatro agujeros roscados' : 'seis agujeros'} en la brida`,
    `Bucha QD ${S.pt} da Q2M com rasgo de chaveta, corte, furo para parafuso de fixação e ${two ? 'quatro furos roscados' : 'seis furos'} no flange`,
    `Q2M QD-klembus ${S.nl} met spiebaan, zaagsnede, gat voor stelschroef en ${two ? 'vier flensgaten met draad' : 'zes flensgaten'}`,
    `Moyeu amovible QD ${S.fr} Q2M avec rainure de clavette, fente, trou de vis de pression et ${two ? 'quatre trous taraudés' : 'six trous'} de bride`);
  const drawingAlt = l5(
    `Drawing of the QD ${S.en} bushing: view on ${VIEW.en} and section through the bolt holes, with dimension letters A, B, D, E, F, L and BC`,
    `Plano del buje QD ${S.es}: vista de ${VIEW.es} y sección por los agujeros, con las cotas A, B, D, E, F, L y BC`,
    `Desenho da bucha QD ${S.pt}: vista ${VIEW.pt} e corte pelos furos, com as cotas A, B, D, E, F, L e BC`,
    `Tekening van de QD-klembus ${S.nl}: aanzicht op ${VIEW.nl} en doorsnede door de boutgaten, met maatletters A, B, D, E, F, L en BC`,
    `Plan du moyeu amovible QD ${S.fr} : vue de ${VIEW.fr} et coupe par les trous, avec les cotes A, B, D, E, F, L et BC`);

  const mt = t.metric;
  const description = l5(
    `Q2M QD ${S.en} bushings: ${t.rows.length} inch bores, ${t.min} to ${t.max} in${mt ? ` and ${mt.bores.length} metric, ${mt.min} to ${mt.max} mm` : ''}, ${iron.en}, ${t.tq} lb·in. Made in Trinidad.`,
    `Bujes QD ${S.es} de Q2M: ${t.rows.length} agujeros de ${t.min} a ${t.max} in${mt ? ` y ${mt.bores.length} métricos de ${mt.min} a ${mt.max} mm` : ''}, ${iron.es}, ${t.tqi} lb·in. Hechos en Trinidad.`,
    `Buchas QD ${S.pt} da Q2M: ${t.rows.length} furos de ${t.min} a ${t.max} in${mt ? ` e ${mt.bores.length} métricos de ${mt.min} a ${mt.max} mm` : ''}, ${iron.pt}, ${t.tqi} lb·in. Feitas em Trinidad.`,
    `Q2M QD-klembussen ${S.nl}: ${t.rows.length} boringen van ${t.min} tot ${t.max} in${mt ? ` en ${mt.bores.length} metrische van ${mt.min} tot ${mt.max} mm` : ''}, ${iron.nl}, ${t.tqi} lb·in.`,
    `Moyeux amovibles QD ${S.fr} Q2M : ${t.rows.length} alésages de ${t.min} à ${t.max} in${mt ? ` et ${mt.bores.length} métriques de ${mt.min} à ${mt.max} mm` : ''}, ${iron.fr}, ${t.tqi} lb·in.`);
  const more = (l) => (!mt ? '' : l5(` and ${mt.bores.length} metric`, ` y ${mt.bores.length} métricos`, ` e ${mt.bores.length} métricos`, ` en ${mt.bores.length} metrisch`, ` et ${mt.bores.length} métriques`)[l]);

  const LINK = '/services/fabrication-and-machining.html';
  // The fitting steps serve both series: name them where the metric screws take another torque (size F)
  const swap = mt && mt.wrench.replace(/^(.*) \((.*)\)$/, '$2 ($1)');   // 81 N·m (60 lb·ft) in the order of the inch series
  const tighten = !mt || swap === t.wrench ? l5(...Array(5).fill(t.wrench)) : l5(
    `${t.wrench} for the inch series or ${mt.wrench} for the metric series`, `${t.wrench} en la serie en pulgadas o ${mt.wrench} en la serie métrica`,
    `${t.wrench} na série em polegadas ou ${mt.wrench} na série métrica`, `${t.wrench} voor de inch-serie of ${mt.wrench} voor de metrische serie`,
    `${t.wrench} pour la série en pouces ou ${mt.wrench} pour la série métrique`);
  const torque = l5(`${t.tq} lb·in (${t.nm} N·m)`, ...Array(4).fill(`${t.tqi} lb·in (${t.nmi} N·m)`));
  const copy = {
    en: {
      title: `QD Bushings, ${S.en} — Trinidad | Q2 Machines`,
      description: description.en,
      h1Html: pageHeader('QD Bushings', 'en', t.k),
      lead: `Split taper bushings that lock a hub to a shaft and come off again without damage. Q2 Machines makes them in its own workshop, in ${iron.en}, to the standard QD ${S.en}, for pulleys, sheaves, sprockets, couplings and any other hub bored for a QD bushing.`,
      facts: [[`${S.en}`, "standard QD size"], [`${N.n} bores`, `${N.min} to ${N.max} ${N.u}${more('en')}`], [`${t.tq} lb·in`, "bushing torque capacity"], ["3/4 in per ft", "taper on diameter"], [`${bolts} bolts`, two ? "to fit, 2 to remove" : "to fit or remove"]],
      heroCaption: "Letters refer to the dimensions table.",
      specH: `${N.n} bores, keyways and weights`,
      specNote: "Keyway width is the key width; depth is the keyseat depth in the bushing. † Shallow keyway: rectangular key supplied, for a standard depth shaft keyseat. Keys for standard keyways are not included. " + weights.en + " Other bores on application." + noKey.en,
      geomH: "Dimensions",
      geomNote: `Dimensions are for selection. Confirm the mating hub, shaft and key sizes before ordering. ‡ Torque capacity is for the bushing in its hub, with a clean dry taper and bolts at ${t.wrenchFt}, before any drive service factor.${noKeyTq.en}`,
      geomCols: ["Ref", "Dimension", "in"],
      geom: dims('en'),
      geomExtraCols: ["Feature", "Specification"],
      geomExtra: features('en'),
      hub: h && { h: "Matching weld-on hub", text: `A weld-on hub for ${S.en} bushings, for conveyor pulleys and other fabricated parts. One hub serves standard and reverse mounting, with three tapped and three clearance holes. The pilot locates in the end disc, and the taper matches the bushing.`, caption: "Letters refer to the hub table.", button: "Hub data sheet", rows: hubDims('en'), features: hubFeatures('en'), note: "The flange gap is with the bushing seated by hand and the screws out. It must not close when the screws are tightened. The torque capacity of the bushing does not cover the weld: size the weld and the end disc for the pulley. Fit the hub in the end disc with the shoulder to the outside and square to the pulley axis, and keep weld off the taper and holes. Welding can distort the taper: afterwards, chase the threads and check the taper fit and flange gap with the bushing. Dimensions are for selection. To order, give the hub size, bushing bore and any options." },
      howH: 'How a QD bushing works',
      how: two ? HOW_2.en : 'The bushing is split and has a tapered barrel that fits a matching taper in the hub. Three cap screws pull the two together, and the taper closes the bushing onto the shaft with an even grip. To remove it, the same screws go into the threaded holes and push the hub off the taper.',
      buildH: 'Fitting and removal',
      build: ['Clean the shaft, bore and both tapers. Leave them dry: do not use oil or anti-seize', 'Fit the key and slide the bushing and hub into position', `Tighten the screws evenly, a little at a time in turn, to ${tighten.en}`, 'Leave the gap between flange and hub open: a closed gap means the taper is not gripping', two ? REMOVE_2.en : 'To remove, move the screws to the threaded holes and tighten them evenly'],
      buildNote: 'Isolate and lock out the drive before fitting or removing a bushing.',
      appH: 'Applications',
      apps: ['Conveyor head, tail and bend pulleys', 'V-belt sheaves and timing pulleys', 'Roller chain sprockets', 'Couplings, fans and mixers', `Any other hub bored for a QD ${t.k} bushing`],
      supportH: 'Support from Q2 Machines',
      supportHtml: `We machine the bushings in our own workshop, and we can also make or repair the shaft and hub they go with. See our <a href="${LINK}">fabrication and machining service</a>.`,
      faqH: 'Frequently asked questions',
      faq: [
        ['Will these fit my existing QD hub?', `Yes, if the hub is bored for QD size ${t.k}. Ours is the standard type and is interchangeable with it.`],
        ['Do you make other QD sizes?', `Yes. Sizes ${typeList('and')} are listed under Bushings & Hubs. Contact us if you need another size.`],
        ['What torque can it carry?', `The bushing carries ${torque.en} in its hub, before any drive service factor.${noKeyTq.en} Send us the shaft size, power and speed and we will check it.`],
        ['How do I order?', `Send us the bore, key size${two ? '' : ', material'} and any options, such as the hub, or a photo and measurements of the old bushing.`],
      ],
    },
    es: {
      title: `Bujes QD, ${S.es} — Trinidad | Q2 Machines`,
      description: description.es,
      h1Html: pageHeader('Bujes QD', 'es', t.k),
      lead: `Bujes cónicos partidos que fijan un cubo a un eje y se retiran sin dañarlo. Q2 Machines los fabrica en su propio taller, en ${iron.es}, en versión QD estándar ${S.es}, para poleas, piñones, acoples y cualquier otro cubo mecanizado para buje QD.`,
      facts: [[`${S.es}`, "tamaño QD estándar"], [`${N.n} agujeros`, `de ${N.min} a ${N.max} ${N.u}${more('es')}`], [`${t.tqi} lb·in`, "par del buje"], ["3/4 in por pie", "conicidad en el diámetro"], [`${bolts} tornillos`, two ? "para montar, 2 para retirar" : "para montar o retirar"]],
      heroCaption: "Las letras corresponden a la tabla de dimensiones.",
      specH: `${N.n} agujeros, chaveteros y pesos`,
      specNote: "Ancho del chavetero: ancho de la chaveta; profundidad: la del chavetero en el buje. † Chavetero poco profundo: se incluye chaveta rectangular, para un chavetero de profundidad estándar en el eje. Las chavetas para chaveteros estándar no están incluidas. " + weights.es + " Otros agujeros a consultar." + noKey.es,
      geomH: "Dimensiones",
      geomNote: `Dimensiones para selección. Confirme las medidas del cubo, el eje y la chaveta antes de pedir. Decimales con punto. ‡ La capacidad de par es la del buje en su cubo, con cono limpio y seco y tornillos a ${t.wrenchFt}, antes de aplicar el factor de servicio.${noKeyTq.es}`,
      geomCols: ["Ref.", "Dimensión", "in"],
      geom: dims('es'),
      geomExtraCols: ["Característica", "Especificación"],
      geomExtra: features('es'),
      hub: h && { h: "Cubo soldable a juego", text: `Un cubo soldable para bujes ${S.es}, para poleas de transportadores y otras piezas fabricadas. El mismo cubo sirve para montaje estándar e invertido, con tres agujeros roscados y tres pasantes. El diámetro de centrado entra en el disco lateral, y el cono coincide con el del buje.`, caption: "Las letras corresponden a la tabla del cubo.", button: "Ficha técnica del cubo", rows: hubDims('es'), features: hubFeatures('es'), note: "La separación de la brida se mide con el buje asentado a mano y sin tornillos. No debe cerrarse al apretar los tornillos. La capacidad de par del buje no cubre la soldadura: dimensione la soldadura y el disco lateral según la polea. Coloque el cubo en el disco lateral con el resalte hacia fuera y a escuadra con el eje de la polea, y mantenga la soldadura lejos del cono y los agujeros. La soldadura puede deformar el cono: después, repase las roscas y compruebe con el buje el ajuste del cono y la separación de la brida. Dimensiones para selección. Para pedir, indique el tamaño del cubo, el agujero del buje y las opciones." },
      howH: 'Cómo funciona un buje QD',
      how: two ? HOW_2.es : 'El buje está partido y tiene un cuerpo cónico que encaja en un cono igual en el cubo. Tres tornillos juntan ambas piezas y el cono cierra el buje sobre el eje con un agarre uniforme. Para retirarlo, los mismos tornillos se colocan en los agujeros roscados y empujan el cubo fuera del cono.',
      buildH: 'Montaje y desmontaje',
      build: ['Limpie el eje, el agujero y ambos conos. Déjelos secos: no use aceite ni antiagarrotante', 'Coloque la chaveta y deslice el buje y el cubo a su posición', `Apriete los tornillos por igual, poco a poco y por turnos, hasta ${tighten.es}`, 'Deje abierta la separación entre brida y cubo: si se cierra, el cono no está agarrando', two ? REMOVE_2.es : 'Para retirar, pase los tornillos a los agujeros roscados y apriételos por igual'],
      buildNote: 'Aísle y bloquee el accionamiento antes de montar o retirar un buje.',
      appH: 'Aplicaciones',
      apps: ['Poleas motrices, de cola y de desvío de transportadores', 'Poleas para correas en V y dentadas', 'Piñones para cadena de rodillos', 'Acoples, ventiladores y mezcladores', `Cualquier otro cubo mecanizado para buje QD ${t.k}`],
      supportH: 'Soporte de Q2 Machines',
      supportHtml: `Mecanizamos los bujes en nuestro propio taller y también podemos fabricar o reparar el eje y el cubo correspondientes. Consulte nuestro <a href="${LINK}">servicio de fabricación y mecanizado</a>.`,
      faqH: 'Preguntas frecuentes',
      faq: [
        ['¿Encajan en mi cubo QD actual?', `Sí, si el cubo está mecanizado para QD tamaño ${t.k}. El nuestro es el tipo estándar y es intercambiable con él.`],
        ['¿Fabrican otros tamaños QD?', `Sí. Los tamaños ${typeList('y')} figuran en Bujes y Cubos. Contáctenos si necesita otro tamaño.`],
        ['¿Qué par soporta?', `El buje transmite ${torque.es} en su cubo, antes de aplicar el factor de servicio.${noKeyTq.es} Envíenos el diámetro del eje, la potencia y la velocidad y lo verificamos.`],
        ['¿Cómo hago un pedido?', `Envíenos el agujero, la chaveta${two ? '' : ', el material'} y las opciones, como el cubo, o una foto y las medidas del buje anterior.`],
      ],
    },
    pt: {
      title: `Buchas QD, ${S.pt} — Trinidad | Q2 Machines`,
      description: description.pt,
      h1Html: pageHeader('Buchas QD', 'pt', t.k),
      lead: `Buchas cônicas bipartidas que fixam um cubo a um eixo e podem ser retiradas sem danos. A Q2 Machines as fabrica na própria oficina, em ${iron.pt}, na versão QD padrão ${S.pt}, para polias, rodas dentadas, acoplamentos e qualquer outro cubo usinado para bucha QD.`,
      facts: [[`${S.pt}`, "tamanho QD padrão"], [`${N.n} furos`, `de ${N.min} a ${N.max} ${N.u}${more('pt')}`], [`${t.tqi} lb·in`, "torque da bucha"], ["3/4 in por pé", "conicidade no diâmetro"], [`${bolts} parafusos`, two ? "para montar, 2 para retirar" : "para montar ou retirar"]],
      heroCaption: "As letras correspondem à tabela de dimensões.",
      specH: `${N.n} furos, rasgos e pesos`,
      specNote: "Largura do rasgo: largura da chaveta; profundidade: a do rasgo na bucha. † Rasgo raso: chaveta retangular incluída, para rasgo de profundidade padrão no eixo. Chavetas para rasgos padrão não estão incluídas. " + weights.pt + " Outros furos sob consulta." + noKey.pt,
      geomH: "Dimensões",
      geomNote: `Dimensões para seleção. Confirme as medidas do cubo, do eixo e da chaveta antes de pedir. Decimais com ponto. ‡ A capacidade de torque é a da bucha no cubo, com cone limpo e seco e parafusos a ${t.wrenchFt}, antes do fator de serviço.${noKeyTq.pt}`,
      geomCols: ["Ref.", "Dimensão", "in"],
      geom: dims('pt'),
      geomExtraCols: ["Característica", "Especificação"],
      geomExtra: features('pt'),
      hub: h && { h: "Cubo soldável correspondente", text: `Um cubo soldável para buchas ${S.pt}, para tambores de transportadores e outras peças fabricadas. O mesmo cubo serve para montagem padrão e invertida, com três furos roscados e três passantes. O diâmetro de centragem entra no disco lateral, e o cone corresponde ao da bucha.`, caption: "As letras correspondem à tabela do cubo.", button: "Ficha técnica do cubo", rows: hubDims('pt'), features: hubFeatures('pt'), note: "A folga do flange é medida com a bucha assentada à mão e sem os parafusos. Ela não deve fechar ao apertar os parafusos. A capacidade de torque da bucha não cobre a solda: dimensione a solda e o disco lateral conforme o tambor. Coloque o cubo no disco lateral com o ressalto para fora e em esquadro com o eixo do tambor, e mantenha a solda longe do cone e dos furos. A soldagem pode deformar o cone: depois, repasse as roscas e verifique com a bucha o ajuste do cone e a folga do flange. Dimensões para seleção. Para pedir, informe o tamanho do cubo, o furo da bucha e as opções." },
      howH: 'Como funciona uma bucha QD',
      how: two ? HOW_2.pt : 'A bucha é bipartida e tem um corpo cônico que se encaixa em um cone igual no cubo. Três parafusos aproximam as duas peças e o cone fecha a bucha sobre o eixo com aperto uniforme. Para retirá-la, os mesmos parafusos vão nos furos roscados e empurram o cubo para fora do cone.',
      buildH: 'Montagem e desmontagem',
      build: ['Limpe o eixo, o furo e os dois cones. Deixe-os secos: não use óleo nem antiengripante', 'Coloque a chaveta e deslize a bucha e o cubo até a posição', `Aperte os parafusos por igual, aos poucos e alternadamente, até ${tighten.pt}`, 'Deixe aberta a folga entre flange e cubo: se fechar, o cone não está prendendo', two ? REMOVE_2.pt : 'Para retirar, passe os parafusos para os furos roscados e aperte-os por igual'],
      buildNote: 'Isole e bloqueie o acionamento antes de montar ou retirar uma bucha.',
      appH: 'Aplicações',
      apps: ['Tambores de acionamento, retorno e desvio de transportadores', 'Polias para correias em V e sincronizadas', 'Rodas dentadas para corrente de rolos', 'Acoplamentos, ventiladores e misturadores', `Qualquer outro cubo usinado para bucha QD ${t.k}`],
      supportH: 'Suporte da Q2 Machines',
      supportHtml: `Usinamos as buchas em nossa própria oficina e também podemos fabricar ou reparar o eixo e o cubo correspondentes. Veja nosso <a href="${LINK}">serviço de fabricação e usinagem</a>.`,
      faqH: 'Perguntas frequentes',
      faq: [
        ['Servem no meu cubo QD atual?', `Sim, se o cubo for usinado para QD tamanho ${t.k}. A nossa é do tipo padrão e é intercambiável com ele.`],
        ['Vocês fabricam outros tamanhos QD?', `Sim. Os tamanhos ${typeList('e')} estão em Buchas e Cubos. Fale conosco se precisar de outro tamanho.`],
        ['Que torque ela suporta?', `A bucha transmite ${torque.pt} no cubo, antes do fator de serviço.${noKeyTq.pt} Envie o diâmetro do eixo, a potência e a rotação e nós verificamos.`],
        ['Como faço o pedido?', `Envie o furo, a chaveta${two ? '' : ', o material'} e as opções, como o cubo, ou uma foto e as medidas da bucha antiga.`],
      ],
    },
    nl: {
      title: `QD-klembussen, ${S.nl} — Trinidad | Q2 Machines`,
      description: description.nl,
      h1Html: pageHeader('QD-klembussen', 'nl', t.k),
      lead: `Gespleten conische klembussen die een naaf op een as vastzetten en zonder schade weer loskomen. Q2 Machines maakt ze in de eigen werkplaats van ${iron.nl}, in de standaard QD-uitvoering ${S.nl}, voor trommels, riemschijven, kettingwielen, koppelingen en elke andere naaf met QD-boring.`,
      facts: [[`${S.nl}`, "standaard QD-maat"], [`${N.n} boringen`, `van ${N.min} tot ${N.max} ${N.u}${more('nl')}`], [`${t.tqi} lb·in`, "koppel van de bus"], ["3/4 in per voet", "coniciteit op de diameter"], [`${bolts} bouten`, two ? "voor montage, 2 voor demontage" : "voor montage en demontage"]],
      heroCaption: "De letters verwijzen naar de maattabel.",
      specH: `${N.n} boringen, spiebanen en gewichten`,
      specNote: "Spiebaanbreedte: breedte van de spie; diepte: van de spiebaan in de bus. † Ondiepe spiebaan: rechthoekige spie meegeleverd, voor een spiebaan van standaarddiepte in de as. Spieën voor standaard spiebanen zijn niet inbegrepen. " + weights.nl + " Andere boringen op aanvraag." + noKey.nl,
      geomH: "Afmetingen",
      geomNote: `Maten voor selectie. Controleer naaf, as en spie voordat u bestelt. Decimalen met punt. ‡ De koppelcapaciteit geldt voor de bus in de naaf, met een schone, droge conus en bouten op ${t.wrenchFt}, vóór toepassing van een bedrijfsfactor.${noKeyTq.nl}`,
      geomCols: ["Ref.", "Maat", "in"],
      geom: dims('nl'),
      geomExtraCols: ["Kenmerk", "Specificatie"],
      geomExtra: features('nl'),
      hub: h && { h: "Bijpassende lasnaaf", text: `Een lasnaaf voor klembussen ${S.nl}, voor transportbandtrommels en andere constructies. Eén naaf is geschikt voor standaard en omgekeerde montage, met drie draadgaten en drie doorlopende gaten. De centreerdiameter past in de eindschijf, en de conus past bij die van de bus.`, caption: "De letters verwijzen naar de naaftabel.", button: "Datasheet naaf", rows: hubDims('nl'), features: hubFeatures('nl'), note: "De flensspleet geldt met de bus handvast geplaatst en zonder bouten. De spleet mag bij het aandraaien niet dichtgaan. De koppelcapaciteit van de bus geldt niet voor de las: bereken de las en de eindschijf voor de trommel. Plaats de naaf in de eindschijf met de schouder naar buiten en haaks op de trommelas, en houd de las weg van de conus en de gaten. Lassen kan de conus vervormen: tap daarna de draad na en controleer met de bus de passing van de conus en de flensspleet. Maten voor selectie. Geef bij bestelling de naafmaat, de busboring en eventuele opties op." },
      howH: 'Hoe een QD-klembus werkt',
      how: two ? HOW_2.nl : 'De bus is gespleten en heeft een conisch lichaam dat in een gelijke conus in de naaf past. Drie bouten trekken beide delen samen en de conus klemt de bus gelijkmatig op de as. Voor demontage gaan dezelfde bouten in de draadgaten en drukken ze de naaf van de conus.',
      buildH: 'Montage en demontage',
      build: ['Maak de as, boring en beide conussen schoon. Houd ze droog: gebruik geen olie of montagepasta', 'Plaats de spie en schuif de bus en naaf op hun plaats', `Draai de bouten gelijkmatig en om beurten aan tot ${tighten.nl}`, 'Houd de spleet tussen flens en naaf open: is die dicht, dan klemt de conus niet', two ? REMOVE_2.nl : 'Zet voor demontage de bouten in de draadgaten en draai ze gelijkmatig aan'],
      buildNote: 'Schakel de aandrijving uit en vergrendel deze voordat u een bus monteert of verwijdert.',
      appH: 'Toepassingen',
      apps: ['Aandrijf-, keer- en ombuigtrommels van transportbanden', 'V-snaarschijven en tandriemschijven', 'Kettingwielen voor rollenketting', 'Koppelingen, ventilatoren en mengers', `Elke andere naaf met een QD-boring ${t.k}`],
      supportH: 'Ondersteuning door Q2 Machines',
      supportHtml: `Wij bewerken de bussen in onze eigen werkplaats en kunnen ook de bijbehorende as en naaf maken of repareren. Bekijk onze <a href="${LINK}">dienst fabricage en bewerking</a>.`,
      faqH: 'Veelgestelde vragen',
      faq: [
        ['Passen ze in mijn bestaande QD-naaf?', `Ja, als de naaf voor QD-maat ${t.k} is geboord. Onze bus is het standaardtype en is daarmee uitwisselbaar.`],
        ['Maken jullie andere QD-maten?', `Ja. De maten ${typeList('en')} staan onder Klembussen. Neem contact met ons op als u een andere maat nodig hebt.`],
        ['Welk koppel kan de bus overbrengen?', `De bus brengt in de naaf ${torque.nl} over, vóór toepassing van een bedrijfsfactor.${noKeyTq.nl} Stuur ons de asmaat, het vermogen en het toerental, dan controleren wij het.`],
        ['Hoe bestel ik?', `Stuur ons de boring, de spiemaat${two ? '' : ', het materiaal'} en eventuele opties, zoals de naaf, of een foto met de maten van de oude bus.`],
      ],
    },
    fr: {
      title: `Moyeux Amovibles QD, ${S.fr} — Trinidad | Q2 Machines`,
      description: description.fr,
      h1Html: pageHeader('Moyeux Amovibles QD', 'fr', t.k),
      lead: `Des bagues coniques fendues qui bloquent un moyeu sur un arbre et se retirent sans dommage. Q2 Machines les fabrique dans son atelier, en ${iron.fr}, en version QD standard ${S.fr}, pour tambours, poulies, pignons, accouplements et tout autre moyeu alésé pour bague QD.`,
      facts: [[`${S.fr}`, "taille QD standard"], [`${N.n} alésages`, `de ${N.min} à ${N.max} ${N.u}${more('fr')}`], [`${t.tqi} lb·in`, "couple de la bague"], ["3/4 in par pied", "conicité sur le diamètre"], [`${bolts} vis`, two ? "pour monter, 2 pour retirer" : "pour monter ou retirer"]],
      heroCaption: "Les lettres renvoient au tableau des cotes.",
      specH: `${N.n} alésages, rainures et poids`,
      specNote: "Largeur de rainure : largeur de la clavette ; profondeur : celle de la rainure dans la bague. † Rainure peu profonde : clavette rectangulaire fournie, pour une rainure d'arbre de profondeur standard. Les clavettes pour rainures standard ne sont pas fournies. " + weights.fr + " Autres alésages sur demande." + noKey.fr,
      geomH: "Cotes",
      geomNote: `Cotes pour la sélection. Vérifiez le moyeu, l'arbre et la clavette avant de commander. Décimales avec point. ‡ La capacité de couple est celle de la bague dans son moyeu, cône propre et sec, vis à ${t.wrenchFt}, avant tout facteur de service.${noKeyTq.fr}`,
      geomCols: ["Réf.", "Cote", "in"],
      geom: dims('fr'),
      geomExtraCols: ["Caractéristique", "Spécification"],
      geomExtra: features('fr'),
      hub: h && { h: "Moyeu à souder assorti", text: `Un moyeu à souder pour bagues ${S.fr}, pour tambours de convoyeurs et autres pièces fabriquées. Le même moyeu convient au montage standard et inversé, avec trois trous taraudés et trois trous lisses. Le diamètre de centrage se loge dans le flasque, et le cône correspond à celui de la bague.`, caption: "Les lettres renvoient au tableau du moyeu.", button: "Fiche technique du moyeu", rows: hubDims('fr'), features: hubFeatures('fr'), note: "Le jeu de bride se mesure avec la bague posée à la main et sans vis. Il ne doit pas se fermer au serrage. La capacité de couple de la bague ne couvre pas la soudure : dimensionnez la soudure et le flasque selon le tambour. Montez le moyeu dans le flasque avec l'épaulement vers l'extérieur et d'équerre avec l'axe du tambour, et tenez la soudure à l'écart du cône et des trous. Le soudage peut déformer le cône : ensuite, repassez les filetages et vérifiez avec la bague la portée du cône et le jeu de bride. Cotes pour la sélection. Pour commander, indiquez la taille du moyeu, l'alésage de la bague et les options." },
      howH: 'Fonctionnement d’un moyeu QD',
      how: two ? HOW_2.fr : "La bague est fendue et son corps conique s'ajuste dans un cône identique du moyeu. Trois vis rapprochent les deux pièces et le cône referme la bague sur l'arbre avec un serrage uniforme. Pour la retirer, les mêmes vis se placent dans les trous taraudés et repoussent le moyeu hors du cône.",
      buildH: 'Montage et démontage',
      build: ["Nettoyez l'arbre, l'alésage et les deux cônes. Laissez-les secs : ni huile ni antigrippant", 'Placez la clavette et glissez la bague et le moyeu en position', `Serrez les vis également, peu à peu et à tour de rôle, jusqu'à ${tighten.fr}`, 'Laissez ouvert le jeu entre bride et moyeu : s’il se ferme, le cône ne serre pas', two ? REMOVE_2.fr : 'Pour démonter, placez les vis dans les trous taraudés et serrez-les également'],
      buildNote: "Isolez et consignez l'entraînement avant de monter ou de retirer une bague.",
      appH: 'Applications',
      apps: ['Tambours de tête, de pied et de contrainte de convoyeurs', 'Poulies pour courroies trapézoïdales et crantées', 'Pignons pour chaînes à rouleaux', 'Accouplements, ventilateurs et mélangeurs', `Tout autre moyeu alésé pour bague QD ${t.k}`],
      supportH: 'Le soutien de Q2 Machines',
      supportHtml: `Nous usinons les bagues dans notre propre atelier et pouvons aussi fabriquer ou réparer l'arbre et le moyeu associés. Voir notre <a href="${LINK}">service de fabrication et d'usinage</a>.`,
      faqH: 'Questions fréquentes',
      faq: [
        ['Conviennent-elles à mon moyeu QD actuel ?', `Oui, si le moyeu est alésé pour la taille QD ${t.k}. La nôtre est du type standard et est interchangeable avec lui.`],
        ['Fabriquez-vous d’autres tailles QD ?', `Oui. Les tailles ${typeList('et')} figurent dans Moyeux Amovibles pour Arbre. Contactez-nous si vous avez besoin d’une autre taille.`],
        ['Quel couple peut-elle transmettre ?', `La bague transmet ${torque.fr} dans son moyeu, avant tout facteur de service.${noKeyTq.fr} Envoyez-nous le diamètre d'arbre, la puissance et la vitesse et nous vérifierons.`],
        ['Comment commander ?', `Envoyez-nous l'alésage, la clavette${two ? '' : ', le matériau'} et les options, comme le moyeu, ou une photo et les cotes de l'ancienne bague.`],
      ],
    },
  };

  if (t.metric) for (const l of Object.keys(copy)) copy[l].metric = metricCopy(t, l, FEATURES, DIMS);

  return { copy, description, renderAlt, drawingAlt, hubAlt };
}

// Family node of one type; all use the same layout
function family(t) {
  const id = t.img.split('/').pop();   // the page slug is the image folder's name
  const { copy, description, renderAlt, drawingAlt, hubAlt } = content(t);
  const sheetFile = (u) => `${t.img}/datasheets/Q2M-QD-Bushing-Type-${typeNo(t.k)}-${t.k}-size-${u}-data-sheet.pdf`;   // the owner's file names
  const sheet = sheetFile('inch');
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
    name: l5(...['QD Bushings', 'Bujes QD', 'Buchas QD', 'QD-klembussen', 'Moyeux Amovibles QD'].map((n, i) => `${n}, ${Object.values(sizeName(t.k))[i]}`)),
    menu: l5(...Object.values(sizeName(t.k)).map((name) => `QD ${name}`)),
    description,
    tileImage: { file: `${t.img}/tile.webp`, w: 600, h: 600, alt: tileAlt },
    compact: true,   // render beside the title; the drawing sits beside the dimensions table
    images: [img('render', RENDER, renderAlt)],
    drawing: img('bushing-drawing', DRAWING[typeNo(t.k)], drawingAlt),
    sheet,
    // One button per series; the metric series has its own section (copy.metric)
    sheets: [{ file: sheet, label: SHEET_LABELS.inch }, ...(t.metric ? [{ file: sheetFile('metric'), label: SHEET_LABELS.metric }] : [])],
    metric: t.metric && { sheet: sheetFile('metric'), bores: t.metric.bores },
    rowLinks: false,   // no quote column (owner request); the quote button stays at the foot of the page
    // Matching weld-on hub section (copy.hub)
    hub: HUBS[t.k] && { drawing: { file: `${HUB_IMG}/hub-drawing.webp`, jpg: `${HUB_IMG}/hub-drawing.jpg`, w: 1600, h: 886, alt: hubAlt }, sheet: `${HUB_IMG}/datasheets/Q2M-QD-Hub-Type-1-inch-data-sheet.pdf` },
    geomFirst: true,   // dimensions table before the bore table
    specs: {
      // List filters (products-facets.js), by shaft diameter only: no key or keyway lists (owner request); typeLabel names this family in the bushing type list.
      // rowOrder keeps the options in table order (fractions do not sort as text)
      // units: the unit of the main table
      facets: { typeLabel: t.k, units: 'inch', classes: QD_CLASSES },
      columns: [
        { key: 'model', type: 'text', sticky: true },
        { key: 'bore', type: 'text', unit: 'in', filter: 'list', rowOrder: true, filterLabel: 'facet_bore' },
        { key: 'keywidth', type: 'text', unit: 'in' },
        { key: 'keydepth', type: 'text', unit: 'in' },
        { key: 'lb', type: 'number', unit: 'lb' },
        { key: 'kg', type: 'number', unit: 'kg' },
      ],
      rows: t.rows,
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
    filterGrid: true,   // the bushing filter in the rail narrows the grid; the side menu does not list the sizes (owner request)
    name: l5('Bushings & Hubs', 'Bujes y Cubos', 'Buchas e Cubos', 'Klembussen & Naven', 'Bagues & Moyeux'),   // owner's name; the URL keeps shaft-bushings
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
