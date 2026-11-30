import Stripe from 'stripe'
import { checkoutItem } from './catalog.js'
import { getStripeSecretKey } from './config.js'
import { sessionExpiresAt } from './offers.js'

function readBody(req) {
  const fromUrl = {}
  try {
    const url = new URL(req.url || '/', 'https://www.belagepatisserie.com')
    for (const [key, value] of url.searchParams) fromUrl[key] = value
  } catch { /* ignore a malformed request URL */ }
  const query = req.query && typeof req.query === 'object' ? req.query : {}
  let body = {}
  if (typeof req.body === 'object' && req.body !== null) body = req.body
  else {
    try { body = JSON.parse(req.body || '{}') } catch { body = {} }
  }
  return { ...fromUrl, ...query, ...body }
}

function courseIdsFrom(body) {
  const raw = body.courseIds
  if (Array.isArray(raw)) return raw
  if (typeof raw === 'string') return raw.split(',').map((id) => id.trim()).filter(Boolean)
  return []
}

function wantsJson(req) {
  const accept = String(req.headers.accept || '')
  const contentType = String(req.headers['content-type'] || '')
  return contentType.includes('application/json') || accept.includes('application/json')
}

function checkoutOrigin(req) {
  const origin = String(req.headers.origin || req.headers.referer || 'https://www.belagepatisserie.com')
  try {
    const url = new URL(origin)
    if (url.hostname === 'belagepatisserie.com' || url.hostname === 'www.belagepatisserie.com') {
      return 'https://www.belagepatisserie.com'
    }
    return `${url.protocol}//${url.host}`
  } catch {
    return 'https://www.belagepatisserie.com'
  }
}

function htmlEscape(value) {
  return String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
}

function sendPage(res, status, { title, text, href, label }) {
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('Referrer-Policy', 'no-referrer')
  const button = href ? `<p><a href="${htmlEscape(href)}">${htmlEscape(label || 'Continuer')}</a></p>` : ''
  return res.status(status).send(`<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${htmlEscape(title)}</title><body style="font-family:Georgia,serif;padding:32px;color:#2a2118"><h1>${htmlEscape(title)}</h1><p>${htmlEscape(text)}</p>${button}</body></html>`)
}

function sendError(req, res, status, error) {
  if (wantsJson(req)) return res.status(status).json({ error })
  return sendPage(res, status, { title: 'Paiement', text: error, href: 'https://www.belagepatisserie.com/packs', label: 'Retour aux formations' })
}

function sendToStripe(req, res, url) {
  if (wantsJson(req)) return res.status(200).json({ url })
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('Referrer-Policy', 'no-referrer')
  const safe = htmlEscape(url)
  return res.status(200).send(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="refresh" content="0;url=${safe}"><title>Paiement sécurisé</title></head><body style="font-family:Georgia,serif;padding:32px;color:#2a2118"><p>Ouverture de la page de paiement…</p><p><a href="${safe}">Touchez ici pour payer</a></p><script>location.replace(${JSON.stringify(url)})</script></body></html>`)
}

export default async function handleCheckout(req, res) {
  if (req.method === 'OPTIONS') return res.status(204).end()
  if (req.method !== 'POST' && req.method !== 'GET') return sendError(req, res, 405, 'Le paiement n’a pas pu s’ouvrir. Revenez à la formation et réessayez.')

  const stripeSecretKey = getStripeSecretKey()
  if (!stripeSecretKey) {
    return sendError(req, res, 503, 'Le paiement ne peut pas être ouvert. Réessayez dans un instant.')
  }

  const body = readBody(req)
  const firstName = String(body.firstName || '').trim()
  const lastName = String(body.lastName || '').trim()
  const email = String(body.email || '').trim()
  const phone = String(body.phone || '').trim()
  const item = checkoutItem(courseIdsFrom(body))

  if (!item || !firstName || !lastName || !email || !phone) {
    return sendError(req, res, 400, 'Vérifiez les formations et vos coordonnées.')
  }

  try {
    const stripe = new Stripe(stripeSecretKey)
    const origin = checkoutOrigin(req)
    const expiresAt = sessionExpiresAt()
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: email,
      phone_number_collection: { enabled: true },
      ...(expiresAt ? { expires_at: expiresAt } : {}),
      line_items: [{
        price_data: {
          currency: 'eur',
          product_data: { name: item.title },
          unit_amount: item.unitAmount,
        },
        quantity: 1,
      }],
      metadata: {
        courseIds: item.courseIds.join(','),
        firstName,
        lastName,
        phone,
        offer: item.offer || '',
        ...(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(body.consentId || ''))
          ? { consentId: String(body.consentId) }
          : {}),
      },
      success_url: `${origin}/formations/succes?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/formations/annule`,
    })

    if (!session.url) {
      return sendError(req, res, 502, 'Le paiement ne peut pas être démarré.')
    }

    return sendToStripe(req, res, session.url)
  } catch (error) {
    console.error('Stripe checkout error', error)
    return sendError(req, res, 500, 'Le paiement ne peut pas être démarré. Réessayez dans un instant.')
  }
}
