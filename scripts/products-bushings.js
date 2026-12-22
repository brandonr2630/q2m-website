'use strict';
/**
 * Shaft bushings: the "shaft-bushings" category and the "qd-bushings" family (size E, made in-house, steel). Size F is added
 * once it is drawn (owner, 2026-12-22; its rating is ready in calc-qd-torque.js).
 * Dimensions are the nominal QD E envelope (inch); torque ratings come from calc-qd-torque.js.
 * Owner confirmed (2026-12-22): grade 5 screws, 60 / 75 ft-lb, full bore range. E flange, bolt circle and length match the
 * Q2M FreeCAD model. The taper is not dimensioned on the page (owner): the models are corrected before manufacture, see handoff.md.
 * Metric bores will be added later (owner, 2026-12-22). es, pt, nl and fr need native review.
 */
const { RATING } = require('./calc-qd-torque');
const IMG = 'assets/products/qd-bushings';
const l5 = (en, es, pt, nl, fr) => ({ en, es, pt, nl, fr });

const QD_UI = {
  col_flange: l5('Flange A', 'Brida A', 'Flange A', 'Flens A', 'Bride A'),
  col_boltcircle: l5('Bolt circle B', 'Círculo de pernos B', 'Círculo de furos B', 'Steekcirkel B', 'Cercle de perçage B'),
  col_length: l5('Length L', 'Longitud L', 'Comprimento L', 'Lengte L', 'Longueur L'),
  col_bore: l5('Bore range', 'Rango de agujeros', 'Faixa de furos', 'Boringbereik', "Plage d'alésage"),
  col_screws: l5('Cap screws', 'Tornillos', 'Parafusos', 'Bouten', 'Vis'),
  col_tighten: l5('Screw tightening', 'Apriete de tornillos', 'Aperto dos parafusos', 'Aanhaalmoment', 'Couple de serrage'),
  col_rating: l5('Torque rating', 'Par nominal', 'Torque nominal', 'Nominaal koppel', 'Couple nominal'),
};

const rows = [
  { id: 'QD-E', model: 'QD E', flange: '6.000', boltcircle: '5.000', length: '2.750', bore: '7/8 – 3 1/2', screws: '3 × 1/2-13 × 2 3/4', tighten: 60, rating: RATING.E },
];

// Standard inch keyways (width × depth) by bore: [bore range, keyway]
const KEYWAYS = [['7/8', '3/16 × 3/32'], ['15/16 – 1 1/4', '1/4 × 1/8'], ['1 5/16 – 1 3/8', '5/16 × 5/32'], ['1 7/16 – 1 3/4', '3/8 × 3/16'],
  ['1 13/16 – 2 1/4', '1/2 × 1/4'], ['2 5/16 – 2 3/4', '5/8 × 5/16'], ['2 13/16 – 2 7/8', '3/4 × 3/8']];
// No-break space inside mixed fractions (1 1/4), so they never split across lines
const nb = (t) => t.replace(/(\d) (?=\d+\/)/g, '$1\u00a0');
const geom = KEYWAYS.map(([b, k]) => [nb(b), nb(k)]);

const tileAlt = l5('QD shaft bushing schematic', 'Esquema de buje QD', 'Esquema de bucha QD', 'Schema van QD-klembus', 'Schéma de moyeu amovible QD');
const heroAlt = l5(
  'Section and front view of a QD bushing: flange A, bolt circle B and length L, with a hub mounted on the taper',
  'Sección y vista frontal de un buje QD: brida A, círculo de pernos B y longitud L, con un cubo montado en el cono',
  'Corte e vista frontal de uma bucha QD: flange A, círculo de furos B e comprimento L, com um cubo montado no cone',
  'Doorsnede en vooraanzicht van een QD-klembus: flens A, steekcirkel B en lengte L, met een naaf op de conus',
  "Coupe et vue de face d'un moyeu amovible QD : bride A, cercle de perçage B et longueur L, avec un moyeu monté sur le cône");

