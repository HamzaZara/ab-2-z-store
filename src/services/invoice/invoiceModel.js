import { SITE } from '../../constants'

export const DOC_TYPES = [
  { id: 'invoice', label: 'Invoice', prefix: 'INV' },
  { id: 'quotation', label: 'Quotation', prefix: 'QUO' },
  { id: 'estimate', label: 'Estimate', prefix: 'EST' },
  { id: 'proforma', label: 'Proforma Invoice', prefix: 'PRO' },
]

export const TEMPLATES = [
  'classic',
  'modern',
  'minimal',
  'professional',
  'blue',
  'dark',
  'restaurant',
  'retail',
  'corporate',
]

export const CURRENCIES = [
  { code: 'EUR', symbol: '€' },
  { code: 'USD', symbol: '$' },
  { code: 'GBP', symbol: '£' },
  { code: 'PKR', symbol: 'Rs' },
]

export function emptyItem() {
  return {
    id: crypto.randomUUID(),
    product_name: '',
    description: '',
    sku: '',
    quantity: 1,
    unit: 'pcs',
    unit_price: 0,
    discount: 0,
    tax: 0,
  }
}

export function defaultShop() {
  return {
    name: SITE.name,
    address: SITE.address,
    email: SITE.email,
    phone: SITE.phone,
    phoneDisplay: SITE.phoneDisplay,
    website: SITE.domain,
    logo: '/favicon.svg',
    taxNumber: '',
    registrationNumber: '',
  }
}

export function defaultInvoice() {
  const today = new Date().toISOString().slice(0, 10)
  return {
    id: null,
    document_type: 'invoice',
    invoice_number: '',
    status: 'pending',
    currency: 'EUR',
    invoice_date: today,
    due_date: '',
    order_number: '',
    reference_number: '',
    sales_person: '',
    shop: defaultShop(),
    customer: {
      name: '',
      email: '',
      phone: '',
      address: '',
      city: '',
      country: 'Ireland',
      postal_code: '',
      company: '',
      tax_number: '',
    },
    items: [emptyItem()],
    discount: { type: 'none', value: 0 }, // none | percent | fixed
    tax: { mode: 'percentage', value: SITE.taxRate * 100, label: 'VAT' }, // none | percentage | fixed
    shipping: 0,
    extra_charges: [],
    notes: 'Thank you for your purchase.',
    terms: 'Payment due within 14 days unless otherwise stated.',
    branding: {
      accent: '#b8652f',
      primary: '#14181d',
      font: 'system',
      headerStyle: 'standard',
      footerStyle: 'standard',
      watermark: '',
      stampUrl: '',
      signatureUrl: '',
    },
    template: 'classic',
    amount_paid: 0,
    round_off: 0,
  }
}

function lineTotal(item) {
  const qty = Number(item.quantity) || 0
  const price = Number(item.unit_price) || 0
  const disc = Number(item.discount) || 0
  const tax = Number(item.tax) || 0
  const base = Math.max(0, qty * price - disc)
  return base + tax
}

export function calculateTotals(invoice) {
  const items = invoice.items || []
  const lines = items.map((it) => ({ ...it, line_total: lineTotal(it) }))
  const subtotal = lines.reduce((s, it) => s + (Number(it.quantity) || 0) * (Number(it.unit_price) || 0), 0)
  const itemDiscount = lines.reduce((s, it) => s + (Number(it.discount) || 0), 0)
  const itemTax = lines.reduce((s, it) => s + (Number(it.tax) || 0), 0)

  let invoiceDiscount = 0
  const d = invoice.discount || { type: 'none', value: 0 }
  if (d.type === 'percent') invoiceDiscount = (subtotal - itemDiscount) * (Number(d.value) || 0) / 100
  else if (d.type === 'fixed') invoiceDiscount = Number(d.value) || 0

  const discount_total = itemDiscount + invoiceDiscount
  const taxable = Math.max(0, subtotal - discount_total)

  let tax_total = itemTax
  const t = invoice.tax || { mode: 'none', value: 0 }
  if (t.mode === 'percentage') tax_total += taxable * (Number(t.value) || 0) / 100
  else if (t.mode === 'fixed') tax_total += Number(t.value) || 0

  const shipping = Number(invoice.shipping) || 0
  const extras = (invoice.extra_charges || []).reduce((s, c) => s + (Number(c.amount) || 0), 0)
  const round_off = Number(invoice.round_off) || 0
  const grand_total = Math.max(0, taxable + tax_total + shipping + extras + round_off)
  const amount_paid = Number(invoice.amount_paid) || 0
  const balance_due = Math.max(0, grand_total - amount_paid)

  return {
    items: lines,
    subtotal,
    discount_total,
    tax_total,
    shipping,
    extras,
    grand_total,
    amount_paid,
    balance_due,
    round_off,
  }
}

export function formatMoney(amount, currency = 'EUR') {
  try {
    return new Intl.NumberFormat('en-IE', { style: 'currency', currency }).format(amount || 0)
  } catch {
    const sym = CURRENCIES.find((c) => c.code === currency)?.symbol || currency
    return `${sym}${Number(amount || 0).toFixed(2)}`
  }
}

export function nextNumber(type, existingNumbers = []) {
  const year = new Date().getFullYear()
  const prefix = DOC_TYPES.find((d) => d.id === type)?.prefix || 'INV'
  const re = new RegExp(`^${prefix}-${year}-(\\d+)$`)
  let max = 0
  for (const n of existingNumbers) {
    const m = String(n).match(re)
    if (m) max = Math.max(max, Number(m[1]))
  }
  return `${prefix}-${year}-${String(max + 1).padStart(4, '0')}`
}
