const KEY = 'belage-ads-consent'
export const CONSENT_EVENT = 'belage-ads-consent'

export function readConsent() {
  try {
    const value = localStorage.getItem(KEY)
    return value === 'granted' || value === 'denied' ? value : null
  } catch {
    return null
  }
}

export function hasMarketingConsent() {
  return readConsent() === 'granted'
}

export function writeConsent(value) {
  try {
    localStorage.setItem(KEY, value === 'granted' ? 'granted' : 'denied')
  } catch {
    /* private mode: the choice simply will not persist */
  }
  window.dispatchEvent(new Event(CONSENT_EVENT))
}

export function isPrivatePath(pathname) {
  return pathname === '/plateforme' || pathname.startsWith('/plateforme/')
}

/** Pages whose address can carry a Stripe session id must never be sent to Meta. */
export function isPaymentResultPath(pathname, search = '') {
  return pathname === '/formations/succes'
    || pathname === '/formations/annule'
    || search.includes('session_id=')
}

export function canTrackLocation(pathname, search = '') {
  return !isPrivatePath(pathname) && !isPaymentResultPath(pathname, search)
}
