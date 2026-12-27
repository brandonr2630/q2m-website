'use strict';
/**
 * Geotechnical product line: the "geotechnical-testing-equipment" category and the
 * "dynamic-cone-penetrometer" family.
 * Figures are the apparatus requirements of ASTM D6951/D6951M (sections 5, 6, 9 and 10), always attributed
 * to the standard. They are NOT claims about the Q2M unit: materials, mass, rod length, kit contents and
 * conformity wait for the owner's drawing (see handoff.md, Open Items 2).
 * es, pt, nl and fr need native review.
 */
const IMG = 'assets/products/dcp';

const tileAlt = {
  en: 'Dynamic cone penetrometer schematic',
  es: 'Esquema de penetrómetro dinámico de cono',
  pt: 'Esquema de penetrômetro dinâmico de cone',
  nl: 'Schema van dynamische kegelpenetrometer',
  fr: 'Schéma de pénétromètre dynamique à cône',
};

const heroAlt = {
  en: 'Schematic of a dynamic cone penetrometer in the ground: handle, 8 kg sliding hammer with a 575 mm drop, anvil, 16 mm drive rod, and a detail of the 60 degree cone with a 20 mm base',
  es: 'Esquema de un penetrómetro dinámico de cono en el suelo: mango, martillo deslizante de 8 kg con caída de 575 mm, yunque, varilla de 16 mm y detalle del cono de 60 grados con base de 20 mm',
  pt: 'Esquema de um penetrômetro dinâmico de cone no solo: punho, martelo deslizante de 8 kg com queda de 575 mm, bigorna, haste de 16 mm e detalhe do cone de 60 graus com base de 20 mm',
  nl: 'Schema van een dynamische kegelpenetrometer in de grond: handgreep, schuifhamer van 8 kg met valhoogte 575 mm, aambeeld, stang van 16 mm en detail van de 60-gradenkegel met basis van 20 mm',
  fr: "Schéma d'un pénétromètre dynamique à cône dans le sol : poignée, marteau coulissant de 8 kg avec chute de 575 mm, enclume, tige de 16 mm et détail du cône de 60 degrés à base de 20 mm",
};

