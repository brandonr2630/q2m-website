'use strict';
/**
 * Silos product line: the "silos" category and the "cement-silos" family (Q2M's own silos).
 * Sizes and dimensions come from products-data/silos.json. Copy follows the silo data sheet strings.
 * Deliberately absent: flat-rack and shipping-size claims (see docs/superpowers/specs/2026-12-07-silo-page-design.md).
 * nl and fr need native review.
 */
const INTRO = require('./products-silo-intro');
const SIZES = Object.values(require('./products-data/silos.json')).sort((a, b) => a.cap - b.cap || a.ID - b.ID);

// UI strings for the silo table columns.
const SILO_UI = {
  col_cap: { en: 'Capacity', es: 'Capacidad', pt: 'Capacidade', nl: 'Capaciteit', fr: 'Capacité' },
  col_diameter: { en: 'Diameter', es: 'Diámetro', pt: 'Diâmetro', nl: 'Doorsnede', fr: 'Diamètre' },
  col_height: { en: 'Total height', es: 'Altura total', pt: 'Altura total', nl: 'Totale hoogte', fr: 'Hauteur totale' },
  col_foot: { en: 'Footprint', es: 'Huella en planta', pt: 'Área ocupada', nl: 'Grondvlak', fr: 'Emprise au sol' },
  col_sdc: { en: 'Seismic category', es: 'Categoría sísmica', pt: 'Categoria sísmica', nl: 'Seismische categorie', fr: 'Catégorie sismique' },
  col_legs: { en: 'Legs', es: 'Patas', pt: 'Pernas', nl: 'Poten', fr: 'Pieds' },
  col_pcd: { en: 'Column PCD', es: 'Ø primitivo de patas', pt: 'Ø primitivo das pernas', nl: 'Steekcirkel poten', fr: 'Ø primitif des pieds' },
  col_mass: { en: 'Empty mass', es: 'Masa en vacío', pt: 'Massa vazio', nl: 'Massa leeg', fr: 'Masse à vide' },
};

// Capacity unit selector (products-units.js). nl and fr need native review.
const unitStrings = (label, t, bbl, lt, symLt, note) => ({ label, names: { t, bbl, lt }, symbols: { t: 't', bbl: 'bbl', lt: symLt }, note });
const SILO_UNITS = {
  en: unitStrings('Capacity units', 'Metric tonnes (t)', 'Barrels (bbl)', 'Imperial tons', 'imp. ton', '1 bbl of cement = 376 lb (170.55 kg). 1 imperial ton = 2,240 lb (1,016 kg).'),
  es: unitStrings('Unidad de capacidad', 'Toneladas métricas (t)', 'Barriles (bbl)', 'Toneladas imperiales', 'ton imp.', '1 bbl de cemento = 376 lb (170,55 kg). 1 tonelada imperial = 2.240 lb (1.016 kg).'),
  pt: unitStrings('Unidade de capacidade', 'Toneladas métricas (t)', 'Barris (bbl)', 'Toneladas imperiais', 'ton imp.', '1 bbl de cimento = 376 lb (170,55 kg). 1 tonelada imperial = 2.240 lb (1.016 kg).'),
  nl: unitStrings('Capaciteitseenheid', 'Metrische ton (t)', 'Vaten (bbl)', 'Imperiale ton', 'imp. ton', '1 bbl cement = 376 lb (170,55 kg). 1 imperiale ton = 2.240 lb (1.016 kg).'),
  fr: unitStrings('Unité de capacité', 'Tonnes métriques (t)', 'Barils (bbl)', 'Tonnes impériales', 'ton imp.', '1 bbl de ciment = 376 lb (170,55 kg). 1 tonne impériale = 2 240 lb (1 016 kg).'),
};

