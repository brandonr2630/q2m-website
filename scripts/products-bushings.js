'use strict';
/**
 * Shaft bushings: the "shaft-bushings" category and the "qd-bushings" family (Type E, 38 inch bores).
 * Everything follows the owner's data sheet (Q2M-QD-Bushing-Type-E-data-sheet.pdf, 2026-12-23); bores and weights are in
 * products-data/qd/e-bores.json. Torque capacity is the bushing's own; the page adds that the shaft or key can limit it. Metric bores and other sizes come later.
 * es, pt, nl and fr need native review.
 */
const BORES = require('./products-data/qd/e-bores.json');
const IMG = 'assets/products/qd-bushings';
const l5 = (en, es, pt, nl, fr) => ({ en, es, pt, nl, fr });

const QD_UI = {
  col_bore: l5('Bore', 'Agujero', 'Furo', 'Boring', 'Alésage'),
  col_boremm: l5('Bore', 'Agujero', 'Furo', 'Boring', 'Alésage'),
  col_keyway: l5('Keyway', 'Chavetero', 'Rasgo de chaveta', 'Spiebaan', 'Rainure'),
  col_lb: l5('Weight', 'Peso', 'Peso', 'Gewicht', 'Poids'),
  col_kg: l5('Weight', 'Peso', 'Peso', 'Gewicht', 'Poids'),
};

// Row ids use the decimal bore (QD-E-2.0625); an id can go in a ?item= quote link
const decimal = (b) => b.split('-').reduce((sum, p) => sum + p.split('/').map(Number).reduce((a, n) => a / n), 0);
const rows = BORES.map(([bore, boremm, keyway, lb, kg]) => ({ id: `QD-E-${decimal(bore)}`, model: `QD E ${bore}`, bore, boremm, keyway, lb, kg }));

