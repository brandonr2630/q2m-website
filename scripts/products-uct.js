'use strict';
/**
 * Conveyor bearings: "conveyor-components" > "conveyor-bearings" > "uct-bearings" (one page, UCT204 to UCT217, inch and metric shafts).
 * Figures: products-data/uct/uct.json, read from the owner's data sheet by import-uct-sheet.py; do not edit by hand.
 * One series shows at a time (owner rule for hardware: inches only in the inch series, mm only in the metric series).
 * Filter: the one of the take-up page (products-takeup-filter.js), without travel. Page layout: uctHtml in build-product-pages.js.
 * es, pt, nl and fr need native review.
 */
const SHEET = require('./products-data/uct/uct.json');
const { TAKEUP_NODES } = require('./products-takeup');

const LANGS = ['en', 'es', 'pt', 'nl', 'fr'];
const l5 = (en, es, pt, nl, fr) => ({ en, es, pt, nl, fr });
const IMG = 'assets/products/uct-bearings';
const TAKEUPS = '/products/bulk-material-handling/conveyors/components-hardware/take-up-assemblies/';
const SERVICE = '/services/conveyor-systems.html';

// ── FIGURES ─────────────────────────────────────────────────
const DIMS = Object.keys(SHEET.housings[0].metric.dims);
const housing = (unit) => SHEET.housings.find((h) => h.unit === unit);
// Shaft sizes the take-up page can be opened with
const takeup = TAKEUP_NODES.find((n) => n.takeup).takeup.series;
const known = (series, frame, shaft) => takeup[series].frames[frame].some(([bore]) => bore === shaft);
function row(series, unit, shaft, h, two) {
  const v = h[series];
  const query = [series === 'metric' && 'units=metric', h.frame && known(series, h.frame, shaft) && `shaft=${encodeURIComponent(shaft)}`].filter(Boolean).join('&');
  return { unit, shaft, two: !!two, housing: h.unit, fits: [[shaft, unit]], weight: v.weight, C: v.C, C0: v.C0, frame: h.frame, frameQuery: query && `?${query}` };
}
const SERIES = {
  inch: { unit: 'in', force: 'lbf', mass: 'lb', rows: SHEET.inch.map((r) => row('inch', r.unit, r.shaft, housing(r.unit.slice(0, 6)), r.two)) },
  metric: { unit: 'mm', force: 'kN', mass: 'kg', rows: SHEET.housings.map((h) => row('metric', h.unit, h.d, h)) },
};
for (const s of ['inch', 'metric']) SERIES[s].dims = SHEET.housings.map((h) => [h.unit, DIMS.map((k) => h[s].dims[k])]);

