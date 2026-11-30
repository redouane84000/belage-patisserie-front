import { PAGES, SELLER, TERMS_VERSION } from './documents.js'

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function partsHtml(parts) {
  return parts.map((part) => {
    if (typeof part === 'string') return escapeHtml(part)
    const href = String(part.href || '')
    const absolute = href.startsWith('/') ? `${SELLER.site}${href}` : href
    return `<a href="${escapeHtml(absolute)}">${escapeHtml(part.label)}</a>`
  }).join('')
}

function blocksHtml(blocks) {
  return blocks.map((block) => {
    if (block.type === 'h2') return `<h3>${escapeHtml(block.text)}</h3>`
    if (block.type === 'ul') return `<ul>${block.items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`
    return `<p>${partsHtml(block.parts)}</p>`
  }).join('')
}

function euro(cents) {
  return `${(Number(cents) / 100).toFixed(2).replace('.', ',')} €`
}

export function contractualEmailHtml({ courseName, amount, orderReference, orderDate = '', consent = null }) {
  const proved = Boolean(
    consent
    && consent.termsAccepted === true
    && consent.immediateSupplyAccepted === true
    && consent.termsVersion
    && consent.consentedAt
    && consent.termsText
    && consent.immediateText,
  )
  const waiver = proved
    ? `<p>Lors de votre commande, vous avez expressément accepté le texte suivant : « ${escapeHtml(consent.termsText)} »</p>
       <p>Vous avez aussi expressément accepté le texte suivant : « ${escapeHtml(consent.immediateText)} »</p>
       <p>Version des CGV : ${escapeHtml(consent.termsVersion)}<br/>Date du consentement : ${escapeHtml(consent.consentedAt)}</p>`
    : '<p>Commande non documentée : aucune perte du droit de rétractation n’est confirmée par cet e-mail, faute de consentement associé à cette commande. Le délai de 14 jours et les garanties légales restent décrits dans les conditions ci-dessous.</p>'
  const cgv = PAGES.find((page) => page.id === 'cgv')
  return `
    <h2>Confirmation contractuelle</h2>
    <p>Formation : ${escapeHtml(courseName)}<br/>
    Montant payé : ${escapeHtml(euro(amount))}<br/>
    Référence : ${escapeHtml(orderReference)}<br/>
    Date de la commande : ${escapeHtml(orderDate || 'non communiquée')}</p>
    ${waiver}
    <p>Vos garanties légales demeurent applicables. TVA non applicable, article 293 B du CGI.</p>
    <p>${escapeHtml(SELLER.brand)} — ${escapeHtml(SELLER.person)}, entrepreneur individuel<br/>
    SIRET : ${escapeHtml(SELLER.siret)}<br/>
    ${escapeHtml(SELLER.email)}</p>
    <h2>Conditions générales de vente applicables — version ${escapeHtml(TERMS_VERSION)}</h2>
    ${blocksHtml(cgv.blocks)}
  `
}
