'use strict';
/**
 * QD weld-on hubs, Type 1: one page for all nine sizes (owner decision, 2026-12-28), child of "shaft-bushings".
 * Figures: products-data/qd/hubs.json, from the combined hub sheet (import-qd-hub-sheet.py); the tightening torque in N·m comes from the
 * bushing of the same size. Dimensions in inches only, weights and torque in both units (owner rule).
 * The bushing pages link here with ?size=E. es, pt, nl and fr need native review.
 */
const HUBS = require('./products-data/qd/hubs.json');

const l5 = (en, es, pt, nl, fr) => ({ en, es, pt, nl, fr });
const IMG = 'assets/products/qd-hubs';
const LINK = '/services/fabrication-and-machining.html';
const MPTA = 'MPTA-B6c-2020';
const LANGS = ['en', 'es', 'pt', 'nl', 'fr'];

const HUB_UI = {
  // First filter list, on one row: QD, Taper, Hubs (owner's wording); the other lists follow from it
  facet_bushing: l5('Bushings and Hubs', 'Bujes y cubos', 'Buchas e cubos', 'Klembussen en naven', 'Bagues et moyeux'),
  facet_qd: l5('QD', 'QD', 'QD', 'QD', 'QD'),
  facet_taper: l5('Taper', 'Cónico', 'Cônica', 'Conisch', 'Conique'),
  facet_hubs: l5('Hubs', 'Cubos', 'Cubos', 'Naven', 'Moyeux'),
  group_qd: l5('QD Bushings', 'Bujes QD', 'Buchas QD', 'QD-klembussen', 'Bagues QD'),
  group_hubs: l5('QD Weld-on Hubs', 'Cubos soldables QD', 'Cubos soldáveis QD', 'QD-lasnaven', 'Moyeux à souder QD'),
  // Line on the bushing pages, linked to the hub of the same size
  hub_match: l5('Matching weld-on hub: size {size}', 'Cubo soldable a juego: tamaño {size}', 'Cubo soldável correspondente: tamanho {size}', 'Bijpassende lasnaaf: maat {size}', 'Moyeu à souder assorti : taille {size}'),
  hub_size: l5('Size', 'Tamaño', 'Tamanho', 'Maat', 'Taille'),
  hub_disc: l5('End disc hole', 'Agujero del disco', 'Furo do disco', 'Gat eindschijf', 'Trou du flasque'),
  hub_tap: l5('3 tapped holes', '3 agujeros roscados', '3 furos roscados', '3 draadgaten', '3 trous taraudés'),
  hub_clear: l5('3 clearance holes', '3 agujeros pasantes', '3 furos passantes', '3 doorlopende gaten', '3 trous lisses'),
  hub_screw: l5('Cap screws, Grade 5', 'Tornillos, grado 5', 'Parafusos, grau 5', 'Bouten, Grade 5', 'Vis, grade 5'),
  hub_torque: l5('Bolt torque', 'Par de apriete', 'Torque de aperto', 'Aanhaalmoment', 'Couple de serrage'),
  hub_gap: l5('Flange gap', 'Separación de la brida', 'Folga do flange', 'Flensspleet', 'Jeu de bride'),
  hub_fits: l5('Matching bushing', 'Buje a juego', 'Bucha correspondente', 'Bijpassende bus', 'Bague assortie'),
  hub_quote: l5('Quote', 'Cotización', 'Cotação', 'Offerte', 'Devis'),
};

// Dimension letters of the drawing, in table order
const DIMS = [
  ['D', l5('Outside diameter', 'Diámetro exterior', 'Diâmetro externo', 'Buitendiameter', 'Diamètre extérieur')],
  ['P', l5('Pilot diameter', 'Diámetro de centrado', 'Diâmetro de centragem', 'Centreerdiameter', 'Diamètre de centrage')],
  ['B', l5('Large bore, at the bushing side', 'Agujero, extremo mayor, del lado del buje', 'Furo, extremidade maior, do lado da bucha', 'Boring, grootste diameter, aan de buszijde', 'Alésage, grand diamètre, côté bague')],
  ['W', l5('Width', 'Ancho', 'Largura', 'Breedte', 'Largeur')],
  ['S', l5('Shoulder', 'Resalte', 'Ressalto', 'Schouder', 'Épaulement')],
  ['BC', l5('Bolt circle', 'Círculo de pernos', 'Círculo de furos', 'Steekcirkel', 'Cercle de perçage')],
];

