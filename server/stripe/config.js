// Supports the existing Vercel variable names while keeping standard Stripe names available.
export function getStripeSecretKey() {
  return process.env.STRIPE_SECRET_KEY || process.env['clé_bel_age'] || ''
}

export function getStripeWebhookSecret() {
  return process.env.STRIPE_WEBHOOK_SECRET || process.env['SECRET DU WEBHOOK STRIPE'] || ''
}

export const stripeSecretKey = getStripeSecretKey()
export const stripeWebhookSecret = getStripeWebhookSecret()
