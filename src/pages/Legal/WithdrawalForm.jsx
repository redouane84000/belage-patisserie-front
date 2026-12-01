import { useState } from 'react'

const FORMATIONS = ['Layer Cake', 'Flower Cupcake', 'Wedding Cake', 'Bag Cake', 'Pack Duo', 'Pack Trio', 'Pack Intégral', 'Autre formation']

export default function WithdrawalForm() {
  const [sent, setSent] = useState(null)
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  async function submit(event) {
    event.preventDefault()
    if (pending) return
    const form = event.currentTarget
    const data = Object.fromEntries(new FormData(form))
    setPending(true)
    setError('')
    try {
      const response = await fetch('/api/legal/retractation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, confirmed: data.confirmed === 'on' }),
      })
      const body = await response.json().catch(() => ({}))
      if (!response.ok) {
        setError(body.error || 'La demande n’a pas pu être envoyée.')
        if (body.receivedAt) setSent(body.receivedAt)
        return
      }
      setSent(body.receivedAt)
      form.reset()
    } catch {
      setError('La demande n’a pas pu être envoyée. Écrivez à patisseriebelage@gmail.com.')
    } finally {
      setPending(false)
    }
  }

  return (
    <form className="legal-form" onSubmit={submit}>
      <h2 id="formulaire">Formulaire</h2>
      <label>Prénom<input name="firstName" required autoComplete="given-name" /></label>
      <label>Nom<input name="lastName" required autoComplete="family-name" /></label>
      <label>E-mail de confirmation<input name="email" type="email" required autoComplete="email" /></label>
      <label>Formation
        <select name="formation" required defaultValue="">
          <option value="" disabled>Choisir</option>
          {FORMATIONS.map((name) => <option key={name}>{name}</option>)}
        </select>
      </label>
      <label>Référence de commande, si vous l’avez<input name="orderReference" autoComplete="off" /></label>
      <label>Date de la commande, si vous la connaissez<input name="orderDate" autoComplete="off" /></label>
      <label className="legal-form__check">
        <input name="confirmed" type="checkbox" required />
        <span>Je confirme rétracter le contrat pour cette formation.</span>
      </label>
      <button type="submit" disabled={pending}>Confirmer la rétractation</button>
      {error && <p role="alert">{error}</p>}
      {sent && <p role="status">Demande reçue le {new Date(sent).toLocaleString('fr-FR', { timeZone: 'Europe/Paris' })}. L’accusé de réception est envoyé à l’adresse indiquée lorsqu’il a pu partir.</p>}
    </form>
  )
}