const renderAlt = l5(
  'QD size E steel bushing seen from the flange side and from the taper side, with keyway, saw cut and six screw holes',
  'Buje QD de acero tamaño E visto por el lado de la brida y por el lado del cono, con chavetero, corte y seis agujeros para tornillos',
  'Bucha QD de aço tamanho E vista pelo lado do flange e pelo lado do cone, com rasgo de chaveta, corte e seis furos para parafusos',
  'Stalen QD-klembus maat E, gezien vanaf de flenszijde en de conuszijde, met spiebaan, zaagsnede en zes boutgaten',
  'Moyeu amovible QD en acier, taille E, vu côté bride et côté cône, avec rainure de clavette, fente et six trous de vis');

const description = l5(
  'Steel QD bushings, size E, made in-house in Trinidad and interchangeable with standard QD hubs. Inch bores to 3 1/2 in, up to 20,000 in-lb.',
  'Bujes QD de acero, tamaño E, fabricados en Trinidad e intercambiables con cubos QD estándar. Agujeros hasta 3 1/2 in, hasta 20.000 in-lb.',
  'Buchas QD de aço, tamanho E, fabricadas em Trinidad e intercambiáveis com cubos QD padrão. Furos até 3 1/2 in, até 20.000 in-lb.',
  'Stalen QD-klembussen, maat E, gemaakt in Trinidad en uitwisselbaar met standaard QD-naven. Boring tot 3 1/2 in, tot 20.000 in-lb.',
  "Moyeux amovibles QD en acier, taille E, fabriqués à Trinidad, interchangeables avec les moyeux QD standard. Alésage jusqu'à 3 1/2 in.");