// ASTM D6951/D6951M requirement table: [label, value, tolerance]; decimals follow the page language.
const geometry = (l, [hammer, light, drop, angle, base, rod]) => {
  const d = (s) => (l === 'en' ? s : s.replace(/(\d)\.(\d)/g, '$1,$2'));
  return [
    [hammer, '8 kg (17.6 lb)', '± 0.01 kg'],
    [light, '4.6 kg (10.1 lb)', '± 0.01 kg'],
    [drop, '575 mm (22.6 in)', '± 1 mm'],
    [angle, '60°', '± 1°'],
    [base, '20 mm (0.79 in)', '± 0.25 mm'],
    [rod, '16 mm (5/8 in)', '–'],
  ].map(([k, v, tol]) => [k, d(v).replace(/(\S) (?!\()/g, '$1\u00a0'), d(tol).replace(/ /g, '\u00a0')]);
};

const description = {
  en: 'Dynamic cone penetrometers (DCP) for in-situ CBR estimates of subgrade and base layers. Supply, calibration, training and spares from Trinidad.',
  es: 'Penetrómetros dinámicos de cono (DCP) para estimar el CBR in situ de subrasantes y bases. Suministro, calibración y repuestos desde Trinidad.',
  pt: 'Penetrômetros dinâmicos de cone (DCP) para estimar o CBR in situ de subleitos e bases. Fornecimento, calibração e peças desde Trinidad.',
  nl: 'Dynamische kegelpenetrometers (DCP) om de in-situ CBR van ondergrond en funderingslagen te schatten. Levering en kalibratie vanuit Trinidad.',
  fr: "Pénétromètres dynamiques à cône (DCP) pour estimer le CBR in situ des sols supports et assises. Fourniture et étalonnage depuis Trinidad.",
};

const copy = {
  en: {
    title: 'Dynamic Cone Penetrometer (DCP) — Trinidad | Q2 Machines',
    description: description.en,
    h1Html: 'Dynamic Cone<br><span>Penetrometer (DCP)</span>',
    lead: 'A hand-operated field instrument for checking the strength of subgrade, subbase and base layers without digging a test pit. Q2 Machines supplies, calibrates and supports DCPs from Trinidad.',
    facts: [['8 kg', 'hammer (ASTM D6951)'], ['575 mm', 'hammer drop'], ['60° / 20 mm', 'cone angle and base'], ['1,000 mm', 'typical test depth'], ['CBR', 'estimated in place']],
    heroCaption: 'Schematic of the test configuration in ASTM D6951/D6951M. Not a drawing of a specific model.',
    geomH: 'Test geometry',
    geomNote: 'Apparatus requirements of ASTM D6951/D6951M. The published CBR correlations are only valid for this configuration.',
    geomCols: ['Item', 'Requirement', 'Tolerance'],
    geom: geometry('en', ['Hammer mass', 'Optional light hammer', 'Drop height', 'Cone included angle', 'Cone base diameter', 'Drive rod diameter']),
    howH: 'How the test works',
    how: 'One person holds the instrument vertical, lifts the hammer to the handle and lets it fall freely onto the anvil. A second person records the penetration after a set number of blows. The penetration per blow, in mm, is the DCP index: the lower it is, the stronger the layer. A change in the index with depth marks a change of layer.',
    buildH: 'From blows to CBR',
    build: ['For most soils: CBR (%) = 292 / DCP^1.12, with the DCP index in mm per blow (8 kg hammer)', 'Example: 10 mm per blow gives a CBR of about 20%', 'With the 4.6 kg hammer, multiply the penetration per blow by 2 first', 'High-plasticity clays (CH), and low-plasticity clays (CL) with a CBR below 10, use their own equations'],
    buildNote: 'The result is an estimate of the in-situ CBR at the moisture and density on the day. It does not normally match a laboratory or soaked CBR of the same material, so it complements laboratory CBR testing and does not replace it.',
    appH: 'Applications',
    apps: ['Subgrade and base checks for roads, yards and hardstands', 'Finding soft or under-compacted spots before paving', 'Estimating layer thickness in existing pavements', 'Checking ground below floor slabs', 'Testing below a bound layer through a drilled or cored hole'],
    supportH: 'Support from Q2 Machines',
    supportHtml: 'We offer calibration and certification, operator training, repair and spare parts. Model, kit contents and options are confirmed with your quotation. See our <a href="/services/geotechnical-equipment.html">geotechnical equipment service</a> for the full range of soil and concrete testing equipment.',
    faqH: 'Frequently asked questions',
    faq: [
      ['When is the 4.6 kg hammer used?', 'In soft ground, where the 8 kg hammer would drive the cone too far with each blow. The drop height stays the same.'],
      ['Where does the DCP not work?', 'It is not suited to highly stabilised or cemented materials, or to granular materials with a large share of stone above 50 mm. Large stones can stop the cone or deflect the rod.'],
      ['How deep can it test?', 'Typically to about 1,000 mm. Extension rods reach deeper, but they add mass and rod friction, so the usual CBR correlations need care.'],
      ['Do you calibrate DCPs?', 'Yes. We offer calibration and certification, as well as repair and spare parts.'],
    ],
  },
  es: {
    title: 'Penetrómetro Dinámico de Cono (DCP) — Trinidad | Q2 Machines',
    description: description.es,
    h1Html: 'Penetrómetro Dinámico<br><span>de Cono (DCP)</span>',
    lead: 'Instrumento de campo manual para comprobar la resistencia de subrasantes, subbases y bases sin excavar calicatas. Q2 Machines suministra, calibra y da soporte a equipos DCP desde Trinidad.',
    facts: [['8 kg', 'martillo (ASTM D6951)'], ['575 mm', 'caída del martillo'], ['60° / 20 mm', 'ángulo y base del cono'], ['1.000 mm', 'profundidad típica de ensayo'], ['CBR', 'estimado in situ']],
    heroCaption: 'Esquema de la configuración de ensayo de ASTM D6951/D6951M. No es un plano de un modelo específico.',
    geomH: 'Geometría de ensayo',
    geomNote: 'Requisitos del equipo según ASTM D6951/D6951M. Las correlaciones de CBR publicadas solo son válidas para esta configuración.',
    geomCols: ['Elemento', 'Requisito', 'Tolerancia'],
    geom: geometry('es', ['Masa del martillo', 'Martillo ligero opcional', 'Altura de caída', 'Ángulo del cono', 'Diámetro de la base del cono', 'Diámetro de la varilla']),
    howH: 'Cómo funciona el ensayo',
    how: 'Una persona sostiene el instrumento en posición vertical, sube el martillo hasta el mango y lo deja caer libremente sobre el yunque. Una segunda persona anota la penetración tras un número fijo de golpes. La penetración por golpe, en mm, es el índice DCP: cuanto menor es, más resistente es la capa. Un cambio del índice con la profundidad señala un cambio de capa.',
    buildH: 'De los golpes al CBR',
    build: ['Para la mayoría de los suelos: CBR (%) = 292 / DCP^1,12, con el índice DCP en mm por golpe (martillo de 8 kg)', 'Ejemplo: 10 mm por golpe da un CBR de alrededor del 20 %', 'Con el martillo de 4,6 kg, multiplique antes por 2 la penetración por golpe', 'Las arcillas de alta plasticidad (CH) y las de baja plasticidad (CL) con CBR inferior a 10 usan sus propias ecuaciones'],
    buildNote: 'El resultado es una estimación del CBR in situ con la humedad y densidad del día. Normalmente no coincide con un CBR de laboratorio o saturado del mismo material, por lo que complementa el ensayo de laboratorio y no lo sustituye.',
    appH: 'Aplicaciones',
    apps: ['Control de subrasantes y bases en carreteras, patios y explanadas', 'Localización de zonas blandas o mal compactadas antes de pavimentar', 'Estimación del espesor de capas en pavimentos existentes', 'Comprobación del terreno bajo losas de piso', 'Ensayo bajo una capa ligada a través de una perforación'],
    supportH: 'Soporte de Q2 Machines',
    supportHtml: 'Ofrecemos calibración y certificación, capacitación de operadores, reparación y repuestos. El modelo, el contenido del kit y las opciones se confirman con su cotización. Consulte nuestro <a href="/services/geotechnical-equipment.html">servicio de equipos geotécnicos</a> para ver toda la gama de equipos de ensayo de suelos y concreto.',
    faqH: 'Preguntas frecuentes',
    faq: [
      ['¿Cuándo se usa el martillo de 4,6 kg?', 'En suelos blandos, donde el martillo de 8 kg hundiría demasiado el cono en cada golpe. La altura de caída es la misma.'],
      ['¿Dónde no funciona el DCP?', 'No es adecuado para materiales muy estabilizados o cementados, ni para materiales granulares con una gran proporción de piedra mayor de 50 mm. Las piedras grandes pueden detener el cono o desviar la varilla.'],
      ['¿Hasta qué profundidad ensaya?', 'Normalmente hasta unos 1.000 mm. Las varillas de extensión llegan más abajo, pero añaden masa y fricción, por lo que las correlaciones de CBR habituales deben usarse con cautela.'],
      ['¿Calibran equipos DCP?', 'Sí. Ofrecemos calibración y certificación, además de reparación y repuestos.'],
    ],
  },
  pt: {
    title: 'Penetrômetro Dinâmico de Cone (DCP) — Trinidad | Q2 Machines',
    description: description.pt,
    h1Html: 'Penetrômetro Dinâmico<br><span>de Cone (DCP)</span>',
    lead: 'Instrumento de campo manual para verificar a resistência de subleitos, sub-bases e bases sem abrir poços de inspeção. A Q2 Machines fornece, calibra e dá suporte a equipamentos DCP desde Trinidad.',
    facts: [['8 kg', 'martelo (ASTM D6951)'], ['575 mm', 'queda do martelo'], ['60° / 20 mm', 'ângulo e base do cone'], ['1.000 mm', 'profundidade típica de ensaio'], ['CBR', 'estimado in situ']],
    heroCaption: 'Esquema da configuração de ensaio da ASTM D6951/D6951M. Não é o desenho de um modelo específico.',
    geomH: 'Geometria de ensaio',
    geomNote: 'Requisitos do equipamento conforme a ASTM D6951/D6951M. As correlações de CBR publicadas só são válidas para esta configuração.',
    geomCols: ['Item', 'Requisito', 'Tolerância'],
    geom: geometry('pt', ['Massa do martelo', 'Martelo leve opcional', 'Altura de queda', 'Ângulo do cone', 'Diâmetro da base do cone', 'Diâmetro da haste']),
    howH: 'Como funciona o ensaio',
    how: 'Uma pessoa segura o instrumento na vertical, eleva o martelo até o punho e o deixa cair livremente sobre a bigorna. Uma segunda pessoa anota a penetração após um número fixo de golpes. A penetração por golpe, em mm, é o índice DCP: quanto menor, mais resistente é a camada. Uma mudança do índice com a profundidade indica mudança de camada.',
    buildH: 'Dos golpes ao CBR',
    build: ['Para a maioria dos solos: CBR (%) = 292 / DCP^1,12, com o índice DCP em mm por golpe (martelo de 8 kg)', 'Exemplo: 10 mm por golpe resulta em um CBR de cerca de 20%', 'Com o martelo de 4,6 kg, multiplique antes a penetração por golpe por 2', 'Argilas de alta plasticidade (CH) e de baixa plasticidade (CL) com CBR abaixo de 10 usam equações próprias'],
    buildNote: 'O resultado é uma estimativa do CBR in situ na umidade e densidade do dia. Normalmente não coincide com um CBR de laboratório ou saturado do mesmo material; por isso complementa o ensaio de laboratório e não o substitui.',
    appH: 'Aplicações',
    apps: ['Verificação de subleitos e bases em estradas, pátios e plataformas', 'Localização de pontos moles ou mal compactados antes da pavimentação', 'Estimativa da espessura de camadas em pavimentos existentes', 'Verificação do terreno sob lajes de piso', 'Ensaio abaixo de uma camada ligada através de um furo'],
    supportH: 'Suporte da Q2 Machines',
    supportHtml: 'Oferecemos calibração e certificação, treinamento de operadores, reparo e peças de reposição. O modelo, o conteúdo do kit e as opções são confirmados no orçamento. Veja nosso <a href="/services/geotechnical-equipment.html">serviço de equipamentos geotécnicos</a> para conhecer toda a linha de equipamentos de ensaio de solos e concreto.',
    faqH: 'Perguntas frequentes',
    faq: [
      ['Quando se usa o martelo de 4,6 kg?', 'Em solos moles, onde o martelo de 8 kg cravaria demais o cone a cada golpe. A altura de queda é a mesma.'],
      ['Onde o DCP não funciona?', 'Não é adequado para materiais muito estabilizados ou cimentados, nem para materiais granulares com grande proporção de pedra acima de 50 mm. Pedras grandes podem parar o cone ou desviar a haste.'],
      ['Até que profundidade ele ensaia?', 'Normalmente até cerca de 1.000 mm. Hastes de extensão vão mais fundo, mas acrescentam massa e atrito, por isso as correlações usuais de CBR exigem cautela.'],
      ['Vocês calibram equipamentos DCP?', 'Sim. Oferecemos calibração e certificação, além de reparo e peças de reposição.'],
    ],
  },
  nl: {
    title: 'Dynamische Kegelpenetrometer (DCP) — Trinidad | Q2 Machines',
    description: description.nl,
    h1Html: 'Dynamische<br><span>Kegelpenetrometer (DCP)</span>',
    lead: "Een handbediend veldinstrument om de sterkte van ondergrond en funderingslagen te controleren zonder een proefsleuf te graven. Q2 Machines levert, kalibreert en ondersteunt DCP's vanuit Trinidad.",
    facts: [['8 kg', 'hamer (ASTM D6951)'], ['575 mm', 'valhoogte'], ['60° / 20 mm', 'kegelhoek en basis'], ['1.000 mm', 'gebruikelijke testdiepte'], ['CBR', 'in situ geschat']],
    heroCaption: 'Schema van de testopstelling volgens ASTM D6951/D6951M. Geen tekening van een specifiek model.',
    geomH: 'Testgeometrie',
    geomNote: 'Eisen aan het apparaat volgens ASTM D6951/D6951M. De gepubliceerde CBR-correlaties gelden alleen voor deze configuratie.',
    geomCols: ['Onderdeel', 'Eis', 'Tolerantie'],
    geom: geometry('nl', ['Hamermassa', 'Optionele lichte hamer', 'Valhoogte', 'Tophoek van de kegel', 'Basisdiameter van de kegel', 'Stangdiameter']),
    howH: 'Hoe de test werkt',
    how: 'Eén persoon houdt het instrument verticaal, tilt de hamer tot aan de handgreep en laat hem vrij op het aambeeld vallen. Een tweede persoon noteert de indringing na een vast aantal slagen. De indringing per slag, in mm, is de DCP-index: hoe lager, hoe sterker de laag. Verandert de index met de diepte, dan begint er een andere laag.',
    buildH: 'Van slagen naar CBR',
    build: ['Voor de meeste gronden: CBR (%) = 292 / DCP^1,12, met de DCP-index in mm per slag (hamer van 8 kg)', 'Voorbeeld: 10 mm per slag geeft een CBR van ongeveer 20%', 'Vermenigvuldig bij de hamer van 4,6 kg de indringing per slag eerst met 2', 'Zeer plastische klei (CH) en weinig plastische klei (CL) met een CBR onder 10 hebben eigen formules'],
    buildNote: 'Het resultaat is een schatting van de in-situ CBR bij het vochtgehalte en de dichtheid van die dag. Het komt normaal niet overeen met een laboratorium-CBR of verzadigde CBR van hetzelfde materiaal en is dus een aanvulling op laboratoriumproeven, geen vervanging.',
    appH: 'Toepassingen',
    apps: ['Controle van ondergrond en fundering bij wegen, terreinen en opstelplaatsen', 'Zachte of slecht verdichte plekken vinden vóór het verharden', 'Laagdikte schatten in bestaande verhardingen', 'Controle van de grond onder vloerplaten', 'Testen onder een gebonden laag via een boorgat'],
    supportH: 'Ondersteuning door Q2 Machines',
    supportHtml: 'Wij bieden kalibratie en certificering, operatortraining, reparatie en reserveonderdelen. Model, inhoud van de set en opties worden bij uw offerte bevestigd. Bekijk onze <a href="/services/geotechnical-equipment.html">dienst geotechnische apparatuur</a> voor het volledige aanbod aan testapparatuur voor grond en beton.',
    faqH: 'Veelgestelde vragen',
    faq: [
      ['Wanneer wordt de hamer van 4,6 kg gebruikt?', 'In slappe grond, waar de hamer van 8 kg de kegel per slag te ver zou indrijven. De valhoogte blijft gelijk.'],
      ['Waar werkt de DCP niet?', 'Het instrument is niet geschikt voor sterk gestabiliseerde of gecementeerde materialen, of voor korrelige materialen met veel steen groter dan 50 mm. Grote stenen kunnen de kegel stoppen of de stang laten afwijken.'],
      ['Hoe diep kan worden getest?', 'Doorgaans tot ongeveer 1.000 mm. Met verlengstangen gaat het dieper, maar die voegen massa en wrijving toe, waardoor de gebruikelijke CBR-correlaties voorzichtigheid vragen.'],
      ["Kalibreren jullie DCP's?", 'Ja. Wij bieden kalibratie en certificering, evenals reparatie en reserveonderdelen.'],
    ],
  },
  fr: {
    title: 'Pénétromètre Dynamique à Cône (DCP) — Trinidad | Q2 Machines',
    description: description.fr,
    h1Html: 'Pénétromètre Dynamique<br><span>à Cône (DCP)</span>',
    lead: "Un instrument de terrain manuel pour contrôler la résistance des sols supports, couches de fondation et de base sans creuser de fouille. Q2 Machines fournit, étalonne et assure le support des DCP depuis Trinidad.",
    facts: [['8 kg', 'marteau (ASTM D6951)'], ['575 mm', 'hauteur de chute'], ['60° / 20 mm', 'angle et base du cône'], ['1 000 mm', "profondeur d'essai courante"], ['CBR', 'estimé in situ']],
    heroCaption: "Schéma de la configuration d'essai selon ASTM D6951/D6951M. Ce n'est pas le plan d'un modèle précis.",
    geomH: "Géométrie d'essai",
    geomNote: "Exigences de l'appareil selon ASTM D6951/D6951M. Les corrélations CBR publiées ne sont valables que pour cette configuration.",
    geomCols: ['Élément', 'Exigence', 'Tolérance'],
    geom: geometry('fr', ['Masse du marteau', 'Marteau léger en option', 'Hauteur de chute', 'Angle au sommet du cône', 'Diamètre de base du cône', 'Diamètre de la tige']),
    howH: "Déroulement de l'essai",
    how: "Une personne tient l'instrument à la verticale, lève le marteau jusqu'à la poignée et le laisse tomber librement sur l'enclume. Une seconde personne note la pénétration après un nombre fixe de coups. La pénétration par coup, en mm, est l'indice DCP : plus il est faible, plus la couche est résistante. Une variation de l'indice avec la profondeur signale un changement de couche.",
    buildH: 'Des coups au CBR',
    build: ["Pour la plupart des sols : CBR (%) = 292 / DCP^1,12, avec l'indice DCP en mm par coup (marteau de 8 kg)", "Exemple : 10 mm par coup donne un CBR d'environ 20 %", "Avec le marteau de 4,6 kg, multipliez d'abord la pénétration par coup par 2", 'Les argiles très plastiques (CH) et peu plastiques (CL) de CBR inférieur à 10 ont leurs propres équations'],
    buildNote: "Le résultat est une estimation du CBR in situ à la teneur en eau et à la densité du jour. Il ne correspond normalement pas au CBR de laboratoire ou après imbibition du même matériau : il complète l'essai de laboratoire sans le remplacer.",
    appH: 'Applications',
    apps: ['Contrôle des sols supports et assises de routes, cours et plateformes', 'Repérage des zones molles ou mal compactées avant revêtement', "Estimation de l'épaisseur des couches de chaussées existantes", 'Contrôle du sol sous les dallages', 'Essai sous une couche liée par un trou foré ou carotté'],
    supportH: 'Le soutien de Q2 Machines',
    supportHtml: "Nous proposons l'étalonnage et la certification, la formation des opérateurs, la réparation et les pièces détachées. Le modèle, le contenu du kit et les options sont confirmés avec votre devis. Consultez notre <a href=\"/services/geotechnical-equipment.html\">service d'équipements géotechniques</a> pour toute la gamme d'essais des sols et du béton.",
    faqH: 'Questions fréquentes',
    faq: [
      ['Quand utilise-t-on le marteau de 4,6 kg ?', 'Dans les sols mous, où le marteau de 8 kg enfoncerait trop le cône à chaque coup. La hauteur de chute reste la même.'],
      ['Où le DCP ne convient-il pas ?', "Il ne convient pas aux matériaux fortement stabilisés ou cimentés, ni aux matériaux granulaires contenant beaucoup de pierres de plus de 50 mm. Les grosses pierres peuvent arrêter le cône ou dévier la tige."],
      ["Jusqu'à quelle profondeur peut-on tester ?", "En général jusqu'à environ 1 000 mm. Des rallonges permettent d'aller plus bas, mais elles ajoutent de la masse et du frottement : les corrélations CBR habituelles demandent alors de la prudence."],
      ['Étalonnez-vous les DCP ?', "Oui. Nous proposons l'étalonnage et la certification, ainsi que la réparation et les pièces détachées."],
    ],
  },
};

const GEOTECH_NODES = [
  {
    id: 'geotechnical-testing-equipment',
    parent: null,
    slug: 'geotechnical-testing-equipment',
    order: 80,
    card: 'c7',   // landing page service card with the same name
    name: { en: 'Geotechnical Testing Equipment', es: 'Equipos de Ensayo Geotécnico', pt: 'Equipamentos de Ensaio Geotécnico', nl: 'Geotechnische Testapparatuur', fr: "Équipements d'Essai Géotechnique" },
    menu: { en: 'Geotechnical Testing', es: 'Ensayo Geotécnico', pt: 'Ensaio Geotécnico', nl: 'Geotechnische Tests', fr: 'Essai Géotechnique' },
    description: {
      en: 'Field and laboratory equipment for testing soils and pavement layers, supplied, calibrated and supported by Q2 Machines from Trinidad.',
      es: 'Equipos de campo y laboratorio para ensayar suelos y capas de pavimento, suministrados, calibrados y respaldados por Q2 Machines desde Trinidad.',
      pt: 'Equipamentos de campo e laboratório para ensaio de solos e camadas de pavimento, fornecidos e calibrados pela Q2 Machines desde Trinidad.',
      nl: 'Veld- en laboratoriumapparatuur voor het testen van grond en verhardingslagen, geleverd en gekalibreerd door Q2 Machines vanuit Trinidad.',
      fr: "Équipements de terrain et de laboratoire pour l'essai des sols et des couches de chaussée, fournis et étalonnés par Q2 Machines depuis Trinidad.",
    },
    intro: {
      en: 'Field and laboratory equipment for testing soils and pavement layers. We supply it, calibrate it, train operators and keep it running with repairs and spare parts, all from Trinidad.',
      es: 'Equipos de campo y laboratorio para ensayar suelos y capas de pavimento. Los suministramos, los calibramos, capacitamos a los operadores y los mantenemos en servicio con reparaciones y repuestos, todo desde Trinidad.',
      pt: 'Equipamentos de campo e laboratório para ensaio de solos e camadas de pavimento. Fornecemos, calibramos, treinamos operadores e os mantemos em serviço com reparos e peças de reposição, tudo desde Trinidad.',
      nl: 'Veld- en laboratoriumapparatuur voor het testen van grond en verhardingslagen. Wij leveren en kalibreren de apparatuur, trainen operators en verzorgen reparatie en reserveonderdelen, allemaal vanuit Trinidad.',
      fr: "Équipements de terrain et de laboratoire pour l'essai des sols et des couches de chaussée. Nous les fournissons, les étalonnons, formons les opérateurs et assurons réparations et pièces détachées, le tout depuis Trinidad.",
    },
    tileImage: { file: `${IMG}/tile.webp`, w: 600, h: 600, fill: true, alt: tileAlt },
  },
  {
    id: 'dynamic-cone-penetrometer',
    parent: 'geotechnical-testing-equipment',
    slug: 'dynamic-cone-penetrometer',
    order: 10,
    live: true,
    serviceParam: 'geotechnical',
    quoteItem: 'DCP',   // prefills the enquiry message
    name: { en: 'Dynamic Cone Penetrometer', es: 'Penetrómetro Dinámico de Cono', pt: 'Penetrômetro Dinâmico de Cone', nl: 'Dynamische Kegelpenetrometer', fr: 'Pénétromètre Dynamique à Cône' },
    description,
    tileImage: { file: `${IMG}/tile.webp`, w: 600, h: 600, fill: true, alt: tileAlt },
    compact: true,   // small image beside the title; the schematic sits beside the test geometry table (as QD Bushings)
    images: [{ file: `${IMG}/tile.webp`, jpg: `${IMG}/tile.jpg`, w: 600, h: 600, alt: tileAlt }],
    drawing: { file: `${IMG}/hero.webp`, jpg: `${IMG}/hero.jpg`, w: 1600, h: 1040, alt: heroAlt },
    copy,
  },
];

module.exports = { GEOTECH_NODES };
