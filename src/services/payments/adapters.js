/** Payment provider adapters — never hardcode a single provider in checkout */

export const PAYMENT_STATUS = {
  PENDING: 'pending',
  PAID: 'paid',
  FAILED: 'failed',
  REFUNDED: 'refunded',
  CANCELLED: 'cancelled',
}

export const codAdapter = {
  id: 'cod',
  label: 'Cash on Delivery',
  enabled: true,
  async createPayment({ amount, currency, orderId }) {
    return {
      provider: 'cod',
      status: PAYMENT_STATUS.PENDING,
      providerRef: `COD-${orderId || Date.now()}`,
      amount,
      currency,
      clientSecret: null,
      redirectUrl: null,
    }
  },
  async confirm() {
    return { status: PAYMENT_STATUS.PENDING }
  },
  async refund() {
    return { status: PAYMENT_STATUS.CANCELLED }
  },
  async handleWebhook() {
    return { handled: false, reason: 'COD has no webhooks' }
  },
}

export const stripeAdapter = {
  id: 'stripe',
  label: 'Stripe',
  enabled: Boolean(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY),
  async createPayment({ amount, currency, orderId }) {
    if (!this.enabled) {
      return {
        provider: 'stripe',
        status: PAYMENT_STATUS.PENDING,
        providerRef: null,
        amount,
        currency,
        ready: false,
        message: 'Stripe keys not configured. Set VITE_STRIPE_PUBLISHABLE_KEY and Edge Function secrets.',
      }
    }
    // Production: call Edge Function to create PaymentIntent
    return {
      provider: 'stripe',
      status: PAYMENT_STATUS.PENDING,
      providerRef: `pi_ready_${orderId}`,
      amount,
      currency,
      ready: true,
      clientSecret: null,
      message: 'Stripe adapter ready — wire create-payment-intent Edge Function.',
    }
  },
  async confirm() {
    return { status: PAYMENT_STATUS.PENDING, message: 'Awaiting Stripe confirmation webhook' }
  },
  async refund() {
    return { status: PAYMENT_STATUS.REFUNDED, message: 'Call Stripe refunds API via Edge Function' }
  },
  async handleWebhook(payload) {
    const type = payload?.type
    if (type === 'payment_intent.succeeded') {
      return { handled: true, status: PAYMENT_STATUS.PAID, ref: payload.data?.object?.id }
    }
    if (type === 'payment_intent.payment_failed') {
      return { handled: true, status: PAYMENT_STATUS.FAILED, ref: payload.data?.object?.id }
    }
    if (type === 'charge.refunded') {
      return { handled: true, status: PAYMENT_STATUS.REFUNDED, ref: payload.data?.object?.id }
    }
    return { handled: false }
  },
}

export const paypalAdapter = {
  id: 'paypal',
  label: 'PayPal',
  enabled: Boolean(import.meta.env.VITE_PAYPAL_CLIENT_ID),
  async createPayment({ amount, currency, orderId }) {
    if (!this.enabled) {
      return {
        provider: 'paypal',
        status: PAYMENT_STATUS.PENDING,
        amount,
        currency,
        ready: false,
        message: 'PayPal not configured. Set VITE_PAYPAL_CLIENT_ID.',
      }
    }
    return {
      provider: 'paypal',
      status: PAYMENT_STATUS.PENDING,
      providerRef: `PAYPAL_READY_${orderId}`,
      amount,
      currency,
      ready: true,
      message: 'PayPal adapter ready — wire Orders API via Edge Function.',
    }
  },
  async confirm() {
    return { status: PAYMENT_STATUS.PENDING }
  },
  async refund() {
    return { status: PAYMENT_STATUS.REFUNDED }
  },
  async handleWebhook(payload) {
    const event = payload?.event_type
    if (event === 'PAYMENT.CAPTURE.COMPLETED') {
      return { handled: true, status: PAYMENT_STATUS.PAID }
    }
    if (event === 'PAYMENT.CAPTURE.DENIED') {
      return { handled: true, status: PAYMENT_STATUS.FAILED }
    }
    return { handled: false }
  },
}

export const adapters = {
  cod: codAdapter,
  stripe: stripeAdapter,
  paypal: paypalAdapter,
}

export function getEnabledProviders() {
  return Object.values(adapters).filter((a) => a.enabled || a.id === 'cod')
}

/** All configured adapters for checkout UI (COD active; Stripe/PayPal when keys present) */
export function getCheckoutProviders() {
  return Object.values(adapters).map((a) => ({
    id: a.id,
    label: a.label,
    active: Boolean(a.enabled || a.id === 'cod'),
    ready: a.id === 'cod' || a.enabled,
  }))
}

export function getAdapter(providerId) {
  const adapter = adapters[providerId]
  if (!adapter) throw new Error(`Unknown payment provider: ${providerId}`)
  return adapter
}
