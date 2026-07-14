import { requireSupabase, isSupabaseConfigured } from './client'
import { logActivity } from './auditService'
import { productDb } from './productService'

function orderNumber() {
  return `ABZ-${Date.now().toString().slice(-8)}`
}

export const orderDb = {
  async create({
    userId,
    guestEmail,
    items,
    totals,
    shippingAddress,
    billingAddress,
    deliveryMethod,
    paymentMethod,
    couponCode,
    notes,
    estimatedDelivery,
  }) {
    if (!isSupabaseConfigured) {
      // Offline demo order id for UI success flow
      return {
        id: crypto.randomUUID(),
        order_number: orderNumber(),
        grand_total: totals.grandTotal,
        subtotal: totals.subtotal,
        discount: totals.discount,
        tax: totals.tax,
        shipping: totals.shipping,
        payment_method: paymentMethod,
        payment_status: 'pending',
        status: 'pending',
        shipping_address: shippingAddress,
        order_items: items.map((i) => ({
          product_name: i.name,
          quantity: i.quantity,
          unit_price: i.price,
          line_total: i.price * i.quantity,
        })),
        estimated_delivery: estimatedDelivery || null,
        offline: true,
        created_at: new Date().toISOString(),
      }
    }
    const sb = requireSupabase()
    const { data: order, error } = await sb
      .from('orders')
      .insert({
        order_number: orderNumber(),
        user_id: userId || null,
        guest_email: guestEmail || null,
        status: 'pending',
        payment_status: 'pending',
        subtotal: totals.subtotal,
        discount: totals.discount,
        tax: totals.tax,
        shipping: totals.shipping,
        grand_total: totals.grandTotal,
        shipping_address: shippingAddress,
        billing_address: billingAddress,
        delivery_method: deliveryMethod,
        payment_method: paymentMethod,
        coupon_code: couponCode,
        notes,
        estimated_delivery: estimatedDelivery || null,
      })
      .select()
      .single()
    if (error) throw error

    const lines = items.map((i) => ({
      order_id: order.id,
      product_id: i.id,
      product_name: i.name,
      sku: i.sku,
      unit_price: i.price,
      quantity: i.quantity,
      line_total: i.price * i.quantity,
    }))
    const { error: itemsError } = await sb.from('order_items').insert(lines)
    if (itemsError) throw itemsError

    // Decrement stock
    for (const item of items) {
      try {
        await productDb.adjustStock(item.id, -item.quantity, 'order')
      } catch {
        /* inventory adjust best-effort */
      }
    }

    await logActivity({ action: 'order.create', entity: 'orders', entityId: order.id })
    if (userId) {
      await sb.from('notifications').insert({
        user_id: userId,
        title: 'Order placed',
        message: `Order ${order.order_number} is pending confirmation.`,
        type: 'order',
      })
    }

    // Payment adapter + confirmation email (best-effort; never block order)
    try {
      const { paymentService } = await import('../payments/paymentService')
      await paymentService.initiate({
        provider: paymentMethod || 'cod',
        amount: totals.grandTotal,
        currency: 'EUR',
        orderId: order.id,
        meta: { orderNumber: order.order_number },
      })
    } catch (e) {
      console.warn('[order] payment initiate', e)
    }
    try {
      const { emailService } = await import('../email/emailService')
      const to = guestEmail || shippingAddress?.email
      if (to) {
        await emailService.send({
          template: 'orderConfirmation',
          to,
          vars: {
            orderNumber: order.order_number,
            total: totals.grandTotal,
            customerName: shippingAddress?.fullName || 'Customer',
          },
        })
      }
    } catch (e) {
      console.warn('[order] confirmation email', e)
    }

    return order
  },

  async listForUser(userId) {
    if (!isSupabaseConfigured) return []
    const sb = requireSupabase()
    const { data, error } = await sb
      .from('orders')
      .select('*, order_items(*)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    if (error) throw error
    return data || []
  },

  async listAll({ status, page = 1, pageSize = 50 } = {}) {
    const sb = requireSupabase()
    let q = sb.from('orders').select('*, order_items(*), profiles(full_name,email)', { count: 'exact' })
    if (status) q = q.eq('status', status)
    const from = (page - 1) * pageSize
    const { data, error, count } = await q
      .range(from, from + pageSize - 1)
      .order('created_at', { ascending: false })
    if (error) throw error
    return { data: data || [], count }
  },

  async updateStatus(orderId, status, adminNotes) {
    const sb = requireSupabase()
    const patch = { status }
    if (adminNotes != null) patch.admin_notes = adminNotes
    const { data, error } = await sb.from('orders').update(patch).eq('id', orderId).select().single()
    if (error) throw error
    if (data.user_id) {
      await sb.from('notifications').insert({
        user_id: data.user_id,
        title: 'Order update',
        message: `Order ${data.order_number} is now ${status}.`,
        type: 'order',
      })
    }
    await logActivity({ action: 'order.status', entity: 'orders', entityId: orderId, meta: { status } })

    try {
      const { emailService } = await import('../email/emailService')
      const to = data.guest_email || data.profiles?.email
      if (to && status === 'shipped') {
        await emailService.send({
          template: 'orderShipped',
          to,
          vars: { orderNumber: data.order_number, tracking: data.tracking_number },
        })
      }
      if (to && status === 'delivered') {
        await emailService.send({
          template: 'orderDelivered',
          to,
          vars: { orderNumber: data.order_number },
        })
      }
    } catch {
      /* best-effort */
    }

    return data
  },
}
