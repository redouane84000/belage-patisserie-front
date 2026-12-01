import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { CONSENT_EVENT, canTrackLocation, readConsent } from '../../analytics/cookieConsent'
import { trackPageView } from '../../analytics/metaPixel'

export default function MetaPixel() {
  const location = useLocation()
  const [consent, setConsent] = useState(readConsent)

  useEffect(() => {
    const sync = () => setConsent(readConsent())
    window.addEventListener(CONSENT_EVENT, sync)
    return () => window.removeEventListener(CONSENT_EVENT, sync)
  }, [])

  useEffect(() => {
    if (consent !== 'granted') return undefined
    if (!canTrackLocation(location.pathname, location.search)) return undefined
    trackPageView(`${location.pathname}${location.search}`)
    return undefined
  }, [consent, location.pathname, location.search])

  return null
}
