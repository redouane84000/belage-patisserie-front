import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { readConsent, writeConsent } from '../../analytics/cookieConsent'
import { resumePixel, stopPixel } from '../../analytics/metaPixel'
import './CookieConsent.css'

export default function CookieConsent() {
  const [open, setOpen] = useState(() => readConsent() == null)

  useEffect(() => {
    const openSettings = () => setOpen(true)
    window.addEventListener('belage-cookie-settings', openSettings)
    return () => window.removeEventListener('belage-cookie-settings', openSettings)
  }, [])

  function choose(value) {
    if (value === 'granted') resumePixel()
    else stopPixel()
    writeConsent(value)
    setOpen(false)
  }

  if (!open) return null

  return (
    <div className="cookie-consent" role="dialog" aria-labelledby="cookie-consent-title" aria-describedby="cookie-consent-text">
      <div className="cookie-consent__card">
        <p className="cookie-consent__kicker">Cookies</p>
        <h2 id="cookie-consent-title">Mesure des publicités</h2>
        <p id="cookie-consent-text">
          Bel Âge peut mesurer les visites issues de ses publicités Meta et Instagram,
          uniquement si vous l’acceptez. Le refus n’empêche pas d’acheter une formation.
          {' '}
          <Link to="/cookies">Politique de cookies</Link>
        </p>
        <div className="cookie-consent__actions">
          <button type="button" className="cookie-consent__btn cookie-consent__btn--ghost" onClick={() => choose('denied')}>
            Refuser
          </button>
          <button type="button" className="cookie-consent__btn cookie-consent__btn--solid" onClick={() => choose('granted')}>
            Accepter
          </button>
        </div>
      </div>
    </div>
  )
}
