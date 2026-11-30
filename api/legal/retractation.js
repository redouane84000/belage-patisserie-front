import { supabaseAdmin } from '../../server/supabase/admin.js'
import { sendWithdrawalEmails } from '../../server/legal/withdrawalMail.js'

function bodyOf(req) {
  if (typeof req.body === 'object' && req.body) return req.body
  try { return JSON.parse(req.body || '{}') } catch { return {} }
}

function clean(value, max) {
  return String(value || '').trim().slice(0, max)
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Méthode non autorisée.' })
  if (!supabaseAdmin) return res.status(503).json({ error: 'La demande ne peut pas être enregistrée pour le moment.' })

  const body = bodyOf(req)
  const firstName = clean(body.firstName, 80)
  const lastName = clean(body.lastName, 80)
  const email = clean(body.email, 160).toLowerCase()
  const formation = clean(body.formation, 160)
  const orderReference = clean(body.orderReference, 120)
  const orderDate = clean(body.orderDate, 40)
  if (!firstName || !lastName || !formation || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Indiquez votre nom, votre prénom, votre e-mail et la formation.' })
  }
  if (body.confirmed !== true) return res.status(400).json({ error: 'Confirmez la rétractation.' })

  const declaration = `Je notifie ma rétractation du contrat portant sur ${formation}.`
  const { data, error } = await supabaseAdmin.from('withdrawal_requests').insert({
    first_name: firstName,
    last_name: lastName,
    email,
    order_reference: orderReference || null,
    order_date: orderDate || null,
    formation,
    declaration,
  }).select('*').single()
  if (error || !data) return res.status(503).json({ error: 'La demande ne peut pas être enregistrée pour le moment.' })

  const { data: plays } = await supabaseAdmin
    .from('content_play_starts')
    .select('course_id, one_second_at')
    .eq('email', email)
    .not('one_second_at', 'is', null)

  try {
    const resendId = await sendWithdrawalEmails(data, plays || [])
    await supabaseAdmin.from('withdrawal_requests').update({
      acknowledgement_sent_at: new Date().toISOString(),
      resend_id: resendId,
    }).eq('id', data.id)
  } catch (sendError) {
    console.error('Withdrawal acknowledgement failed:', sendError.message)
    return res.status(502).json({
      receivedAt: data.received_at,
      error: 'Votre demande est enregistrée, mais l’accusé de réception n’a pas pu être envoyé. Écrivez à patisseriebelage@gmail.com.',
    })
  }

  return res.status(201).json({ receivedAt: data.received_at })
}
