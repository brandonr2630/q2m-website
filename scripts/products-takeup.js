'use strict';
/**
 * Conveyor hardware: "conveyors" > "conveyor-components" > "take-up-assemblies" (one page, frames TU207 to TU215, inch and metric).
 * Figures: products-data/takeup/takeup.json, read from the owner's eight data sheets by import-takeup-sheets.py; do not edit by hand.
 * One series shows at a time (owner rule for hardware: inches only in the inch series, mm only in the metric series).
 * Filter (owner request, 2026-12-29): inch or metric, shaft size (matched to the bearing bore), travel: products-takeup-filter.js.
 * es, pt, nl and fr need native review.
 */
const SHEETS = require('./products-data/takeup/takeup.json');

const LANGS = ['en', 'es', 'pt', 'nl', 'fr'];
const l5 = (en, es, pt, nl, fr) => ({ en, es, pt, nl, fr });
const IMG = 'assets/products/take-up-assemblies';
const FRAMES = Object.keys(SHEETS.inch);
const SERVICE = '/services/conveyor-systems.html';
const BEARINGS = '/products/bulk-material-handling/conveyors/components-hardware/bearings/uct-take-up-bearings/';

// ── FIGURES ─────────────────────────────────────────────────
const x = (s) => s.replace(/ x /g, ' × ');
function pick(re, text, what) {
  const m = re.exec(text);
  if (!m) throw new Error(`take-up ${what}: cannot read "${text}"`);
  return m;
}
// Shaft size and the bearing that fits it: [['40', 'UCT208'], ...]. Inch frames have one bearing, metric frames one per bore.
function fits(series, frame) {
  const s = SHEETS[series][frame];
  if (series === 'inch') { const m = pick(/^(UCT\d+-\d+), (\S+) in bore/, s.features.bearing, frame); return [[m[2], m[1]]]; }
  const names = s.features.bearing.match(/UCT\d+/g);
  if (names.length !== s.dims.S.length) throw new Error(`take-up ${frame} metric: bearings and bores differ`);
  return names.map((b, i) => {
    // UCT2xx: the last two digits x 5 are the bore in mm
    if (Number(b.slice(-2)) * 5 !== Number(s.dims.S[i][0])) throw new Error(`take-up ${b}: bore ${s.dims.S[i][0]} mm`);
    return [s.dims.S[i][0], b];
  });
}
function seriesData(series) {
  const of = (f) => SHEETS[series][f];
  const unit = series === 'inch' ? 'in' : 'mm';
  const per = (fn) => FRAMES.map((f) => fn(of(f), f));
  const drive = (s, f) => pick(/^(\S+) \w+ square x (\S+) \w+ long, cotter hole (\S+) \w+$/, s.features.drive, f);
  return {
    unit,
    frames: Object.fromEntries(FRAMES.map((f) => [f, fits(series, f)])),
    rows: FRAMES.flatMap((f) => of(f).rows.map((r) => ({ ...r, frame: f, fits: fits(series, f), sheet: `${IMG}/datasheets/${of(f).sheet}` }))),
    dims: ['B', 'C', 'D', 'H', 'J', 'K', 'P', 'S'].map((k) => [k, per((s) => (Array.isArray(s.dims[k]) ? s.dims[k] : [[null, s.dims[k]]]))]),
    features: {
      bearing: per((s, f) => fits(series, f).map((b) => b[1]).join(', ')),
      rod: per((s) => x(s.hardware.nut)),
      turn: per((s) => s.features.turn),
      drive: per((s, f) => { const m = drive(s, f); return `${m[1]} × ${m[2]} ${unit}`; }),
      hole: per((s, f) => `${drive(s, f)[3]} ${unit}`),
      angle: per((s, f) => x(pick(/^Angle (\S+ x \S+ x \S+ \w+)/, s.features.frame, f)[1])),
      plate: per((s, f) => pick(/^(\S+ \w+)/, s.features.endplate, f)[1]),
      rails: per((s, f) => x(pick(/^(\S+ x \S+ \w+) flat/, s.features.rails, f)[1])),
      bolts: per((s) => s.bolts),
      stop: per((s) => x(s.hardware.stop)),
      screws: per((s) => x(s.hardware.rail)),
      cotter: per((s) => x(s.hardware.cotter)),
    },
  };
}
const SERIES = { inch: seriesData('inch'), metric: seriesData('metric') };

