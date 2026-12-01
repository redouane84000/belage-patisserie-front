import { TRAINING_PRODUCTS } from './offers.js'

const SELLABLE = new Set(Object.keys(TRAINING_PRODUCTS))

/**
 * Fields safe to show to the browser that already holds the Checkout Session id.
 * Names, e-mail, phone, consent id and Stripe object ids are never copied.
 * Amount and products are included only after Stripe reports the payment as paid.
 */
export function commercialConfirmation(session) {
  const status = typeof session?.status === 'string' ? session.status : null
  const paymentStatus = typeof session?.payment_status === 'string' ? session.payment_status : null
  const base = { status, paymentStatus }
  if (status !== 'complete' || paymentStatus !== 'paid') return base

  const amountTotal = session.amount_total
  const currency = String(session.currency || '').toLowerCase()
  if (!Number.isInteger(amountTotal) || amountTotal < 0) return base
  if (!/^[a-z]{3}$/.test(currency)) return base

  const raw = String(session.metadata?.courseIds || '').split(',')
  const contentIds = [...new Set(raw.map((id) => id.trim()).filter((id) => SELLABLE.has(id)))]

  return { ...base, amountTotal, currency, contentIds }
}
