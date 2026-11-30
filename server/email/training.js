import { Resend } from 'resend'
import { contractualEmailHtml } from '../legal/emailHtml.js'

const loginUrl = 'https://www.belagepatisserie.com/plateforme/connexion'
const adminEmail = 'redouanektm@hotmail.fr'

export async function sendTrainingPurchaseEmail({ email, firstName, lastName, courseName, amount, username, password, isNew, orderReference, consent = null, orderDate = '' }) {
  if (!process.env.RESEND_API_KEY) throw new Error('RESEND_API_KEY is not configured')
  const credentials = isNew
    ? `<p>Connectez-vous ici : <a href="${loginUrl}">${loginUrl}</a></p>
       <p>Le plus simple : utilisez <strong>l’e-mail de votre commande</strong> et le mot de passe ci-dessous.</p>
       <p><strong>E-mail :</strong> ${email}<br/><strong>Identifiant :</strong> ${username}<br/><strong>Mot de passe :</strong> ${password}</p>
       <p>Astuce : copiez-collez le mot de passe pour éviter une faute de frappe.</p>`
    : '<p>Votre nouveau module a été ajouté à votre compte existant. Connectez-vous avec le même e-mail et le même mot de passe.</p>'
  const resend = new Resend(process.env.RESEND_API_KEY)
  const summary = `<h2>Récapitulatif de votre commande</h2><p><strong>Formation :</strong> ${courseName}<br/><strong>Montant :</strong> ${(amount / 100).toFixed(2).replace('.', ',')} €<br/><strong>Référence Stripe :</strong> ${orderReference}</p>`
  const clientEmail = {
    from: 'Belage Formation <formation@belagepatisserie.com>',
    to: email,
    subject: isNew ? 'Vos accès Belage Formation' : 'Votre nouvelle formation est disponible',
    html: `<h1>Félicitations 🎉</h1><p>Votre paiement a été confirmé avec succès.</p>${summary}${credentials}<p><a href="${loginUrl}">Accéder à ma formation</a></p>${contractualEmailHtml({ courseName, amount, orderReference, orderDate, consent })}`,
  }
  const adminCredentials = isNew ? credentials : '<p>Cliente existante : aucun mot de passe n’a été modifié.</p>'
  const send = async (label, message) => {
    console.info(`[Resend] preparing ${label} email`)
    console.info('[Resend] API call started')
    const { data, error } = await resend.emails.send(message)
    if (error) {
      console.error('[Resend] send failed:', error.message)
      throw new Error(`Resend ${label} email failed: ${error.message}`)
    }
    console.info('[Resend] API call success', { id: data?.id })
  }
  await send('client', clientEmail)
  await send('admin', {
    from: 'Belage Formation <formation@belagepatisserie.com>',
    to: adminEmail,
    subject: `Nouvelle commande Belage · ${courseName}`,
    html: `<h1>Nouvelle commande validée 🎉</h1><p><strong>Cliente :</strong> ${firstName} ${lastName || ''}<br/><strong>E-mail :</strong> ${email}</p>${summary}${adminCredentials}<p><a href="${loginUrl}">Ouvrir la plateforme</a></p>${contractualEmailHtml({ courseName, amount, orderReference, orderDate, consent })}`,
  })
}