const FEATURES = [
  [l5('Type', 'Tipo', 'Tipo', 'Type', 'Type'), l5('Weld-on, for QD Type 1 bushings', 'Soldable, para bujes QD Tipo 1', 'Soldável, para buchas QD Tipo 1', 'Lasnaaf, voor QD-klembussen Type 1', 'À souder, pour bagues QD Type 1')],
  [l5('Material', 'Material', 'Material', 'Materiaal', 'Matériau'), l5('Steel, ASTM A36', 'Acero, ASTM A36', 'Aço, ASTM A36', 'Staal, ASTM A36', 'Acier, ASTM A36')],
  [l5('Finish', 'Acabado', 'Acabamento', 'Afwerking', 'Finition'), l5('Oiled', 'Aceitado', 'Oleado', 'Geolied', 'Huilé')],
  [l5('Taper', 'Conicidad', 'Conicidade', 'Coniciteit', 'Conicité'), l5('3/4 in per ft on diameter (1°47\'24" ±2\' per side)', '3/4 in por pie en el diámetro (1°47\'24" ±2\' por lado)', '3/4 in por pé no diâmetro (1°47\'24" ±2\' por lado)', '3/4 in per voet op de diameter (1°47\'24" ±2\' per zijde)', '3/4 in par pied sur le diamètre (1°47\'24" ±2\' par côté)')],
  [l5('Fits', 'Compatible con', 'Compatível com', 'Past op', 'Compatible avec'), l5(`Same size QD bushing to ${MPTA}`, `Buje QD del mismo tamaño según ${MPTA}`, `Bucha QD do mesmo tamanho conforme ${MPTA}`, `QD-bus van dezelfde maat volgens ${MPTA}`, `Bague QD de même taille selon ${MPTA}`)],
  [l5('Holes', 'Agujeros', 'Furos', 'Gaten', 'Trous'), l5('3 tapped + 3 clearance, 45° from the tapped holes', '3 roscados + 3 pasantes, a 45° de los roscados', '3 roscados + 3 passantes, a 45° dos roscados', '3 met draad + 3 doorlopend, op 45° van de draadgaten', '3 taraudés + 3 lisses, à 45° des trous taraudés')],
  [l5('Standard mounting', 'Montaje estándar', 'Montagem padrão', 'Standaardmontage', 'Montage standard'), l5('Screws through the hub, into the bushing flange', 'Tornillos a través del cubo, en la brida del buje', 'Parafusos através do cubo, no flange da bucha', 'Bouten door de naaf, in de busflens', 'Vis à travers le moyeu, dans la bride de la bague')],
  [l5('Reverse mounting', 'Montaje invertido', 'Montagem invertida', 'Omgekeerde montage', 'Montage inversé'), l5('Screws through the flange, into the hub (pulleys)', 'Tornillos a través de la brida, en el cubo (poleas)', 'Parafusos através do flange, no cubo (tambores)', 'Bouten door de flens, in de naaf (trommels)', 'Vis à travers la bride, dans le moyeu (tambours)')],
  [l5('Removal', 'Desmontaje', 'Desmontagem', 'Demontage', 'Démontage'), l5('Screws in the free tapped holes push the parts apart', 'Los tornillos en los agujeros roscados libres separan las piezas', 'Os parafusos nos furos roscados livres separam as peças', 'Bouten in de vrije draadgaten drukken de delen uit elkaar', 'Les vis placées dans les trous taraudés libres écartent les pièces')],
  [l5('Welding service', 'Servicio de soldadura', 'Serviço de soldagem', 'Lasservice', 'Service de soudage'), l5('Send us your pulley: hub welded in, taper finished true', 'Envíenos su polea: soldamos el cubo y terminamos el cono centrado', 'Envie seu tambor: soldamos o cubo e acabamos o cone centrado', 'Stuur ons uw trommel: wij lassen de naaf in en werken de conus zuiver af', 'Envoyez-nous votre tambour : moyeu soudé, cône fini bien centré')],
  [l5('Rough taper, optional', 'Cono en bruto, opcional', 'Cone em bruto, opcional', 'Voorbewerkte conus, optioneel', 'Cône ébauché, en option'), l5('0.060 in under size, to finish after welding', '0.060 in por debajo de la medida, para terminar después de soldar', '0.060 in abaixo da medida, para acabar depois de soldar', '0.060 in onder de maat, na het lassen af te werken', '0.060 in sous la cote, à finir après soudage')],
  [l5('Metric threads, optional', 'Roscas métricas, opcionales', 'Roscas métricas, opcionais', 'Metrische draad, optioneel', 'Filetages métriques, en option'), l5('For metric bushings in reverse mounting', 'Para bujes métricos en montaje invertido', 'Para buchas métricas em montagem invertida', 'Voor metrische bussen in omgekeerde montage', 'Pour bagues métriques en montage inversé')],
];