// ── LABELS ──────────────────────────────────────────────────
const TAKEUP_UI = {
  facet_shaft: l5('Shaft Size', 'Tamaño del eje', 'Tamanho do eixo', 'Asmaat', "Taille d'arbre"),
  facet_travel: l5('Travel', 'Recorrido', 'Curso', 'Slag', 'Course'),
  tu_inch: l5('Inch series', 'Serie en pulgadas', 'Série em polegadas', 'Inch-serie', 'Série en pouces'),
  tu_metric: l5('Metric series', 'Serie métrica', 'Série métrica', 'Metrische serie', 'Série métrique'),
  tu_shaft: l5('Shaft, bearing', 'Eje, rodamiento', 'Eixo, mancal', 'As, lager', 'Arbre, palier'),
  tu_holes: l5('Holes, qty × K', 'Agujeros, cant. × K', 'Furos, qtd. × K', 'Gaten, aantal × K', 'Trous, qté × K'),
  tu_full: l5('P at full take-up', 'P con tensado máximo', 'P com esticamento máximo', 'P bij volledige slag', 'P en tension maximale'),
  tu_frame: l5('Frame', 'Bastidor', 'Estrutura', 'Frame', 'Châssis'),
  tu_with: l5('With bearing', 'Con rodamiento', 'Com mancal', 'Met lager', 'Avec palier'),
  tu_ref: l5('Ref', 'Ref.', 'Ref.', 'Ref.', 'Réf.'),
  tu_dim: l5('Dimension', 'Dimensión', 'Dimensão', 'Maat', 'Cote'),
  tu_feature: l5('Feature', 'Característica', 'Característica', 'Kenmerk', 'Caractéristique'),
};
const DIM_NAMES = {
  T: l5('Travel', 'Recorrido', 'Curso', 'Slag', 'Course'),
  A: l5('Length', 'Longitud', 'Comprimento', 'Lengte', 'Longueur'),
  E: l5('Hole pitch', 'Paso entre agujeros', 'Passo entre furos', 'Gatafstand', 'Entraxe des trous'),
  B: l5('Overall width', 'Ancho total', 'Largura total', 'Totale breedte', 'Largeur totale'),
  C: l5('Mounting hole centres, across', 'Entre centros de agujeros, a lo ancho', 'Entre centros dos furos, na largura', 'Hart-op-hart montagegaten, breedte', 'Entraxe des trous de fixation, en largeur'),
  D: l5('End plate face to first hole', 'Cara de la placa final al primer agujero', 'Face da chapa final ao primeiro furo', 'Voorzijde eindplaat tot eerste gat', "Face de la plaque d'extrémité au premier trou"),
  H: l5('Base to rod centre', 'Base al centro de la varilla', 'Base ao centro da haste', 'Onderzijde tot hart stang', "Base à l'axe de la tige"),
  J: l5('Overall height, with bearing', 'Altura total, con rodamiento', 'Altura total, com mancal', 'Totale hoogte, met lager', 'Hauteur totale, avec palier'),
  K: l5('Mounting hole diameter', 'Diámetro de los agujeros de montaje', 'Diâmetro dos furos de montagem', 'Diameter montagegaten', 'Diamètre des trous de fixation'),
  P: l5('Rod projection, new belt', 'Saliente de la varilla, banda nueva', 'Saliência da haste, correia nova', 'Uitsteek stang, nieuwe band', 'Dépassement de la tige, bande neuve'),
  S: l5('End plate face to shaft, full take-up', 'Cara de la placa final al eje, tensado máximo', 'Face da chapa final ao eixo, esticamento máximo', 'Voorzijde eindplaat tot as, volledige slag', "Face de la plaque d'extrémité à l'arbre, tension maximale"),
};
const FEATURE_NAMES = {
  bearing: l5('Take-up bearing, set screw insert', 'Rodamiento tensor, inserto con prisioneros', 'Mancal esticador, inserto com parafusos de fixação', 'Spanlager, inzet met stelschroeven', 'Palier tendeur, insert à vis de blocage'),
  rod: l5('Adjusting rod and jam nut', 'Varilla de ajuste y contratuerca', 'Haste de ajuste e contraporca', 'Stelstang en contramoer', 'Tige de réglage et contre-écrou'),
  turn: l5('Adjustment per turn', 'Avance por vuelta', 'Avanço por volta', 'Verstelling per omwenteling', 'Avance par tour'),
  drive: l5('Square rod end, size × length', 'Extremo cuadrado de la varilla, lado × largo', 'Ponta quadrada da haste, lado × comprimento', 'Vierkant stangeinde, maat × lengte', 'Carré de la tige, côté × longueur'),
  hole: l5('Cotter hole in rod end', 'Agujero para chaveta en el extremo', 'Furo para contrapino na ponta', 'Splitpengat in stangeinde', "Trou de goupille en bout de tige"),
  angle: l5('Frame angle', 'Ángulo del bastidor', 'Cantoneira da estrutura', 'Hoekprofiel frame', 'Cornière du châssis'),
  plate: l5('End plate, with threaded hub', 'Placa final, con cubo roscado', 'Chapa final, com cubo roscado', 'Eindplaat, met draadnaaf', "Plaque d'extrémité, avec moyeu taraudé"),
  rails: l5('Guide rails, screwed on, replaceable', 'Guías atornilladas, reemplazables', 'Guias aparafusadas, substituíveis', 'Geleiders, geschroefd, vervangbaar', 'Rails de guidage vissés, remplaçables'),
  stop: l5('2 travel stop bolts with nuts', '2 pernos de tope con tuercas', '2 parafusos de batente com porcas', '2 aanslagbouten met moeren', '2 boulons de butée avec écrous'),
  screws: l5('Rail screws with washers', 'Tornillos de guía con arandelas', 'Parafusos das guias com arruelas', 'Railschroeven met ringen', 'Vis de rails avec rondelles'),
  cotter: l5('Cotter pin, handle retainer', 'Chaveta de retención de la manivela', 'Contrapino de retenção da manivela', 'Splitpen, borging van de hendel', 'Goupille de retenue de la manivelle'),
  bolts: l5('Mounting bolts, not included', 'Pernos de montaje, no incluidos', 'Parafusos de montagem, não incluídos', 'Montagebouten, niet inbegrepen', 'Boulons de fixation, non inclus'),
};
// The same for all four frames; checked against the sheets below
const COMMON = {
  inch: { rod: 'ASTM A449', stop: 'Grade 5' },
  metric: { rod: 'Class 8.8', stop: 'Class 8.8' },
};
for (const s of ['inch', 'metric']) for (const f of FRAMES) {
  const t = SHEETS[s][f].features;
  if (!t.rod.includes(COMMON[s].rod) || !/A36$/.test(t.frame) || !t.endplate.includes('A572 Gr 50') || t.finish !== 'Primed and painted Q2M blue' || t.pull !== 'On application') throw new Error(`take-up ${f} ${s}: materials or finish changed on the sheet`);
}
const cls = l5('Class 8.8', 'Clase 8.8', 'Classe 8.8', 'Klasse 8.8', 'Classe 8.8');
const COMMON_ROWS = [
  [l5('Rod material', 'Material de la varilla', 'Material da haste', 'Materiaal stang', 'Matériau de la tige'), (s, l) => (s === 'inch' ? 'ASTM A449' : cls[l])],
  [l5('Frame material', 'Material del bastidor', 'Material da estrutura', 'Materiaal frame', 'Matériau du châssis'), () => 'ASTM A36'],
  [l5('End plate material', 'Material de la placa final', 'Material da chapa final', 'Materiaal eindplaat', "Matériau de la plaque d'extrémité"), () => 'ASTM A572 Gr 50'],
  [l5('Finish', 'Acabado', 'Acabamento', 'Afwerking', 'Finition'), (s, l) => l5('Primed and painted Q2M blue', 'Imprimación y pintura azul Q2M', 'Primer e pintura azul Q2M', 'Grondlaag en lak in Q2M-blauw', 'Primaire et peinture bleu Q2M')[l]],
  [l5('Rated pull', 'Tiro admisible', 'Força de tração admissível', 'Toelaatbare trekkracht', 'Traction admissible'), (s, l) => l5('On application', 'A consultar', 'Sob consulta', 'Op aanvraag', 'Sur demande')[l]],
];

