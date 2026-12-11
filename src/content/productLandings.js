import { TRAINING_PRODUCTS } from '../data/trainingProducts'
import { CATALOG_COURSES, packOffer, courseMeta, euro, selectionQuote } from './courseMeta'
import { COURSE_ASSETS } from './courseAssets'
import { CREATIONS } from './creations'
import { UPCOMING_COURSES } from './upcomingCourses'

const WHY = {
  'layer-cake': [
    { icon: 'i-chapters', title: 'Suivre les 5 chapitres', text: 'Génoise, crèmes, montage, lissage puis décoration Vintage Cake, dans l’ordre de la vidéo.' },
    { icon: 'i-pro', title: 'Reproduire les gestes', text: 'Chaque chapitre détaille l’objectif, le matériel et les points de vigilance déjà présents dans le cours.' },
    { icon: 'i-clock', title: 'Revoir à votre rythme', text: 'La formation dure 43 min 58 s. Vous avancez chapitre par chapitre depuis votre espace.' },
    { icon: 'i-check', title: 'Stabiliser le gâteau', text: 'Le programme insiste sur le centrage, les boudins de sécurité, le froid et un lissage net.' },
  ],
  'flower-cupcake': [
    { icon: 'i-chapters', title: '10 leçons guidées', text: 'De la pâte jusqu’au bouquet : crème, couleurs, hortensia, dahlia, roses et tulipes.' },
    { icon: 'i-pro', title: 'Pochage floral', text: 'Les leçons séparent matériel, ingrédients, conseils et erreurs à éviter pour chaque fleur.' },
    { icon: 'i-clock', title: 'Environ 45 minutes', text: 'Vous consultez chaque passage vidéo depuis votre espace, à votre rythme.' },
    { icon: 'i-check', title: 'Composer le bouquet', text: 'La fin du programme assemble les cupcakes, les feuilles de soie et la présentation.' },
  ],
  'wedding-cake': [
    { icon: 'i-chapters', title: '12 modules structurés', text: 'Génoises, crèmes, supports, dowels, lissage et décoration d’une pièce à trois étages.' },
    { icon: 'i-pro', title: 'Tenue et transport', text: 'Le cours traite les cake boards, la tige centrale et l’assemblage des niveaux.' },
    { icon: 'i-clock', title: '55 min 54 s', text: 'Les 12 modules suivent la vidéo, du premier étage aux finitions Vintage Cake.' },
    { icon: 'i-check', title: 'Finitions de pièce montée', text: 'Lissage, angles, pochage entre étages et recette bonus de la crème BBC.' },
  ],
  'bag-cake': [
    { icon: 'i-chapters', title: '12 modules structurés', text: 'Du cake au chocolat jusqu’à l’effet glossy, dans l’ordre de la vidéo.' },
    { icon: 'i-pro', title: 'Le sac Birkin', text: 'Sculpture, effet cuir crocodile, anses, finitions dorées et brillance.' },
    { icon: 'i-clock', title: '1 h 27 min 38 s', text: 'Les 12 modules suivent la vidéo, de l’introduction au résultat final.' },
    { icon: 'i-check', title: 'Un gâteau identifiable', text: 'La formation enseigne le sac rouge à effet croco, avec anses et fermoir.' },
  ],
}

/** Photo du gâteau réellement enseigné, affichée en miniature dans le haut de page (agrandissable). */
const PREVIEW = {
  'layer-cake': {
    thumb: '/media/products/layer-cake-thumb.webp',
    alt: 'Layer cake blanc décor Vintage, framboises et rubans rouges',
  },
  'flower-cupcake': {
    title: 'Voici le bouquet que vous allez réaliser',
    thumb: '/media/products/flower-cupcake-thumb.webp',
    alt: 'Bouquet de cupcakes fleuris : roses, dahlias et marguerites en crème',
  },
  'wedding-cake': {
    thumb: '/media/products/wedding-cake-thumb.webp',
    alt: 'Pièce montée blanche à trois étages, décor Vintage',
  },
  'bag-cake': {
    thumb: '/media/products/bag-cake-thumb.webp',
    alt: 'Bag Cake rouge effet croco, avec anses et fermoir doré',
  },
}
const PREVIEW_TITLE = 'Voici le gâteau que vous allez réaliser'

function coursePreviewItem(id, label) {
  const preview = PREVIEW[id]
  return preview ? { src: COURSE_ASSETS[id].product, thumb: preview.thumb, alt: preview.alt, label } : null
}

const CREATIONS_TITLE = { title: 'Des gâteaux similaires,', accent: 'issus de nos créations' }

function courseCreations(id) {
  return CREATIONS[id] && {
    ...CREATIONS_TITLE,
    note: 'Les décors varient selon les commandes : la formation enseigne le gâteau présenté plus haut.',
    ...CREATIONS[id],
  }
}