// Data sheet dimensions: [ref, name per language, in, mm]
const DIMS = [
  ['A', l5('Flange thickness', 'Espesor de la brida', 'Espessura do flange', 'Flensdikte', 'Épaisseur de la bride'), '0.750', '19.0'],
  ['B', l5('Large end of taper', 'Extremo mayor del cono', 'Extremidade maior do cone', 'Grootste conusdiameter', 'Grand diamètre du cône'), '3.834', '97.4'],
  ['D', l5('Flange diameter', 'Diámetro de la brida', 'Diâmetro do flange', 'Flensdiameter', 'Diamètre de la bride'), '6.000', '152.4'],
  ['E', l5('Length behind flange', 'Longitud detrás de la brida', 'Comprimento atrás do flange', 'Lengte achter de flens', 'Longueur derrière la bride'), '1.875', '47.6'],
  ['F', l5('Taper length', 'Longitud del cono', 'Comprimento do cone', 'Conuslengte', 'Longueur du cône'), '1.625', '41.3'],
  ['L', l5('Overall length', 'Longitud total', 'Comprimento total', 'Totale lengte', 'Longueur totale'), '2.625', '66.7'],
  ['BC', l5('Bolt circle', 'Círculo de pernos', 'Círculo de furos', 'Steekcirkel', 'Cercle de perçage'), '5.000', '127.0'],
];
const FEATURES = [
  [l5('Type', 'Tipo', 'Tipo', 'Type', 'Type'), l5('QD Type E, split taper with flange', 'QD tipo E, cono partido con brida', 'QD tipo E, cone bipartido com flange', 'QD type E, gespleten conus met flens', 'QD type E, cône fendu avec bride')],
  [l5('Material', 'Material', 'Material', 'Materiaal', 'Matériau'), l5('Ductile iron, ASTM A536 65-45-12', 'Hierro dúctil, ASTM A536 65-45-12', 'Ferro dúctil, ASTM A536 65-45-12', 'Nodulair gietijzer, ASTM A536 65-45-12', 'Fonte ductile, ASTM A536 65-45-12')],
  [l5('Finish', 'Acabado', 'Acabamento', 'Afwerking', 'Finition'), l5('Black oxide', 'Óxido negro', 'Óxido negro', 'Zwart geoxideerd', 'Oxyde noir')],
  [l5('Torque capacity', 'Capacidad de par', 'Capacidade de torque', 'Koppelcapaciteit', 'Capacité de couple'), l5('20,000 lb·in (2,260 N·m), all bores ‡', '20 000 lb·in (2260 N·m), todos los agujeros ‡', '20 000 lb·in (2260 N·m), todos os furos ‡', '20 000 lb·in (2260 N·m), alle boringen ‡', '20 000 lb·in (2260 N·m), tous les alésages ‡')],
  [l5('Taper', 'Conicidad', 'Conicidade', 'Coniciteit', 'Conicité'), l5('3/4 in per ft on diameter (1°47\'24" ±2\' per side)', '3/4 in por pie en el diámetro (1°47\'24" ±2\' por lado)', '3/4 in por pé no diâmetro (1°47\'24" ±2\' por lado)', '3/4 in per voet op de diameter (1°47\'24" ±2\' per zijde)', '3/4 in par pied sur le diamètre (1°47\'24" ±2\' par côté)')],
  [l5('Taper contact', 'Contacto del cono', 'Contato do cone', 'Conuscontact', 'Portée du cône'), l5('80% minimum on ring gauge (ref. MPTA-B6i)', '80 % mínimo con calibre de anillo (ref. MPTA-B6i)', 'Mínimo de 80% com calibrador anel (ref. MPTA-B6i)', 'Minimaal 80% op ringkaliber (ref. MPTA-B6i)', '80 % minimum à la bague calibre (réf. MPTA-B6i)')],
  [l5('Bore tolerance', 'Tolerancia del agujero', 'Tolerância do furo', 'Boringtolerantie', "Tolérance d'alésage"), l5(...Array(5).fill('+0.002 / -0.000 in (+0.05 / -0.00 mm)'))],
  [l5('Keyway tolerance', 'Tolerancia del chavetero', 'Tolerância do rasgo', 'Spiebaantolerantie', 'Tolérance de la rainure'), l5('Width +0.002 in (+0.003 over 1/2 in), height +0.010 in', 'Ancho +0.002 in (+0.003 en más de 1/2 in), altura +0.010 in', 'Largura +0.002 in (+0.003 acima de 1/2 in), altura +0.010 in', 'Breedte +0.002 in (+0.003 boven 1/2 in), hoogte +0.010 in', 'Largeur +0.002 in (+0.003 au-delà de 1/2 in), hauteur +0.010 in')],
  [l5('Flange holes', 'Agujeros de la brida', 'Furos do flange', 'Flensgaten', 'Trous de la bride'), l5('3 clearance + 3 tapped 1/2-13 UNC (jacking off)', '3 pasantes + 3 roscados 1/2-13 UNC (extracción)', '3 passantes + 3 roscados 1/2-13 UNC (extração)', '3 doorlopend + 3 met draad 1/2-13 UNC (afdrukken)', '3 lisses + 3 taraudés 1/2-13 UNC (extraction)')],
  [l5('Hardware included', 'Tornillería incluida', 'Ferragens incluídas', 'Meegeleverd', 'Visserie fournie'), l5(
    '3 cap screws 1/2-13 UNC × 2-3/4 in, Grade 5; set screw 3/8-16 UNC × 1 to 1-1/2 in, over the key; key for shallow keyways †',
    '3 tornillos 1/2-13 UNC × 2-3/4 in, grado 5; prisionero 3/8-16 UNC × 1 a 1-1/2 in, sobre la chaveta; chaveta para chaveteros poco profundos †',
    '3 parafusos 1/2-13 UNC × 2-3/4 in, grau 5; parafuso de fixação 3/8-16 UNC × 1 a 1-1/2 in, sobre a chaveta; chaveta para rasgos rasos †',
    '3 bouten 1/2-13 UNC × 2-3/4 in, Grade 5; stelschroef 3/8-16 UNC × 1 tot 1-1/2 in, boven de spie; spie voor ondiepe spiebanen †',
    '3 vis 1/2-13 UNC × 2-3/4 in, grade 5 ; vis de pression 3/8-16 UNC × 1 à 1-1/2 in, sur la clavette ; clavette pour rainures peu profondes †')],
];
const dims = (l) => DIMS.map(([ref, name, inch, mm]) => [ref, name[l], inch, mm]);
const features = (l) => FEATURES.map(([k, v]) => [k[l], v[l]]);

// Matching weld-on hub (data sheet Q2M-QD-Hub-Type-E; owner's FreeCAD model QD-E_HUB, ASTM A36): [ref, name, in, mm]
const HUB_DIMS = [
  ['A', DIMS[0][1], '0.325', '8.3'],
  ['B', l5('Bore, large end', 'Agujero, extremo mayor', 'Furo, extremidade maior', 'Boring, grootste diameter', 'Alésage, grand diamètre'), '3.830', '97.3'],
  ['C', l5('Bore, small end', 'Agujero, extremo menor', 'Furo, extremidade menor', 'Boring, kleinste diameter', 'Alésage, petit diamètre'), '3.728', '94.7'],
  ['D', DIMS[2][1], '6.250', '158.8'],
  ['P', l5('Body diameter', 'Diámetro del cuerpo', 'Diâmetro do corpo', 'Diameter van het lichaam', 'Diamètre du corps'), '6.000', '152.4'],
  ['L', DIMS[5][1], '1.625', '41.3'],
  ['BC', DIMS[6][1], '5.000', '127.0'],
];
const hubDims = (l) => HUB_DIMS.map(([ref, name, inch, mm]) => [ref, name[l], inch, mm]);
const hubAlt = l5(
  'Drawing of the weld-on hub for QD Type E bushings: view on the bushing side and section through a bolt hole, with dimension letters A, B, C, D, P, L and BC',
  'Plano del cubo soldable para bujes QD tipo E: vista del lado del buje y sección por un agujero, con las cotas A, B, C, D, P, L y BC',
  'Desenho do cubo soldável para buchas QD tipo E: vista do lado da bucha e corte por um furo, com as cotas A, B, C, D, P, L e BC',
  'Tekening van de lasnaaf voor QD-klembussen type E: aanzicht op de buszijde en doorsnede door een boutgat, met maatletters A, B, C, D, P, L en BC',
  'Plan du moyeu à souder pour bagues QD type E : vue côté bague et coupe par un trou, avec les cotes A, B, C, D, P, L et BC');

