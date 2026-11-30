import { Check, CheckCircle2, ChevronLeft, CreditCard, Lock, Plus, ShoppingBag, Sparkles, Trash2, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { CONSENT_TEXTS } from '../../../server/legal/documents.js'
import { FORMATION_MASTERCLASS } from '../../data/resources'
import './TrainingStore.css'

const COURSES = [
  { id: 'layer-cake', title: 'Layer Cake', price: 69.99, label: 'Les bases qui font la différence', text: 'Construisez, garnissez et lissez des layer cakes droits, stables et prêts à être vendus.', includes: ['Montage droit et régulier', 'Crèmes et garnitures stables', 'Lissage propre, finitions nettes'] },
  { id: 'flower-cupcake', title: 'Flower Cupcake', price: 69.99, label: 'Le bouquet qui se vend', text: 'Apprenez le pochage floral pour créer des cupcakes élégants, gourmands et irrésistibles.', includes: ['Gestes et pression de poche', 'Fleurs, pétales et feuillages', 'Composition d’un bouquet gourmand'] },
  { id: 'wedding-cake', title: 'Wedding Cake', price: 89.99, label: 'La pièce qui impressionne', text: 'Maîtrisez la structure et les finitions d’un wedding cake fiable, élégant et transportable.', includes: ['Supports et tiges de sécurité', 'Montage des étages', 'Transport et présentation événementielle'] },
]
const PACKS = [
  { id: 'duo', ids: ['layer-cake', 'flower-cupcake'], title: 'Pack Douceurs Signature', price: 119.99, note: 'Layer Cake + Flower Cupcake' },
  { id: 'trio', ids: ['layer-cake', 'flower-cupcake', 'wedding-cake'], title: 'Pack Cake Designer', price: 179.99, note: 'Les 3 formations pour construire votre offre' },
]
const euro = (value) => value.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })

