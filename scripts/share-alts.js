'use strict';
// Description of the picture shown when a page is shared (og:image:alt), per language. The English pages carry the English text.
const ALTS = {
  firm: { es: 'Q2 Machines — Empresa de ingeniería, Trinidad y el Caribe', pt: 'Q2 Machines — Empresa de engenharia, Trinidad e Caribe', nl: 'Q2 Machines — Ingenieursbureau, Trinidad en het Caribisch gebied', fr: "Q2 Machines — Société d'ingénierie, Trinité et Caraïbes" },
  depot: { es: 'Depósito de equipos Q2 Machines — Equipos industriales en venta', pt: 'Depósito de equipamentos Q2 Machines — Equipamentos industriais à venda', nl: 'Q2 Machines-depot — Industriële apparatuur te koop', fr: "Dépôt d'équipements Q2 Machines — Équipements industriels à vendre" },
  projects: { es: 'Q2 Machines — Proyectos de ingeniería, Trinidad y el Caribe', pt: 'Q2 Machines — Projetos de engenharia, Trinidad e Caribe', nl: 'Q2 Machines — Technische projecten, Trinidad en het Caribisch gebied', fr: "Q2 Machines — Projets d'ingénierie, Trinité et Caraïbes" },
};

function setShareAlt($, page, code) {
  const meta = $('meta[property="og:image:alt"]');
  if (meta.length !== 1) throw new Error(`${page}/${code}: expected one og:image:alt, found ${meta.length}`);
  if (code !== 'en') meta.attr('content', ALTS[page][code]);
}

module.exports = { setShareAlt };