const tileAlt = l5('QD shaft bushing schematic', 'Esquema de buje QD', 'Esquema de bucha QD', 'Schema van QD-klembus', 'Schéma de moyeu amovible QD');
const renderAlt = l5(
  'Q2M QD Type E bushing with keyway, saw cut, set screw hole and six flange holes',
  'Buje QD tipo E de Q2M con chavetero, corte, agujero para prisionero y seis agujeros en la brida',
  'Bucha QD tipo E da Q2M com rasgo de chaveta, corte, furo para parafuso de fixação e seis furos no flange',
  'Q2M QD-klembus type E met spiebaan, zaagsnede, gat voor stelschroef en zes flensgaten',
  'Moyeu amovible QD type E Q2M avec rainure de clavette, fente, trou de vis de pression et six trous de bride');
const drawingAlt = l5(
  'Drawing of the QD Type E bushing: view on the flange face and section through the bolt holes, with dimension letters A, B, D, E, F, L and BC',
  'Plano del buje QD tipo E: vista de la cara de la brida y sección por los agujeros, con las cotas A, B, D, E, F, L y BC',
  'Desenho da bucha QD tipo E: vista da face do flange e corte pelos furos, com as cotas A, B, D, E, F, L e BC',
  'Tekening van de QD-klembus type E: aanzicht op de flens en doorsnede door de boutgaten, met maatletters A, B, D, E, F, L en BC',
  'Plan du moyeu amovible QD type E : vue de la face de bride et coupe par les trous, avec les cotes A, B, D, E, F, L et BC');

const description = l5(
  'Q2M QD Type E bushings in 38 inch bores from 7/8 to 3-1/2 in, ductile iron, 20,000 lb·in. Dimensions, keyways, weights and data sheet. Made in Trinidad.',
  'Bujes QD tipo E de Q2M en 38 agujeros de 7/8 a 3-1/2 in, hierro dúctil, 20 000 lb·in. Dimensiones, chaveteros, pesos y ficha. Hechos en Trinidad.',
  'Buchas QD tipo E da Q2M em 38 furos de 7/8 a 3-1/2 in, ferro dúctil, 20 000 lb·in. Dimensões, rasgos, pesos e ficha técnica. Feitas em Trinidad.',
  'Q2M QD-klembussen type E in 38 boringen van 7/8 tot 3-1/2 in, nodulair gietijzer, 20 000 lb·in. Maten, spiebanen, gewichten en datasheet.',
  'Moyeux amovibles QD type E Q2M en 38 alésages de 7/8 à 3-1/2 in, fonte ductile, 20 000 lb·in. Cotes, rainures, poids et fiche technique.');

