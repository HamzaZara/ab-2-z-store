import { isSupabaseConfigured, requireSupabase } from './client'
import { orderDb } from './orderService'

/** Account downloads: invoices for past orders + product manuals */
export const downloadDb = {
  async listForUser(userId) {
    if (!userId) return []
    if (!isSupabaseConfigured) return []

    const orders = await orderDb.listForUser(userId)
    const invoiceFiles = orders.map((o) => ({
      id: `inv-${o.id}`,
      name: `Invoice ${o.order_number}.pdf`,
      date: o.created_at,
      type: 'invoice',
      order: o,
    }))

    const sb = requireSupabase()
    const productIds = [
      ...new Set(orders.flatMap((o) => (o.order_items || []).map((i) => i.product_id).filter(Boolean))),
    ]
    let manuals = []
    if (productIds.length) {
      const { data } = await sb
        .from('products')
        .select('id, name, slug, shipping_info, warranty')
        .in('id', productIds)
      manuals = (data || []).map((p) => ({
        id: `manual-${p.id}`,
        name: `${p.name} — warranty & shipping notes`,
        date: orders[0]?.created_at,
        type: 'manual',
        product: p,
        text: [p.warranty, p.shipping_info].filter(Boolean).join('\n\n') || 'See product page for details.',
      }))
    }

    return [...invoiceFiles, ...manuals]
  },
}
