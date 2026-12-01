import { CheckCircle2, Clock3, XCircle } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CONSENT_EVENT, hasMarketingConsent } from '../../analytics/cookieConsent'
import { purchaseEventId, trackPurchase } from '../../analytics/metaPixel'

const CHECKOUT_REF = 'belage-checkout-ref'

function rememberCheckoutRef(sessionId) {
  const url = new URL(window.location.href)
  const fromAddress = url.searchParams.get('session_id')
  if (fromAddress) {
    try { sessionStorage.setItem(CHECKOUT_REF, fromAddress) } catch { /* ignore */ }
    url.searchParams.delete('session_id')
    window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`)
  }
  if (sessionId) return sessionId
  try { return sessionStorage.getItem(CHECKOUT_REF) || '' } catch { return '' }
}

export default function PaymentResult({ cancelled = false }) {
  const [searchParams] = useSearchParams()
  const [state, setState] = useState(cancelled ? 'cancelled' : 'loading')
  const purchaseRef = useRef(null)
  const sessionIdRef = useRef(searchParams.get('session_id') || '')

  useEffect(() => {
    if (!searchParams.get('session_id')) return
    const url = new URL(window.location.href)
    if (!url.searchParams.has('session_id')) return
    url.searchParams.delete('session_id')
    window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`)
  }, [searchParams])

  useEffect(() => {
    if (cancelled) return undefined
    const sessionId = rememberCheckoutRef(sessionIdRef.current)
    sessionIdRef.current = sessionId
    if (!sessionId) {
      setState('unknown')
      return undefined
    }

    let active = true
    const report = async () => {
      const order = purchaseRef.current
      if (!order || !hasMarketingConsent()) return
      if (window.location.href.includes('session_id=') || /cs_(test|live)_/.test(window.location.href)) return
      const eventId = await purchaseEventId(order.sessionId)
      trackPurchase({
        eventId,
        value: Number((order.amountTotal / 100).toFixed(2)),
        currency: order.currency.toUpperCase(),
        contentIds: order.contentIds,
      })
    }

    fetch(`/api/stripe/session?session_id=${encodeURIComponent(sessionId)}`)
      .then((response) => response.ok ? response.json() : Promise.reject())
      .then((session) => {
        if (!active) return
        if (session.status === 'complete' && session.paymentStatus === 'paid') {
          localStorage.removeItem('belage-training-cart')
          setState('paid')
          if (Number.isInteger(session.amountTotal) && /^[a-z]{3}$/.test(session.currency || '')) {
            purchaseRef.current = {
              sessionId,
              amountTotal: session.amountTotal,
              currency: session.currency,
              contentIds: Array.isArray(session.contentIds) ? session.contentIds : [],
            }
            report().catch(() => { /* le pixel ne doit jamais empêcher la confirmation */ })
          }
        } else {
          setState('pending')
        }
      })
      .catch(() => active && setState('unknown'))

    const onConsent = () => { report().catch(() => { /* ignore */ }) }
    window.addEventListener(CONSENT_EVENT, onConsent)
    return () => {
      active = false
      window.removeEventListener(CONSENT_EVENT, onConsent)
    }
  }, [cancelled])

  const content = {
    loading: { icon: Clock3, eyebrow: 'Vérification sécurisée', title: 'Nous vérifions votre paiement.', text: 'Ne fermez pas cette page : Stripe confirme votre transaction.' },
    paid: { icon: CheckCircle2, eyebrow: 'Paiement réussi', title: 'Merci pour votre commande.', text: 'Votre paiement est confirmé. Nous vous enverrons vos accès formation après vérification administrative.' },
    pending: { icon: Clock3, eyebrow: 'Paiement en attente', title: 'Votre paiement est en cours de confirmation.', text: 'Aucun accès n’est créé tant que Stripe ne confirme pas le règlement. Nous vous contacterons dès validation.' },
    cancelled: { icon: XCircle, eyebrow: 'Paiement annulé', title: 'Votre panier vous attend.', text: 'Aucun montant n’a été prélevé. Vous pouvez reprendre votre sélection quand vous le souhaitez.' },
    unknown: { icon: Clock3, eyebrow: 'Vérification nécessaire', title: 'Nous n’avons pas pu confirmer le paiement.', text: 'Si Stripe vous a confirmé le règlement, conservez son e-mail : nous vérifierons la commande avant d’envoyer vos accès.' },
  }[state]
  const Icon = content.icon

  return (
    <main className="training-checkout">
      <p>{content.eyebrow}</p>
      <Icon size={34} aria-hidden="true" />
      <h1>{content.title}</h1>
      <p className="training-stripe-note">
        {content.text}
      </p>
      {state !== 'loading' && <Link to="/packs" className="training-action">{state === 'paid' ? 'Voir les formations' : 'Retour aux formations'}</Link>}
    </main>
  )
}