export default function PacksSingle() {
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem('belage-training-cart') || '[]') } catch { return [] }
  })
  const [step, setStep] = useState('catalog')
  const [customer, setCustomer] = useState({ firstName: '', lastName: '', email: '', phone: '' })
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [lastAdded, setLastAdded] = useState(null)
  const items = useMemo(() => COURSES.filter((course) => cart.includes(course.id)), [cart])
  const selectedPack = PACKS.find((pack) => pack.ids.length === cart.length && pack.ids.every((id) => cart.includes(id)))
  const total = selectedPack ? selectedPack.price : items.reduce((sum, item) => sum + item.price, 0)
  const add = (ids) => {
    setCart((current) => [...new Set([...current, ...ids])])
    const pack = PACKS.find((item) => item.ids.length === ids.length && item.ids.every((id) => ids.includes(id)))
    setLastAdded(pack ? { title: pack.title, price: pack.price } : COURSES.find((course) => course.id === ids[0]))
  }
  useEffect(() => { localStorage.setItem('belage-training-cart', JSON.stringify(cart)) }, [cart])

  if (step === 'checkout') return <Checkout items={items} total={total} customer={customer} setCustomer={setCustomer} onBack={() => setStep('catalog')} />
  return <main className="training-store">
    <header className="training-store__hero">
      <div className="training-store__hero-copy"><p>Bel Âge Pâtisserie <i /> Formations en ligne</p><h1><span>Apprenez.</span><span>Créez.</span><em>Vendez avec fierté.</em></h1><span className="training-store__hero-lead">Des techniques claires et concrètes pour faire grandir votre talent, une création à la fois.</span></div>
      <button className={`training-cart ${lastAdded ? 'is-updated' : ''}`} onClick={() => setDrawerOpen(true)}><ShoppingBag size={18} /> Panier <b>{cart.length}</b></button>
    </header>
    {step === 'cart' ? <Cart items={items} total={total} remove={(id) => setCart((current) => current.filter((item) => item !== id))} onBack={() => setStep('catalog')} onCheckout={() => items.length && setStep('checkout')} /> : <>
      <section className="training-store__intro"><p>Les formations essentielles</p><h2>Votre savoir-faire mérite de briller.</h2><span>Choisissez une formation ou combinez-les pour créer une offre complète.</span></section>
      <section className="training-course-grid-sale">{COURSES.map((course, index) => <article key={course.id} className={`training-sale-card card-${index}`}><span className="training-sale-card__number">0{index + 1}</span><Sparkles size={22} /><p>{course.label}</p><h3>{course.title}</h3><div className="training-sale-card__price">{euro(course.price)}</div><span>{course.text}</span><ul>{course.includes.map((item) => <li key={item}><Check size={15} />{item}</li>)}</ul><Link className="training-discover" to={`/formations/${course.id}`}>Découvrir la formation</Link><button className={cart.includes(course.id) ? 'is-added' : ''} onClick={() => add([course.id])}>{cart.includes(course.id) ? <><CheckCircle2 size={16} /> Ajouté au panier</> : <>Ajouter au panier <Plus size={16} /></>}</button></article>)}</section>
      <section className="training-packs"><div><p>Plus de technique, plus d’élan</p><h2>Les packs Bel Âge</h2></div><div className="training-pack-grid">{PACKS.map((pack) => <article key={pack.id}><span>Tarif test temporaire</span><h3>{pack.title}</h3><p>{pack.note}</p><strong>{euro(pack.price)}</strong><button onClick={() => add(pack.ids)}>Choisir ce pack <Plus size={16} /></button></article>)}</div></section>
      <section className="training-masterclass"><div><p>En direct · optionnelle</p><h2>Masterclass Cake Design</h2><span>Une journée intensive en visio, avec corrections et accompagnement en direct.</span></div><div><strong>{FORMATION_MASTERCLASS.priceLabel}</strong><a href={FORMATION_MASTERCLASS.calendly} target="_blank" rel="noreferrer">Voir les créneaux</a></div></section>
    </>}{lastAdded && <div className="training-mini-cart"><button className="training-mini-cart__close" onClick={() => setLastAdded(null)}><X size={15} /></button><p><CheckCircle2 size={16} /> Formation ajoutée</p><strong>{lastAdded.title}</strong><span>{euro(lastAdded.price)}</span><small>Panier : {items.length} article{items.length > 1 ? 's' : ''} · {euro(total)}</small><div><button onClick={() => setDrawerOpen(true)}>Voir mon panier</button><button onClick={() => setStep('checkout')}>Commander</button></div></div>}{drawerOpen && <aside className="training-drawer"><button className="training-drawer__overlay" onClick={() => setDrawerOpen(false)} aria-label="Fermer" /><section><button className="training-drawer__close" onClick={() => setDrawerOpen(false)}><X /></button><p>Votre panier</p>{items.map((item) => <article key={item.id}><div><strong>{item.title}</strong><span>Formation vidéo</span></div><b>{euro(item.price)}</b><button onClick={() => setCart((current) => current.filter((id) => id !== item.id))}><Trash2 size={16} /></button></article>)}<div className="training-drawer__total"><span>Total</span><strong>{euro(total)}</strong></div><button className="training-action" onClick={() => { setDrawerOpen(false); setStep('checkout') }}>Passer à la commande</button></section></aside>}
  </main>
}

function Cart({ items, total, remove, onBack, onCheckout }) { return <section className="training-checkout"><button className="training-back" onClick={onBack}><ChevronLeft size={17} /> Continuer mes achats</button><h1>Votre panier</h1>{items.length ? <><div className="training-order">{items.map((item) => <div key={item.id}><span>{item.title}</span><strong>{euro(item.price)}</strong><button aria-label={`Retirer ${item.title}`} onClick={() => remove(item.id)}><Trash2 size={17} /></button></div>)}</div><div className="training-total"><span>Total</span><strong>{euro(total)}</strong></div><button className="training-action" onClick={onCheckout}>Passer aux coordonnées <CreditCard size={17} /></button></> : <p>Votre panier est vide. Choisissez la formation qui vous ressemble.</p>}</section> }
const AUTOCOMPLETE = { firstName: 'given-name', lastName: 'family-name', email: 'email', phone: 'tel' }