// Each size is built with two leg versions, chosen by the site's seismic design category (IBC / ASCE 7).
const rows = SIZES.flatMap((s) => [['AC', 'A–C', s.ac], ['D', 'D', s]].map(([key, sdc, v]) => ({
  id: `SILO-${s.code}-${key}`,
  size: s.code,
  model: `Q2M ${s.code}`,
  sdc,
  cap: s.cap,
  diameter: Math.round(s.ID),
  height: Math.round(s.H_total),
  foot: `${Math.round(v.foot)} × ${Math.round(v.foot)}`,
  legs: s.legs,
  pcd: v.pcd,
  mass: Math.round(v.mass_kg),
})));

const tileAlt = {
  en: 'Q2M cement silo',
  es: 'Silo de cemento Q2M',
  pt: 'Silo de cimento Q2M',
  nl: 'Q2M-cementsilo',
  fr: 'Silo à ciment Q2M',
};

const renderAlt = {
  en: 'Rendering of the Q2M cement silo with roof filter, guardrail, caged ladder and four braced legs',
  es: 'Representación del silo de cemento Q2M con filtro de techo, baranda, escalera con jaula y cuatro patas arriostradas',
  pt: 'Representação do silo de cimento Q2M com filtro no teto, guarda-corpo, escada com gaiola e quatro pernas contraventadas',
  nl: 'Weergave van de Q2M-cementsilo met dakfilter, leuning, kooiladder en vier gestabiliseerde poten',
  fr: 'Rendu du silo à ciment Q2M avec filtre de toit, garde-corps, échelle à crinoline et quatre pieds contreventés',
};

const TILE = 'assets/products/silos/tile.webp';

const description = {
  en: 'Q2M cement silos from 40 to 100 tonnes, with filter, valves, level sensors and safe roof access. Designed and built by Q² Machines in Trinidad.',
  es: 'Silos de cemento Q2M de 40 a 100 toneladas, con filtro, válvulas, sensores de nivel y acceso seguro. Diseñados y fabricados en Trinidad.',
  pt: 'Silos de cimento Q2M de 40 a 100 toneladas, com filtro, válvulas, sensores de nível e acesso seguro. Projetados e fabricados em Trinidad.',
  nl: "Q2M-cementsilo's van 40 tot 100 ton met filter, kleppen, niveausensoren en veilige daktoegang. Ontworpen en gebouwd in Trinidad.",
  fr: 'Silos à ciment Q2M de 40 à 100 tonnes, avec filtre, vannes, capteurs de niveau et accès sûr au toit. Conçus et fabriqués à Trinidad.',
};