/** Les photos des trois formations, en alternant les types de gâteaux. */
function packCreations() {
  const lists = CATALOG_COURSES.map((course) =>
    (CREATIONS[course.id]?.items || []).map((item) => ({ ...item, tag: course.title })))
  const rounds = Math.max(0, ...lists.map((list) => list.length))
  const items = Array.from({ length: rounds }, (_, index) => lists.map((list) => list[index])).flat().filter(Boolean)
  return items.length > 0 && {
    ...CREATIONS_TITLE,
    lead: 'Layer cakes, wedding cakes et bouquets réalisés par Bel Âge Pâtisserie.',
    note: 'Les décors varient selon les commandes : chaque formation enseigne le gâteau présenté sur sa page.',
    items,
  }
}

const FAQ = {
  'layer-cake': [
    { q: 'Que contient la formation Layer Cake ?', a: 'Cinq chapitres : génoise, crèmes BBC et chantilly mascarpone, garnissage, lissage, puis décoration Vintage Cake.' },
    { q: 'Combien de temps dure la vidéo ?', a: '43 minutes et 58 secondes, découpées selon les horodatages de chaque chapitre.' },
    { q: 'Comment consulter les chapitres ?', a: 'Après le paiement, connectez-vous à la plateforme de formation. Le lecteur reprend le passage correspondant au chapitre choisi.' },
  ],
  'flower-cupcake': [
    { q: 'Que contient la formation Flower Cupcake ?', a: 'Dix leçons : introduction, pâte, cuisson, crème, couleurs, hortensia, dahlia, roses et tulipes, composition, puis bouquet final.' },
    { q: 'Combien de temps dure la vidéo ?', a: 'Environ 45 minutes, avec un passage indiqué pour chaque leçon.' },
    { q: 'Comment consulter les leçons ?', a: 'Depuis votre espace, après achat. Chaque leçon affiche objectif, matériel, ingrédients, conseils et points à éviter.' },
  ],
  'wedding-cake': [
    { q: 'Que contient la formation Wedding Cake ?', a: 'Douze modules, de la préparation des génoises jusqu’à la décoration Vintage Cake, plus un bonus crème BBC.' },
    { q: 'Combien de temps dure la vidéo ?', a: '55 minutes et 54 secondes, découpées selon les horodatages de chaque module.' },
    { q: 'Comment consulter les modules ?', a: 'Après le paiement, ouvrez la formation dans la plateforme. Le lecteur se cale sur le module sélectionné.' },
  ],
  'bag-cake': [
    { q: 'Que contient la formation Bag Cake ?', a: 'Douze modules, du cake au chocolat jusqu’à l’effet glossy, les anses et les finitions dorées.' },
    { q: 'Combien de temps dure la vidéo ?', a: '1 heure, 27 minutes et 38 secondes, découpées selon les horodatages de chaque module.' },
    { q: 'Comment consulter les modules ?', a: 'Après le paiement, ouvrez la formation dans la plateforme. Le lecteur se cale sur le module sélectionné.' },
  ],
}