const COPY = {
  en: {
    title: 'QD Weld-On Hubs, Sizes JA to J — Trinidad | Q2 Machines',
    description: 'Q2M weld-on hubs for QD Type 1 bushings: nine sizes, JA to J, steel ASTM A36, for standard or reverse mounting. Dimensions, holes and bolt torque.',
    h1Html: 'QD Weld-on Hubs\u00a0| <span>Type 1 - Sizes JA to J</span>',
    lead: 'Steel hubs to weld into conveyor pulleys and other fabricated parts, bored to the taper of the QD bushing of the same size. One hub serves standard and reverse mounting.',
    dimsH: 'Dimensions and weights', dimsNote: 'Dimensions are for selection. Confirm the mating bushing, shaft and pulley sizes before ordering.',
    holesH: 'Holes, screws and tightening', holesNote: 'The cap screws come with the bushing. The flange gap is with the bushing seated by hand and the screws out.',
    featuresH: 'Specifications', featureCols: ['Feature', 'Specification'], legendCols: ['Ref', 'Dimension'],
    button: 'Hub data sheet', caption: 'Letters refer to the dimensions table.',
    howH: 'How a weld-on hub works',
    how: 'The hub is welded into the end disc of the pulley and stays there. The pilot locates in the disc, and the taper takes the QD bushing, which grips the shaft. To change the shaft size, change the bushing and keep the hub.',
    buildH: 'Fitting and welding',
    build: ['Fit the hub in the end disc with the shoulder to the outside and square to the pulley axis', 'Keep weld off the taper and holes', 'Welding can distort the taper: afterwards, chase the threads and check the taper fit and flange gap with the bushing', 'Tighten the screws evenly to the torque in the table. The flange gap must not close'],
    buildNote: 'The torque capacity of the bushing does not cover the weld: size the weld and the end disc for the pulley.',
    appH: 'Applications',
    apps: ['Conveyor head, tail and bend pulleys', 'Fabricated sheaves and sprockets', 'Other welded parts that take a QD bushing'],
    supportH: 'Support from Q2 Machines',
    supportHtml: `Send us your pulley and we weld the hub in and finish the taper true. We also make the matching bushings and make or repair shafts. See our <a href="${LINK}">fabrication and machining service</a>.`,
    faqH: 'Frequently asked questions',
    faq: [
      ['Which hub do I need?', 'The hub has the same size letters as the bushing: a size E hub takes a size E bushing. Choose the bushing by shaft diameter and torque first.'],
      ['Does it fit bushings of other makes?', `Yes, if they are QD bushings of the same size to ${MPTA}.`],
      ['Can I use it with a metric bushing?', 'Yes. For reverse mounting the hub needs metric threads, which we supply as an option.'],
      ['Do you make hubs for sizes M, N and P?', 'Hubs for the Type 2 bushings are on application. Contact us with the size.'],
      ['How do I order?', 'Give the hub size, the bushing bore and any options, such as a rough taper or metric threads.'],
    ],
  },
  es: {
    title: 'Cubos Soldables QD, Tamaños JA a J — Trinidad | Q2 Machines',
    description: 'Cubos soldables Q2M para bujes QD Tipo 1: nueve tamaños, de JA a J, acero ASTM A36, para montaje estándar o invertido. Dimensiones y par de apriete.',
    h1Html: 'Cubos soldables QD\u00a0| <span>Tipo 1 - Tamaños JA a J</span>',
    lead: 'Cubos de acero para soldar en poleas de transportadores y otras piezas fabricadas, mecanizados con el cono del buje QD del mismo tamaño. El mismo cubo sirve para montaje estándar e invertido.',
    dimsH: 'Dimensiones y pesos', dimsNote: 'Dimensiones para selección. Confirme las medidas del buje, el eje y la polea antes de pedir. Decimales con punto.',
    holesH: 'Agujeros, tornillos y apriete', holesNote: 'Los tornillos se entregan con el buje. La separación de la brida se mide con el buje asentado a mano y sin tornillos.',
    featuresH: 'Especificaciones', featureCols: ['Característica', 'Especificación'], legendCols: ['Ref.', 'Dimensión'],
    button: 'Ficha técnica del cubo', caption: 'Las letras corresponden a la tabla de dimensiones.',
    howH: 'Cómo funciona un cubo soldable',
    how: 'El cubo se suelda en el disco lateral de la polea y queda fijo. El diámetro de centrado entra en el disco, y el cono recibe el buje QD, que agarra el eje. Para cambiar el tamaño del eje se cambia el buje y se conserva el cubo.',
    buildH: 'Montaje y soldadura',
    build: ['Coloque el cubo en el disco lateral con el resalte hacia fuera y a escuadra con el eje de la polea', 'Mantenga la soldadura lejos del cono y los agujeros', 'La soldadura puede deformar el cono: después, repase las roscas y compruebe con el buje el ajuste del cono y la separación de la brida', 'Apriete los tornillos por igual al par de la tabla. La separación de la brida no debe cerrarse'],
    buildNote: 'La capacidad de par del buje no cubre la soldadura: dimensione la soldadura y el disco lateral según la polea.',
    appH: 'Aplicaciones',
    apps: ['Poleas motrices, de cola y de desvío de transportadores', 'Poleas y piñones fabricados', 'Otras piezas soldadas que llevan buje QD'],
    supportH: 'Soporte de Q2 Machines',
    supportHtml: `Envíenos su polea: soldamos el cubo y terminamos el cono centrado. También fabricamos los bujes correspondientes y fabricamos o reparamos ejes. Consulte nuestro <a href="${LINK}">servicio de fabricación y mecanizado</a>.`,
    faqH: 'Preguntas frecuentes',
    faq: [
      ['¿Qué cubo necesito?', 'El cubo lleva las mismas letras de tamaño que el buje: un cubo tamaño E recibe un buje tamaño E. Elija primero el buje según el diámetro del eje y el par.'],
      ['¿Admite bujes de otras marcas?', `Sí, si son bujes QD del mismo tamaño según ${MPTA}.`],
      ['¿Puedo usarlo con un buje métrico?', 'Sí. Para el montaje invertido el cubo necesita roscas métricas, que suministramos como opción.'],
      ['¿Fabrican cubos para los tamaños M, N y P?', 'Los cubos para los bujes Tipo 2 son a consultar. Contáctenos con el tamaño.'],
      ['¿Cómo hago un pedido?', 'Indique el tamaño del cubo, el agujero del buje y las opciones, como cono en bruto o roscas métricas.'],
    ],
  },
  pt: {
    title: 'Cubos Soldáveis QD, Tamanhos JA a J — Trinidad | Q2 Machines',
    description: 'Cubos soldáveis Q2M para buchas QD Tipo 1: nove tamanhos, de JA a J, aço ASTM A36, para montagem padrão ou invertida. Dimensões e torque de aperto.',
    h1Html: 'Cubos soldáveis QD\u00a0| <span>Tipo 1 - Tamanhos JA a J</span>',
    lead: 'Cubos de aço para soldar em tambores de transportadores e outras peças fabricadas, usinados com o cone da bucha QD do mesmo tamanho. O mesmo cubo serve para montagem padrão e invertida.',
    dimsH: 'Dimensões e pesos', dimsNote: 'Dimensões para seleção. Confirme as medidas da bucha, do eixo e do tambor antes de pedir. Decimais com ponto.',
    holesH: 'Furos, parafusos e aperto', holesNote: 'Os parafusos são fornecidos com a bucha. A folga do flange é medida com a bucha assentada à mão e sem os parafusos.',
    featuresH: 'Especificações', featureCols: ['Característica', 'Especificação'], legendCols: ['Ref.', 'Dimensão'],
    button: 'Ficha técnica do cubo', caption: 'As letras correspondem à tabela de dimensões.',
    howH: 'Como funciona um cubo soldável',
    how: 'O cubo é soldado no disco lateral do tambor e permanece ali. O diâmetro de centragem entra no disco, e o cone recebe a bucha QD, que prende o eixo. Para mudar o tamanho do eixo, troca-se a bucha e mantém-se o cubo.',
    buildH: 'Montagem e soldagem',
    build: ['Coloque o cubo no disco lateral com o ressalto para fora e em esquadro com o eixo do tambor', 'Mantenha a solda longe do cone e dos furos', 'A soldagem pode deformar o cone: depois, repasse as roscas e verifique com a bucha o ajuste do cone e a folga do flange', 'Aperte os parafusos por igual com o torque da tabela. A folga do flange não deve fechar'],
    buildNote: 'A capacidade de torque da bucha não cobre a solda: dimensione a solda e o disco lateral conforme o tambor.',
    appH: 'Aplicações',
    apps: ['Tambores de acionamento, retorno e desvio de transportadores', 'Polias e rodas dentadas fabricadas', 'Outras peças soldadas que levam bucha QD'],
    supportH: 'Suporte da Q2 Machines',
    supportHtml: `Envie seu tambor: soldamos o cubo e acabamos o cone centrado. Também fabricamos as buchas correspondentes e fabricamos ou reparamos eixos. Veja nosso <a href="${LINK}">serviço de fabricação e usinagem</a>.`,
    faqH: 'Perguntas frequentes',
    faq: [
      ['De qual cubo eu preciso?', 'O cubo tem as mesmas letras de tamanho que a bucha: um cubo tamanho E recebe uma bucha tamanho E. Escolha primeiro a bucha pelo diâmetro do eixo e pelo torque.'],
      ['Aceita buchas de outras marcas?', `Sim, se forem buchas QD do mesmo tamanho conforme ${MPTA}.`],
      ['Posso usá-lo com uma bucha métrica?', 'Sim. Para a montagem invertida o cubo precisa de roscas métricas, que fornecemos como opção.'],
      ['Vocês fabricam cubos para os tamanhos M, N e P?', 'Os cubos para as buchas Tipo 2 são sob consulta. Fale conosco e informe o tamanho.'],
      ['Como faço o pedido?', 'Informe o tamanho do cubo, o furo da bucha e as opções, como cone em bruto ou roscas métricas.'],
    ],
  },
  nl: {
    title: 'QD-lasnaven, Maten JA tot J — Trinidad | Q2 Machines',
    description: 'Q2M-lasnaven voor QD-klembussen Type 1: negen maten, JA tot J, staal ASTM A36, voor standaard of omgekeerde montage. Afmetingen en aanhaalmomenten.',
    h1Html: 'QD-lasnaven\u00a0| <span>Type 1 - Maten JA tot J</span>',
    lead: 'Stalen naven om in transportbandtrommels en andere constructies te lassen, geboord met de conus van de QD-bus van dezelfde maat. Eén naaf is geschikt voor standaard en omgekeerde montage.',
    dimsH: 'Afmetingen en gewichten', dimsNote: 'Maten voor selectie. Controleer bus, as en trommel voordat u bestelt. Decimalen met punt.',
    holesH: 'Gaten, bouten en aandraaien', holesNote: 'De bouten worden met de bus meegeleverd. De flensspleet geldt met de bus handvast geplaatst en zonder bouten.',
    featuresH: 'Specificaties', featureCols: ['Kenmerk', 'Specificatie'], legendCols: ['Ref.', 'Maat'],
    button: 'Datasheet naaf', caption: 'De letters verwijzen naar de maattabel.',
    howH: 'Hoe een lasnaaf werkt',
    how: 'De naaf wordt in de eindschijf van de trommel gelast en blijft daar zitten. De centreerdiameter past in de schijf, en in de conus komt de QD-bus, die de as klemt. Voor een andere asmaat vervangt u de bus en houdt u de naaf.',
    buildH: 'Plaatsen en lassen',
    build: ['Plaats de naaf in de eindschijf met de schouder naar buiten en haaks op de trommelas', 'Houd de las weg van de conus en de gaten', 'Lassen kan de conus vervormen: tap daarna de draad na en controleer met de bus de passing van de conus en de flensspleet', 'Draai de bouten gelijkmatig aan tot het moment in de tabel. De flensspleet mag niet dichtgaan'],
    buildNote: 'De koppelcapaciteit van de bus geldt niet voor de las: bereken de las en de eindschijf voor de trommel.',
    appH: 'Toepassingen',
    apps: ['Aandrijf-, keer- en ombuigtrommels van transportbanden', 'Gelaste riemschijven en kettingwielen', 'Andere gelaste delen met een QD-bus'],
    supportH: 'Ondersteuning door Q2 Machines',
    supportHtml: `Stuur ons uw trommel: wij lassen de naaf in en werken de conus zuiver af. Wij maken ook de bijbehorende bussen en maken of repareren assen. Bekijk onze <a href="${LINK}">dienst fabricage en bewerking</a>.`,
    faqH: 'Veelgestelde vragen',
    faq: [
      ['Welke naaf heb ik nodig?', 'De naaf heeft dezelfde maatletters als de bus: in een naaf maat E past een bus maat E. Kies eerst de bus op asdiameter en koppel.'],
      ['Passen er bussen van andere merken in?', `Ja, als het QD-bussen van dezelfde maat zijn volgens ${MPTA}.`],
      ['Kan ik de naaf met een metrische bus gebruiken?', 'Ja. Voor omgekeerde montage heeft de naaf metrische draad nodig; die leveren wij als optie.'],
      ['Maken jullie naven voor de maten M, N en P?', 'Naven voor de bussen Type 2 zijn op aanvraag. Neem contact met ons op en vermeld de maat.'],
      ['Hoe bestel ik?', 'Geef de naafmaat, de busboring en eventuele opties op, zoals een voorbewerkte conus of metrische draad.'],
    ],
  },
  fr: {
    title: 'Moyeux à Souder QD, Tailles JA à J — Trinidad | Q2 Machines',
    description: 'Moyeux à souder Q2M pour bagues QD Type 1 : neuf tailles, de JA à J, acier ASTM A36, pour montage standard ou inversé. Cotes et couples de serrage.',
    h1Html: 'Moyeux à souder QD\u00a0| <span>Type 1 - Tailles JA à J</span>',
    lead: "Des moyeux en acier à souder dans les tambours de convoyeurs et autres pièces fabriquées, alésés au cône de la bague QD de même taille. Le même moyeu convient au montage standard et inversé.",
    dimsH: 'Cotes et poids', dimsNote: "Cotes pour la sélection. Vérifiez la bague, l'arbre et le tambour avant de commander. Décimales avec point.",
    holesH: 'Trous, vis et serrage', holesNote: 'Les vis sont fournies avec la bague. Le jeu de bride se mesure avec la bague posée à la main et sans vis.',
    featuresH: 'Spécifications', featureCols: ['Caractéristique', 'Spécification'], legendCols: ['Réf.', 'Cote'],
    button: 'Fiche technique du moyeu', caption: 'Les lettres renvoient au tableau des cotes.',
    howH: "Fonctionnement d'un moyeu à souder",
    how: "Le moyeu est soudé dans le flasque du tambour et y reste. Le diamètre de centrage se loge dans le flasque, et le cône reçoit la bague QD, qui serre l'arbre. Pour changer de diamètre d'arbre, on change la bague et on garde le moyeu.",
    buildH: 'Montage et soudage',
    build: ["Montez le moyeu dans le flasque avec l'épaulement vers l'extérieur et d'équerre avec l'axe du tambour", "Tenez la soudure à l'écart du cône et des trous", 'Le soudage peut déformer le cône : ensuite, repassez les filetages et vérifiez avec la bague la portée du cône et le jeu de bride', 'Serrez les vis également au couple du tableau. Le jeu de bride ne doit pas se fermer'],
    buildNote: 'La capacité de couple de la bague ne couvre pas la soudure : dimensionnez la soudure et le flasque selon le tambour.',
    appH: 'Applications',
    apps: ['Tambours de tête, de pied et de contrainte de convoyeurs', 'Poulies et pignons mécano-soudés', 'Autres pièces soudées qui reçoivent une bague QD'],
    supportH: 'Le soutien de Q2 Machines',
    supportHtml: `Envoyez-nous votre tambour : nous soudons le moyeu et finissons le cône bien centré. Nous fabriquons aussi les bagues assorties et fabriquons ou réparons les arbres. Voir notre <a href="${LINK}">service de fabrication et d'usinage</a>.`,
    faqH: 'Questions fréquentes',
    faq: [
      ['Quel moyeu me faut-il ?', "Le moyeu porte les mêmes lettres de taille que la bague : un moyeu taille E reçoit une bague taille E. Choisissez d'abord la bague selon le diamètre d'arbre et le couple."],
      ["Accepte-t-il des bagues d'autres marques ?", `Oui, s'il s'agit de bagues QD de même taille selon ${MPTA}.`],
      ['Puis-je le monter avec une bague métrique ?', 'Oui. Pour le montage inversé, le moyeu doit avoir des filetages métriques, que nous fournissons en option.'],
      ['Fabriquez-vous des moyeux pour les tailles M, N et P ?', 'Les moyeux pour les bagues Type 2 sont sur demande. Contactez-nous en précisant la taille.'],
      ['Comment commander ?', "Indiquez la taille du moyeu, l'alésage de la bague et les options, comme un cône ébauché ou des filetages métriques."],
    ],
  },
};
for (const l of LANGS) {
  COPY[l].legend = DIMS.map(([ref, name]) => [ref, name[l]]);
  COPY[l].features = FEATURES.map(([k, v]) => [k[l], v[l]]);
}