const LINK = '/services/fabrication-and-machining.html';
const copy = {
  en: {
    title: 'QD Bushings, Size E — Trinidad | Q² Machines',
    description: description.en,
    h1Html: 'QD Bushings<br><span>Size E</span>',
    lead: 'Split taper bushings that lock a hub to a shaft and come off again without damage. Q² Machines makes them in-house from steel, to the standard QD E size, for pulleys, sheaves, sprockets, couplings and any other hub bored for a QD bushing.',
    facts: [['Size E', 'standard QD type'], ['Steel', 'made in-house'], ['7/8 – 3 1/2 in', 'bore range'], ['20,000 in-lb', 'torque rating'], ['3 screws', 'to fit or remove']],
    heroCaption: 'Top: CAD model, size E with a 2 1/16 in bore. Bottom: schematic, not to scale; A, B and L are columns in the table below.',
    specNote: 'Dimensions in inches with millimetres below. Torque ratings are calculated for slip at the taper, with a safety factor of at least 1.5, dry clean surfaces and the screw tightening shown. The shaft or key can limit the drive first, so contact us to check your duty.',
    geomH: 'Bores and keyways',
    geomNote: 'Standard inch keyways, width × depth in inches. Larger bores, up to 3 1/2 in, use a shallow keyway.',
    geomCols: ['Bore (in)', 'Keyway (in)'],
    geom,
    howH: 'How a QD bushing works',
    how: 'The bushing is split and has a tapered barrel that fits a matching taper in the hub. Three cap screws pull the two together, and the taper closes the bushing onto the shaft with an even grip. To remove it, the same screws go into the threaded holes and push the hub off the taper.',
    buildH: 'Fitting and removal',
    build: ['Clean the shaft, bore and both tapers. Leave them dry: do not use oil or anti-seize', 'Fit the key and slide the bushing and hub into position', 'Tighten the screws evenly, a little at a time in turn, to the value in the table', 'Leave the gap between flange and hub open: a closed gap means the taper is not gripping', 'To remove, move the screws to the threaded holes and tighten them evenly'],
    buildNote: 'Isolate and lock out the drive before fitting or removing a bushing.',
    appH: 'Applications',
    apps: ['Conveyor head, tail and bend pulleys', 'V-belt sheaves and timing pulleys', 'Roller chain sprockets', 'Couplings, fans and mixers', 'Any other hub bored for a QD E bushing'],
    supportH: 'Support from Q² Machines',
    supportHtml: `We machine the bushings in our own workshop, and we can also make or repair the shaft and hub they go with. See our <a href="${LINK}">fabrication and machining service</a>.`,
    faqH: 'Frequently asked questions',
    faq: [
      ['Will these fit my existing QD hub?', 'Yes, if the hub is bored for QD size E. Ours is the standard type and is interchangeable with it.'],
      ['Do you make other QD sizes?', 'Size E is the one listed here. Contact us if you need another size.'],
      ['Does the torque rating apply at every bore?', 'No. The rating is for the bushing. On smaller bores the shaft or key reaches its limit first: a keyed steel shaft needs to be roughly 2 5/8 in for the full rating.'],
      ['How do I order?', 'Send us the shaft diameter and the keyway, or a photo and measurements of the old bushing.'],
    ],
  },
  es: {
    title: 'Bujes QD, Tamaño E — Trinidad | Q² Machines',
    description: description.es,
    h1Html: 'Bujes QD<br><span>Tamaño E</span>',
    lead: 'Bujes cónicos partidos que fijan un cubo a un eje y se retiran sin dañarlo. Q² Machines los fabrica en acero en su propio taller, en el tamaño QD estándar E, para poleas, piñones, acoples y cualquier otro cubo mecanizado para buje QD.',
    facts: [['Tamaño E', 'tipo QD estándar'], ['Acero', 'fabricación propia'], ['7/8 – 3 1/2 in', 'rango de agujeros'], ['20.000 in-lb', 'par nominal'], ['3 tornillos', 'para montar o retirar']],
    heroCaption: 'Arriba: modelo CAD, tamaño E con agujero de 2 1/16 in. Abajo: esquema, no a escala; las letras A, B y L son columnas de la tabla siguiente.',
    specNote: 'Dimensiones en pulgadas, con milímetros debajo; decimales con punto. El par nominal se calcula para deslizamiento en el cono, con un factor de seguridad mínimo de 1,5, superficies secas y limpias y el apriete indicado. El eje o la chaveta pueden limitar antes la transmisión; contáctenos para verificar su servicio.',
    geomH: 'Agujeros y chaveteros',
    geomNote: 'Chaveteros estándar en pulgadas, ancho × profundidad. Los agujeros mayores, hasta 3 1/2 in, usan un chavetero poco profundo.',
    geomCols: ['Agujero (in)', 'Chavetero (in)'],
    geom,
    howH: 'Cómo funciona un buje QD',
    how: 'El buje está partido y tiene un cuerpo cónico que encaja en un cono igual en el cubo. Tres tornillos juntan ambas piezas y el cono cierra el buje sobre el eje con un agarre uniforme. Para retirarlo, los mismos tornillos se colocan en los agujeros roscados y empujan el cubo fuera del cono.',
    buildH: 'Montaje y desmontaje',
    build: ['Limpie el eje, el agujero y ambos conos. Déjelos secos: no use aceite ni antiagarrotante', 'Coloque la chaveta y deslice el buje y el cubo a su posición', 'Apriete los tornillos por igual, poco a poco y por turnos, hasta el valor de la tabla', 'Deje abierta la separación entre brida y cubo: si se cierra, el cono no está agarrando', 'Para retirar, pase los tornillos a los agujeros roscados y apriételos por igual'],
    buildNote: 'Aísle y bloquee el accionamiento antes de montar o retirar un buje.',
    appH: 'Aplicaciones',
    apps: ['Poleas motrices, de cola y de desvío de transportadores', 'Poleas para correas en V y dentadas', 'Piñones para cadena de rodillos', 'Acoples, ventiladores y mezcladores', 'Cualquier otro cubo mecanizado para buje QD E'],
    supportH: 'Soporte de Q² Machines',
    supportHtml: `Mecanizamos los bujes en nuestro propio taller y también podemos fabricar o reparar el eje y el cubo correspondientes. Consulte nuestro <a href="${LINK}">servicio de fabricación y mecanizado</a>.`,
    faqH: 'Preguntas frecuentes',
    faq: [
      ['¿Encajan en mi cubo QD actual?', 'Sí, si el cubo está mecanizado para QD tamaño E. El nuestro es el tipo estándar y es intercambiable con él.'],
      ['¿Fabrican otros tamaños QD?', 'Aquí figura el tamaño E. Contáctenos si necesita otro tamaño.'],
      ['¿El par nominal es válido para todos los agujeros?', 'No. El valor corresponde al buje. En agujeros pequeños, el eje o la chaveta llegan antes a su límite: un eje de acero con chavetero necesita unas 2 5/8 in para el par completo.'],
      ['¿Cómo hago un pedido?', 'Envíenos el diámetro del eje y el chavetero, o una foto y las medidas del buje anterior.'],
    ],
  },
  pt: {
    title: 'Buchas QD, Tamanho E — Trinidad | Q² Machines',
    description: description.pt,
    h1Html: 'Buchas QD<br><span>Tamanho E</span>',
    lead: 'Buchas cônicas bipartidas que fixam um cubo a um eixo e podem ser retiradas sem danos. A Q² Machines as fabrica em aço na própria oficina, no tamanho QD padrão E, para polias, rodas dentadas, acoplamentos e qualquer outro cubo usinado para bucha QD.',
    facts: [['Tamanho E', 'tipo QD padrão'], ['Aço', 'fabricação própria'], ['7/8 – 3 1/2 in', 'faixa de furos'], ['20.000 in-lb', 'torque nominal'], ['3 parafusos', 'para montar ou retirar']],
    heroCaption: 'Acima: modelo CAD, tamanho E com furo de 2 1/16 in. Abaixo: esquema, fora de escala; as letras A, B e L são colunas da tabela abaixo.',
    specNote: 'Dimensões em polegadas, com milímetros abaixo; decimais com ponto. O torque nominal é calculado para deslizamento no cone, com fator de segurança mínimo de 1,5, superfícies secas e limpas e o aperto indicado. O eixo ou a chaveta podem limitar antes a transmissão; fale conosco para verificar a sua aplicação.',
    geomH: 'Furos e rasgos de chaveta',
    geomNote: 'Rasgos padrão em polegadas, largura × profundidade. Furos maiores, até 3 1/2 in, usam rasgo raso.',
    geomCols: ['Furo (in)', 'Rasgo (in)'],
    geom,
    howH: 'Como funciona uma bucha QD',
    how: 'A bucha é bipartida e tem um corpo cônico que se encaixa em um cone igual no cubo. Três parafusos aproximam as duas peças e o cone fecha a bucha sobre o eixo com aperto uniforme. Para retirá-la, os mesmos parafusos vão nos furos roscados e empurram o cubo para fora do cone.',
    buildH: 'Montagem e desmontagem',
    build: ['Limpe o eixo, o furo e os dois cones. Deixe-os secos: não use óleo nem antiengripante', 'Coloque a chaveta e deslize a bucha e o cubo até a posição', 'Aperte os parafusos por igual, aos poucos e alternadamente, até o valor da tabela', 'Deixe aberta a folga entre flange e cubo: se fechar, o cone não está prendendo', 'Para retirar, passe os parafusos para os furos roscados e aperte-os por igual'],
    buildNote: 'Isole e bloqueie o acionamento antes de montar ou retirar uma bucha.',
    appH: 'Aplicações',
    apps: ['Tambores de acionamento, retorno e desvio de transportadores', 'Polias para correias em V e sincronizadas', 'Rodas dentadas para corrente de rolos', 'Acoplamentos, ventiladores e misturadores', 'Qualquer outro cubo usinado para bucha QD E'],
    supportH: 'Suporte da Q² Machines',
    supportHtml: `Usinamos as buchas em nossa própria oficina e também podemos fabricar ou reparar o eixo e o cubo correspondentes. Veja nosso <a href="${LINK}">serviço de fabricação e usinagem</a>.`,
    faqH: 'Perguntas frequentes',
    faq: [
      ['Servem no meu cubo QD atual?', 'Sim, se o cubo for usinado para QD tamanho E. A nossa é do tipo padrão e é intercambiável com ele.'],
      ['Vocês fabricam outros tamanhos QD?', 'Aqui está listado o tamanho E. Fale conosco se precisar de outro tamanho.'],
      ['O torque nominal vale para todos os furos?', 'Não. O valor é da bucha. Em furos menores, o eixo ou a chaveta chegam antes ao limite: um eixo de aço com rasgo precisa de cerca de 2 5/8 in para o torque total.'],
      ['Como faço o pedido?', 'Envie o diâmetro do eixo e o rasgo de chaveta, ou uma foto e as medidas da bucha antiga.'],
    ],
  },
  nl: {
    title: 'QD-klembussen, maat E — Trinidad | Q² Machines',
    description: description.nl,
    h1Html: 'QD-klembussen<br><span>Maat E</span>',
    lead: 'Gespleten conische klembussen die een naaf op een as vastzetten en zonder schade weer loskomen. Q² Machines maakt ze zelf van staal in de standaard QD-maat E, voor trommels, riemschijven, kettingwielen, koppelingen en elke andere naaf met QD-boring.',
    facts: [['Maat E', 'standaard QD-type'], ['Staal', 'eigen fabricage'], ['7/8 – 3 1/2 in', 'boringbereik'], ['20.000 in-lb', 'nominaal koppel'], ['3 bouten', 'voor montage en demontage']],
    heroCaption: 'Boven: CAD-model, maat E met boring van 2 1/16 in. Onder: schema, niet op schaal; de letters A, B en L zijn kolommen in de tabel hieronder.',
    specNote: 'Maten in inch met millimeters eronder; decimalen met punt. Het nominale koppel is berekend op slip in de conus, met een veiligheidsfactor van minimaal 1,5, droge schone vlakken en het vermelde aanhaalmoment. De as of spie kan eerder de grens bepalen; neem contact op om uw toepassing te controleren.',
    geomH: 'Boringen en spiebanen',
    geomNote: 'Standaard spiebanen in inch, breedte × diepte. Grotere boringen, tot 3 1/2 in, hebben een ondiepe spiebaan.',
    geomCols: ['Boring (in)', 'Spiebaan (in)'],
    geom,
    howH: 'Hoe een QD-klembus werkt',
    how: 'De bus is gespleten en heeft een conisch lichaam dat in een gelijke conus in de naaf past. Drie bouten trekken beide delen samen en de conus klemt de bus gelijkmatig op de as. Voor demontage gaan dezelfde bouten in de draadgaten en drukken ze de naaf van de conus.',
    buildH: 'Montage en demontage',
    build: ['Maak de as, boring en beide conussen schoon. Houd ze droog: gebruik geen olie of montagepasta', 'Plaats de spie en schuif de bus en naaf op hun plaats', 'Draai de bouten gelijkmatig en om beurten aan tot de waarde in de tabel', 'Houd de spleet tussen flens en naaf open: is die dicht, dan klemt de conus niet', 'Zet voor demontage de bouten in de draadgaten en draai ze gelijkmatig aan'],
    buildNote: 'Schakel de aandrijving uit en vergrendel deze voordat u een bus monteert of verwijdert.',
    appH: 'Toepassingen',
    apps: ['Aandrijf-, keer- en ombuigtrommels van transportbanden', 'V-snaarschijven en tandriemschijven', 'Kettingwielen voor rollenketting', 'Koppelingen, ventilatoren en mengers', 'Elke andere naaf met een QD-boring E'],
    supportH: 'Ondersteuning door Q² Machines',
    supportHtml: `Wij bewerken de bussen in onze eigen werkplaats en kunnen ook de bijbehorende as en naaf maken of repareren. Bekijk onze <a href="${LINK}">dienst fabricage en bewerking</a>.`,
    faqH: 'Veelgestelde vragen',
    faq: [
      ['Passen ze in mijn bestaande QD-naaf?', 'Ja, als de naaf voor QD-maat E is geboord. Onze bus is het standaardtype en is daarmee uitwisselbaar.'],
      ['Maken jullie andere QD-maten?', 'Hier staat maat E. Neem contact met ons op als u een andere maat nodig hebt.'],
      ['Geldt het nominale koppel voor elke boring?', 'Nee. De waarde geldt voor de bus. Bij kleinere boringen bereikt de as of spie eerder zijn grens: een stalen as met spiebaan moet ongeveer 2 5/8 in zijn voor het volle koppel.'],
      ['Hoe bestel ik?', 'Stuur ons de asdiameter en de spiebaan, of een foto met de maten van de oude bus.'],
    ],
  },
  fr: {
    title: 'Moyeux Amovibles QD, Taille E — Trinidad | Q² Machines',
    description: description.fr,
    h1Html: 'Moyeux Amovibles QD<br><span>Taille E</span>',
    lead: "Des bagues coniques fendues qui bloquent un moyeu sur un arbre et se retirent sans dommage. Q² Machines les fabrique en acier dans son atelier, à la taille QD standard E, pour tambours, poulies, pignons, accouplements et tout autre moyeu alésé pour bague QD.",
    facts: [['Taille E', 'type QD standard'], ['Acier', 'fabrication interne'], ['7/8 – 3 1/2 in', "plage d'alésage"], ['20 000 in-lb', 'couple nominal'], ['3 vis', 'pour monter ou retirer']],
    heroCaption: 'En haut : modèle CAO, taille E avec alésage de 2 1/16 in. En bas : schéma, non à l’échelle ; les lettres A, B et L sont des colonnes du tableau ci-dessous.',
    specNote: "Cotes en pouces, millimètres en dessous ; décimales avec point. Le couple nominal est calculé au glissement sur le cône, avec un coefficient de sécurité d'au moins 1,5, des surfaces sèches et propres et le serrage indiqué. L'arbre ou la clavette peuvent limiter la transmission avant ; contactez-nous pour vérifier votre service.",
    geomH: 'Alésages et rainures de clavette',
    geomNote: "Rainures standard en pouces, largeur × profondeur. Les alésages plus grands, jusqu'à 3 1/2 in, ont une rainure peu profonde.",
    geomCols: ['Alésage (in)', 'Rainure (in)'],
    geom,
    howH: 'Fonctionnement d’un moyeu QD',
    how: "La bague est fendue et son corps conique s'ajuste dans un cône identique du moyeu. Trois vis rapprochent les deux pièces et le cône referme la bague sur l'arbre avec un serrage uniforme. Pour la retirer, les mêmes vis se placent dans les trous taraudés et repoussent le moyeu hors du cône.",
    buildH: 'Montage et démontage',
    build: ["Nettoyez l'arbre, l'alésage et les deux cônes. Laissez-les secs : ni huile ni antigrippant", 'Placez la clavette et glissez la bague et le moyeu en position', "Serrez les vis également, peu à peu et à tour de rôle, jusqu'à la valeur du tableau", 'Laissez ouvert le jeu entre bride et moyeu : s’il se ferme, le cône ne serre pas', 'Pour démonter, placez les vis dans les trous taraudés et serrez-les également'],
    buildNote: "Isolez et consignez l'entraînement avant de monter ou de retirer une bague.",
    appH: 'Applications',
    apps: ['Tambours de tête, de pied et de contrainte de convoyeurs', 'Poulies pour courroies trapézoïdales et crantées', 'Pignons pour chaînes à rouleaux', 'Accouplements, ventilateurs et mélangeurs', 'Tout autre moyeu alésé pour bague QD E'],
    supportH: 'Le soutien de Q² Machines',
    supportHtml: `Nous usinons les bagues dans notre propre atelier et pouvons aussi fabriquer ou réparer l'arbre et le moyeu associés. Voir notre <a href="${LINK}">service de fabrication et d'usinage</a>.`,
    faqH: 'Questions fréquentes',
    faq: [
      ['Conviennent-elles à mon moyeu QD actuel ?', 'Oui, si le moyeu est alésé pour la taille QD E. La nôtre est du type standard et est interchangeable avec lui.'],
      ['Fabriquez-vous d’autres tailles QD ?', 'La taille E est présentée ici. Contactez-nous si vous avez besoin d’une autre taille.'],
      ['Le couple nominal vaut-il pour tous les alésages ?', "Non. La valeur est celle de la bague. Pour les petits alésages, l'arbre ou la clavette atteignent d'abord leur limite : un arbre en acier rainuré doit faire environ 2 5/8 in pour le couple complet."],
      ['Comment commander ?', "Envoyez-nous le diamètre de l'arbre et la rainure, ou une photo et les cotes de l'ancienne bague."],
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
    description: l5(
      'Bushings that secure pulleys, sprockets and other hubs to a shaft, made in-house by Q² Machines in Trinidad.',
      'Bujes que fijan poleas, piñones y otros cubos a un eje, fabricados por Q² Machines en su taller de Trinidad.',
      'Buchas que fixam polias, rodas dentadas e outros cubos a um eixo, fabricadas pela Q² Machines em Trinidad.',
      'Klembussen die trommels, kettingwielen en andere naven op een as vastzetten, gemaakt door Q² Machines in Trinidad.',
      "Bagues qui fixent poulies, pignons et autres moyeux sur un arbre, fabriquées par Q² Machines à Trinidad."),
    intro: l5(
      'A shaft bushing secures a hub to a shaft: a conveyor pulley, sheave, sprocket or coupling. It grips evenly, holds without welding or a press fit, and lets you change the shaft size by changing the bushing instead of the hub. Q² Machines makes them in its own workshop in Trinidad.',
      'Un buje fija un cubo a un eje: una polea de transportador, una polea de correa, un piñón o un acople. Agarra de manera uniforme, sin soldadura ni ajuste a presión, y permite cambiar el tamaño del eje cambiando el buje y no el cubo. Q² Machines los fabrica en su propio taller en Trinidad.',
      'Uma bucha fixa um cubo a um eixo: um tambor de transportador, uma polia, uma roda dentada ou um acoplamento. Prende por igual, sem solda nem montagem por pressão, e permite mudar o tamanho do eixo trocando a bucha e não o cubo. A Q² Machines as fabrica em sua própria oficina em Trinidad.',
      'Een klembus zet een naaf op een as vast: een transportbandtrommel, riemschijf, kettingwiel of koppeling. De bus klemt gelijkmatig, zonder lassen of perspassing, en bij een andere asmaat vervangt u de bus in plaats van de naaf. Q² Machines maakt ze in de eigen werkplaats in Trinidad.',
      "Une bague de fixation bloque un moyeu sur un arbre : tambour de convoyeur, poulie, pignon ou accouplement. Elle serre uniformément, sans soudure ni emmanchement à la presse, et permet de changer de diamètre d'arbre en changeant la bague et non le moyeu. Q² Machines les fabrique dans son propre atelier à Trinidad."),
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
    images: [
      { file: `${IMG}/hero.webp`, jpg: `${IMG}/hero.jpg`, w: 1600, h: 900, alt: renderAlt },
      { file: `${IMG}/section.webp`, jpg: `${IMG}/section.jpg`, w: 1600, h: 900, alt: heroAlt },
    ],
    specs: {
      columns: [
        { key: 'model', type: 'text', sticky: true },
        { key: 'flange', type: 'text', unit: 'in', impUnit: 'mm' },
        { key: 'boltcircle', type: 'text', unit: 'in', impUnit: 'mm' },
        { key: 'length', type: 'text', unit: 'in', impUnit: 'mm' },
        { key: 'bore', type: 'text', unit: 'in' },
        { key: 'screws', type: 'text', unit: 'in' },
        { key: 'tighten', type: 'number', unit: 'ft-lb', impUnit: 'Nm' },
        { key: 'rating', type: 'number', unit: 'in-lb', impUnit: 'Nm' },
      ],
      rows,
    },
    copy,
  },
];

module.exports = { BUSHING_NODES, QD_UI };
