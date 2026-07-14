import { jsPDF } from 'jspdf'
import { SITE } from '../../constants'
import { formatPrice } from '../../utils/format'

function header(doc, title) {
  doc.setFontSize(18)
  doc.text(SITE.name, 14, 18)
  doc.setFontSize(11)
  doc.setTextColor(100)
  doc.text(SITE.email, 14, 25)
  doc.text(SITE.phoneDisplay, 14, 31)
  doc.setTextColor(0)
  doc.setFontSize(14)
  doc.text(title, 14, 42)
}

function lineItems(doc, items, startY) {
  let y = startY
  doc.setFontSize(10)
  doc.text('Item', 14, y)
  doc.text('Qty', 120, y)
  doc.text('Total', 160, y)
  y += 6
  doc.setDrawColor(200)
  doc.line(14, y, 196, y)
  y += 8
  for (const item of items || []) {
    const name = String(item.product_name || item.name || 'Item').slice(0, 50)
    const qty = String(item.quantity ?? 1)
    const total = formatPrice(item.line_total ?? item.price * item.quantity)
    doc.text(name, 14, y)
    doc.text(qty, 120, y)
    doc.text(total, 160, y)
    y += 7
    if (y > 270) {
      doc.addPage()
      y = 20
    }
  }
  return y
}

function download(doc, filename) {
  doc.save(filename)
}

export const pdfService = {
  invoice(order) {
    const doc = new jsPDF()
    header(doc, `Invoice ${order.order_number || order.id}`)
    doc.setFontSize(10)
    doc.text(`Date: ${new Date(order.created_at || Date.now()).toLocaleDateString()}`, 14, 50)
    doc.text(`Status: ${order.status}`, 14, 56)
    doc.text(`Payment: ${order.payment_status || order.payment_method || '—'}`, 14, 62)
    const y = lineItems(doc, order.order_items || order.items, 74)
    doc.text(`Subtotal: ${formatPrice(order.subtotal)}`, 140, y + 8)
    doc.text(`Tax: ${formatPrice(order.tax)}`, 140, y + 14)
    doc.text(`Shipping: ${formatPrice(order.shipping)}`, 140, y + 20)
    doc.setFontSize(12)
    doc.text(`Grand Total: ${formatPrice(order.grand_total)}`, 140, y + 28)
    download(doc, `invoice-${order.order_number || 'order'}.pdf`)
  },

  receipt(order) {
    const doc = new jsPDF()
    header(doc, `Receipt ${order.order_number || order.id}`)
    doc.setFontSize(10)
    doc.text('Thank you for your purchase.', 14, 50)
    const y = lineItems(doc, order.order_items || order.items, 60)
    doc.text(`Paid / Due: ${formatPrice(order.grand_total)}`, 14, y + 12)
    doc.text(`Method: ${order.payment_method || 'COD'}`, 14, y + 18)
    download(doc, `receipt-${order.order_number || 'order'}.pdf`)
  },

  packingSlip(order) {
    const doc = new jsPDF()
    header(doc, `Packing Slip ${order.order_number || order.id}`)
    const ship = order.shipping_address || {}
    doc.setFontSize(10)
    doc.text('Ship to:', 14, 50)
    doc.text(ship.fullName || ship.full_name || '—', 14, 56)
    doc.text([ship.line1, ship.city, ship.eircode, ship.country].filter(Boolean).join(', '), 14, 62)
    if (order.tracking_number) doc.text(`Tracking: ${order.tracking_number}`, 14, 70)
    lineItems(doc, order.order_items || order.items, 82)
    download(doc, `packing-slip-${order.order_number || 'order'}.pdf`)
  },
}