const drawingAlt = l5(
  'Drawing of the weld-on hub for QD Type 1 bushings: view on the bushing side with three tapped and three clearance holes, and section, with dimension letters P, B, D, S, W and BC',
  'Plano del cubo soldable para bujes QD Tipo 1: vista del lado del buje con tres agujeros roscados y tres pasantes, y sección, con las cotas P, B, D, S, W y BC',
  'Desenho do cubo soldável para buchas QD Tipo 1: vista do lado da bucha com três furos roscados e três passantes, e corte, com as cotas P, B, D, S, W e BC',
  'Tekening van de lasnaaf voor QD-klembussen Type 1: aanzicht op de buszijde met drie draadgaten en drie doorlopende gaten, en doorsnede, met maatletters P, B, D, S, W en BC',
  'Plan du moyeu à souder pour bagues QD Type 1 : vue côté bague avec trois trous taraudés et trois trous lisses, et coupe, avec les cotes P, B, D, S, W et BC');
const renderAlt = l5(
  'Q2M weld-on hub for QD Type 1 bushings, seen from the pilot side, with shoulder, tapered bore and six bolt holes',
  'Cubo soldable Q2M para bujes QD Tipo 1, visto del lado de centrado, con resalte, agujero cónico y seis agujeros para tornillos',
  'Cubo soldável Q2M para buchas QD Tipo 1, visto do lado de centragem, com ressalto, furo cônico e seis furos para parafusos',
  'Q2M-lasnaaf voor QD-klembussen Type 1, gezien vanaf de centreerzijde, met schouder, conische boring en zes boutgaten',
  'Moyeu à souder Q2M pour bagues QD Type 1, vu du côté du centrage, avec épaulement, alésage conique et six trous de vis');