// ── PAGE TEXT ───────────────────────────────────────────────
const COPY = {
  en: {
    title: 'Conveyor Take-Up Assemblies, 1-7/16 to 2-15/16 in | Q2 Machines',
    description: 'Q2M screw take-up assemblies for belt conveyors: four frames, inch and metric shafts from 30 to 75 mm, up to 24 in (600 mm) travel. Dimensions and data sheets.',
    h1Html: 'Take-Up Assemblies\u00a0| <span>TU207 to TU215</span>',
    lead: 'Screw take-ups with bearing, for tensioning and aligning conveyor belts. Choose the shaft size to find the bearing and frame that fit it, then the travel.',
    sizesH: 'Sizes and weights',
    sizesNote: {
      inch: 'Other bores and travel lengths are on application. Weights are calculated and approximate.',
      metric: 'T and the weight with bearing are for the largest shaft of each frame. Smaller shafts gain travel: 30 mm shafts 12 mm; 40 and 45 mm shafts 5 to 6 mm; 55 mm shafts 17 mm; 65 and 70 mm shafts 4 mm. Other travel lengths are on application. Weights are calculated and approximate.',
    },
    warn: 'Metric series: all hardware is metric. Do not fit inch screws or nuts.',
    dimsH: 'Dimensions',
    dimsNote: {
      inch: "The hole layout is Q2M's own. Check it against the existing supports before replacing another make.",
      metric: "S depends on the bearing: the shaft size is in brackets. T, S and J vary slightly between bearing makes. The hole layout is Q2M's own. Check it against the existing supports before replacing another make.",
    },
    caption: 'Top and side views at the new belt position, TU210 shown. Dashed circle: shaft at full take-up.',
    featuresH: 'Specifications and hardware', featuresNote: 'Rail screws: 8, 10 or 12, depending on the travel.',
    howH: 'How a take-up works',
    how: 'The pulley shaft runs in a bearing that slides between two guide rails in a bolted-down frame. Turning the rod moves the bearing toward the end plate and tightens the belt. The jam nut holds the setting. Take-ups work in pairs, one on each side of the pulley.',
    buildH: 'Fitting and adjusting',
    build: ['Lock out the conveyor before any work on the take-ups', 'Slacken the jam nut, turn the rod, then retighten the jam nut', 'Move both sides equally to keep the pulley square', 'Mounting bolts and the handle are not included'],
    buildNote: 'Dimensions are for selection. Confirm shaft size, travel and hole layout before ordering.',
    appH: 'Applications', apps: ['Tail pulleys of belt conveyors', 'Belt feeders and short conveyors', 'Other shafts that need screw adjustment'],
    supportH: 'Support from Q2 Machines',
    supportHtml: `We design and build complete conveyors, make pulley shafts and <a href="/products/power-transmission-equipment/shaft-bushings/">QD bushings and hubs</a>, and repair existing equipment. For a bearing alone, see our <a href="${BEARINGS}">UCT take-up bearings</a>. See also our <a href="${SERVICE}">conveyor systems service</a>.`,
    faqH: 'Frequently asked questions',
    faq: [
      ['Which take-up do I need?', 'Start with the shaft diameter at the bearing: it decides the bearing and the frame. Then choose the travel.'],
      ['Is the bearing included?', 'Yes. Each assembly comes with its take-up bearing, jam nut, travel stop bolts, rail screws and cotter pin. Mounting bolts and the handle are not included.'],
      ['How many do I need?', 'Two for each pulley, one on each side.'],
      ['Will it replace a take-up of another make?', "Only if the holes match. The hole layout is Q2M's own, so compare dimensions C, D, E and K with your supports first."],
      ['What pull can it take?', 'The rated pull is on application. Send us the belt tension or the conveyor details.'],
      ['How do I order?', 'Give the model and quantity, for example Q2M-TU207-12. For the metric series add the shaft size, for example Q2M-TU207M-300, 35 mm.'],
    ],
  },
  es: {
    title: 'Conjuntos Tensores para Transportadores | Q2 Machines',
    description: 'Tensores de tornillo Q2M para transportadores de banda: cuatro tamaños, ejes en pulgadas y métricos de 30 a 75 mm, recorrido de hasta 600 mm (24 in).',
    h1Html: 'Conjuntos Tensores\u00a0| <span>TU207 a TU215</span>',
    lead: 'Tensores de tornillo con rodamiento, para tensar y alinear bandas transportadoras. Elija el tamaño del eje para encontrar el rodamiento y el bastidor adecuados, y después el recorrido.',
    sizesH: 'Tamaños y pesos',
    sizesNote: {
      inch: 'Otros diámetros y recorridos, a consultar. Pesos calculados y aproximados.',
      metric: 'T y el peso con rodamiento corresponden al eje mayor de cada bastidor. Los ejes menores ganan recorrido: 30 mm, 12 mm más; 40 y 45 mm, de 5 a 6 mm más; 55 mm, 17 mm más; 65 y 70 mm, 4 mm más. Otros recorridos, a consultar. Pesos calculados y aproximados.',
    },
    warn: 'Serie métrica: toda la tornillería es métrica. No monte tornillos ni tuercas en pulgadas.',
    dimsH: 'Dimensiones',
    dimsNote: {
      inch: 'La disposición de agujeros es propia de Q2M. Compárela con los soportes existentes antes de sustituir otra marca.',
      metric: 'S depende del rodamiento: el tamaño del eje va entre paréntesis. T, S y J varían ligeramente según la marca del rodamiento. La disposición de agujeros es propia de Q2M. Compárela con los soportes existentes antes de sustituir otra marca. Decimales con punto.',
    },
    caption: 'Vistas superior y lateral en la posición de banda nueva; se muestra el TU210. Círculo de trazos: eje con tensado máximo.',
    featuresH: 'Especificaciones y tornillería', featuresNote: 'Tornillos de guía: 8, 10 o 12, según el recorrido.',
    howH: 'Cómo funciona un tensor',
    how: 'El eje de la polea gira en un rodamiento que se desliza entre dos guías dentro de un bastidor atornillado. Al girar la varilla, el rodamiento avanza hacia la placa final y tensa la banda. La contratuerca fija el ajuste. Los tensores trabajan por pares, uno a cada lado de la polea.',
    buildH: 'Montaje y ajuste',
    build: ['Bloquee el transportador antes de trabajar en los tensores', 'Afloje la contratuerca, gire la varilla y vuelva a apretar la contratuerca', 'Mueva ambos lados por igual para mantener la polea a escuadra', 'Los pernos de montaje y la manivela no están incluidos'],
    buildNote: 'Dimensiones para selección. Confirme el tamaño del eje, el recorrido y la disposición de agujeros antes de pedir.',
    appH: 'Aplicaciones', apps: ['Poleas de cola de transportadores de banda', 'Alimentadores de banda y transportadores cortos', 'Otros ejes que requieren ajuste por tornillo'],
    supportH: 'Soporte de Q2 Machines',
    supportHtml: `Diseñamos y fabricamos transportadores completos, fabricamos ejes de polea y <a href="/products/power-transmission-equipment/shaft-bushings/">bujes y cubos QD</a>, y reparamos equipos existentes. Si solo necesita el rodamiento, vea nuestros <a href="${BEARINGS}">rodamientos tensores UCT</a>. Consulte también nuestro <a href="${SERVICE}">servicio de sistemas de transporte</a>.`,
    faqH: 'Preguntas frecuentes',
    faq: [
      ['¿Qué tensor necesito?', 'Empiece por el diámetro del eje en el rodamiento: determina el rodamiento y el bastidor. Después elija el recorrido.'],
      ['¿Incluye el rodamiento?', 'Sí. Cada conjunto trae su rodamiento tensor, contratuerca, pernos de tope, tornillos de guía y chaveta. Los pernos de montaje y la manivela no están incluidos.'],
      ['¿Cuántos necesito?', 'Dos por polea, uno a cada lado.'],
      ['¿Sustituye a un tensor de otra marca?', 'Solo si los agujeros coinciden. La disposición es propia de Q2M; compare antes las dimensiones C, D, E y K con sus soportes.'],
      ['¿Qué tiro soporta?', 'El tiro admisible es a consultar. Envíenos la tensión de la banda o los datos del transportador.'],
      ['¿Cómo hago un pedido?', 'Indique el modelo y la cantidad, por ejemplo Q2M-TU207-12. En la serie métrica añada el tamaño del eje, por ejemplo Q2M-TU207M-300, 35 mm.'],
    ],
  },
  pt: {
    title: 'Conjuntos Esticadores para Transportadores | Q2 Machines',
    description: 'Esticadores de parafuso Q2M para transportadores de correia: quatro tamanhos, eixos em polegadas e métricos de 30 a 75 mm, curso de até 600 mm (24 in).',
    h1Html: 'Conjuntos Esticadores\u00a0| <span>TU207 a TU215</span>',
    lead: 'Esticadores de parafuso com mancal, para tensionar e alinhar correias transportadoras. Escolha o tamanho do eixo para encontrar o mancal e a estrutura adequados, e depois o curso.',
    sizesH: 'Tamanhos e pesos',
    sizesNote: {
      inch: 'Outros diâmetros e cursos sob consulta. Pesos calculados e aproximados.',
      metric: 'T e o peso com mancal valem para o maior eixo de cada estrutura. Eixos menores ganham curso: 30 mm, mais 12 mm; 40 e 45 mm, mais 5 a 6 mm; 55 mm, mais 17 mm; 65 e 70 mm, mais 4 mm. Outros cursos sob consulta. Pesos calculados e aproximados.',
    },
    warn: 'Série métrica: todos os fixadores são métricos. Não use parafusos nem porcas em polegadas.',
    dimsH: 'Dimensões',
    dimsNote: {
      inch: 'A disposição dos furos é própria da Q2M. Compare-a com os suportes existentes antes de substituir outra marca.',
      metric: 'S depende do mancal: o tamanho do eixo está entre parênteses. T, S e J variam ligeiramente conforme a marca do mancal. A disposição dos furos é própria da Q2M. Compare-a com os suportes existentes antes de substituir outra marca. Decimais com ponto.',
    },
    caption: 'Vistas superior e lateral na posição de correia nova; TU210 ilustrado. Círculo tracejado: eixo com esticamento máximo.',
    featuresH: 'Especificações e fixadores', featuresNote: 'Parafusos das guias: 8, 10 ou 12, conforme o curso.',
    howH: 'Como funciona um esticador',
    how: 'O eixo do tambor gira em um mancal que desliza entre duas guias dentro de uma estrutura aparafusada. Ao girar a haste, o mancal avança em direção à chapa final e estica a correia. A contraporca mantém o ajuste. Os esticadores trabalham em pares, um de cada lado do tambor.',
    buildH: 'Montagem e ajuste',
    build: ['Bloqueie o transportador antes de trabalhar nos esticadores', 'Solte a contraporca, gire a haste e reaperte a contraporca', 'Mova os dois lados por igual para manter o tambor em esquadro', 'Os parafusos de montagem e a manivela não estão incluídos'],
    buildNote: 'Dimensões para seleção. Confirme o tamanho do eixo, o curso e a disposição dos furos antes de pedir.',
    appH: 'Aplicações', apps: ['Tambores de retorno de transportadores de correia', 'Alimentadores de correia e transportadores curtos', 'Outros eixos que precisam de ajuste por parafuso'],
    supportH: 'Suporte da Q2 Machines',
    supportHtml: `Projetamos e fabricamos transportadores completos, fabricamos eixos de tambor e <a href="/products/power-transmission-equipment/shaft-bushings/">buchas e cubos QD</a>, e reparamos equipamentos existentes. Se precisa só do mancal, veja nossos <a href="${BEARINGS}">mancais esticadores UCT</a>. Veja também nosso <a href="${SERVICE}">serviço de sistemas de transporte</a>.`,
    faqH: 'Perguntas frequentes',
    faq: [
      ['De qual esticador eu preciso?', 'Comece pelo diâmetro do eixo no mancal: ele define o mancal e a estrutura. Depois escolha o curso.'],
      ['O mancal está incluído?', 'Sim. Cada conjunto vem com mancal esticador, contraporca, parafusos de batente, parafusos das guias e contrapino. Os parafusos de montagem e a manivela não estão incluídos.'],
      ['Quantos são necessários?', 'Dois por tambor, um de cada lado.'],
      ['Substitui um esticador de outra marca?', 'Somente se os furos coincidirem. A disposição é própria da Q2M; compare antes as dimensões C, D, E e K com os seus suportes.'],
      ['Que força de tração suporta?', 'A força admissível é sob consulta. Envie a tensão da correia ou os dados do transportador.'],
      ['Como faço o pedido?', 'Informe o modelo e a quantidade, por exemplo Q2M-TU207-12. Na série métrica acrescente o tamanho do eixo, por exemplo Q2M-TU207M-300, 35 mm.'],
    ],
  },
  nl: {
    title: 'Spaninrichtingen voor Transportbanden | Q2 Machines',
    description: 'Q2M-schroefspaninrichtingen voor transportbanden: vier framematen, assen in inch en metrisch van 30 tot 75 mm, slag tot 600 mm (24 in). Met datasheets.',
    h1Html: 'Spaninrichtingen\u00a0| <span>TU207 tot TU215</span>',
    lead: 'Schroefspaninrichtingen met lager, om transportbanden te spannen en uit te lijnen. Kies de asmaat om het passende lager en frame te vinden, en daarna de slag.',
    sizesH: 'Maten en gewichten',
    sizesNote: {
      inch: 'Andere boringen en slaglengtes op aanvraag. Gewichten zijn berekend en bij benadering.',
      metric: 'T en het gewicht met lager gelden voor de grootste as van elk frame. Kleinere assen krijgen meer slag: 30 mm 12 mm extra; 40 en 45 mm 5 tot 6 mm extra; 55 mm 17 mm extra; 65 en 70 mm 4 mm extra. Andere slaglengtes op aanvraag. Gewichten zijn berekend en bij benadering.',
    },
    warn: 'Metrische serie: al het bevestigingsmateriaal is metrisch. Gebruik geen inch-schroeven of -moeren.',
    dimsH: 'Afmetingen',
    dimsNote: {
      inch: 'Het gatenpatroon is van Q2M zelf. Vergelijk het met de bestaande steunen voordat u een ander merk vervangt.',
      metric: 'S hangt af van het lager: de asmaat staat tussen haakjes. T, S en J verschillen licht per lagermerk. Het gatenpatroon is van Q2M zelf. Vergelijk het met de bestaande steunen voordat u een ander merk vervangt. Decimalen met punt.',
    },
    caption: 'Boven- en zijaanzicht in de stand voor een nieuwe band; afgebeeld is de TU210. Gestippelde cirkel: as bij volledige slag.',
    featuresH: 'Specificaties en bevestiging', featuresNote: 'Railschroeven: 8, 10 of 12, afhankelijk van de slag.',
    howH: 'Hoe een spaninrichting werkt',
    how: 'De trommelas draait in een lager dat tussen twee geleiders schuift in een vastgebout frame. Door de stang te draaien beweegt het lager naar de eindplaat en wordt de band gespannen. De contramoer borgt de stand. Spaninrichtingen werken per paar, één aan elke kant van de trommel.',
    buildH: 'Monteren en afstellen',
    build: ['Vergrendel de transportband voordat u aan de spaninrichtingen werkt', 'Draai de contramoer los, draai de stang en zet de contramoer weer vast', 'Verstel beide kanten evenveel om de trommel haaks te houden', 'Montagebouten en hendel zijn niet inbegrepen'],
    buildNote: 'Maten voor selectie. Controleer asmaat, slag en gatenpatroon voordat u bestelt.',
    appH: 'Toepassingen', apps: ['Keertrommels van transportbanden', 'Doseerbanden en korte transportbanden', 'Andere assen die met een schroef worden versteld'],
    supportH: 'Ondersteuning door Q2 Machines',
    supportHtml: `Wij ontwerpen en bouwen complete transportbanden, maken trommelassen en <a href="/products/power-transmission-equipment/shaft-bushings/">QD-klembussen en naven</a>, en repareren bestaande installaties. Hebt u alleen het lager nodig, bekijk dan onze <a href="${BEARINGS}">UCT-spanlagers</a>. Bekijk ook onze <a href="${SERVICE}">dienst transportsystemen</a>.`,
    faqH: 'Veelgestelde vragen',
    faq: [
      ['Welke spaninrichting heb ik nodig?', 'Begin met de asdiameter bij het lager: die bepaalt het lager en het frame. Kies daarna de slag.'],
      ['Is het lager inbegrepen?', 'Ja. Elke set wordt geleverd met spanlager, contramoer, aanslagbouten, railschroeven en splitpen. Montagebouten en hendel zijn niet inbegrepen.'],
      ['Hoeveel heb ik er nodig?', 'Twee per trommel, één aan elke kant.'],
      ['Vervangt hij een spaninrichting van een ander merk?', 'Alleen als de gaten overeenkomen. Het gatenpatroon is van Q2M zelf; vergelijk eerst de maten C, D, E en K met uw steunen.'],
      ['Welke trekkracht kan hij aan?', 'De toelaatbare trekkracht is op aanvraag. Stuur ons de bandspanning of de gegevens van de transportband.'],
      ['Hoe bestel ik?', 'Geef het model en het aantal op, bijvoorbeeld Q2M-TU207-12. Vermeld bij de metrische serie ook de asmaat, bijvoorbeeld Q2M-TU207M-300, 35 mm.'],
    ],
  },
  fr: {
    title: 'Ensembles Tendeurs pour Convoyeurs | Q2 Machines',
    description: "Tendeurs à vis Q2M pour convoyeurs à bande : quatre châssis, arbres en pouces et métriques de 30 à 75 mm, course jusqu'à 600 mm (24 in). Avec fiches techniques.",
    h1Html: 'Ensembles Tendeurs\u00a0| <span>TU207 à TU215</span>',
    lead: "Tendeurs à vis avec palier, pour tendre et aligner les bandes de convoyeurs. Choisissez la taille d'arbre pour trouver le palier et le châssis adaptés, puis la course.",
    sizesH: 'Tailles et poids',
    sizesNote: {
      inch: 'Autres alésages et courses sur demande. Poids calculés et approximatifs.',
      metric: "T et le poids avec palier valent pour le plus grand arbre de chaque châssis. Les arbres plus petits gagnent en course : 30 mm, 12 mm de plus ; 40 et 45 mm, 5 à 6 mm de plus ; 55 mm, 17 mm de plus ; 65 et 70 mm, 4 mm de plus. Autres courses sur demande. Poids calculés et approximatifs.",
    },
    warn: "Série métrique : toute la visserie est métrique. Ne montez pas de vis ni d'écrous en pouces.",
    dimsH: 'Cotes',
    dimsNote: {
      inch: "La disposition des trous est propre à Q2M. Comparez-la aux supports existants avant de remplacer une autre marque.",
      metric: "S dépend du palier : la taille d'arbre est entre parenthèses. T, S et J varient légèrement selon la marque du palier. La disposition des trous est propre à Q2M. Comparez-la aux supports existants avant de remplacer une autre marque. Décimales avec point.",
    },
    caption: 'Vues de dessus et de côté en position bande neuve ; TU210 représenté. Cercle en tirets : arbre en tension maximale.',
    featuresH: 'Spécifications et visserie', featuresNote: 'Vis de rails : 8, 10 ou 12, selon la course.',
    howH: "Fonctionnement d'un tendeur",
    how: "L'arbre du tambour tourne dans un palier qui coulisse entre deux rails, dans un châssis boulonné. En tournant la tige, on déplace le palier vers la plaque d'extrémité et on tend la bande. Le contre-écrou maintient le réglage. Les tendeurs travaillent par paire, un de chaque côté du tambour.",
    buildH: 'Montage et réglage',
    build: ["Consignez le convoyeur avant d'intervenir sur les tendeurs", 'Desserrez le contre-écrou, tournez la tige, puis resserrez le contre-écrou', "Déplacez les deux côtés également pour garder le tambour d'équerre", 'Les boulons de fixation et la manivelle ne sont pas inclus'],
    buildNote: "Cotes pour la sélection. Vérifiez la taille d'arbre, la course et la disposition des trous avant de commander.",
    appH: 'Applications', apps: ['Tambours de pied de convoyeurs à bande', 'Extracteurs à bande et convoyeurs courts', 'Autres arbres à réglage par vis'],
    supportH: 'Le soutien de Q2 Machines',
    supportHtml: `Nous concevons et fabriquons des convoyeurs complets, des arbres de tambour et des <a href="/products/power-transmission-equipment/shaft-bushings/">bagues et moyeux QD</a>, et réparons les équipements existants. Pour le palier seul, voir nos <a href="${BEARINGS}">paliers tendeurs UCT</a>. Voir aussi notre <a href="${SERVICE}">service de systèmes de convoyage</a>.`,
    faqH: 'Questions fréquentes',
    faq: [
      ['Quel tendeur me faut-il ?', "Commencez par le diamètre de l'arbre au palier : il détermine le palier et le châssis. Choisissez ensuite la course."],
      ['Le palier est-il inclus ?', 'Oui. Chaque ensemble est livré avec son palier tendeur, le contre-écrou, les boulons de butée, les vis de rails et la goupille. Les boulons de fixation et la manivelle ne sont pas inclus.'],
      ['Combien en faut-il ?', 'Deux par tambour, un de chaque côté.'],
      ["Remplace-t-il un tendeur d'une autre marque ?", "Seulement si les trous correspondent. La disposition est propre à Q2M : comparez d'abord les cotes C, D, E et K avec vos supports."],
      ['Quelle traction supporte-t-il ?', 'La traction admissible est sur demande. Envoyez-nous la tension de bande ou les données du convoyeur.'],
      ['Comment commander ?', "Indiquez le modèle et la quantité, par exemple Q2M-TU207-12. Pour la série métrique, ajoutez la taille d'arbre, par exemple Q2M-TU207M-300, 35 mm."],
    ],
  },
};

