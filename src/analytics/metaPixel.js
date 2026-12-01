import { hasMarketingConsent } from './cookieConsent'
import { TRAINING_PRODUCTS } from '../../server/stripe/offers.js'

const SELLABLE = new Set(Object.keys(TRAINING_PRODUCTS))

const SCRIPT = 'https://connect.facebook.net/en_US/fbevents.js'
const pixelId = import.meta.env?.VITE_META_PIXEL_ID || ''

let bootPromise = null
let booted = false
let stopped = false
let realFbq = null
let realCall = null
const recent = new Map()

const PAYMENT_SECRET = /session_id=|cs_(test|live)_/

function addressHasPaymentSecret() {
  return PAYMENT_SECRET.test(window.location.href)
}

function hidePaymentReferrer() {
  if (!PAYMENT_SECRET.test(document.referrer || '')) return () => {}
  const descriptor = Object.getOwnPropertyDescriptor(Document.prototype, 'referrer')
  try {
    Object.defineProperty(document, 'referrer', { configurable: true, get: () => '' })
  } catch {
    return null
  }
  return () => {
    if (!descriptor) return
    try { Object.defineProperty(document, 'referrer', descriptor) } catch { /* keep the session id hidden */ }
  }
}

function remember(key) {
  const now = Date.now()
  const previous = recent.get(key) || 0
  if (now - previous < 1200) return true
  recent.set(key, now)
  return false
}

function clearMetaCookies() {
  const host = window.location.hostname
  ;['_fbp', '_fbc'].forEach((name) => {
    document.cookie = `${name}=; Max-Age=0; path=/`
    document.cookie = `${name}=; Max-Age=0; path=/; domain=${host}`
    document.cookie = `${name}=; Max-Age=0; path=/; domain=.${host}`
  })
}

function installStub() {
  if (window.fbq) return
  const queue = function fbqStub(...args) {
    if (queue.callMethod) queue.callMethod.apply(queue, args)
    else queue.queue.push(args)
  }
  if (!window._fbq) window._fbq = queue
  queue.push = queue
  queue.loaded = true
  queue.version = '2.0'
  queue.queue = []
  window.fbq = queue
}

function loadScript() {
  installStub()
  if (document.querySelector(`script[src="${SCRIPT}"]`)) return Promise.resolve()
  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.async = true
    script.src = SCRIPT
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Meta Pixel unreachable'))
    document.head.appendChild(script)
  })
}

export function bootPixel() {
  if (!pixelId || stopped || !hasMarketingConsent()) return Promise.resolve(false)
  if (booted) return Promise.resolve(true)
  if (!bootPromise) {
    bootPromise = loadScript()
      .then(() => {
        if (stopped || !hasMarketingConsent()) {
          stopPixel()
          return false
        }
        window.fbq.disablePushState = true
        window.fbq('consent', 'grant')
        window.fbq('set', 'autoConfig', false, pixelId)
        window.fbq('init', pixelId)
        booted = true
        return true
      })
      .catch(() => {
        bootPromise = null
        return false
      })
  }
  return bootPromise
}

export function stopPixel() {
  stopped = true
  const current = window.fbq
  if (typeof current === 'function') {
    try { current('consent', 'revoke') } catch { /* pixel absent or blocked */ }
    try { if (pixelId) current('set', 'autoConfig', false, pixelId) } catch { /* ignore */ }
    if (Array.isArray(current.queue)) current.queue.length = 0
    if (!realFbq) realFbq = current
    if (typeof current.callMethod === 'function' && current.callMethod.name !== 'silenced') {
      realCall = current.callMethod
    }
    current.callMethod = function silenced() {}
    current.disablePushState = true
  }
  window.fbq = function silenced() {}
  clearMetaCookies()
}

export function resumePixel() {
  stopped = false
  if (realFbq) {
    if (realCall) realFbq.callMethod = realCall
    window.fbq = realFbq
  }
  if (booted && typeof window.fbq === 'function') {
    try { window.fbq('consent', 'grant') } catch { /* ignore */ }
  }
}

function track(event, params, key, eventId, claim) {
  if (!pixelId || stopped || !hasMarketingConsent() || addressHasPaymentSecret()) return
  bootPixel().then((ready) => {
    if (!ready || stopped || !hasMarketingConsent() || addressHasPaymentSecret()) return
    if (eventId && claim) {
      try {
        if (localStorage.getItem(`belage-purchase:${eventId}`) !== claim) return
      } catch { /* the opaque event id still deduplicates the hit */ }
    }
    if (typeof window.fbq !== 'function' || window.fbq.name === 'silenced') return
    if (remember(key)) return
    const restoreReferrer = hidePaymentReferrer()
    if (restoreReferrer === null) return
    try {
      if (params && eventId) window.fbq('track', event, params, { eventID: eventId })
      else if (params) window.fbq('track', event, params)
      else window.fbq('track', event)
    } catch {
      return
    } finally {
      restoreReferrer()
    }
  }).catch(() => { /* a blocked pixel must never affect checkout */ })
}

export function trackPageView(path) {
  track('PageView', null, `page:${path}`)
}

export function trackViewContent(product) {
  if (product.value == null || Number.isNaN(Number(product.value))) return
  track('ViewContent', {
    content_ids: product.contentIds,
    content_name: product.contentName,
    content_type: 'product',
    content_category: product.contentCategory,
    value: Number(product.value),
    currency: 'EUR',
  }, `view:${product.contentIds.join(',')}`)
}

export function trackAddToCart(product) {
  track('AddToCart', {
    content_ids: [product.id],
    content_name: product.name,
    content_type: 'product',
    content_category: 'formation',
    value: Number(product.value),
    currency: 'EUR',
  }, `cart:${product.id}`)
}

export function trackInitiateCheckout(order) {
  track('InitiateCheckout', {
    content_ids: order.contentIds,
    content_type: 'product',
    num_items: order.contentIds.length,
    value: Number(order.value),
    currency: 'EUR',
  }, `checkout:${order.contentIds.join(',')}:${order.value}`)
}

export async function purchaseEventId(sessionId) {
  const bytes = new TextEncoder().encode(`belage-purchase:v1:${sessionId}`)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('').slice(0, 32)
}

export function trackPurchase(order) {
  const eventId = order?.eventId
  const currency = String(order?.currency || '')
  if (!/^[a-f0-9]{32}$/.test(eventId || '')) return
  if (!/^[A-Z]{3}$/.test(currency)) return
  if (!Number.isFinite(order.value) || order.value < 0) return
  const claim = claimPurchase(eventId)
  if (!claim) return
  const contentIds = [...new Set((order.contentIds || []).filter((id) => SELLABLE.has(id)))]
  const params = { value: order.value, currency, content_type: 'product' }
  if (contentIds.length) {
    params.content_ids = contentIds
    params.num_items = contentIds.length
  }
  track('Purchase', params, `purchase:${eventId}`, eventId, claim)
}

function claimPurchase(eventId) {
  const storageKey = `belage-purchase:${eventId}`
  const claim = `${Date.now()}-${Math.random()}`
  try {
    if (localStorage.getItem(storageKey)) return null
    localStorage.setItem(storageKey, claim)
    return localStorage.getItem(storageKey) === claim ? claim : null
  } catch {
    return claim
  }
}