// ── LABELS ──────────────────────────────────────────────────
const UCT_UI = {
  uct_unit: l5('Unit number', 'Número de unidad', 'Número da unidade', 'Type', 'Référence'),
  uct_housing: l5('Housing', 'Soporte', 'Caixa', 'Huis', 'Corps'),
  uct_shaft: l5('Shaft', 'Eje', 'Eixo', 'As', 'Arbre'),
  uct_weight: l5('Weight', 'Peso', 'Peso', 'Gewicht', 'Poids'),
  uct_dynamic: l5('Dynamic load C', 'Carga dinámica C', 'Carga dinâmica C', 'Dynamisch draaggetal C', 'Charge dynamique C'),
  uct_static: l5('Static load C0', 'Carga estática C0', 'Carga estática C0', 'Statisch draaggetal C0', 'Charge statique C0'),
  uct_frame: l5('Q2M take-up frame', 'Bastidor tensor Q2M', 'Estrutura esticadora Q2M', 'Q2M-spanframe', 'Châssis tendeur Q2M'),
};
const DIM_NAMES = {
  d: l5('Shaft diameter', 'Diámetro del eje', 'Diâmetro do eixo', 'Asdiameter', "Diamètre de l'arbre"),
  L: l5('Overall length', 'Longitud total', 'Comprimento total', 'Totale lengte', 'Longueur totale'),
  L1: l5('Rod end face to shaft centre', 'Cara del lado de la varilla al centro del eje', 'Face do lado da haste ao centro do eixo', 'Vlak aan stangzijde tot hart as', "Face côté tige à l'axe de l'arbre"),
  L2: l5('Rod end face to nut slot', 'Cara del lado de la varilla a la ranura de la tuerca', 'Face do lado da haste ao rasgo da porca', 'Vlak aan stangzijde tot moersleuf', "Face côté tige au logement d'écrou"),
  L3: l5('Guide length', 'Longitud de la guía', 'Comprimento da guia', 'Lengte geleiding', 'Longueur de guidage'),
  H: l5('Overall height', 'Altura total', 'Altura total', 'Totale hoogte', 'Hauteur totale'),
  H1: l5('Height between guide slots', 'Altura entre ranuras de guía', 'Altura entre ranhuras de guia', 'Hoogte tussen geleidegroeven', 'Hauteur entre rainures de guidage'),
  H2: l5('Height at the rod end', 'Altura del lado de la varilla', 'Altura do lado da haste', 'Hoogte aan stangzijde', 'Hauteur côté tige'),
  A: l5('Width at the rod end', 'Ancho del lado de la varilla', 'Largura do lado da haste', 'Breedte aan stangzijde', 'Largeur côté tige'),
  A1: l5('Guide slot width', 'Ancho de la ranura de guía', 'Largura da ranhura de guia', 'Breedte geleidegroef', 'Largeur de la rainure de guidage'),
  A2: l5('Housing width at the guides', 'Ancho del soporte en las guías', 'Largura da caixa nas guias', 'Breedte huis bij geleiding', 'Largeur du corps aux guides'),
  N: l5('Rod hole diameter', 'Diámetro del agujero de la varilla', 'Diâmetro do furo da haste', 'Stanggatdiameter', 'Diamètre du trou de tige'),
  N1: l5('Nut slot length', 'Largo de la ranura de la tuerca', 'Comprimento do rasgo da porca', 'Lengte moersleuf', "Longueur du logement d'écrou"),
  N2: l5('Nut slot height', 'Alto de la ranura de la tuerca', 'Altura do rasgo da porca', 'Hoogte moersleuf', "Hauteur du logement d'écrou"),
  B: l5('Insert width', 'Ancho del inserto', 'Largura do inserto', 'Breedte inzetlager', "Largeur de l'insert"),
};