const renderAlt = l5(
  'Q2M screw take-up assembly: blue steel frame with yellow guide rails, adjusting rod and black take-up bearing',
  'Conjunto tensor de tornillo Q2M: bastidor de acero azul con guías amarillas, varilla de ajuste y rodamiento tensor negro',
  'Conjunto esticador de parafuso Q2M: estrutura de aço azul com guias amarelas, haste de ajuste e mancal esticador preto',
  'Q2M-schroefspaninrichting: blauw stalen frame met gele geleiders, stelstang en zwart spanlager',
  'Tendeur à vis Q2M : châssis en acier bleu avec rails de guidage jaunes, tige de réglage et palier tendeur noir');
const drawingAlt = l5(
  'Drawing of the take-up assembly, top and side views, with dimension letters A, B, C, D, E, H, J, K, P, S and T',
  'Plano del conjunto tensor, vistas superior y lateral, con las cotas A, B, C, D, E, H, J, K, P, S y T',
  'Desenho do conjunto esticador, vistas superior e lateral, com as cotas A, B, C, D, E, H, J, K, P, S e T',
  'Tekening van de spaninrichting, boven- en zijaanzicht, met maatletters A, B, C, D, E, H, J, K, P, S en T',
  "Plan de l'ensemble tendeur, vues de dessus et de côté, avec les cotes A, B, C, D, E, H, J, K, P, S et T");
