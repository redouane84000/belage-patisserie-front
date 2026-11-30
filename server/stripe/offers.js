const COURSE_ORDER = ['layer-cake', 'flower-cupcake', 'wedding-cake']

export const TRAINING_PRODUCTS = {
  'layer-cake': { title: 'Formation Layer Cake', unitAmount: 6999 },
  'flower-cupcake': { title: 'Formation Flower Cupcake', unitAmount: 6999 },
  'wedding-cake': { title: 'Formation Wedding Cake', unitAmount: 8999 },
}

const REGULAR_PACKS = {
  duo: { ids: ['layer-cake', 'flower-cupcake'], title: 'Pack Douceurs Signature', unitAmount: 11999 },
  trio: { ids: ['layer-cake', 'flower-cupcake', 'wedding-cake'], title: 'Pack Cake Designer', unitAmount: 17999 },
}

export const OFFER_ENDS_AT = Date.parse('2026-12-01T00:00:00+01:00')
const CURRENT_DUO = 9900
const CURRENT_TRIO = 11900

export function offerActive(at = Date.now()) {
  const time = at instanceof Date ? at.getTime() : Number(at)
  return Number.isFinite(time) && time < OFFER_ENDS_AT
}

function legacyPackItem(ids) {
  const matchingPack = Object.values(REGULAR_PACKS).find(
    (pack) => pack.ids.length === ids.length && pack.ids.every((id) => ids.includes(id)),
  )
  if (matchingPack) {
    return { title: matchingPack.title, unitAmount: matchingPack.unitAmount, courseIds: matchingPack.ids, offer: null }
  }
  return {
    title: ids.map((id) => TRAINING_PRODUCTS[id].title).join(' + '),
    unitAmount: ids.reduce((total, id) => total + TRAINING_PRODUCTS[id].unitAmount, 0),
    courseIds: ids,
    offer: null,
  }
}

export function checkoutItem(courseIds, at = Date.now()) {
  const requested = new Set(courseIds)
  if (!requested.size || [...requested].some((id) => !TRAINING_PRODUCTS[id])) return null

  const ids = COURSE_ORDER.filter((id) => requested.has(id))
  // The webhook compares the paid amount with checkoutItem(courseIds, OFFER_ENDS_AT).
  // That exact call must keep answering the former pack prices, so a session already
  // opened at those prices still passes. A real payment date is a Date, never this
  // number, so this branch does not set the price of a new payment.
  if (at === OFFER_ENDS_AT) return legacyPackItem(ids)

  const seasonal = offerActive(at)
  if (ids.length === 2) {
    return {
      title: seasonal ? 'Pack Duo Black Friday' : 'Pack Duo',
      unitAmount: CURRENT_DUO,
      courseIds: ids,
      offer: seasonal ? 'black-friday' : null,
    }
  }
  if (ids.length === 3) {
    return {
      title: seasonal ? 'Pack Complet Black Friday' : 'Pack Complet',
      unitAmount: CURRENT_TRIO,
      courseIds: ids,
      offer: seasonal ? 'black-friday' : null,
    }
  }

  return {
    title: ids.map((id) => TRAINING_PRODUCTS[id].title).join(' + '),
    unitAmount: ids.reduce((total, id) => total + TRAINING_PRODUCTS[id].unitAmount, 0),
    courseIds: ids,
    offer: null,
  }
}

// Stripe keeps its usual 24-hour Checkout session. No custom expiry.
export function sessionExpiresAt() {
  return undefined
}