// ── PAGE TEXT ───────────────────────────────────────────────
const COPY = {
  en: {
    title: 'UCT Take-Up Bearings, UCT204 to UCT217 | Q2 Machines',
    description: 'UCT take-up bearings for conveyors: 45 units for 20 to 85 mm and 3/4 to 3-1/4 in shafts. Dimensions, weights, load ratings, matching frames and data sheet.',
    h1Html: 'UCT Take-Up Bearings\u00a0| <span>UCT204 to UCT217</span>',
    lead: 'Take-up bearing units for conveyor pulley shafts: a self-aligning insert in a slotted cast iron housing that slides in the take-up frame. Choose the shaft size to find the unit number.',
    sizesH: 'Sizes and load ratings',
    sizesNote: {
      inch: '* Two housing sizes take this shaft: match the old unit number or L1. Weights are approximate. Load ratings are radial and for the bearing only, not the pull on the housing or frame.',
      metric: 'Weights are approximate. Load ratings are radial and for the bearing only, not the pull on the housing or frame.',
    },
    dimsH: 'Dimensions', dimsNote: 'Dimensions are nominal. All units with the same housing number share these dimensions.',
    caption: 'Left: face view. Right: end view, on the rod hole.',
    howH: 'Construction',
    how: 'The UC insert aligns itself in the housing and is held on the shaft by two set screws. The cast iron housing is made to JIS sizes. Slots along the top and bottom run on the guide rails of the take-up frame, and the adjusting rod passes through the hole at the end. The unit can be regreased.',
    buildH: 'Replacing a worn unit',
    build: ['Lock out the conveyor before removing a bearing', 'Read the number on the housing or insert', 'No number: measure d, A1, H1 and L1, or send us a photo', 'If one bearing has failed from wear, replace both sides'],
    buildNote: 'Not interchangeable with wide-slot, UCTX or UCT300 units, even at the same shaft size.',
    appH: 'Applications', apps: ['Tail and take-up pulleys of belt conveyors', 'Screw take-up frames', 'Other shafts that need position adjustment'],
    supportH: 'Support from Q2 Machines',
    supportHtml: `We make the <a href="${TAKEUPS}">take-up assemblies</a> these bearings run in, and design, build and repair complete conveyors. See our <a href="${SERVICE}">conveyor systems service</a>.`,
    faqH: 'Frequently asked questions',
    faq: [
      ['What does the unit number mean?', 'UCT210 is the housing size, with a metric bore. A suffix gives an inch shaft in sixteenths: UCT210-31 takes a 1-15/16 in shaft.'],
      ['Why are there two units for some shafts?', '1-1/4 in and 2 in shafts are made in two housing sizes. Match the old unit number, or measure L1.'],
      ['Can I use the load rating as the belt pull?', 'No. C and C0 are radial ratings for the bearing only. They do not give the pull that the housing or the frame can take.'],
      ['Which take-up frame fits my bearing?', 'The table names the Q2M frame for UCT206 to UCT215. For other sizes, contact us.'],
      ['How do I order?', 'Give the unit number and quantity, for example UCT210-31. For a metric shaft use the plain number, for example UCT210.'],
    ],
  },
  es: {
    title: 'Rodamientos Tensores UCT204 a UCT217 | Q2 Machines',
    description: 'Rodamientos tensores UCT para transportadores: 45 unidades para ejes de 20 a 85 mm y de 3/4 a 3-1/4 in. Dimensiones, pesos, cargas y ficha técnica.',
    h1Html: 'Rodamientos Tensores UCT\u00a0| <span>UCT204 a UCT217</span>',
    lead: 'Unidades de rodamiento tensor para ejes de poleas de transportadores: un inserto autoalineable en un soporte ranurado de hierro fundido que se desliza en el bastidor tensor. Elija el tamaño del eje para encontrar el número de unidad.',
    sizesH: 'Tamaños y capacidades de carga',
    sizesNote: {
      inch: '* Dos tamaños de soporte admiten este eje: compare el número de la unidad anterior o L1. Pesos aproximados. Las cargas son radiales y solo del rodamiento, no el tiro sobre el soporte o el bastidor.',
      metric: 'Pesos aproximados. Las cargas son radiales y solo del rodamiento, no el tiro sobre el soporte o el bastidor. Decimales con punto.',
    },
    dimsH: 'Dimensiones', dimsNote: 'Dimensiones nominales. Todas las unidades con el mismo número de soporte comparten estas dimensiones.',
    caption: 'Izquierda: vista frontal. Derecha: vista del extremo, sobre el agujero de la varilla.',
    howH: 'Construcción',
    how: 'El inserto UC se alinea solo en el soporte y se fija al eje con dos prisioneros. El soporte de hierro fundido sigue las medidas JIS. Las ranuras superior e inferior corren sobre las guías del bastidor tensor, y la varilla de ajuste pasa por el agujero del extremo. La unidad es reengrasable.',
    buildH: 'Sustituir una unidad desgastada',
    build: ['Bloquee el transportador antes de retirar un rodamiento', 'Lea el número en el soporte o en el inserto', 'Sin número: mida d, A1, H1 y L1, o envíenos una foto', 'Si un rodamiento falló por desgaste, sustituya los dos lados'],
    buildNote: 'No es intercambiable con unidades de ranura ancha, UCTX o UCT300, aunque el eje sea del mismo tamaño.',
    appH: 'Aplicaciones', apps: ['Poleas de cola y tensoras de transportadores de banda', 'Bastidores tensores de tornillo', 'Otros ejes que requieren ajuste de posición'],
    supportH: 'Soporte de Q2 Machines',
    supportHtml: `Fabricamos los <a href="${TAKEUPS}">conjuntos tensores</a> en los que trabajan estos rodamientos, y diseñamos, construimos y reparamos transportadores completos. Consulte nuestro <a href="${SERVICE}">servicio de sistemas de transporte</a>.`,
    faqH: 'Preguntas frecuentes',
    faq: [
      ['¿Qué significa el número de unidad?', 'UCT210 es el tamaño del soporte, con agujero métrico. Un sufijo indica un eje en dieciseisavos de pulgada: UCT210-31 es para un eje de 1-15/16 in.'],
      ['¿Por qué hay dos unidades para algunos ejes?', 'Los ejes de 1-1/4 in y 2 in existen en dos tamaños de soporte. Compare el número de la unidad anterior o mida L1.'],
      ['¿Puedo usar la capacidad de carga como tiro de la banda?', 'No. C y C0 son cargas radiales solo del rodamiento. No indican el tiro que soportan el soporte o el bastidor.'],
      ['¿Qué bastidor tensor corresponde a mi rodamiento?', 'La tabla indica el bastidor Q2M para UCT206 a UCT215. Para otros tamaños, contáctenos.'],
      ['¿Cómo hago un pedido?', 'Indique el número de unidad y la cantidad, por ejemplo UCT210-31. Para un eje métrico use el número sin sufijo, por ejemplo UCT210.'],
    ],
  },
  pt: {
    title: 'Mancais Esticadores UCT204 a UCT217 | Q2 Machines',
    description: 'Mancais esticadores UCT para transportadores: 45 unidades para eixos de 20 a 85 mm e de 3/4 a 3-1/4 in. Dimensões, pesos, cargas e ficha técnica.',
    h1Html: 'Mancais Esticadores UCT\u00a0| <span>UCT204 a UCT217</span>',
    lead: 'Unidades de mancal esticador para eixos de tambores de transportadores: um inserto autocompensador em uma caixa ranhurada de ferro fundido que desliza na estrutura esticadora. Escolha o tamanho do eixo para encontrar o número da unidade.',
    sizesH: 'Tamanhos e capacidades de carga',
    sizesNote: {
      inch: '* Dois tamanhos de caixa aceitam este eixo: compare o número da unidade antiga ou L1. Pesos aproximados. As cargas são radiais e apenas do rolamento, não a tração sobre a caixa ou a estrutura.',
      metric: 'Pesos aproximados. As cargas são radiais e apenas do rolamento, não a tração sobre a caixa ou a estrutura. Decimais com ponto.',
    },
    dimsH: 'Dimensões', dimsNote: 'Dimensões nominais. Todas as unidades com o mesmo número de caixa têm estas dimensões.',
    caption: 'Esquerda: vista frontal. Direita: vista da extremidade, sobre o furo da haste.',
    howH: 'Construção',
    how: 'O inserto UC se alinha sozinho na caixa e é preso ao eixo por dois parafusos de fixação. A caixa de ferro fundido segue as medidas JIS. As ranhuras superior e inferior correm sobre as guias da estrutura esticadora, e a haste de ajuste passa pelo furo da extremidade. A unidade pode ser relubrificada.',
    buildH: 'Substituir uma unidade gasta',
    build: ['Bloqueie o transportador antes de remover um mancal', 'Leia o número na caixa ou no inserto', 'Sem número: meça d, A1, H1 e L1, ou envie uma foto', 'Se um mancal falhou por desgaste, substitua os dois lados'],
    buildNote: 'Não é intercambiável com unidades de ranhura larga, UCTX ou UCT300, mesmo com o mesmo tamanho de eixo.',
    appH: 'Aplicações', apps: ['Tambores de retorno e esticadores de transportadores de correia', 'Estruturas esticadoras de parafuso', 'Outros eixos que precisam de ajuste de posição'],
    supportH: 'Suporte da Q2 Machines',
    supportHtml: `Fabricamos os <a href="${TAKEUPS}">conjuntos esticadores</a> em que estes mancais trabalham, e projetamos, construímos e reparamos transportadores completos. Veja nosso <a href="${SERVICE}">serviço de sistemas de transporte</a>.`,
    faqH: 'Perguntas frequentes',
    faq: [
      ['O que significa o número da unidade?', 'UCT210 é o tamanho da caixa, com furo métrico. Um sufixo indica um eixo em dezesseis avos de polegada: UCT210-31 é para um eixo de 1-15/16 in.'],
      ['Por que há duas unidades para alguns eixos?', 'Os eixos de 1-1/4 in e 2 in existem em dois tamanhos de caixa. Compare o número da unidade antiga ou meça L1.'],
      ['Posso usar a capacidade de carga como tração da correia?', 'Não. C e C0 são cargas radiais apenas do rolamento. Não indicam a tração que a caixa ou a estrutura suporta.'],
      ['Qual estrutura esticadora serve para o meu mancal?', 'A tabela indica a estrutura Q2M para UCT206 a UCT215. Para outros tamanhos, fale conosco.'],
      ['Como faço o pedido?', 'Informe o número da unidade e a quantidade, por exemplo UCT210-31. Para um eixo métrico use o número sem sufixo, por exemplo UCT210.'],
    ],
  },
  nl: {
    title: 'UCT-Spanlagers, UCT204 tot UCT217 | Q2 Machines',
    description: 'UCT-spanlagers voor transportbanden: 45 typen voor assen van 20 tot 85 mm en 3/4 tot 3-1/4 in. Met afmetingen, gewichten, draaggetallen en datasheet.',
    h1Html: 'UCT-Spanlagers\u00a0| <span>UCT204 tot UCT217</span>',
    lead: 'Spanlagereenheden voor trommelassen van transportbanden: een zelfinstellend inzetlager in een gietijzeren huis met groeven, dat in het spanframe schuift. Kies de asmaat om het type te vinden.',
    sizesH: 'Maten en draaggetallen',
    sizesNote: {
      inch: '* Twee huismaten passen op deze as: vergelijk het oude typenummer of L1. Gewichten zijn bij benadering. Draaggetallen zijn radiaal en alleen voor het lager, niet voor de trekkracht op huis of frame.',
      metric: 'Gewichten zijn bij benadering. Draaggetallen zijn radiaal en alleen voor het lager, niet voor de trekkracht op huis of frame. Decimalen met punt.',
    },
    dimsH: 'Afmetingen', dimsNote: 'Nominale maten. Alle typen met hetzelfde huisnummer hebben deze afmetingen.',
    caption: 'Links: vooraanzicht. Rechts: eindaanzicht, op het stanggat.',
    howH: 'Opbouw',
    how: 'Het UC-inzetlager stelt zichzelf in het huis en wordt met twee stelschroeven op de as geborgd. Het gietijzeren huis heeft JIS-maten. De groeven boven en onder lopen over de geleiders van het spanframe, en de stelstang gaat door het gat aan het uiteinde. De eenheid is nasmeerbaar.',
    buildH: 'Een versleten lager vervangen',
    build: ['Vergrendel de transportband voordat u een lager verwijdert', 'Lees het nummer op het huis of het inzetlager', 'Geen nummer: meet d, A1, H1 en L1, of stuur ons een foto', 'Is één lager door slijtage defect, vervang dan beide kanten'],
    buildNote: 'Niet uitwisselbaar met typen met brede groef, UCTX of UCT300, ook niet bij dezelfde asmaat.',
    appH: 'Toepassingen', apps: ['Keer- en spantrommels van transportbanden', 'Schroefspanframes', 'Andere assen die in positie versteld moeten worden'],
    supportH: 'Ondersteuning door Q2 Machines',
    supportHtml: `Wij maken de <a href="${TAKEUPS}">spaninrichtingen</a> waarin deze lagers lopen, en ontwerpen, bouwen en repareren complete transportbanden. Bekijk onze <a href="${SERVICE}">dienst transportsystemen</a>.`,
    faqH: 'Veelgestelde vragen',
    faq: [
      ['Wat betekent het typenummer?', 'UCT210 is de huismaat, met metrische boring. Een achtervoegsel geeft een inch-as in zestienden: UCT210-31 past op een as van 1-15/16 in.'],
      ['Waarom zijn er voor sommige assen twee typen?', 'Assen van 1-1/4 in en 2 in bestaan in twee huismaten. Vergelijk het oude typenummer of meet L1.'],
      ['Kan ik het draaggetal als bandtrek gebruiken?', 'Nee. C en C0 zijn radiale draaggetallen van alleen het lager. Ze geven niet de trekkracht die het huis of het frame aankan.'],
      ['Welk spanframe past bij mijn lager?', 'De tabel noemt het Q2M-frame voor UCT206 tot UCT215. Neem voor andere maten contact met ons op.'],
      ['Hoe bestel ik?', 'Geef het typenummer en het aantal op, bijvoorbeeld UCT210-31. Gebruik voor een metrische as het nummer zonder achtervoegsel, bijvoorbeeld UCT210.'],
    ],
  },
  fr: {
    title: 'Paliers Tendeurs UCT204 à UCT217 | Q2 Machines',
    description: 'Paliers tendeurs UCT pour convoyeurs : 45 références pour arbres de 20 à 85 mm et de 3/4 à 3-1/4 in. Cotes, poids, charges et fiche technique.',
    h1Html: 'Paliers Tendeurs UCT\u00a0| <span>UCT204 à UCT217</span>',
    lead: "Paliers tendeurs pour arbres de tambours de convoyeurs : un insert auto-aligneur dans un corps rainuré en fonte qui coulisse dans le châssis tendeur. Choisissez la taille d'arbre pour trouver la référence.",
    sizesH: 'Tailles et charges',
    sizesNote: {
      inch: "* Deux tailles de corps acceptent cet arbre : comparez l'ancienne référence ou L1. Poids approximatifs. Les charges sont radiales et valent pour le roulement seul, pas pour la traction sur le corps ou le châssis.",
      metric: 'Poids approximatifs. Les charges sont radiales et valent pour le roulement seul, pas pour la traction sur le corps ou le châssis. Décimales avec point.',
    },
    dimsH: 'Cotes', dimsNote: 'Cotes nominales. Toutes les références avec le même numéro de corps ont ces cotes.',
    caption: 'À gauche : vue de face. À droite : vue en bout, sur le trou de tige.',
    howH: 'Construction',
    how: "L'insert UC s'aligne de lui-même dans le corps et se fixe sur l'arbre par deux vis de blocage. Le corps en fonte suit les cotes JIS. Les rainures du haut et du bas coulissent sur les rails du châssis tendeur, et la tige de réglage passe par le trou en bout. Le palier est regraissable.",
    buildH: 'Remplacer un palier usé',
    build: ['Consignez le convoyeur avant de retirer un palier', "Lisez le numéro sur le corps ou l'insert", 'Sans numéro : mesurez d, A1, H1 et L1, ou envoyez-nous une photo', 'Si un palier est hors service par usure, remplacez les deux côtés'],
    buildNote: "Non interchangeable avec les modèles à rainure large, UCTX ou UCT300, même pour la même taille d'arbre.",
    appH: 'Applications', apps: ['Tambours de pied et de tension de convoyeurs à bande', 'Châssis tendeurs à vis', 'Autres arbres à réglage de position'],
    supportH: 'Le soutien de Q2 Machines',
    supportHtml: `Nous fabriquons les <a href="${TAKEUPS}">ensembles tendeurs</a> dans lesquels ces paliers travaillent, et nous concevons, construisons et réparons des convoyeurs complets. Voir notre <a href="${SERVICE}">service de systèmes de convoyage</a>.`,
    faqH: 'Questions fréquentes',
    faq: [
      ['Que signifie la référence ?', "UCT210 est la taille du corps, avec alésage métrique. Un suffixe indique un arbre en seizièmes de pouce : UCT210-31 convient à un arbre de 1-15/16 in."],
      ['Pourquoi deux références pour certains arbres ?', "Les arbres de 1-1/4 in et 2 in existent en deux tailles de corps. Comparez l'ancienne référence ou mesurez L1."],
      ['Puis-je utiliser la charge comme traction de bande ?', "Non. C et C0 sont des charges radiales du roulement seul. Elles n'indiquent pas la traction que le corps ou le châssis supporte."],
      ['Quel châssis tendeur convient à mon palier ?', 'Le tableau indique le châssis Q2M pour UCT206 à UCT215. Pour les autres tailles, contactez-nous.'],
      ['Comment commander ?', 'Indiquez la référence et la quantité, par exemple UCT210-31. Pour un arbre métrique, utilisez la référence sans suffixe, par exemple UCT210.'],
    ],
  },
};

