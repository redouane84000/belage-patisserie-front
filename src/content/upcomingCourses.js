/**
 * Formations annoncées mais pas encore en vente.
 * Elles n'ont ni bouton d'achat, ni place dans le paiement Stripe, les packs ou les CGV.
 * Pour ouvrir la vente, il faudra les ajouter au catalogue Stripe (server/stripe/offers.js),
 * à la liste des prix des CGV et à l'espace élève.
 */
export const UPCOMING_COURSES = [
  {
    id: 'bag-cake',
    slug: 'bag-cake',
    title: 'Bag Cake',
    price: 69.99,
    eyebrow: 'Nouvelle formation',
    lead: 'Une formation en ligne consacrée au Bag Cake, le gâteau sculpté en forme de sac à main.',
    shortDescription: 'En attendant son ouverture, découvrez les formations déjà disponibles.',
    photo: '/media/products/bag-cake.webp',
    thumb: '/media/products/bag-cake-thumb.webp',
    alt: 'Bag Cake rouge effet croco, avec anses et fermoir doré',
  },
]
