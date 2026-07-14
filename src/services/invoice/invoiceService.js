import { isSupabaseConfigured, requireSupabase } from '../supabase/client'
import { calculateTotals, defaultInvoice, nextNumber } from './invoiceModel'

const LS_KEY = 'ab2z_invoices'

function localAll() {
  try {
    return JSON.parse(localStorage.getItem(LS_KEY) || '[]')
  } catch {
    return []
  }
}

function localSaveAll(rows) {
  localStorage.setItem(LS_KEY, JSON.stringify(rows))
}

function withTotals(invoice) {
  const totals = calculateTotals(invoice)
  return {
    ...invoice,
    items: totals.items,
    subtotal: totals.subtotal,
    discount_total: totals.discount_total,
    tax_total: totals.tax_total,
    grand_total: totals.grand_total,
    amount_paid: totals.amount_paid,
    balance_due: totals.balance_due,
    round_off: totals.round_off,
  }
}

export const invoiceService = {
  async list({ query = '', status, document_type, from, to } = {}) {
    let rows = []
    if (isSupabaseConfigured) {
      try {
        const sb = requireSupabase()
        let q = sb.from('invoices').select('*').order('created_at', { ascending: false })
        if (status) q = q.eq('status', status)
        if (document_type) q = q.eq('document_type', document_type)
        if (from) q = q.gte('invoice_date', from)
        if (to) q = q.lte('invoice_date', to)
        const { data, error } = await q.limit(200)
        if (error) throw error
        rows = data || []
      } catch {
        rows = localAll()
      }
    } else {
      rows = localAll()
    }

    if (query) {
      const q = query.toLowerCase()
      rows = rows.filter((r) => {
        const c = r.customer || {}
        return (
          String(r.invoice_number || '').toLowerCase().includes(q) ||
          String(c.name || '').toLowerCase().includes(q) ||
          String(c.email || '').toLowerCase().includes(q) ||
          String(c.phone || '').toLowerCase().includes(q) ||
          String(r.grand_total || '').includes(q)
        )
      })
    }
    return rows
  },

  async get(id) {
    const rows = await this.list()
    return rows.find((r) => r.id === id) || null
  },

  async nextInvoiceNumber(document_type = 'invoice') {
    const rows = await this.list()
    return nextNumber(
      document_type,
      rows.map((r) => r.invoice_number),
    )
  },

  async save(invoice) {
    const payload = withTotals({
      ...invoice,
      updated_at: new Date().toISOString(),
    })
    if (!payload.invoice_number) {
      payload.invoice_number = await this.nextInvoiceNumber(payload.document_type)
    }
    if (!payload.id) {
      payload.id = crypto.randomUUID()
      payload.created_at = new Date().toISOString()
    }

    if (isSupabaseConfigured) {
      try {
        const sb = requireSupabase()
        const row = {
          id: payload.id,
          document_type: payload.document_type,
          invoice_number: payload.invoice_number,
          status: payload.status,
          currency: payload.currency,
          invoice_date: payload.invoice_date,
          due_date: payload.due_date || null,
          order_number: payload.order_number || null,
          reference_number: payload.reference_number || null,
          sales_person: payload.sales_person || null,
          shop: payload.shop,
          customer: payload.customer,
          items: payload.items,
          discount: payload.discount,
          tax: payload.tax,
          shipping: payload.shipping,
          extra_charges: payload.extra_charges,
          notes: payload.notes,
          terms: payload.terms,
          branding: payload.branding,
          template: payload.template,
          subtotal: payload.subtotal,
          discount_total: payload.discount_total,
          tax_total: payload.tax_total,
          grand_total: payload.grand_total,
          amount_paid: payload.amount_paid,
          balance_due: payload.balance_due,
          round_off: payload.round_off,
          updated_at: payload.updated_at,
        }
        const { data, error } = await sb.from('invoices').upsert(row).select().single()
        if (error) throw error

        await sb.from('invoice_items').delete().eq('invoice_id', payload.id)
        if (payload.items?.length) {
          await sb.from('invoice_items').insert(
            payload.items.map((it, i) => ({
              invoice_id: payload.id,
              product_name: it.product_name,
              description: it.description,
              sku: it.sku,
              quantity: it.quantity,
              unit: it.unit,
              unit_price: it.unit_price,
              discount: it.discount,
              tax: it.tax,
              line_total: it.line_total,
              sort_order: i,
            })),
          )
        }
        // Mirror local for offline reopen
        const all = localAll().filter((r) => r.id !== payload.id)
        all.unshift(payload)
        localSaveAll(all)
        return data || payload
      } catch (e) {
        console.warn('[invoice] supabase save fallback', e)
      }
    }

    const all = localAll().filter((r) => r.id !== payload.id)
    all.unshift(payload)
    localSaveAll(all)
    return payload
  },

  async remove(id) {
    if (isSupabaseConfigured) {
      try {
        const sb = requireSupabase()
        await sb.from('invoices').delete().eq('id', id)
      } catch {
        /* local fallback */
      }
    }
    localSaveAll(localAll().filter((r) => r.id !== id))
  },

  async stats() {
    const rows = await this.list()
    const today = new Date().toISOString().slice(0, 10)
    const month = today.slice(0, 7)
    const isInvoice = (r) => r.document_type === 'invoice' || r.document_type === 'proforma'
    return {
      totalInvoices: rows.filter(isInvoice).length,
      totalQuotations: rows.filter((r) => r.document_type === 'quotation' || r.document_type === 'estimate')
        .length,
      revenue: rows.filter((r) => r.status === 'paid').reduce((s, r) => s + Number(r.grand_total || 0), 0),
      pending: rows
        .filter((r) => r.status === 'pending' || r.status === 'draft')
        .reduce((s, r) => s + Number(r.balance_due || r.grand_total || 0), 0),
      todayRevenue: rows
        .filter((r) => r.invoice_date === today && r.status === 'paid')
        .reduce((s, r) => s + Number(r.grand_total || 0), 0),
      monthlyRevenue: rows
        .filter((r) => String(r.invoice_date || '').startsWith(month))
        .reduce((s, r) => s + Number(r.grand_total || 0), 0),
    }
  },

  createBlank: defaultInvoice,
}