export function Checkout({ items, total, customer, setCustomer, onBack, offerNote }) {
  const [touched, setTouched] = useState({})
  const [termsAccepted, setTermsAccepted] = useState(false)
  const [immediateAccepted, setImmediateAccepted] = useState(false)
  const [saving, setSaving] = useState(false)
  const lock = useRef(false)
  const fields = [['firstName', 'Prénom', 'text'], ['lastName', 'Nom', 'text'], ['email', 'E-mail', 'email'], ['phone', 'Téléphone', 'tel']]
  const bundled = Math.abs(items.reduce((sum, item) => sum + item.price, 0) - total) > 0.009
  const valid = (name) => name === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer[name].trim()) : name === 'phone' ? customer[name].replace(/\D/g, '').length >= 9 : customer[name].trim().length > 0
  const update = (event) => setCustomer({ ...customer, [event.target.name]: event.target.value })
  const ready = termsAccepted && immediateAccepted && !saving
  async function submit(event) {
    if (!fields.every(([name]) => valid(name)) || !termsAccepted || !immediateAccepted) {
      event.preventDefault()
      setTouched(Object.fromEntries(fields.map(([name]) => [name, true])))
      return
    }
    event.preventDefault()
    if (lock.current) return
    lock.current = true
    setSaving(true)
    const form = event.currentTarget
    let consentId = ''
    try {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 4000)
      const response = await fetch('/api/legal/consent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: customer.email,
          courseIds: items.map(({ id }) => id),
          termsAccepted: true,
          immediateSupplyAccepted: true,
        }),
        signal: controller.signal,
      })
      clearTimeout(timer)
      if (response.ok) {
        const data = await response.json()
        if (typeof data?.id === 'string') consentId = data.id
      }
    } catch {
      consentId = ''
    }
    const hidden = form.querySelector('[name="consentId"]')
    if (hidden) hidden.value = consentId
    form.submit()
  }
  return (
    <main className="training-store">
      <section className="training-checkout training-checkout--premium">
        <button className="training-back" type="button" onClick={onBack}><ChevronLeft size={17} /> Retour aux formations</button>
        <ol className="training-steps"><li className="is-done">Panier</li><li className="is-current">Informations</li><li>Paiement</li></ol>
        <div className="training-checkout-layout">
          <form action="/api/checkout" method="get" referrerPolicy="no-referrer" onSubmit={submit}>
            <input type="hidden" name="courseIds" value={items.map(({ id }) => id).join(',')} />
            <input type="hidden" name="consentId" value="" />
            <p>Étape 2 sur 3</p>
            <h1>Vos informations</h1>
            <span>Nous les utilisons uniquement pour votre commande et vos accès.</span>
            <div className="training-fields">
              {fields.map(([name, label, type]) => (
                <label key={name} className={touched[name] ? (valid(name) ? 'is-valid' : 'is-invalid') : ''}>
                  {label}
                  <input required name={name} type={type} inputMode={type === 'tel' ? 'tel' : undefined} autoComplete={AUTOCOMPLETE[name]} value={customer[name]} onBlur={() => setTouched({ ...touched, [name]: true })} onChange={update} />
                  {touched[name] && !valid(name) && <small>{name === 'email' ? 'Saisis une adresse e-mail valide.' : name === 'phone' ? 'Saisis un numéro valide.' : 'Ce champ est requis.'}</small>}
                </label>
              ))}
            </div>
            <fieldset className="training-consents">
              <legend>Avant de payer</legend>
              <p>{items.map((item) => item.title).join(', ')} · {euro(total)}. Accès immédiat dans l’espace personnel, sans durée fixe tant que la plateforme est exploitée. <Link to="/cgv" target="_blank" rel="noreferrer">Lire les CGV</Link>. TVA non applicable, article 293 B du CGI.</p>
              <label>
                <input type="checkbox" name="termsAccepted" required checked={termsAccepted} onChange={(event) => setTermsAccepted(event.target.checked)} />
                <span>{CONSENT_TEXTS.terms}</span>
              </label>
              <label>
                <input type="checkbox" name="immediateAccepted" required checked={immediateAccepted} onChange={(event) => setImmediateAccepted(event.target.checked)} />
                <span>{CONSENT_TEXTS.immediate}</span>
              </label>
            </fieldset>
            <button className="training-action" type="submit" disabled={!ready}><Lock size={17} /> Procéder au paiement sécurisé</button>
            <em><Lock size={13} /> Paiement sécurisé avec Stripe</em>
          </form>
          <aside className="training-checkout-summary">
            <p>Votre commande</p>
            {offerNote && <small className="training-offer-note">{offerNote}</small>}
            {items.map((item) => <div key={item.id}><span>{item.title}</span>{!bundled && <strong>{euro(item.price)}</strong>}</div>)}
            <div className="training-total"><span>Total</span><strong>{euro(total)}</strong></div>
          </aside>
        </div>
      </section>
    </main>
  )
}
