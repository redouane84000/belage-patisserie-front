import { Resend } from 'resend'
import { SELLER } from './documents.js'

const from = 'Belage Formation <formation@belagepatisserie.com>'
const adminEmail = 'redouanektm@hotmail.fr'

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function when(value) {
  return new Date(value).toLocaleString('fr-FR', { timeZone: 'Europe/Paris' })
}

export function withdrawalHtml(request) {
  return `
    <h1>Accusé de réception de votre rétractation</h1>
    <p>Nous avons reçu votre demande le ${escapeHtml(when(request.received_at))} (heure de Paris).</p>
    <p>Nom : ${escapeHtml(request.first_name)} ${escapeHtml(request.last_name)}<br/>
    E-mail : ${escapeHtml(request.email)}<br/>
    Formation : ${escapeHtml(request.formation)}<br/>
    Commande : ${escapeHtml(request.order_reference || 'non précisée')}<br/>
    Date de commande indiquée : ${escapeHtml(request.order_date || 'non précisée')}</p>
    <p>${escapeHtml(request.declaration)}</p>
    <p>Cette demande est examinée par ${escapeHtml(SELLER.person)}. Aucun remboursement et aucun retrait d’accès ne sont automatiques. Vos garanties légales restent applicables.</p>
    <p>${escapeHtml(SELLER.brand)} — ${escapeHtml(SELLER.person)}, entrepreneur individuel<br/>SIRET ${escapeHtml(SELLER.siret)}<br/>${escapeHtml(SELLER.email)}</p>
  `
}

export async function sendWithdrawalEmails(request) {
  if (!process.env.RESEND_API_KEY) throw new Error('RESEND_API_KEY is not configured')
  const resend = new Resend(process.env.RESEND_API_KEY)
  const html = withdrawalHtml(request)
  const { data, error } = await resend.emails.send({
    from,
    to: request.email,
    subject: 'Accusé de réception de votre rétractation — Bel Âge Pâtisserie',
    html,
  })
  if (error) throw new Error(error.message)
  await resend.emails.send({
    from,
    to: adminEmail,
    subject: `Demande de rétractation · ${request.last_name}`,
    html,
  })
  return data?.id || null
}
