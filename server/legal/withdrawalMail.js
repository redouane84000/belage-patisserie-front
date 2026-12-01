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

const COURSE_LABELS = {
  'layer-cake': 'Layer Cake',
  'flower-cupcake': 'Flower Cupcake',
  'wedding-cake': 'Wedding Cake',
  'bag-cake': 'Bag Cake',
}

function when(value) {
  return new Date(value).toLocaleString('fr-FR', { timeZone: 'Europe/Paris' })
}

function playbackFacts(plays) {
  const proved = (plays || []).filter((row) => row.one_second_at)
  if (!proved.length) {
    return '<p>Aucune seconde de lecture n’est enregistrée pour cet e-mail. Aucune perte du droit de rétractation n’est donc affirmée par cet accusé.</p>'
  }
  const lines = proved.map((row) => `${COURSE_LABELS[row.course_id] || row.course_id} le ${when(row.one_second_at)}`)
  return `<p>Une lecture d’au moins une seconde est enregistrée : ${escapeHtml(lines.join(' ; '))}. Si les conditions de l’article L221-28, 13° du code de la consommation sont réunies pour cette commande, le droit de rétractation est déjà éteint. Enregistrer la vidéo ne le rétablit pas. La demande est néanmoins examinée : aucun remboursement n’est automatique.</p>`
}

export function withdrawalHtml(request, plays = []) {
  return `
    <h1>Accusé de réception de votre rétractation</h1>
    <p>Nous avons reçu votre demande le ${escapeHtml(when(request.received_at))} (heure de Paris).</p>
    <p>Nom : ${escapeHtml(request.first_name)} ${escapeHtml(request.last_name)}<br/>
    E-mail : ${escapeHtml(request.email)}<br/>
    Formation : ${escapeHtml(request.formation)}<br/>
    Commande : ${escapeHtml(request.order_reference || 'non précisée')}<br/>
    Date de commande indiquée : ${escapeHtml(request.order_date || 'non précisée')}</p>
    <p>${escapeHtml(request.declaration)}</p>
    ${playbackFacts(plays)}
    <p>Cette demande est examinée par ${escapeHtml(SELLER.person)}. Aucun remboursement et aucun retrait d’accès ne sont automatiques. Vos garanties légales restent applicables.</p>
    <p>${escapeHtml(SELLER.brand)} — ${escapeHtml(SELLER.person)}, entrepreneur individuel<br/>SIRET ${escapeHtml(SELLER.siret)}<br/>${escapeHtml(SELLER.email)}</p>
  `
}

export async function sendWithdrawalEmails(request, plays = []) {
  if (!process.env.RESEND_API_KEY) throw new Error('RESEND_API_KEY is not configured')
  const resend = new Resend(process.env.RESEND_API_KEY)
  const html = withdrawalHtml(request, plays)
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
