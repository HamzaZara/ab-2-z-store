import { isSupabaseConfigured, requireSupabase } from '../supabase/client'
import { getAdapter, getEnabledProviders, getCheckoutProviders, PAYMENT_STATUS } from './adapters'
import { logActivity } from '../supabase/auditService'

export const paymentService = {
  STATUS: PAYMENT_STATUS,

  getProviders() {
    return getEnabledProviders()
  },

  getCheckoutProviders() {
    return getCheckoutProviders()
  },

  async initiate({ provider, amount, currency = 'EUR', orderId, meta = {} }) {
    const adapter = getAdapter(provider)
    const intent = await adapter.createPayment({ amount, currency, orderId, meta })

    if (!isSupabaseConfigured) {
      return { ...intent, id: `local-${Date.now()}`, offline: true }
    }

    const sb = requireSupabase()
    const { data, error } = await sb
      .from('payments')
      .insert({
        order_id: orderId || null,
        provider: intent.provider,
        provider_ref: intent.providerRef,
        amount,
        currency,
        status: intent.status || PAYMENT_STATUS.PENDING,
        raw_payload: { intent, meta },
      })
      .select()
      .single()
    if (error) throw error

    await sb.from('payment_transactions').insert({
      payment_id: data.id,
      event: 'payment.initiated',
      status: data.status,
      payload: intent,
    })

    if (orderId) {
      await sb.from('orders').update({ payment_status: data.status }).eq('id', orderId)
    }

    await logActivity({ action: 'payment.initiate', entity: 'payments', entityId: data.id })
    return { ...intent, id: data.id }
  },

  async updateStatus(paymentId, status, event = 'payment.status', payload = {}) {
    if (!isSupabaseConfigured) return { id: paymentId, status }
    const sb = requireSupabase()
    const { data, error } = await sb
      .from('payments')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', paymentId)
      .select()
      .single()
    if (error) throw error
    await sb.from('payment_transactions').insert({
      payment_id: paymentId,
      event,
      status,
      payload,
    })
    if (data.order_id) {
      await sb.from('orders').update({ payment_status: status }).eq('id', data.order_id)
    }
    return data
  },

  async handleWebhook(provider, payload) {
    const adapter = getAdapter(provider)
    const result = await adapter.handleWebhook(payload)
    if (!result.handled || !isSupabaseConfigured) return result

    const sb = requireSupabase()
    if (result.ref) {
      const { data: payment } = await sb
        .from('payments')
        .select('*')
        .eq('provider_ref', result.ref)
        .maybeSingle()
      if (payment && result.status) {
        await this.updateStatus(payment.id, result.status, `webhook.${provider}`, payload)
      }
    }
    return result
  },

  async list({ page = 1, pageSize = 50 } = {}) {
    if (!isSupabaseConfigured) return { data: [], count: 0 }
    const sb = requireSupabase()
    const from = (page - 1) * pageSize
    const { data, error, count } = await sb
      .from('payments')
      .select('*, orders(order_number)', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, from + pageSize - 1)
    if (error) throw error
    return { data: data || [], count }
  },

  async historyForOrder(orderId) {
    if (!isSupabaseConfigured) return []
    const sb = requireSupabase()
    const { data, error } = await sb
      .from('payments')
      .select('*, payment_transactions(*)')
      .eq('order_id', orderId)
    if (error) throw error
    return data || []
  },
}
