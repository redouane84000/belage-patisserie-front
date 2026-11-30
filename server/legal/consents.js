const CONSENT_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function consentMatches(row, { email, courseIds, amountCents, sessionId }) {
  if (!row) return false
  if (row.terms_accepted !== true || row.immediate_supply_accepted !== true) return false
  if (String(row.email || '').toLowerCase() !== String(email || '').toLowerCase()) return false
  if (row.course_ids !== courseIds.join(',')) return false
  if (Number(row.amount_cents) !== Number(amountCents)) return false
  if (!row.terms_version || !row.terms_text || !row.immediate_supply_text || !row.consented_at) return false
  if (row.stripe_checkout_session_id && row.stripe_checkout_session_id !== sessionId) return false
  return true
}

export function consentForEmail(row) {
  return {
    termsAccepted: true,
    immediateSupplyAccepted: true,
    termsVersion: row.terms_version,
    consentedAt: new Date(row.consented_at).toLocaleString('fr-FR', { timeZone: 'Europe/Paris' }),
    termsText: row.terms_text,
    immediateText: row.immediate_supply_text,
  }
}

export async function linkConsent(supabase, { consentId, email, courseIds, amountCents, sessionId }) {
  if (!CONSENT_ID.test(String(consentId || ''))) return null
  const { data: row, error } = await supabase.from('purchase_consents').select('*').eq('id', consentId).maybeSingle()
  if (error || !consentMatches(row, { email, courseIds, amountCents, sessionId })) return null
  if (!row.stripe_checkout_session_id) {
    const { data: linked, error: updateError } = await supabase
      .from('purchase_consents')
      .update({ stripe_checkout_session_id: sessionId })
      .eq('id', consentId)
      .is('stripe_checkout_session_id', null)
      .select('*')
      .maybeSingle()
    if (updateError || !linked) return null
    return consentForEmail(linked)
  }
  return consentForEmail(row)
}