const LINK = '/services/fabrication-and-machining.html';
const copy = {
  en: {
    title: "QD Bushings, Type E — Trinidad | Q2 Machines",
    description: description.en,
    h1Html: "QD Bushings<br><span>Type E</span>",
    lead: 'Split taper bushings that lock a hub to a shaft and come off again without damage. Q2 Machines makes them in its own workshop, in ductile iron, to the standard QD Type E size, for pulleys, sheaves, sprockets, couplings and any other hub bored for a QD bushing.',
    facts: [["Type E", "standard QD size"], ["38 bores", "7/8 to 3-1/2 in"], ["20,000 lb·in", "bushing torque capacity"], ["3/4 in per ft", "taper on diameter"], ["3 bolts", "to fit or remove"]],
    heroCaption: "Letters refer to the dimensions table.",
    specH: '38 bores, keyways and weights',
    specNote: "Keyway is key width × keyseat depth. † Shallow keyway: rectangular key supplied, for a standard depth shaft keyseat. Keys for standard keyways are not included. Weights are calculated for ductile iron, without hardware. Other bores on application.",
    geomH: "Dimensions",
    geomNote: "Dimensions are for selection. Confirm the mating hub, shaft and key sizes before ordering. ‡ Torque capacity is for the bushing in its hub, with a clean dry taper and bolts at 60 lb·ft, before any drive service factor. The shaft or key can set a lower limit, especially on small bores.",
    geomCols: ["Ref", "Dimension", "in", "mm"],
    geom: dims('en'),
    geomExtraCols: ["Feature", "Specification"],
    geomExtra: features('en'),
    hub: { h: "Matching weld-on hub", text: "A hub for Type E bushings, made to order in ASTM A36 steel, for welding into conveyor pulleys and other fabricated parts. The body locates in the end disc, and the bushing fits from the flange side. Three 1/2-13 UNC holes are tapped through for the bushing bolts, and the taper matches the bushing. Finish the taper after welding.", caption: "Letters refer to the hub table.", button: "Hub data sheet", rows: hubDims('en') },
    howH: 'How a QD bushing works',
    how: 'The bushing is split and has a tapered barrel that fits a matching taper in the hub. Three cap screws pull the two together, and the taper closes the bushing onto the shaft with an even grip. To remove it, the same screws go into the threaded holes and push the hub off the taper.',
    buildH: 'Fitting and removal',
    build: ['Clean the shaft, bore and both tapers. Leave them dry: do not use oil or anti-seize', 'Fit the key and slide the bushing and hub into position', 'Tighten the screws evenly, a little at a time in turn, to 60 lb·ft (81 N·m)', 'Leave the gap between flange and hub open: a closed gap means the taper is not gripping', 'To remove, move the screws to the threaded holes and tighten them evenly'],
    buildNote: 'Isolate and lock out the drive before fitting or removing a bushing.',
    appH: 'Applications',
    apps: ['Conveyor head, tail and bend pulleys', 'V-belt sheaves and timing pulleys', 'Roller chain sprockets', 'Couplings, fans and mixers', 'Any other hub bored for a QD E bushing'],
    supportH: 'Support from Q2 Machines',
    supportHtml: `We machine the bushings in our own workshop, and we can also make or repair the shaft and hub they go with. See our <a href="${LINK}">fabrication and machining service</a>.`,
    faqH: 'Frequently asked questions',
    faq: [
      ['Will these fit my existing QD hub?', 'Yes, if the hub is bored for QD size E. Ours is the standard type and is interchangeable with it.'],
      ['Do you make other QD sizes?', 'Size E is the one listed here. Contact us if you need another size.'],
      ['What torque can it carry?', 'The bushing carries 20,000 lb·in (2,260 N·m) in its hub, before any drive service factor. On smaller bores the shaft or key usually sets a lower limit. Send us the shaft size, power and speed and we will check it.'],
      ['How do I order?', 'Send us the bore, key size and any options, such as the hub, or a photo and measurements of the old bushing.'],
    ],
  },
  es: {
    title: "Bujes QD, Tipo E — Trinidad | Q2 Machines",
    description: description.es,
    h1Html: "Bujes QD<br><span>Tipo E</span>",
    lead: 'Bujes cónicos partidos que fijan un cubo a un eje y se retiran sin dañarlo. Q2 Machines los fabrica en su propio taller, en hierro dúctil, en el tamaño QD estándar tipo E, para poleas, piñones, acoples y cualquier otro cubo mecanizado para buje QD.',
    facts: [["Tipo E", "tamaño QD estándar"], ["38 agujeros", "de 7/8 a 3-1/2 in"], ["20 000 lb·in", "par del buje"], ["3/4 in por pie", "conicidad en el diámetro"], ["3 tornillos", "para montar o retirar"]],
    heroCaption: "Las letras corresponden a la tabla de dimensiones.",
    specH: '38 agujeros, chaveteros y pesos',
    specNote: "Chavetero: ancho de chaveta × profundidad. † Chavetero poco profundo: se incluye chaveta rectangular, para un chavetero de profundidad estándar en el eje. Las chavetas para chaveteros estándar no están incluidas. Pesos calculados para hierro dúctil, sin tornillería; decimales con punto. Otros agujeros a consultar.",
    geomH: "Dimensiones",
    geomNote: "Dimensiones para selección. Confirme las medidas del cubo, el eje y la chaveta antes de pedir. Decimales con punto. ‡ La capacidad de par es la del buje en su cubo, con cono limpio y seco y tornillos a 60 lb·ft, antes de aplicar el factor de servicio. El eje o la chaveta pueden fijar un límite menor, sobre todo en agujeros pequeños.",
    geomCols: ["Ref.", "Dimensión", "in", "mm"],
    geom: dims('es'),
    geomExtraCols: ["Característica", "Especificación"],
    geomExtra: features('es'),
    hub: { h: "Cubo soldable a juego", text: "Un cubo para bujes tipo E, fabricado bajo pedido en acero ASTM A36, para soldar en poleas de transportadores y otras piezas fabricadas. El cuerpo se centra en el disco lateral y el buje entra por el lado de la brida. Tres agujeros 1/2-13 UNC roscados pasantes reciben los tornillos del buje, y el cono coincide con el del buje. Termine el cono después de soldar.", caption: "Las letras corresponden a la tabla del cubo.", button: "Ficha técnica del cubo", rows: hubDims('es') },
    howH: 'Cómo funciona un buje QD',
    how: 'El buje está partido y tiene un cuerpo cónico que encaja en un cono igual en el cubo. Tres tornillos juntan ambas piezas y el cono cierra el buje sobre el eje con un agarre uniforme. Para retirarlo, los mismos tornillos se colocan en los agujeros roscados y empujan el cubo fuera del cono.',
    buildH: 'Montaje y desmontaje',
    build: ['Limpie el eje, el agujero y ambos conos. Déjelos secos: no use aceite ni antiagarrotante', 'Coloque la chaveta y deslice el buje y el cubo a su posición', 'Apriete los tornillos por igual, poco a poco y por turnos, hasta 60 lb·ft (81 N·m)', 'Deje abierta la separación entre brida y cubo: si se cierra, el cono no está agarrando', 'Para retirar, pase los tornillos a los agujeros roscados y apriételos por igual'],
    buildNote: 'Aísle y bloquee el accionamiento antes de montar o retirar un buje.',
    appH: 'Aplicaciones',
    apps: ['Poleas motrices, de cola y de desvío de transportadores', 'Poleas para correas en V y dentadas', 'Piñones para cadena de rodillos', 'Acoples, ventiladores y mezcladores', 'Cualquier otro cubo mecanizado para buje QD E'],
    supportH: 'Soporte de Q2 Machines',
    supportHtml: `Mecanizamos los bujes en nuestro propio taller y también podemos fabricar o reparar el eje y el cubo correspondientes. Consulte nuestro <a href="${LINK}">servicio de fabricación y mecanizado</a>.`,
    faqH: 'Preguntas frecuentes',
    faq: [
      ['¿Encajan en mi cubo QD actual?', 'Sí, si el cubo está mecanizado para QD tamaño E. El nuestro es el tipo estándar y es intercambiable con él.'],
      ['¿Fabrican otros tamaños QD?', 'Aquí figura el tamaño E. Contáctenos si necesita otro tamaño.'],
      ['¿Qué par soporta?', 'El buje transmite 20 000 lb·in (2260 N·m) en su cubo, antes de aplicar el factor de servicio. En agujeros pequeños, el eje o la chaveta suelen fijar un límite menor. Envíenos el diámetro del eje, la potencia y la velocidad y lo verificamos.'],
      ['¿Cómo hago un pedido?', 'Envíenos el agujero, la chaveta y las opciones, como el cubo, o una foto y las medidas del buje anterior.'],
    ],
  },
  pt: {
    title: "Buchas QD, Tipo E — Trinidad | Q2 Machines",
    description: description.pt,
    h1Html: "Buchas QD<br><span>Tipo E</span>",
    lead: 'Buchas cônicas bipartidas que fixam um cubo a um eixo e podem ser retiradas sem danos. A Q2 Machines as fabrica na própria oficina, em ferro dúctil, no tamanho QD padrão tipo E, para polias, rodas dentadas, acoplamentos e qualquer outro cubo usinado para bucha QD.',
    facts: [["Tipo E", "tamanho QD padrão"], ["38 furos", "de 7/8 a 3-1/2 in"], ["20 000 lb·in", "torque da bucha"], ["3/4 in por pé", "conicidade no diâmetro"], ["3 parafusos", "para montar ou retirar"]],
    heroCaption: "As letras correspondem à tabela de dimensões.",
    specH: '38 furos, rasgos e pesos',
    specNote: "Rasgo: largura da chaveta × profundidade. † Rasgo raso: chaveta retangular incluída, para rasgo de profundidade padrão no eixo. Chavetas para rasgos padrão não estão incluídas. Pesos calculados para ferro dúctil, sem ferragens; decimais com ponto. Outros furos sob consulta.",
    geomH: "Dimensões",
    geomNote: "Dimensões para seleção. Confirme as medidas do cubo, do eixo e da chaveta antes de pedir. Decimais com ponto. ‡ A capacidade de torque é a da bucha no cubo, com cone limpo e seco e parafusos a 60 lb·ft, antes do fator de serviço. O eixo ou a chaveta podem impor um limite menor, sobretudo em furos pequenos.",
    geomCols: ["Ref.", "Dimensão", "in", "mm"],
    geom: dims('pt'),
    geomExtraCols: ["Característica", "Especificação"],
    geomExtra: features('pt'),
    hub: { h: "Cubo soldável correspondente", text: "Um cubo para buchas tipo E, fabricado sob encomenda em aço ASTM A36, para soldar em tambores de transportadores e outras peças fabricadas. O corpo se centra no disco lateral e a bucha entra pelo lado do flange. Três furos 1/2-13 UNC roscados passantes recebem os parafusos da bucha, e o cone corresponde ao da bucha. Faça o acabamento do cone depois de soldar.", caption: "As letras correspondem à tabela do cubo.", button: "Ficha técnica do cubo", rows: hubDims('pt') },
    howH: 'Como funciona uma bucha QD',
    how: 'A bucha é bipartida e tem um corpo cônico que se encaixa em um cone igual no cubo. Três parafusos aproximam as duas peças e o cone fecha a bucha sobre o eixo com aperto uniforme. Para retirá-la, os mesmos parafusos vão nos furos roscados e empurram o cubo para fora do cone.',
    buildH: 'Montagem e desmontagem',
    build: ['Limpe o eixo, o furo e os dois cones. Deixe-os secos: não use óleo nem antiengripante', 'Coloque a chaveta e deslize a bucha e o cubo até a posição', 'Aperte os parafusos por igual, aos poucos e alternadamente, até 60 lb·ft (81 N·m)', 'Deixe aberta a folga entre flange e cubo: se fechar, o cone não está prendendo', 'Para retirar, passe os parafusos para os furos roscados e aperte-os por igual'],
    buildNote: 'Isole e bloqueie o acionamento antes de montar ou retirar uma bucha.',
    appH: 'Aplicações',
    apps: ['Tambores de acionamento, retorno e desvio de transportadores', 'Polias para correias em V e sincronizadas', 'Rodas dentadas para corrente de rolos', 'Acoplamentos, ventiladores e misturadores', 'Qualquer outro cubo usinado para bucha QD E'],
    supportH: 'Suporte da Q2 Machines',
    supportHtml: `Usinamos as buchas em nossa própria oficina e também podemos fabricar ou reparar o eixo e o cubo correspondentes. Veja nosso <a href="${LINK}">serviço de fabricação e usinagem</a>.`,
    faqH: 'Perguntas frequentes',
    faq: [
      ['Servem no meu cubo QD atual?', 'Sim, se o cubo for usinado para QD tamanho E. A nossa é do tipo padrão e é intercambiável com ele.'],
      ['Vocês fabricam outros tamanhos QD?', 'Aqui está listado o tamanho E. Fale conosco se precisar de outro tamanho.'],
      ['Que torque ela suporta?', 'A bucha transmite 20 000 lb·in (2260 N·m) no cubo, antes do fator de serviço. Em furos menores, o eixo ou a chaveta costuma impor um limite mais baixo. Envie o diâmetro do eixo, a potência e a rotação e nós verificamos.'],
      ['Como faço o pedido?', 'Envie o furo, a chaveta e as opções, como o cubo, ou uma foto e as medidas da bucha antiga.'],
    ],
  },
  nl: {
    title: "QD-klembussen, type E — Trinidad | Q2 Machines",
    description: description.nl,
    h1Html: "QD-klembussen<br><span>Type E</span>",
    lead: 'Gespleten conische klembussen die een naaf op een as vastzetten en zonder schade weer loskomen. Q2 Machines maakt ze in de eigen werkplaats van nodulair gietijzer, in de standaard QD-maat type E, voor trommels, riemschijven, kettingwielen, koppelingen en elke andere naaf met QD-boring.',
    facts: [["Type E", "standaard QD-maat"], ["38 boringen", "van 7/8 tot 3-1/2 in"], ["20 000 lb·in", "koppel van de bus"], ["3/4 in per voet", "coniciteit op de diameter"], ["3 bouten", "voor montage en demontage"]],
    heroCaption: "De letters verwijzen naar de maattabel.",
    specH: '38 boringen, spiebanen en gewichten',
    specNote: "Spiebaan: spiebreedte × diepte. † Ondiepe spiebaan: rechthoekige spie meegeleverd, voor een spiebaan van standaarddiepte in de as. Spieën voor standaard spiebanen zijn niet inbegrepen. Gewichten berekend voor nodulair gietijzer, zonder bevestigingsmateriaal; decimalen met punt. Andere boringen op aanvraag.",
    geomH: "Afmetingen",
    geomNote: "Maten voor selectie. Controleer naaf, as en spie voordat u bestelt. Decimalen met punt. ‡ De koppelcapaciteit geldt voor de bus in de naaf, met een schone, droge conus en bouten op 60 lb·ft, vóór toepassing van een bedrijfsfactor. De as of spie kan een lagere grens bepalen, vooral bij kleine boringen.",
    geomCols: ["Ref.", "Maat", "in", "mm"],
    geom: dims('nl'),
    geomExtraCols: ["Kenmerk", "Specificatie"],
    geomExtra: features('nl'),
    hub: { h: "Bijpassende lasnaaf", text: "Een naaf voor klembussen type E, op bestelling gemaakt van staal ASTM A36, om in transportbandtrommels en andere constructies te lassen. Het lichaam centreert in de eindschijf en de bus gaat er vanaf de flenszijde in. Drie doorlopend getapte gaten 1/2-13 UNC zijn voor de busbouten, en de conus past bij die van de bus. Werk de conus na het lassen af.", caption: "De letters verwijzen naar de naaftabel.", button: "Datasheet naaf", rows: hubDims('nl') },
    howH: 'Hoe een QD-klembus werkt',
    how: 'De bus is gespleten en heeft een conisch lichaam dat in een gelijke conus in de naaf past. Drie bouten trekken beide delen samen en de conus klemt de bus gelijkmatig op de as. Voor demontage gaan dezelfde bouten in de draadgaten en drukken ze de naaf van de conus.',
    buildH: 'Montage en demontage',
    build: ['Maak de as, boring en beide conussen schoon. Houd ze droog: gebruik geen olie of montagepasta', 'Plaats de spie en schuif de bus en naaf op hun plaats', 'Draai de bouten gelijkmatig en om beurten aan tot 60 lb·ft (81 N·m)', 'Houd de spleet tussen flens en naaf open: is die dicht, dan klemt de conus niet', 'Zet voor demontage de bouten in de draadgaten en draai ze gelijkmatig aan'],
    buildNote: 'Schakel de aandrijving uit en vergrendel deze voordat u een bus monteert of verwijdert.',
    appH: 'Toepassingen',
    apps: ['Aandrijf-, keer- en ombuigtrommels van transportbanden', 'V-snaarschijven en tandriemschijven', 'Kettingwielen voor rollenketting', 'Koppelingen, ventilatoren en mengers', 'Elke andere naaf met een QD-boring E'],
    supportH: 'Ondersteuning door Q2 Machines',
    supportHtml: `Wij bewerken de bussen in onze eigen werkplaats en kunnen ook de bijbehorende as en naaf maken of repareren. Bekijk onze <a href="${LINK}">dienst fabricage en bewerking</a>.`,
    faqH: 'Veelgestelde vragen',
    faq: [
      ['Passen ze in mijn bestaande QD-naaf?', 'Ja, als de naaf voor QD-maat E is geboord. Onze bus is het standaardtype en is daarmee uitwisselbaar.'],
      ['Maken jullie andere QD-maten?', 'Hier staat maat E. Neem contact met ons op als u een andere maat nodig hebt.'],
      ['Welk koppel kan de bus overbrengen?', 'De bus brengt in de naaf 20 000 lb·in (2260 N·m) over, vóór toepassing van een bedrijfsfactor. Bij kleinere boringen bepaalt de as of spie meestal een lagere grens. Stuur ons de asmaat, het vermogen en het toerental, dan controleren wij het.'],
      ['Hoe bestel ik?', 'Stuur ons de boring, de spiemaat en eventuele opties, zoals de naaf, of een foto met de maten van de oude bus.'],
    ],
  },
  fr: {
    title: "Moyeux Amovibles QD, Type E — Trinidad | Q2 Machines",
    description: description.fr,
    h1Html: "Moyeux Amovibles QD<br><span>Type E</span>",
    lead: "Des bagues coniques fendues qui bloquent un moyeu sur un arbre et se retirent sans dommage. Q2 Machines les fabrique dans son atelier, en fonte ductile, à la taille QD standard type E, pour tambours, poulies, pignons, accouplements et tout autre moyeu alésé pour bague QD.",
    facts: [["Type E", "taille QD standard"], ["38 alésages", "de 7/8 à 3-1/2 in"], ["20 000 lb·in", "couple de la bague"], ["3/4 in par pied", "conicité sur le diamètre"], ["3 vis", "pour monter ou retirer"]],
    heroCaption: "Les lettres renvoient au tableau des cotes.",
    specH: '38 alésages, rainures et poids',
    specNote: "Rainure : largeur de clavette × profondeur. † Rainure peu profonde : clavette rectangulaire fournie, pour une rainure d'arbre de profondeur standard. Les clavettes pour rainures standard ne sont pas fournies. Poids calculés pour la fonte ductile, sans visserie ; décimales avec point. Autres alésages sur demande.",
    geomH: "Cotes",
    geomNote: "Cotes pour la sélection. Vérifiez le moyeu, l'arbre et la clavette avant de commander. Décimales avec point. ‡ La capacité de couple est celle de la bague dans son moyeu, cône propre et sec, vis à 60 lb·ft, avant tout facteur de service. L'arbre ou la clavette peut imposer une limite plus basse, surtout pour les petits alésages.",
    geomCols: ["Réf.", "Cote", "in", "mm"],
    geom: dims('fr'),
    geomExtraCols: ["Caractéristique", "Spécification"],
    geomExtra: features('fr'),
    hub: { h: "Moyeu à souder assorti", text: "Un moyeu pour bagues type E, fabriqué sur commande en acier ASTM A36, à souder dans les tambours de convoyeurs et autres pièces fabriquées. Le corps se centre dans le flasque et la bague s'introduit côté bride. Trois trous 1/2-13 UNC taraudés débouchants reçoivent les vis de la bague, et le cône correspond à celui de la bague. Finissez le cône après soudage.", caption: "Les lettres renvoient au tableau du moyeu.", button: "Fiche technique du moyeu", rows: hubDims('fr') },
    howH: 'Fonctionnement d’un moyeu QD',
    how: "La bague est fendue et son corps conique s'ajuste dans un cône identique du moyeu. Trois vis rapprochent les deux pièces et le cône referme la bague sur l'arbre avec un serrage uniforme. Pour la retirer, les mêmes vis se placent dans les trous taraudés et repoussent le moyeu hors du cône.",
    buildH: 'Montage et démontage',
    build: ["Nettoyez l'arbre, l'alésage et les deux cônes. Laissez-les secs : ni huile ni antigrippant", 'Placez la clavette et glissez la bague et le moyeu en position', "Serrez les vis également, peu à peu et à tour de rôle, jusqu'à 60 lb·ft (81 N·m)", 'Laissez ouvert le jeu entre bride et moyeu : s’il se ferme, le cône ne serre pas', 'Pour démonter, placez les vis dans les trous taraudés et serrez-les également'],
    buildNote: "Isolez et consignez l'entraînement avant de monter ou de retirer une bague.",
    appH: 'Applications',
    apps: ['Tambours de tête, de pied et de contrainte de convoyeurs', 'Poulies pour courroies trapézoïdales et crantées', 'Pignons pour chaînes à rouleaux', 'Accouplements, ventilateurs et mélangeurs', 'Tout autre moyeu alésé pour bague QD E'],
    supportH: 'Le soutien de Q2 Machines',
    supportHtml: `Nous usinons les bagues dans notre propre atelier et pouvons aussi fabriquer ou réparer l'arbre et le moyeu associés. Voir notre <a href="${LINK}">service de fabrication et d'usinage</a>.`,
    faqH: 'Questions fréquentes',
    faq: [
      ['Conviennent-elles à mon moyeu QD actuel ?', 'Oui, si le moyeu est alésé pour la taille QD E. La nôtre est du type standard et est interchangeable avec lui.'],
      ['Fabriquez-vous d’autres tailles QD ?', 'La taille E est présentée ici. Contactez-nous si vous avez besoin d’une autre taille.'],
      ['Quel couple peut-elle transmettre ?', "La bague transmet 20 000 lb·in (2260 N·m) dans son moyeu, avant tout facteur de service. Pour les petits alésages, l'arbre ou la clavette fixe souvent une limite plus basse. Envoyez-nous le diamètre d'arbre, la puissance et la vitesse et nous vérifierons."],
      ['Comment commander ?', "Envoyez-nous l'alésage, la clavette et les options, comme le moyeu, ou une photo et les cotes de l'ancienne bague."],
    ],
  },
};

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
    tileImage: { file: `${IMG}/tile.webp`, w: 600, h: 600, alt: tileAlt },
  },
  {
    id: 'qd-bushings',
    parent: 'shaft-bushings',
    slug: 'qd-bushings',
    order: 10,
    live: true,
    serviceParam: 'reducers',
    quoteItem: 'QD bushing',
    name: l5('QD Bushings', 'Bujes QD', 'Buchas QD', 'QD-klembussen', 'Moyeux Amovibles QD'),
    description,
    tileImage: { file: `${IMG}/tile.webp`, w: 600, h: 600, alt: tileAlt },
    compact: true,   // render beside the title; the drawing sits beside the dimensions table
    images: [{ file: `${IMG}/render.webp`, jpg: `${IMG}/render.jpg`, w: 598, h: 653, alt: renderAlt }],
    drawing: { file: `${IMG}/drawing.webp`, jpg: `${IMG}/drawing.jpg`, w: 1600, h: 1034, alt: drawingAlt },
    sheet: `${IMG}/datasheets/Q2M-QD-Bushing-Type-E-data-sheet.pdf`,   // English only
    rowLinks: false,   // no quote column (owner request); the quote button stays at the foot of the page
    // Matching weld-on hub section (copy.hub)
    hub: { drawing: { file: `${IMG}/hub-drawing.webp`, jpg: `${IMG}/hub-drawing.jpg`, w: 1600, h: 1000, alt: hubAlt }, sheet: `${IMG}/datasheets/Q2M-QD-Hub-Type-E-data-sheet.pdf` },
    geomFirst: true,   // dimensions table before the bore table
    specs: {
      columns: [
        { key: 'model', type: 'text', sticky: true },
        { key: 'bore', type: 'text', unit: 'in' },
        { key: 'boremm', type: 'number', unit: 'mm' },
        { key: 'keyway', type: 'text', unit: 'in' },
        { key: 'lb', type: 'number', unit: 'lb' },
        { key: 'kg', type: 'number', unit: 'kg' },
      ],
      rows,
    },
    copy,
  },
];

module.exports = { BUSHING_NODES, QD_UI };