const renderAlt = l5(
  'UCT take-up bearing: blue cast iron housing with guide slots, rod hole and silver insert with set screws',
  'Rodamiento tensor UCT: soporte de hierro fundido azul con ranuras de guía, agujero para la varilla e inserto plateado con prisioneros',
  'Mancal esticador UCT: caixa de ferro fundido azul com ranhuras de guia, furo para a haste e inserto prateado com parafusos de fixação',
  'UCT-spanlager: blauw gietijzeren huis met geleidegroeven, stanggat en zilverkleurig inzetlager met stelschroeven',
  'Palier tendeur UCT : corps en fonte bleu avec rainures de guidage, trou de tige et insert argenté à vis de blocage');
const letters = ['d', ...DIMS].join(', ');
const drawingAlt = l5(
  `Drawing of the UCT bearing, face and end views, with dimension letters ${letters}`,
  `Plano del rodamiento UCT, vistas frontal y del extremo, con las cotas ${letters}`,
  `Desenho do mancal UCT, vistas frontal e da extremidade, com as cotas ${letters}`,
  `Tekening van het UCT-lager, voor- en eindaanzicht, met maatletters ${letters}`,
  `Plan du palier UCT, vues de face et en bout, avec les cotes ${letters}`);
const TILE = { file: `${IMG}/tile.webp`, w: 600, h: 600, alt: renderAlt };