const copy = {
  en: {
    title: 'Cement Silos 40–100 Tonne — Trinidad | Q² Machines',
    description: description.en,
    h1Html: 'Cement Silos<br><span>Q2M 40 to 100 tonne</span>',
    lead: 'Welded steel cement silos designed, built and supported by Q² Machines. Delivered with filter, valves, level sensors and safe roof access, and bolted together on site.',
    facts: [['40–100 t', '7 sizes'], ['60°', 'discharge hopper'], ['1,754 mm', 'clear under outlet'], ['No site welding', 'bolted erection']],
    compare: 'Compare sizes ↓',
    renderCaption: 'Q2M 6010 (60 t)',
    rangeH: 'Pick your size',
    rangeHint: 'All seven sizes drawn to the same scale. Select one to jump to its row.',
    rangeAria: 'All silo sizes drawn to the same scale',
    caption: 'Capacity is for cement at 1.44 t/m³. Dimensions are for space planning; certified drawings and foundation loads are issued with the order. Each size has two leg versions: choose A–C or D by the Seismic Design Category of your site (IBC / ASCE 7).',
    equipH: 'Included with every silo',
    equip: [
      ['Filling and discharge', ['Pneumatic fill line with camlock coupling at ground level', 'Hopper aeration pads', 'Butterfly discharge valve, flanged to suit your screw conveyor', 'Screw conveyor available on request']],
      ['Protection', ['Pulse-jet cartridge filter, self-cleaning', 'Pressure / vacuum relief valve', 'High and low level sensors', 'Lightning arrestor and electrical grounding kit']],
      ['Safe access', ['Ladder with safety cage and fall arrest', 'Roof guardrail with self-closing gate', 'Roof manhole and rescue davit socket', 'Hopper access door']],
    ],
    buildH: 'Construction',
    build: ['Welded steel shell with a steep 60° hopper for reliable discharge', 'Four braced legs; bolted roof, leg splices and bracing', 'Engineered to EN 1991-4 (Eurocode 1), EN 1993-4-1 (Eurocode 3), ACI 313, ASCE 7 and AISC 360', 'Shot-blasted, primed and painted; colour to order', 'Same filter, valves and access hardware across the range: common spares'],
    deliveryH: 'Delivery and installation',
    delivery: ['Silo body ships in one piece with the roof fitted; legs, bracing and equipment packed loose', 'Erected by mobile crane with bolted connections', 'Foundation by the purchaser, to the loads and anchor layout issued with the order; anchor bolts supplied', 'Standard design basis: wind 80 m/s (3 s gust, exposure D), seismic category A–C legs to Ss 0.55 g, S1 0.12 g, category D legs to Ss 2.1 g, S1 0.7 g, site class D; no filling in gusts above 20 m/s; subject to review where site conditions exceed these'],
    appH: 'Applications',
    apps: ['Ready-mix and precast concrete plants', 'Block, paver and pipe plants', 'Project sites, quarries and dry-mortar plants', 'Fly ash, lime and other free-flowing powders'],
  },
  es: {
    title: 'Silos de Cemento de 40–100 t — Trinidad | Q² Machines',
    description: description.es,
    h1Html: 'Silos de Cemento<br><span>Q2M de 40 a 100 toneladas</span>',
    lead: 'Silos de cemento de acero soldado diseñados, fabricados y respaldados por Q² Machines. Se entregan con filtro, válvulas, sensores de nivel y acceso seguro al techo, y se arman con pernos en el sitio.',
    facts: [['40–100 t', '7 tamaños'], ['60°', 'tolva de descarga'], ['1.754 mm', 'libre bajo la salida'], ['Sin soldadura en sitio', 'montaje apernado']],
    compare: 'Comparar tamaños ↓',
    renderCaption: 'Q2M 6010 (60 t)',
    rangeH: 'Elija su tamaño',
    rangeHint: 'Los siete tamaños dibujados a la misma escala. Seleccione uno para ir a su fila.',
    rangeAria: 'Todos los tamaños de silo dibujados a la misma escala',
    caption: 'Capacidad para cemento a 1,44 t/m³. Dimensiones para planificación de espacio; los planos certificados y las cargas de cimentación se entregan con el pedido. Cada tamaño tiene dos versiones de patas: elija A–C o D según la categoría de diseño sísmico del sitio (IBC / ASCE 7).',
    equipH: 'Incluido con cada silo',
    equip: [
      ['Llenado y descarga', ['Línea de llenado neumático con acople camlock a nivel del suelo', 'Aireadores de la tolva', 'Válvula mariposa de descarga, bridada para su transportador de tornillo', 'Transportador de tornillo disponible a pedido']],
      ['Protección', ['Filtro de cartuchos pulse-jet autolimpiante', 'Válvula de alivio de presión / vacío', 'Sensores de nivel alto y bajo', 'Pararrayos y kit de puesta a tierra']],
      ['Acceso seguro', ['Escalera con jaula y anticaídas', 'Baranda de techo con puerta autocerrante', 'Boca de hombre en techo y base para pescante de rescate', 'Puerta de acceso a la tolva']],
    ],
    buildH: 'Construcción',
    build: ['Cuerpo de acero soldado con tolva de 60° para una descarga confiable', 'Cuatro patas arriostradas; techo, empalmes y arriostres apernados', 'Diseñado según EN 1991-4 (Eurocode 1), EN 1993-4-1 (Eurocode 3), ACI 313, ASCE 7 y AISC 360', 'Granallado, imprimado y pintado; color a pedido', 'Mismo filtro, válvulas y accesos en toda la gama: repuestos comunes'],
    deliveryH: 'Entrega e instalación',
    delivery: ['El cuerpo del silo se envía en una pieza con el techo montado; patas, arriostres y equipos van sueltos', 'Montaje con grúa móvil y uniones apernadas', 'Cimentación por el comprador, según las cargas y el replanteo de anclajes entregados con el pedido; pernos de anclaje incluidos', 'Base de diseño estándar: viento 80 m/s (ráfaga de 3 s, exposición D), patas para categoría sísmica A–C hasta Ss 0,55 g, S1 0,12 g y para categoría D hasta Ss 2,1 g, S1 0,7 g, clase de sitio D; no llenar con ráfagas superiores a 20 m/s; sujeta a revisión si las condiciones del sitio la superan'],
    appH: 'Aplicaciones',
    apps: ['Plantas de concreto premezclado y prefabricados', 'Plantas de bloques, adoquines y tubos', 'Obras, canteras y plantas de mortero seco', 'Ceniza volante, cal y otros polvos fluidos'],
  },
  pt: {
    title: 'Silos de Cimento de 40–100 t — Trinidad | Q² Machines',
    description: description.pt,
    h1Html: 'Silos de Cimento<br><span>Q2M de 40 a 100 toneladas</span>',
    lead: 'Silos de cimento em aço soldado projetados, fabricados e apoiados pela Q² Machines. Entregues com filtro, válvulas, sensores de nível e acesso seguro ao teto, e montados com parafusos no local.',
    facts: [['40–100 t', '7 tamanhos'], ['60°', 'tremonha de descarga'], ['1.754 mm', 'livre sob a saída'], ['Sem solda em campo', 'montagem parafusada']],
    compare: 'Comparar tamanhos ↓',
    renderCaption: 'Q2M 6010 (60 t)',
    rangeH: 'Escolha o tamanho',
    rangeHint: 'Os sete tamanhos desenhados na mesma escala. Selecione um para ir à sua linha.',
    rangeAria: 'Todos os tamanhos de silo desenhados na mesma escala',
    caption: 'Capacidade para cimento a 1,44 t/m³. Dimensões para planejamento de espaço; desenhos certificados e cargas de fundação são entregues com o pedido. Cada tamanho tem duas versões de pernas: escolha A–C ou D pela categoria de projeto sísmico do local (IBC / ASCE 7).',
    equipH: 'Incluído em cada silo',
    equip: [
      ['Enchimento e descarga', ['Linha de enchimento pneumático com engate camlock no nível do piso', 'Aeradores da tremonha', 'Válvula borboleta de descarga, flangeada para o seu transportador helicoidal', 'Transportador helicoidal disponível sob consulta']],
      ['Proteção', ['Filtro de cartuchos pulse-jet autolimpante', 'Válvula de alívio de pressão / vácuo', 'Sensores de nível alto e baixo', 'Para-raios e kit de aterramento elétrico']],
      ['Acesso seguro', ['Escada com gaiola e trava-quedas', 'Guarda-corpo no teto com portão autofechante', 'Boca de visita no teto e base para turco de resgate', 'Porta de acesso à tremonha']],
    ],
    buildH: 'Construção',
    build: ['Corpo de aço soldado com tremonha de 60° para descarga confiável', 'Quatro pernas contraventadas; teto, emendas e contraventamentos parafusados', 'Projetado conforme EN 1991-4 (Eurocode 1), EN 1993-4-1 (Eurocode 3), ACI 313, ASCE 7 e AISC 360', 'Jateado, primerizado e pintado; cor sob encomenda', 'Mesmo filtro, válvulas e acessos em toda a linha: peças de reposição comuns'],
    deliveryH: 'Entrega e instalação',
    delivery: ['O corpo do silo é enviado em uma peça com o teto montado; pernas, contraventamentos e equipamentos seguem soltos', 'Montagem com guindaste móvel e ligações parafusadas', 'Fundação por conta do comprador, conforme as cargas e a locação entregues com o pedido; chumbadores incluídos', 'Base de projeto padrão: vento 80 m/s (rajada de 3 s, exposição D), pernas para categoria sísmica A–C até Ss 0,55 g, S1 0,12 g e para categoria D até Ss 2,1 g, S1 0,7 g, classe de sítio D; não encher com rajadas acima de 20 m/s; sujeita a revisão se as condições do local a excederem'],
    appH: 'Aplicações',
    apps: ['Centrais de concreto e pré-moldados', 'Fábricas de blocos, pavers e tubos', 'Obras, pedreiras e fábricas de argamassa', 'Cinza volante, cal e outros pós fluidos'],
  },
  nl: {
    title: "Cementsilo's van 40–100 ton — Trinidad | Q² Machines",
    description: description.nl,
    h1Html: "Cementsilo's<br><span>Q2M van 40 tot 100 ton</span>",
    lead: "Gelaste stalen cementsilo's, ontworpen, gebouwd en ondersteund door Q² Machines. Geleverd met filter, kleppen, niveausensoren en veilige daktoegang, en op locatie met bouten gemonteerd.",
    facts: [['40–100 t', '7 maten'], ['60°', 'losconus'], ['1.754 mm', 'vrij onder de uitloop'], ['Geen laswerk op locatie', 'geboute montage']],
    compare: 'Maten vergelijken ↓',
    renderCaption: 'Q2M 6010 (60 t)',
    rangeH: 'Kies uw maat',
    rangeHint: 'Alle zeven maten op dezelfde schaal getekend. Kies er een om naar de rij te gaan.',
    rangeAria: "Alle silomaten op dezelfde schaal getekend",
    caption: 'Capaciteit voor cement bij 1,44 t/m³. Maten voor ruimteplanning; gecertificeerde tekeningen en funderingsbelastingen worden bij de bestelling geleverd. Elke maat heeft twee pootuitvoeringen: kies A–C of D volgens de seismische ontwerpcategorie van uw locatie (IBC / ASCE 7).',
    equipH: 'Bij elke silo inbegrepen',
    equip: [
      ['Vullen en lossen', ['Pneumatische vulleiding met camlock-koppeling op maaiveld', 'Beluchtingspads in de trechter', 'Vlinderklep op de uitloop, geflensd voor uw transportschroef', 'Transportschroef op aanvraag leverbaar']],
      ['Beveiliging', ['Zelfreinigend patroonfilter met persluchtreiniging', 'Over- / onderdrukventiel', 'Niveausensoren hoog en laag', 'Bliksemafleider en aardingsset']],
      ['Veilige toegang', ['Kooiladder met valbeveiliging', 'Dakleuning met zelfsluitend poortje', 'Mangat in het dak en voet voor reddingsdavit', 'Toegangsluik in de trechter']],
    ],
    buildH: 'Constructie',
    build: ['Gelaste stalen mantel met steile 60°-trechter voor betrouwbaar lossen', 'Vier gestabiliseerde poten; geboute dak, pootverbindingen en verbanden', 'Ontworpen volgens EN 1991-4 (Eurocode 1), EN 1993-4-1 (Eurocode 3), ACI 313, ASCE 7 en AISC 360', 'Gestraald, gegrond en geschilderd; kleur naar keuze', 'Zelfde filter, kleppen en toegang in het hele programma: gemeenschappelijke reservedelen'],
    deliveryH: 'Levering en installatie',
    delivery: ['Het silolichaam wordt in één stuk met gemonteerd dak verzonden; poten, verbanden en uitrusting los verpakt', 'Montage met mobiele kraan en geboute verbindingen', 'Fundering door de koper, volgens de belastingen en het ankerplan bij de bestelling; ankerbouten meegeleverd', 'Standaard ontwerpbasis: wind 80 m/s (windstoot 3 s, blootstelling D), poten voor seismische categorie A–C tot Ss 0,55 g, S1 0,12 g en voor categorie D tot Ss 2,1 g, S1 0,7 g, grondklasse D; niet vullen bij windstoten boven 20 m/s; te herzien als de locatie deze overschrijdt'],
    appH: 'Toepassingen',
    apps: ['Betoncentrales en prefab', 'Blokken-, klinker- en buizenfabrieken', 'Bouwplaatsen, groeven en droogmortel', 'Vliegas, kalk en andere vrij vloeiende poeders'],
  },
  fr: {
    title: 'Silos à Ciment de 40–100 t — Trinidad | Q² Machines',
    description: description.fr,
    h1Html: 'Silos à Ciment<br><span>Q2M de 40 à 100 tonnes</span>',
    lead: 'Silos à ciment en acier soudé conçus, fabriqués et soutenus par Q² Machines. Livrés avec filtre, vannes, capteurs de niveau et accès sûr au toit, et assemblés par boulonnage sur site.',
    facts: [['40–100 t', '7 tailles'], ['60°', 'trémie de vidange'], ['1 754 mm', 'libre sous la sortie'], ['Sans soudure sur site', 'montage boulonné']],
    compare: 'Comparer les tailles ↓',
    renderCaption: 'Q2M 6010 (60 t)',
    rangeH: 'Choisissez votre taille',
    rangeHint: 'Les sept tailles dessinées à la même échelle. Sélectionnez-en une pour aller à sa ligne.',
    rangeAria: 'Toutes les tailles de silo dessinées à la même échelle',
    caption: "Capacité pour du ciment à 1,44 t/m³. Cotes pour l'implantation ; plans certifiés et charges en fondation fournis à la commande. Chaque taille existe en deux versions de pieds : choisissez A–C ou D selon la catégorie de conception sismique du site (IBC / ASCE 7).",
    equipH: 'Inclus avec chaque silo',
    equip: [
      ['Remplissage et vidange', ['Conduite de remplissage pneumatique avec raccord camlock au niveau du sol', "Coussins d'aération de la trémie", 'Vanne papillon de vidange, à brides pour votre vis de transport', 'Vis de transport disponible sur demande']],
      ['Protection', ['Filtre à cartouches à décolmatage automatique', 'Soupape de surpression / dépression', 'Capteurs de niveau haut et bas', 'Paratonnerre et kit de mise à la terre']],
      ['Accès sûr', ['Échelle à crinoline avec antichute', 'Garde-corps de toit avec portillon automatique', "Trou d'homme de toit et embase de potence de sauvetage", "Porte d'accès à la trémie"]],
    ],
    buildH: 'Construction',
    build: ['Virole en acier soudé avec trémie à 60° pour une vidange fiable', 'Quatre pieds contreventés ; toit, éclissages et contreventements boulonnés', 'Conçu selon EN 1991-4 (Eurocode 1), EN 1993-4-1 (Eurocode 3), ACI 313, ASCE 7 et AISC 360', 'Grenaillé, primaire et peinture ; teinte à la commande', 'Même filtre, vannes et accès sur toute la gamme : pièces de rechange communes'],
    deliveryH: 'Livraison et installation',
    delivery: ['Le corps du silo est expédié en une pièce, toit monté ; pieds, contreventements et équipements en colis', 'Montage à la grue mobile avec assemblages boulonnés', "Fondation par l'acheteur, selon les charges et l'implantation des ancrages fournies à la commande ; tiges d'ancrage incluses", 'Base de calcul standard : vent 80 m/s (rafale 3 s, exposition D), pieds pour catégorie sismique A–C jusqu’à Ss 0,55 g, S1 0,12 g et pour catégorie D jusqu’à Ss 2,1 g, S1 0,7 g, classe de site D ; pas de remplissage par rafales de plus de 20 m/s ; à revoir si le site dépasse ces valeurs'],
    appH: 'Applications',
    apps: ['Centrales à béton et préfabrication', 'Usines de blocs, pavés et tuyaux', 'Chantiers, carrières et mortier sec', 'Cendres volantes, chaux et autres poudres fluides'],
  },
};

