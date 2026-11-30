/**
 * Gâteaux réalisés par Bel Âge Pâtisserie, montrés sur les landing pages comme
 * « gâteaux similaires » : ce ne sont pas les gâteaux enseignés dans les formations.
 * Fichiers : public/media/creations, en WebP à leur taille d’origine (420 à 520 px de large),
 * donc à afficher en petit format. N’y mettre que des photos de gâteaux Bel Âge.
 */
const creation = (file, width, height, caption, alt) => ({
  src: `/media/creations/${file}.webp`,
  width,
  height,
  caption,
  alt,
})

export const CREATIONS = {
  'layer-cake': {
    lead: 'Quelques layer cakes réalisés par Bel Âge Pâtisserie.',
    items: [
      creation('layer-couronne', 514, 620, 'Couronne dorée', 'Layer cake crème surmonté d’une couronne dorée, inscription Birthday Queen'),
      creation('layer-vintage-coeur', 514, 562, 'Vintage en cœur', 'Gâteau vintage en forme de cœur, pochage rouge et nœuds noirs, inscription Drama Queen since 2002'),
      creation('layer-drip-chocolat', 516, 616, 'Drip au chocolat', 'Layer cake au drip de chocolat, garni de barres chocolatées et de biscuits'),
      creation('layer-savane', 418, 506, 'Thème savane', 'Layer cake thème savane : bougie chiffre 1, lionceau et silhouettes d’animaux'),
      creation('layer-miel', 514, 676, 'Miel et abeilles', 'Layer cake décor ourson, abeilles, pot de miel et nid d’abeille en chocolat'),
    ],
  },
  'flower-cupcake': {
    title: 'Un bouquet similaire,',
    accent: 'issu de nos créations',
    lead: 'Un bouquet de cupcakes réalisé par Bel Âge Pâtisserie.',
    note: 'Les décors varient selon les commandes : la formation enseigne le bouquet présenté plus haut.',
    items: [
      creation('flower-bouquet-poudre', 518, 580, 'Bouquet rose poudré', 'Bouquet de cupcakes fleuris en crème, tons rose poudré, prune et ivoire'),
    ],
  },
  'wedding-cake': {
    lead: 'Quelques wedding cakes réalisés par Bel Âge Pâtisserie.',
    items: [
      creation('wedding-cascade-petales', 442, 684, 'Cascade de pétales', 'Wedding cake blanc à cinq étages, orné d’une cascade de pétales en sucre'),
      creation('wedding-perles-roses', 462, 652, 'Perles et roses ivoire', 'Wedding cake ivoire à quatre étages, perles de sucre, roses et cœur doré'),
      creation('wedding-dentelle-gerberas', 460, 690, 'Dentelle et gerberas', 'Wedding cake à quatre étages, dentelle de sucre et gerberas colorés'),
      creation('wedding-drapes-ivoire', 442, 678, 'Drapés ivoire', 'Wedding cake blanc sculpté de grands drapés ivoire'),
      creation('wedding-lilas', 466, 614, 'Lilas et macarons', 'Gâteau à deux étages aux initiales A&A, œillets lilas, tour de macarons et cupcakes'),
    ],
  },
}
