import Stripe from 'stripe'
import { stripeSecretKey } from '../../server/stripe/config.js'
import { commercialConfirmation } from '../../server/stripe/sessionView.js'

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Méthode non autorisée.' })
  if (!stripeSecretKey) return res.status(503).json({ error: 'Le paiement est en cours de configuration.' })

  const sessionId = String(req.query.session_id || '')
  if (!/^cs_(test|live)_[A-Za-z0-9]+$/.test(sessionId)) {
    return res.status(400).json({ error: 'Référence de paiement invalide.' })
  }

  try {
    const stripe = new Stripe(stripeSecretKey)
    const session = await stripe.checkout.sessions.retrieve(sessionId)
    res.setHeader('Cache-Control', 'private, no-store')
    return res.status(200).json(commercialConfirmation(session))
  } catch {
    return res.status(404).json({ error: 'Paiement introuvable.' })
  }
}