export function productLanding(slug) {
  if (slug === 'pack-trio') {
    const trio = selectionQuote(['layer-cake', 'flower-cupcake', 'wedding-cake'])
    return {
      kind: 'pack',
      id: 'pack-trio',
      title: trio.title,
      priceLabel: trio.priceLabel,
      price: trio.price,
      checkout: '/packs?acheter=trois',
      eyebrow: '3 formations au choix',
      includedHeading: 'Choisissez trois formations',
      lead: 'Layer Cake, Flower Cupcake, Wedding Cake ou Bag Cake : vous en gardez trois, à 119 €.',
      duration: '3 formations',
      chapterLabel: 'Au choix parmi les 4',
      outcomes: CATALOG_COURSES.map((course) => course.title),
      why: [
        { icon: 'i-books', title: 'Trois programmes', text: 'Vous choisissez trois des quatre formations, puis vous les payez ensemble.' },
        { icon: 'i-check', title: 'Un seul paiement', text: `Le Pack Trio est à ${trio.priceLabel}.` },
        { icon: 'i-clock', title: 'À votre rythme', text: 'Chaque formation reste consultable séparément dans votre espace.' },
      ],
      faq: [
        { q: 'Que contient le Pack Trio ?', a: 'Trois formations au choix parmi Layer Cake, Flower Cupcake, Wedding Cake et Bag Cake.' },
        { q: 'Quel est le prix ?', a: `${trio.priceLabel}, quel que soit le trio choisi.` },
        { q: 'Comment choisir ?', a: 'Le bouton d’achat ouvre la sélection. Le paiement ne commence qu’une fois les trois formations cochées.' },
      ],
      photo: COURSE_ASSETS['bag-cake'].product,
      alt: 'Bag Cake, Wedding Cake et Flower Cupcake',
      gallery: ['layer-cake', 'flower-cupcake', 'wedding-cake'].map((id) => ({
        src: COURSE_ASSETS[id].product,
        alt: COURSE_ASSETS[id].alt,
        label: CATALOG_COURSES.find((course) => course.id === id).title,
      })),
      preview: {
        title: 'Voici les gâteaux parmi lesquels choisir',
        items: CATALOG_COURSES.map((course) => coursePreviewItem(course.id, course.title)).filter(Boolean),
      },
      creations: packCreations(),
      courses: CATALOG_COURSES,
    }
  }

  if (slug === 'pack-complet' || slug === 'pack') {
    const pack = packOffer()
    return {
      kind: 'pack',
      title: pack.title,
      priceLabel: pack.priceLabel,
      crossedLabel: pack.crossedLabel,
      discountLabel: pack.discountLabel,
      price: pack.price,
      checkout: '/packs?acheter=trio',
      eyebrow: 'Les 4 formations',
      includedHeading: 'Les quatre formations',
      lead: pack.blackFriday
        ? 'Layer Cake, Flower Cupcake, Wedding Cake et Bag Cake dans une seule commande, au tarif de fin d’année.'
        : 'Layer Cake, Flower Cupcake, Wedding Cake et Bag Cake dans une seule commande, au tarif pack.',
      duration: '4 formations',
      chapterLabel: `${CATALOG_COURSES.reduce((sum, course) => sum + course.chapterCount, 0)} chapitres au total`,
      outcomes: CATALOG_COURSES.map((course) => course.title),
      why: [
        { icon: 'i-books', title: 'Les quatre programmes', text: 'Vous recevez l’accès aux quatre formations déjà proposées à l’unité.' },
        { icon: 'i-check', title: 'Un seul paiement', text: `Le pack est à ${pack.priceLabel}.` },
        { icon: 'i-clock', title: 'À votre rythme', text: 'Chaque formation reste consultable séparément dans votre espace.' },
      ],
      faq: [
        { q: 'Que contient le pack ?', a: 'Les quatre formations en ligne : Layer Cake, Flower Cupcake, Wedding Cake et Bag Cake.' },
        { q: 'Comment se passe le paiement ?', a: 'Le bouton d’achat ouvre le tunnel Stripe déjà utilisé pour les formations à l’unité.' },
        { q: 'Où retrouver les cours ?', a: 'Après validation, ils apparaissent dans votre tableau de bord, formation par formation.' },
      ],
      photo: COURSE_ASSETS['layer-cake'].product,
      alt: 'Layer cake, Flower Cupcake, Wedding Cake et Bag Cake',
      gallery: CATALOG_COURSES.map((course) => ({
        src: COURSE_ASSETS[course.id].product,
        alt: COURSE_ASSETS[course.id].alt,
        label: course.title,
      })),
      preview: {
        title: 'Voici les gâteaux que vous allez réaliser',
        items: CATALOG_COURSES.map((course) => coursePreviewItem(course.id, course.title)).filter(Boolean),
      },
      creations: packCreations(),
      courses: CATALOG_COURSES,
    }
  }

  const upcoming = UPCOMING_COURSES.find((item) => item.slug === slug)
  if (upcoming) {
    const priceLabel = euro(upcoming.price)
    const photo = { src: upcoming.photo, alt: upcoming.alt }
    return {
      ...upcoming,
      kind: 'upcoming',
      priceLabel,
      gallery: [photo],
      preview: {
        title: PREVIEW_TITLE,
        items: [{ ...photo, thumb: upcoming.thumb, label: upcoming.title }],
      },
      faq: [
        { q: `Quand la formation ${upcoming.title} sera-t-elle disponible ?`, a: 'Dès que les vidéos du cours seront en ligne. Aucune date n’est encore annoncée.' },
        { q: 'Combien coûtera-t-elle ?', a: `${priceLabel}, à l’unité.` },
        { q: 'Peut-on déjà la réserver ?', a: 'Non. Elle ne peut pas encore être achetée et aucun paiement n’est demandé avant son ouverture.' },
        { q: 'Est-elle incluse dans les packs ?', a: 'Non. Le Pack Duo et le Pack Complet portent sur Layer Cake, Flower Cupcake et Wedding Cake.' },
      ],
    }
  }

  const product = TRAINING_PRODUCTS.find((item) => item.slug === slug)
  const meta = product ? courseMeta(product.id) : null
  if (!product || !meta) return null
  const assets = COURSE_ASSETS[product.id]
  return {
    kind: 'course',
    id: product.id,
    slug: product.slug,
    title: product.title,
    price: product.price,
    priceLabel: meta.priceLabel,
    duration: meta.duration,
    chapterLabel: meta.chapterLabel,
    chapterCount: meta.chapterCount,
    chapterUnit: meta.chapterUnit,
    eyebrow: 'Formation en ligne',
    lead: product.longDescription,
    shortDescription: product.shortDescription,
    outcomes: product.outcomes,
    modules: product.modules,
    why: WHY[product.id],
    faq: [
      ...FAQ[product.id],
      { q: 'Comment se passe le paiement ?', a: 'Le bouton d’achat ouvre le paiement sécurisé Stripe déjà en place sur le site.' },
    ],
    gallery: assets.gallery,
    photo: assets.product,
    alt: assets.alt,
    preview: PREVIEW[product.id] && {
      title: PREVIEW[product.id].title || PREVIEW_TITLE,
      items: [coursePreviewItem(product.id, product.title)],
    },
    creations: courseCreations(product.id),
    checkout: `/packs?acheter=${product.id}`,
  }
}
