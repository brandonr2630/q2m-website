'use strict';
/**
 * Top-level Products categories that group the product lines the way the landing page service cards do.
 * Names must equal the landing page card names (index.html translations, `card` = c1, c7 ...) in every
 * language; verify-products.js checks this. `menu` is the short label for the side panel, one line each. es, pt, nl and fr descriptions and intros need native review.
 */
const SILO_TILE = { file: 'assets/products/silos/tile.webp', w: 600, h: 600, alt: { en: 'Q2M cement silo', es: 'Silo de cemento Q2M', pt: 'Silo de cimento Q2M', nl: 'Q2M-cementsilo', fr: 'Silo à ciment Q2M' } };
const GEAR_TILE = { file: 'assets/products/ocr-rp/tile.webp', w: 600, h: 600, alt: { en: 'OCR RP Series shaft-mounted gear reducer', es: 'Reductor montado en eje OCR Serie RP', pt: 'Redutor de eixo montado OCR Série RP', nl: 'OCR RP-serie opsteekreductor', fr: 'Réducteur pendulaire OCR Série RP' } };

const CATEGORY_NODES = [
  {
    id: 'bulk-material-handling',
    parent: null,
    slug: 'bulk-material-handling',
    order: 10,
    card: 'c1',
    name: { en: 'Bulk Material Handling Systems', es: 'Sistemas de Manejo de Materiales a Granel', pt: 'Sistemas de Manuseio de Materiais a Granel', nl: 'Bulkgoederen Verwerkingssystemen', fr: 'Systèmes de Manutention de Matériaux en Vrac' },
    menu: { en: 'Bulk Material Handling', es: 'Manejo a Granel', pt: 'Manuseio a Granel', nl: 'Bulkverwerking', fr: 'Manutention en Vrac' },
    description: {
      en: 'Equipment for storing and moving bulk materials, designed, built and supported by Q2 Machines in Trinidad.',
      es: 'Equipos para almacenar y mover materiales a granel, diseñados, fabricados y respaldados por Q2 Machines en Trinidad.',
      pt: 'Equipamentos para armazenar e movimentar materiais a granel, projetados, fabricados e apoiados pela Q2 Machines em Trinidad.',
      nl: 'Apparatuur voor opslag en transport van bulkgoederen, ontworpen, gebouwd en ondersteund door Q2 Machines in Trinidad.',
      fr: 'Équipements de stockage et de transport de matériaux en vrac, conçus, fabriqués et soutenus par Q2 Machines à Trinidad.',
    },
    intro: {
      en: 'Equipment for storing and moving powders, aggregates and other bulk materials. Q2 Machines designs, builds and supports it from Trinidad, from single silos to complete handling systems.',
      es: 'Equipos para almacenar y mover polvos, agregados y otros materiales a granel. Q2 Machines los diseña, fabrica y respalda desde Trinidad, desde silos individuales hasta sistemas de manejo completos.',
      pt: 'Equipamentos para armazenar e movimentar pós, agregados e outros materiais a granel. A Q2 Machines projeta, fabrica e dá suporte desde Trinidad, de silos individuais a sistemas de manuseio completos.',
      nl: "Apparatuur voor opslag en transport van poeders, aggregaten en andere bulkgoederen. Q2 Machines ontwerpt, bouwt en ondersteunt ze vanuit Trinidad, van losse silo's tot complete systemen.",
      fr: "Équipements de stockage et de transport de poudres, granulats et autres matériaux en vrac. Q2 Machines les conçoit, les fabrique et les soutient depuis Trinidad, du silo unique au système de manutention complet.",
    },
    tileImage: SILO_TILE,
  },
  {
    id: 'power-transmission-equipment',
    parent: null,
    slug: 'power-transmission-equipment',
    order: 30,
    card: 'c3',
    name: { en: 'Mechanical Power Transmission Equipment', es: 'Equipos de Transmisión Mecánica de Potencia', pt: 'Equipamentos de Transmissão Mecânica de Potência', nl: 'Mechanische Aandrijftechniek', fr: 'Équipements de Transmission Mécanique de Puissance' },
    menu: { en: 'Mechanical Power Transmission', es: 'Transmisión Mecánica', pt: 'Transmissão Mecânica', nl: 'Aandrijftechniek', fr: 'Transmission Mécanique' },
    description: {
      en: 'Mechanical drive equipment for industrial machinery, supplied, repaired and serviced by Q2 Machines from Trinidad.',
      es: 'Equipos de accionamiento mecánico para maquinaria industrial, suministrados, reparados y mantenidos por Q2 Machines desde Trinidad.',
      pt: 'Equipamentos de acionamento mecânico para máquinas industriais, fornecidos, reparados e mantidos pela Q2 Machines desde Trinidad.',
      nl: 'Mechanische aandrijfapparatuur voor industriële machines, geleverd, gerepareerd en onderhouden door Q2 Machines vanuit Trinidad.',
      fr: "Équipements d'entraînement mécanique pour machines industrielles, fournis, réparés et entretenus par Q2 Machines depuis Trinidad.",
    },
    intro: {
      en: 'Mechanical drive equipment for conveyors, mixers, crushers and other industrial machinery. Q2 Machines supplies, repairs and services it from Trinidad. Contact us for motors, which are supplied to your specification.',
      es: 'Equipos de accionamiento mecánico para transportadores, mezcladoras, trituradoras y otra maquinaria industrial. Q2 Machines los suministra, repara y mantiene desde Trinidad. Contáctenos para motores, que se suministran según su especificación.',
      pt: 'Equipamentos de acionamento mecânico para transportadores, misturadores, britadores e outras máquinas industriais. A Q2 Machines fornece, repara e faz a manutenção desde Trinidad. Entre em contato para motores, fornecidos conforme a sua especificação.',
      nl: 'Mechanische aandrijfapparatuur voor transportbanden, mengers, brekers en andere industriële machines. Q2 Machines levert, repareert en onderhoudt deze vanuit Trinidad. Neem contact op voor motoren; die leveren wij volgens uw specificatie.',
      fr: "Équipements d'entraînement mécanique pour convoyeurs, malaxeurs, concasseurs et autres machines industrielles. Q2 Machines les fournit, les répare et les entretient depuis Trinidad. Contactez-nous pour les moteurs, fournis selon votre spécification.",
    },
    tileImage: GEAR_TILE,
  },
];

// Product lines that moved (2026-12-22): old path under /products/ -> node id. Each old page, in every
// language, becomes a small redirect page; .htaccess answers with a 301 first. Keep both: the deploy skips
// files git sees as renamed, so deleting the old pages would leave the new ones off the server.
const MOVED = {
  silos: 'silos',
  'silos/cement-silos': 'cement-silos',
  'gear-reducers': 'gear-reducers',
  'gear-reducers/ocr-rp-series': 'ocr-rp-series',
  'motors-gear-reducers': 'power-transmission-equipment',
  'motors-gear-reducers/gear-reducers': 'gear-reducers',
  'motors-gear-reducers/gear-reducers/ocr-rp-series': 'ocr-rp-series',
};

module.exports = { CATEGORY_NODES, MOVED };