const SILO_NODES = [
  {
    id: 'silos',
    parent: 'bulk-material-handling',
    slug: 'silos',
    order: 10,
    name: { en: 'Silos', es: 'Silos', pt: 'Silos', nl: "Silo's", fr: 'Silos' },
    description: {
      en: 'Welded steel silos for cement and other free-flowing powders, designed, built and supported by Q² Machines in Trinidad.',
      es: 'Silos de acero soldado para cemento y otros polvos fluidos, diseñados, fabricados y respaldados por Q² Machines en Trinidad.',
      pt: 'Silos de aço soldado para cimento e outros pós fluidos, projetados, fabricados e apoiados pela Q² Machines em Trinidad.',
      nl: "Gelaste stalen silo's voor cement en andere vrij vloeiende poeders, ontworpen, gebouwd en ondersteund door Q² Machines in Trinidad.",
      fr: 'Silos en acier soudé pour le ciment et autres poudres fluides, conçus, fabriqués et soutenus par Q² Machines à Trinidad.',
    },
    tileImage: { file: TILE, w: 600, h: 600, alt: tileAlt },
  },
  {
    id: 'cement-silos',
    parent: 'silos',
    slug: 'cement-silos',
    order: 10,
    live: true,
    layout: 'silo',
    serviceParam: 'concrete',
    name: { en: 'Cement Silos', es: 'Silos de Cemento', pt: 'Silos de Cimento', nl: "Cementsilo's", fr: 'Silos à Ciment' },
    description,
    tileImage: { file: TILE, w: 600, h: 600, alt: tileAlt },
    images: [{ file: 'assets/products/silos/hero.webp', jpg: 'assets/products/silos/hero.jpg', w: 378, h: 1000, alt: renderAlt }],
    sizes: SIZES,
    capUnits: SILO_UNITS,
    rowLinks: false,   // no link column; quote buttons stay on the page
    // Data sheet column off while the sheets are under review. To restore:
    // datasheet: 'assets/products/silos/datasheets/Q2M-SILO-{size}-data-sheet{lang}.pdf',
    specs: {
      columns: [
        { key: 'model', type: 'text', sticky: true },
        { key: 'sdc', type: 'text', filter: 'select' },
        { key: 'cap', type: 'number', unit: 't', filter: 'select' },
        { key: 'diameter', type: 'number', unit: 'mm', impUnit: 'ft-in', filter: 'select' },
        { key: 'height', type: 'number', unit: 'mm', impUnit: 'ft-in', filter: 'range' },
        { key: 'foot', type: 'text', unit: 'mm', impUnit: 'ft-in' },
        { key: 'legs', type: 'number' },
        { key: 'pcd', type: 'number', unit: 'mm', impUnit: 'ft-in' },
        { key: 'mass', type: 'number', unit: 'kg', impUnit: 'lb' },
      ],
      rows,
    },
    copy,
  },
];
// Category page: technical overview with the 3D cutaway; its first paragraph is the page lead.
SILO_NODES[0].narrative = INTRO.NARRATIVE;
SILO_NODES[0].intro = Object.fromEntries(Object.entries(INTRO.NARRATIVE).map(([lang, t]) => [lang, t.p1]));
SILO_NODES[0].figure = { strings: INTRO.FIGURE, size: SIZES.find((s) => s.code === '6010'), mesh: 'assets/products/silos/silo-6010.js' };

module.exports = { SILO_NODES, SILO_UI };
