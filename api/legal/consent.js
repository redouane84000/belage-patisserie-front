import { checkoutItem } from '../../server/stripe/offers.js'
import { supabaseAdmin } from '../../server/supabase/admin.js'
import { CONSENT_TEXTS, TERMS_VERSION } from '../../server/legal/documents.js'

function bodyOf(req) {
  if (typeof req.body === 'object' && req.body) return req.body
  try { return JSON.parse(req.body || '{}') } catch { return {} }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Méthode non autorisée.' })

  const body = bodyOf(req)
  if (body.termsAccepted !== true || body.immediateSupplyAccepted !== true) {
    return res.status(400).json({ error: 'Les deux acceptations sont requises.' })
  }
  if (!supabaseAdmin) return res.status(503).json({ error: 'Enregistrement indisponible.' })
  const email = String(body.email || '').trim().toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'E-mail invalide.' })
  const rawIds = Array.isArray(body.courseIds) ? body.courseIds : String(body.courseIds || '').split(',')
  const item = checkoutItem(rawIds)
  if (!item) return res.status(400).json({ error: 'Formation invalide.' })

  const { data, error } = await supabaseAdmin.from('purchase_consents').insert({
    email,
    course_ids: item.courseIds.join(','),
    amount_cents: item.unitAmount,
    terms_accepted: true,
    immediate_supply_accepted: true,
    terms_text: CONSENT_TEXTS.terms,
    immediate_supply_text: CONSENT_TEXTS.immediate,
    terms_version: TERMS_VERSION,
  }).select('id').single()

  if (error || !data?.id) return res.status(503).json({ error: 'Enregistrement indisponible.' })
  return res.status(201).json({ id: data.id })
}