const UCT_NODES = [
  {
    id: 'conveyor-bearings',
    parent: 'conveyor-components',
    slug: 'bearings',
    order: 20,
    name: l5('Bearings', 'Rodamientos', 'Mancais', 'Lagers', 'Paliers'),
    description: l5(
      'Bearing units for belt conveyors from Q2 Machines, for inch and metric shafts, with dimensions, load ratings and data sheets.',
      'Unidades de rodamiento para transportadores de banda de Q2 Machines, para ejes en pulgadas y métricos, con dimensiones, cargas y fichas técnicas.',
      'Mancais para transportadores de correia da Q2 Machines, para eixos em polegadas e métricos, com dimensões, cargas e fichas técnicas.',
      'Lagereenheden voor transportbanden van Q2 Machines, voor inch- en metrische assen, met afmetingen, draaggetallen en datasheets.',
      'Paliers pour convoyeurs à bande de Q2 Machines, pour arbres en pouces et métriques, avec cotes, charges et fiches techniques.'),
    intro: l5(
      'Bearing units for conveyor shafts, in inch and metric sizes. Choose a series to find the unit for your shaft, with its dimensions and load ratings.',
      'Unidades de rodamiento para ejes de transportadores, en pulgadas y métricas. Elija una serie para encontrar la unidad para su eje, con sus dimensiones y cargas.',
      'Mancais para eixos de transportadores, em polegadas e métricos. Escolha uma série para encontrar a unidade para o seu eixo, com dimensões e cargas.',
      'Lagereenheden voor assen van transportbanden, in inch- en metrische maten. Kies een serie om het type voor uw as te vinden, met afmetingen en draaggetallen.',
      'Paliers pour arbres de convoyeurs, en pouces et métriques. Choisissez une série pour trouver la référence adaptée à votre arbre, avec cotes et charges.'),
    tileImage: TILE,
  },
  {
    id: 'uct-bearings',
    parent: 'conveyor-bearings',
    slug: 'uct-take-up-bearings',
    order: 10,
    live: true,
    layout: 'uct',   // uctHtml in build-product-pages.js
    serviceParam: 'conveyors',
    quoteItem: 'UCT take-up bearing',
    name: l5('UCT Take-Up Bearings', 'Rodamientos Tensores UCT', 'Mancais Esticadores UCT', 'UCT-Spanlagers', 'Paliers Tendeurs UCT'),
    description: Object.fromEntries(LANGS.map((l) => [l, COPY[l].description])),
    tileImage: TILE,
    sheet: `${IMG}/datasheets/${SHEET.sheet}`,
    images: [{ file: `${IMG}/render.webp`, jpg: `${IMG}/render.jpg`, w: 1600, h: 1220, alt: renderAlt }],
    drawing: { file: `${IMG}/drawing.webp`, jpg: `${IMG}/drawing.jpg`, w: 1600, h: 830, alt: drawingAlt },
    uct: { series: SERIES, dims: DIMS, dimNames: DIM_NAMES, frames: TAKEUPS },
    copy: COPY,
  },
];

module.exports = { UCT_NODES, UCT_UI };