const TILE = { file: `${IMG}/tile.webp`, w: 600, h: 600, alt: renderAlt };

const TAKEUP_NODES = [
  {
    id: 'conveyors',
    parent: 'bulk-material-handling',
    slug: 'conveyors',
    order: 20,
    name: l5('Conveyors', 'Transportadores', 'Transportadores', 'Transportbanden', 'Convoyeurs'),
    description: l5(
      'Conveyor components and hardware made by Q2 Machines in Trinidad, with sizes, dimensions and data sheets.',
      'Componentes y herrajes para transportadores fabricados por Q2 Machines en Trinidad, con tamaños, dimensiones y fichas técnicas.',
      'Componentes e ferragens para transportadores fabricados pela Q2 Machines em Trinidad, com tamanhos, dimensões e fichas técnicas.',
      'Componenten en toebehoren voor transportbanden, gemaakt door Q2 Machines in Trinidad, met maten, afmetingen en datasheets.',
      'Composants et accessoires de convoyeurs fabriqués par Q2 Machines à Trinidad, avec tailles, cotes et fiches techniques.'),
    intro: l5(
      'Components and hardware for belt conveyors, with dimensions and data sheets. Q2 Machines also designs, manufactures, installs and services complete conveyors from Trinidad.',
      'Componentes y herrajes para transportadores de banda, con dimensiones y fichas técnicas. Q2 Machines también diseña, fabrica, instala y mantiene transportadores completos desde Trinidad.',
      'Componentes e ferragens para transportadores de correia, com dimensões e fichas técnicas. A Q2 Machines também projeta, fabrica, instala e mantém transportadores completos desde Trinidad.',
      'Componenten en toebehoren voor transportbanden, met afmetingen en datasheets. Q2 Machines ontwerpt, bouwt, installeert en onderhoudt ook complete transportbanden vanuit Trinidad.',
      'Composants et accessoires pour convoyeurs à bande, avec cotes et fiches techniques. Q2 Machines conçoit, fabrique, installe et entretient aussi des convoyeurs complets depuis Trinidad.'),
    tileImage: TILE,
  },
  {
    id: 'conveyor-components',
    parent: 'conveyors',
    slug: 'components-hardware',
    order: 10,
    name: l5('Components & Hardware', 'Componentes y Herrajes', 'Componentes e Ferragens', 'Componenten & Toebehoren', 'Composants & Accessoires'),
    description: l5(
      'Hardware for belt conveyors from Q2 Machines: take-up assemblies and UCT bearings in inch and metric sizes.',
      'Herrajes para transportadores de banda de Q2 Machines: conjuntos tensores y rodamientos UCT en pulgadas y métricos.',
      'Ferragens para transportadores de correia da Q2 Machines: conjuntos esticadores e mancais UCT em polegadas e métricos.',
      'Toebehoren voor transportbanden van Q2 Machines: spaninrichtingen en UCT-lagers in inch- en metrische maten.',
      'Accessoires pour convoyeurs à bande de Q2 Machines : ensembles tendeurs et paliers UCT en pouces et métriques.'),
    intro: l5(
      'Hardware for new conveyors and for repairs, in inch and metric sizes. Each product has its dimensions, weights and data sheets on its page.',
      'Herrajes para transportadores nuevos y reparaciones, en pulgadas y métricos. Cada producto tiene en su página dimensiones, pesos y fichas técnicas.',
      'Ferragens para transportadores novos e reparos, em polegadas e métricas. Cada produto traz na sua página dimensões, pesos e fichas técnicas.',
      'Toebehoren voor nieuwe transportbanden en reparaties, in inch- en metrische maten. Bij elk product staan afmetingen, gewichten en datasheets op de pagina.',
      'Accessoires pour convoyeurs neufs et réparations, en pouces et métriques. Chaque produit a ses cotes, poids et fiches techniques sur sa page.'),
    tileImage: TILE,
  },
  {
    id: 'take-up-assemblies',
    parent: 'conveyor-components',
    slug: 'take-up-assemblies',
    order: 10,
    live: true,
    layout: 'takeup',   // takeupHtml in build-product-pages.js
    serviceParam: 'conveyors',
    quoteItem: 'Take-up assembly',
    name: l5('Take-Up Assemblies', 'Conjuntos Tensores', 'Conjuntos Esticadores', 'Spaninrichtingen', 'Ensembles Tendeurs'),
    description: Object.fromEntries(LANGS.map((l) => [l, COPY[l].description])),
    tileImage: TILE,
    images: [{ file: `${IMG}/render.webp`, jpg: `${IMG}/render.jpg`, w: 1123, h: 787, alt: renderAlt }],
    drawing: { file: `${IMG}/drawing.webp`, jpg: `${IMG}/drawing.jpg`, w: 1600, h: 1128, alt: drawingAlt },
    takeup: { series: SERIES, frames: FRAMES, dimNames: DIM_NAMES, featureNames: FEATURE_NAMES, common: COMMON_ROWS },
    copy: COPY,
  },
];

module.exports = { TAKEUP_NODES, TAKEUP_UI };
