/**
 * Vidéos des téléphones (pages de vente et accueil).
 * Uniquement des extraits promotionnels publics (TikTok @belage_patisserie),
 * jamais les vidéos des formations payantes.
 * Ordre de chaque liste : téléphone gauche, téléphone central, téléphone droit.
 * Pour remplacer une vidéo : déposer le .mp4 (vertical 9:16) et son aperçu .webp
 * dans public/media/promo/, puis changer le nom ici.
 */
const clip = (name, caption, to) => ({
  src: `/media/promo/${name}.mp4`,
  poster: `/media/promo/${name}.webp`,
  caption,
  ...(to ? { to } : {}),
})

const HOME = [
  clip('layer-montage', 'Layer Cake', '/formations/layer-cake'),
  clip('flower-pochage', 'Flower Cupcake', '/formations/flower-cupcake'),
  clip('wedding-etages', 'Wedding Cake', '/formations/wedding-cake'),
]

export const PROMO_VIDEOS = {
  home: HOME,
  'pack-complet': HOME,
  'flower-cupcake': [
    clip('flower-cuisson', 'Pâte et cuisson'),
    clip('flower-pochage', 'Pochage floral'),
    clip('flower-bouquet', 'Composition du bouquet'),
  ],
  'layer-cake': [
    clip('layer-genoise', 'Génoise, crème et décor'),
    clip('layer-montage', 'Garnissage et montage'),
    clip('layer-lissage', 'Lissage'),
  ],
  'wedding-cake': [
    clip('wedding-pochage', 'Pochage Vintage'),
    clip('wedding-etages', 'Montage des étages'),
    clip('wedding-dowels', 'Dowels et assemblage'),
  ],
  'bag-cake': [
    clip('bag-interieur', 'L’intérieur'),
    clip('bag-resultat', 'Le résultat'),
    clip('bag-revetement', 'Le revêtement'),
  ],
}

export const promoVideos = (key) => PROMO_VIDEOS[key] || null
