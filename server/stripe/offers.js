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
const BLACK_FRIDAY_DUO = 9900
const BLACK_FRIDAY_TRIO = 11900
const MIN_SESSION_SECONDS = 30 * 60
const MAX_SESSION_SECONDS = 24 * 60 * 60
const CLOCK_MARGIN_SECONDS = 60

export function offerActive(at = Date.now()) {
  const time = at instanceof Date ? at.getTime() : Number(at)
  return Number.isFinite(time) && time < OFFER_ENDS_AT
}

export function checkoutItem(courseIds, at = Date.now()) {
  const requested = new Set(courseIds)
  if (!requested.size || [...requested].some((id) => !TRAINING_PRODUCTS[id])) return null

  const ids = COURSE_ORDER.filter((id) => requested.has(id))
  if (offerActive(at) && ids.length === 2) {
    return { title: 'Pack Duo Black Friday', unitAmount: BLACK_FRIDAY_DUO, courseIds: ids, offer: 'black-friday' }
  }
  if (offerActive(at) && ids.length === 3) {
    return { title: 'Pack Complet Black Friday', unitAmount: BLACK_FRIDAY_TRIO, courseIds: ids, offer: 'black-friday' }
  }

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

export function sessionExpiresAt(at = Date.now()) {
  const nowMs = at instanceof Date ? at.getTime() : Number(at)
  if (!offerActive(nowMs)) return undefined
  const now = Math.floor(nowMs / 1000)
  const deadline = Math.floor(OFFER_ENDS_AT / 1000)
  if (deadline - now > MAX_SESSION_SECONDS - CLOCK_MARGIN_SECONDS) return undefined
  return Math.max(deadline, now + MIN_SESSION_SECONDS + CLOCK_MARGIN_SECONDS)
}
