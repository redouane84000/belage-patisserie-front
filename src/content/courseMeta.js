import { TRAINING_PRODUCTS } from '../data/trainingProducts'
import { LAYER_CAKE_CHAPTERS } from '../data/layerCakeChapters'
import { FLOWER_CUPCAKE_CHAPTERS } from '../data/flowerCupcakeChapters'
import { WEDDING_CAKE_CHAPTERS } from '../data/weddingCakeChapters'
import { BAG_CAKE_CHAPTERS } from '../data/bagCakeChapters'
import { checkoutItem, TRAINING_PRODUCTS as STRIPE_PRODUCTS } from '../../server/stripe/offers.js'

const CHAPTERS = {
  'layer-cake': { items: LAYER_CAKE_CHAPTERS, unit: 'chapitres', unitOne: 'chapitre' },
  'flower-cupcake': { items: FLOWER_CUPCAKE_CHAPTERS, unit: 'leçons', unitOne: 'leçon' },
  'wedding-cake': { items: WEDDING_CAKE_CHAPTERS, unit: 'modules', unitOne: 'module' },
  'bag-cake': { items: BAG_CAKE_CHAPTERS, unit: 'modules', unitOne: 'module' },
}

export const euro = (value) =>
  Number(value).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })

export function courseMeta(productId) {
  const product = TRAINING_PRODUCTS.find((item) => item.id === productId)
  const chapters = CHAPTERS[productId]
  if (!product || !chapters) return null
  return {
    id: product.id,
    slug: product.slug,
    title: product.title,
    price: product.price,
    priceLabel: euro(product.price),
    duration: product.duration.replace(' +', ''),
    shortDescription: product.shortDescription,
    chapterCount: chapters.items.length,
    chapterUnit: chapters.unit,
    chapterUnitOne: chapters.unitOne,
    chapterLabel: `${chapters.items.length} ${chapters.unit}`,
  }
}

export const CATALOG_COURSES = TRAINING_PRODUCTS.map((product) => courseMeta(product.id))

const PACK_IDS = TRAINING_PRODUCTS.map((product) => product.id)

const CROSSED_CENTS = Object.values(STRIPE_PRODUCTS).reduce((sum, product) => sum + product.unitAmount, 0)

export function packOffer(at = Date.now()) {
  const item = checkoutItem(PACK_IDS, at)
  const price = item.unitAmount / 100
  const crossed = CROSSED_CENTS / 100
  const discount = Math.round((1 - item.unitAmount / CROSSED_CENTS) * 100)
  return {
    title: item.offer ? 'Le Pack Intégral Fin d’année' : 'Le Pack Intégral',
    ids: item.courseIds,
    price,
    priceLabel: euro(price),
    crossed,
    crossedLabel: euro(crossed),
    discountLabel: `−${discount} %`,
    blackFriday: Boolean(item.offer),
  }
}

export function selectionQuote(courseIds, at = Date.now()) {
  const item = checkoutItem(courseIds, at)
  if (!item) return null
  const price = item.unitAmount / 100
  return {
    price,
    priceLabel: euro(price),
    title: item.title,
    offer: item.offer,
    courseIds: item.courseIds,
    blackFriday: Boolean(item.offer),
  }
}