// types: TYPES of products-bushings.js; order: size letters from smallest to largest; classes: size classes of each QD type
function hubNode(types, order, classes) {
  const rows = order.filter((k) => HUBS[k]).map((k) => {
    const h = HUBS[k], t = types[k];
    if (!t.wrench.startsWith(`${h.torque} lb·ft`)) throw new Error(`hub ${k}: bolt torque ${h.torque} lb·ft, the bushing has ${t.wrench}`);
    return { ...h, size: k, wrench: t.wrench, bushing: t.img.split('/').pop() };
  });
  if (rows.length !== Object.keys(HUBS).length) throw new Error('hubs.json has a size without a bushing');
  return {
    id: 'qd-hubs',
    parent: 'shaft-bushings',
    slug: 'qd-hubs',
    order: 900,   // after the bushings
    live: true,
    serviceParam: 'reducers',
    quoteItem: 'QD weld-on hub',
    name: HUB_UI.group_hubs,
    description: Object.fromEntries(LANGS.map((l) => [l, COPY[l].description])),
    tileImage: { file: `${IMG}/tile.webp`, w: 600, h: 600, alt: renderAlt },
    images: [{ file: `${IMG}/render.webp`, jpg: `${IMG}/render.jpg`, w: 900, h: 900, alt: renderAlt }],
    drawing: { file: `${IMG}/hub-drawing.webp`, jpg: `${IMG}/hub-drawing.jpg`, w: 1600, h: 886, alt: drawingAlt },
    sheet: `${IMG}/datasheets/Q2M-QD-Hub-Type-1-inch-data-sheet.pdf`,
    layout: 'hubs',   // hubsHtml in build-product-pages.js
    // Grid label (owner nomenclature of the bushings, QD-TYP1-E SIZE): only the word SIZE is translated
    hubs: { rows, classes, tileLabel: (k, l) => `QD-HUB1-${k} ${HUB_UI.hub_size[l].toUpperCase()}` },
    copy: COPY,
  };
}

module.exports = { HUB_UI, HUBS, hubNode };
