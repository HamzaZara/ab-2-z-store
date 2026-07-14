import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import {
  FaPlus,
  FaTrash,
  FaCopy,
  FaFilePdf,
  FaImage,
  FaPrint,
  FaWhatsapp,
  FaEnvelope,
  FaSave,
} from 'react-icons/fa'
import SEO from '../../../components/ui/SEO'
import InvoicePreview from './InvoicePreview'
import {
  CURRENCIES,
  DOC_TYPES,
  TEMPLATES,
  calculateTotals,
  emptyItem,
  formatMoney,
} from '../../../services/invoice/invoiceModel'
import { invoiceService } from '../../../services/invoice/invoiceService'
import { invoiceExport } from '../../../services/invoice/invoiceExport'

export default function InvoiceGenerator() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const previewRef = useRef(null)
  const [invoice, setInvoice] = useState(invoiceService.createBlank())
  const [previewMode, setPreviewMode] = useState('a4')
  const [busy, setBusy] = useState(false)
  const totals = calculateTotals(invoice)

  useEffect(() => {
    ;(async () => {
      const editId = params.get('id')
      if (editId) {
        const existing = await invoiceService.get(editId)
        if (existing) {
          setInvoice({ ...invoiceService.createBlank(), ...existing })
          return
        }
      }
      const num = await invoiceService.nextInvoiceNumber('invoice')
      setInvoice((inv) => ({ ...inv, invoice_number: num }))
    })()
  }, [params])

  const patch = (partial) => setInvoice((inv) => ({ ...inv, ...partial }))
  const patchShop = (partial) => setInvoice((inv) => ({ ...inv, shop: { ...inv.shop, ...partial } }))
  const patchCustomer = (partial) =>
    setInvoice((inv) => ({ ...inv, customer: { ...inv.customer, ...partial } }))
  const patchItem = (id, partial) =>
    setInvoice((inv) => ({
      ...inv,
      items: inv.items.map((it) => (it.id === id ? { ...it, ...partial } : it)),
    }))

  const addItem = () => patch({ items: [...invoice.items, emptyItem()] })
  const removeItem = (id) => {
    if (invoice.items.length <= 1) return toast.info('Keep at least one item')
    patch({ items: invoice.items.filter((it) => it.id !== id) })
  }
  const duplicateItem = (id) => {
    const src = invoice.items.find((it) => it.id === id)
    if (!src) return
    patch({ items: [...invoice.items, { ...src, id: crypto.randomUUID() }] })
  }

  const onDocType = async (document_type) => {
    const invoice_number = await invoiceService.nextInvoiceNumber(document_type)
    patch({ document_type, invoice_number })
  }

  const getPreviewEl = () => previewRef.current?.querySelector('#invoice-print-root')

  const save = async () => {
    setBusy(true)
    try {
      const saved = await invoiceService.save(invoice)
      setInvoice((inv) => ({ ...inv, ...saved }))
      toast.success('Invoice saved')
    } catch (e) {
      toast.error(e.message || 'Save failed')
    } finally {
      setBusy(false)
    }
  }

  const duplicateDoc = async () => {
    const invoice_number = await invoiceService.nextInvoiceNumber(invoice.document_type)
    setInvoice({
      ...invoice,
      id: null,
      invoice_number,
      status: 'draft',
      invoice_date: new Date().toISOString().slice(0, 10),
    })
    toast.info('Duplicated — edit and save as new')
  }

  const exportPdf = async () => {
    const el = getPreviewEl()
    if (!el) return
    setBusy(true)
    try {
      await invoiceExport.toPdf(el, `${invoice.invoice_number || 'invoice'}.pdf`)
      toast.success('PDF downloaded')
    } catch (e) {
      toast.error(e.message || 'PDF failed')
    } finally {
      setBusy(false)
    }
  }

  const exportImg = async (type) => {
    const el = getPreviewEl()
    if (!el) return
    setBusy(true)
    try {
      await invoiceExport.toImage(el, `${invoice.invoice_number || 'invoice'}.${type}`, type)
      toast.success(`${type.toUpperCase()} downloaded`)
    } catch (e) {
      toast.error(e.message || 'Export failed')
    } finally {
      setBusy(false)
    }
  }

  const doPrint = () => {
    const el = getPreviewEl()
    if (el) invoiceExport.print(el)
  }

  const shareWhatsApp = () => {
    invoiceExport.whatsappShare({
      phone: invoice.customer.phone || '',
      text: `${DOC_TYPES.find((d) => d.id === invoice.document_type)?.label || 'Invoice'} ${invoice.invoice_number}\nTotal: ${formatMoney(totals.grand_total, invoice.currency)}\nFrom ${invoice.shop.name}\n${invoice.shop.website}`,
    })
  }

  const shareEmail = () => {
    invoiceExport.mailtoShare({
      email: invoice.customer.email,
      subject: `${invoice.invoice_number} from ${invoice.shop.name}`,
      body: `Please find invoice ${invoice.invoice_number}.\nGrand total: ${formatMoney(totals.grand_total, invoice.currency)}\n\n${invoice.notes || ''}`,
    })
  }

  const onFile = (key, file) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (key === 'logo') patchShop({ logo: reader.result })
      else if (key === 'stamp') patch({ branding: { ...invoice.branding, stampUrl: reader.result } })
      else if (key === 'signature')
        patch({ branding: { ...invoice.branding, signatureUrl: reader.result } })
    }
    reader.readAsDataURL(file)
  }

  const field = 'input-field mt-1'
  const label = 'block text-sm'

  return (
    <div>
      <SEO title="Invoice Generator" path="/admin/invoices" />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-3xl font-semibold">Invoice Generator</h2>
          <p className="mt-1 text-sm text-steel">Create invoices, quotations, estimates & proforma docs</p>
        </div>
        <Link to="/admin/invoices/history" className="btn-secondary">
          Invoice history
        </Link>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className="btn-primary" disabled={busy} onClick={save}>
          <FaSave className="mr-2 inline" /> Save
        </button>
        <button type="button" className="btn-secondary" disabled={busy} onClick={exportPdf}>
          <FaFilePdf className="mr-2 inline" /> PDF
        </button>
        <button type="button" className="btn-secondary" disabled={busy} onClick={() => exportImg('png')}>
          <FaImage className="mr-2 inline" /> PNG
        </button>
        <button type="button" className="btn-secondary" disabled={busy} onClick={() => exportImg('jpg')}>
          <FaImage className="mr-2 inline" /> JPG
        </button>
        <button type="button" className="btn-secondary" onClick={doPrint}>
          <FaPrint className="mr-2 inline" /> Print
        </button>
        <button type="button" className="btn-secondary" onClick={duplicateDoc}>
          <FaCopy className="mr-2 inline" /> Duplicate
        </button>
        <button type="button" className="btn-secondary" onClick={shareEmail}>
          <FaEnvelope className="mr-2 inline" /> Email
        </button>
        <button type="button" className="btn-secondary" onClick={shareWhatsApp}>
          <FaWhatsapp className="mr-2 inline" /> WhatsApp
        </button>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_minmax(420px,520px)]">
        <div className="space-y-6">
          {/* Document */}
          <section className="rounded-xl border border-ink/10 bg-white p-4 dark:border-sand/10 dark:bg-ink-soft">
            <h3 className="font-semibold">Document</h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <label className={label}>
                Type
                <select
                  className={field}
                  value={invoice.document_type}
                  onChange={(e) => onDocType(e.target.value)}
                >
                  {DOC_TYPES.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className={label}>
                Number
                <input
                  className={field}
                  value={invoice.invoice_number}
                  onChange={(e) => patch({ invoice_number: e.target.value })}
                />
              </label>
              <label className={label}>
                Status
                <select className={field} value={invoice.status} onChange={(e) => patch({ status: e.target.value })}>
                  {['draft', 'pending', 'paid', 'sent', 'cancelled'].map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
              <label className={label}>
                Date
                <input
                  type="date"
                  className={field}
                  value={invoice.invoice_date}
                  onChange={(e) => patch({ invoice_date: e.target.value })}
                />
              </label>
              <label className={label}>
                Due date
                <input
                  type="date"
                  className={field}
                  value={invoice.due_date || ''}
                  onChange={(e) => patch({ due_date: e.target.value })}
                />
              </label>
              <label className={label}>
                Currency
                <select
                  className={field}
                  value={invoice.currency}
                  onChange={(e) => patch({ currency: e.target.value })}
                >
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} ({c.symbol})
                    </option>
                  ))}
                </select>
              </label>
              <label className={label}>
                Order number
                <input
                  className={field}
                  value={invoice.order_number}
                  onChange={(e) => patch({ order_number: e.target.value })}
                />
              </label>
              <label className={label}>
                Reference
                <input
                  className={field}
                  value={invoice.reference_number}
                  onChange={(e) => patch({ reference_number: e.target.value })}
                />
              </label>
              <label className={label}>
                Sales person
                <input
                  className={field}
                  value={invoice.sales_person}
                  onChange={(e) => patch({ sales_person: e.target.value })}
                />
              </label>
              <label className={label}>
                Template
                <select
                  className={field}
                  value={invoice.template}
                  onChange={(e) => patch({ template: e.target.value })}
                >
                  {TEMPLATES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </section>

          {/* Shop */}
          <section className="rounded-xl border border-ink/10 bg-white p-4 dark:border-sand/10 dark:bg-ink-soft">
            <h3 className="font-semibold">Shop (pre-filled, editable)</h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {[
                ['name', 'Business name'],
                ['address', 'Address'],
                ['email', 'Email'],
                ['phone', 'Phone'],
                ['website', 'Website'],
                ['taxNumber', 'Tax number'],
                ['registrationNumber', 'Registration number'],
              ].map(([k, lab]) => (
                <label key={k} className={label}>
                  {lab}
                  <input className={field} value={invoice.shop[k] || ''} onChange={(e) => patchShop({ [k]: e.target.value })} />
                </label>
              ))}
              <label className={label}>
                Logo
                <input type="file" accept="image/*" className={field} onChange={(e) => onFile('logo', e.target.files?.[0])} />
              </label>
            </div>
          </section>

          {/* Customer */}
          <section className="rounded-xl border border-ink/10 bg-white p-4 dark:border-sand/10 dark:bg-ink-soft">
            <h3 className="font-semibold">Customer (optional)</h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {[
                ['name', 'Name'],
                ['company', 'Company'],
                ['email', 'Email'],
                ['phone', 'Phone'],
                ['address', 'Address'],
                ['city', 'City'],
                ['country', 'Country'],
                ['postal_code', 'Postal code'],
                ['tax_number', 'Tax number'],
              ].map(([k, lab]) => (
                <label key={k} className={label}>
                  {lab}
                  <input
                    className={field}
                    value={invoice.customer[k] || ''}
                    onChange={(e) => patchCustomer({ [k]: e.target.value })}
                  />
                </label>
              ))}
            </div>
          </section>

          {/* Items */}
          <section className="rounded-xl border border-ink/10 bg-white p-4 dark:border-sand/10 dark:bg-ink-soft">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Items</h3>
              <button type="button" className="btn-primary !py-2" onClick={addItem}>
                <FaPlus className="mr-2 inline" /> Add item
              </button>
            </div>
            <div className="mt-4 space-y-4">
              {invoice.items.map((it, idx) => (
                <div key={it.id} className="rounded-lg border border-ink/8 p-3 dark:border-sand/10">
                  <div className="mb-2 flex items-center justify-between text-sm font-semibold">
                    <span>Item {idx + 1}</span>
                    <span className="flex gap-2">
                      <button type="button" className="text-copper" onClick={() => duplicateItem(it.id)} title="Duplicate">
                        <FaCopy />
                      </button>
                      <button type="button" className="text-danger" onClick={() => removeItem(it.id)} title="Delete">
                        <FaTrash />
                      </button>
                    </span>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                    <label className={`${label} sm:col-span-2`}>
                      Product name
                      <input
                        className={field}
                        value={it.product_name}
                        onChange={(e) => patchItem(it.id, { product_name: e.target.value })}
                      />
                    </label>
                    <label className={label}>
                      SKU
                      <input className={field} value={it.sku} onChange={(e) => patchItem(it.id, { sku: e.target.value })} />
                    </label>
                    <label className={label}>
                      Unit
                      <input className={field} value={it.unit} onChange={(e) => patchItem(it.id, { unit: e.target.value })} />
                    </label>
                    <label className={`${label} sm:col-span-2 lg:col-span-4`}>
                      Description
                      <input
                        className={field}
                        value={it.description}
                        onChange={(e) => patchItem(it.id, { description: e.target.value })}
                      />
                    </label>
                    <label className={label}>
                      Qty
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        className={field}
                        value={it.quantity}
                        onChange={(e) => patchItem(it.id, { quantity: Number(e.target.value) })}
                      />
                    </label>
                    <label className={label}>
                      Unit price
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        className={field}
                        value={it.unit_price}
                        onChange={(e) => patchItem(it.id, { unit_price: Number(e.target.value) })}
                      />
                    </label>
                    <label className={label}>
                      Discount
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        className={field}
                        value={it.discount}
                        onChange={(e) => patchItem(it.id, { discount: Number(e.target.value) })}
                      />
                    </label>
                    <label className={label}>
                      Tax
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        className={field}
                        value={it.tax}
                        onChange={(e) => patchItem(it.id, { tax: Number(e.target.value) })}
                      />
                    </label>
                  </div>
                  <p className="mt-2 text-right text-sm font-semibold text-copper">
                    Line: {formatMoney((Number(it.quantity) || 0) * (Number(it.unit_price) || 0) - (Number(it.discount) || 0) + (Number(it.tax) || 0), invoice.currency)}
                  </p>
                </div>
              ))}
            </div>
            <button
              type="button"
              className="mt-4 flex h-14 w-full items-center justify-center rounded-xl border-2 border-dashed border-copper/40 text-2xl text-copper hover:bg-copper/5"
              onClick={addItem}
              aria-label="Add item"
            >
              <FaPlus />
            </button>
          </section>

          {/* Totals config */}
          <section className="rounded-xl border border-ink/10 bg-white p-4 dark:border-sand/10 dark:bg-ink-soft">
            <h3 className="font-semibold">Discounts, tax & charges</h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <label className={label}>
                Invoice discount type
                <select
                  className={field}
                  value={invoice.discount.type}
                  onChange={(e) => patch({ discount: { ...invoice.discount, type: e.target.value } })}
                >
                  <option value="none">None</option>
                  <option value="percent">Percentage</option>
                  <option value="fixed">Fixed amount</option>
                </select>
              </label>
              <label className={label}>
                Discount value
                <input
                  type="number"
                  className={field}
                  value={invoice.discount.value}
                  onChange={(e) => patch({ discount: { ...invoice.discount, value: Number(e.target.value) } })}
                />
              </label>
              <label className={label}>
                Tax mode
                <select
                  className={field}
                  value={invoice.tax.mode}
                  onChange={(e) => patch({ tax: { ...invoice.tax, mode: e.target.value } })}
                >
                  <option value="none">No tax</option>
                  <option value="percentage">Percentage (VAT/GST)</option>
                  <option value="fixed">Fixed</option>
                </select>
              </label>
              <label className={label}>
                Tax label
                <input
                  className={field}
                  value={invoice.tax.label}
                  onChange={(e) => patch({ tax: { ...invoice.tax, label: e.target.value } })}
                />
              </label>
              <label className={label}>
                Tax value
                <input
                  type="number"
                  className={field}
                  value={invoice.tax.value}
                  onChange={(e) => patch({ tax: { ...invoice.tax, value: Number(e.target.value) } })}
                />
              </label>
              <label className={label}>
                Shipping
                <input
                  type="number"
                  className={field}
                  value={invoice.shipping}
                  onChange={(e) => patch({ shipping: Number(e.target.value) })}
                />
              </label>
              <label className={label}>
                Amount paid
                <input
                  type="number"
                  className={field}
                  value={invoice.amount_paid}
                  onChange={(e) => patch({ amount_paid: Number(e.target.value) })}
                />
              </label>
              <label className={label}>
                Round off
                <input
                  type="number"
                  step="0.01"
                  className={field}
                  value={invoice.round_off}
                  onChange={(e) => patch({ round_off: Number(e.target.value) })}
                />
              </label>
            </div>
            <div className="mt-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold">Extra charges</h4>
                <button
                  type="button"
                  className="btn-secondary !py-1 !text-xs"
                  onClick={() =>
                    patch({
                      extra_charges: [
                        ...(invoice.extra_charges || []),
                        { id: crypto.randomUUID(), label: 'Service fee', amount: 0 },
                      ],
                    })
                  }
                >
                  + Charge
                </button>
              </div>
              {(invoice.extra_charges || []).map((c) => (
                <div key={c.id} className="mt-2 flex gap-2">
                  <input
                    className="input-field"
                    value={c.label}
                    onChange={(e) =>
                      patch({
                        extra_charges: invoice.extra_charges.map((x) =>
                          x.id === c.id ? { ...x, label: e.target.value } : x,
                        ),
                      })
                    }
                  />
                  <input
                    type="number"
                    className="input-field w-28"
                    value={c.amount}
                    onChange={(e) =>
                      patch({
                        extra_charges: invoice.extra_charges.map((x) =>
                          x.id === c.id ? { ...x, amount: Number(e.target.value) } : x,
                        ),
                      })
                    }
                  />
                  <button
                    type="button"
                    className="text-danger"
                    onClick={() =>
                      patch({ extra_charges: invoice.extra_charges.filter((x) => x.id !== c.id) })
                    }
                  >
                    <FaTrash />
                  </button>
                </div>
              ))}
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-2 rounded-lg bg-mist/60 p-3 text-sm dark:bg-ink">
              <div>
                Subtotal: <strong>{formatMoney(totals.subtotal, invoice.currency)}</strong>
              </div>
              <div>
                Discount: <strong>{formatMoney(totals.discount_total, invoice.currency)}</strong>
              </div>
              <div>
                Tax: <strong>{formatMoney(totals.tax_total, invoice.currency)}</strong>
              </div>
              <div>
                Grand total: <strong className="text-copper">{formatMoney(totals.grand_total, invoice.currency)}</strong>
              </div>
            </dl>
          </section>

          {/* Notes + branding */}
          <section className="rounded-xl border border-ink/10 bg-white p-4 dark:border-sand/10 dark:bg-ink-soft">
            <h3 className="font-semibold">Notes, terms & branding</h3>
            <label className={`${label} mt-3`}>
              Notes
              <textarea
                className={`${field} min-h-24`}
                value={invoice.notes}
                onChange={(e) => patch({ notes: e.target.value })}
              />
            </label>
            <label className={`${label} mt-3`}>
              Terms & conditions
              <textarea
                className={`${field} min-h-24`}
                value={invoice.terms}
                onChange={(e) => patch({ terms: e.target.value })}
              />
            </label>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label className={label}>
                Accent color
                <input
                  type="color"
                  className={field}
                  value={invoice.branding.accent}
                  onChange={(e) => patch({ branding: { ...invoice.branding, accent: e.target.value } })}
                />
              </label>
              <label className={label}>
                Primary color
                <input
                  type="color"
                  className={field}
                  value={invoice.branding.primary}
                  onChange={(e) => patch({ branding: { ...invoice.branding, primary: e.target.value } })}
                />
              </label>
              <label className={label}>
                Watermark text
                <input
                  className={field}
                  value={invoice.branding.watermark || ''}
                  onChange={(e) => patch({ branding: { ...invoice.branding, watermark: e.target.value } })}
                />
              </label>
              <label className={label}>
                Company stamp
                <input type="file" accept="image/*" className={field} onChange={(e) => onFile('stamp', e.target.files?.[0])} />
              </label>
              <label className={label}>
                Digital signature
                <input
                  type="file"
                  accept="image/*"
                  className={field}
                  onChange={(e) => onFile('signature', e.target.files?.[0])}
                />
              </label>
            </div>
          </section>
        </div>

        {/* Live preview */}
        <aside className="xl:sticky xl:top-20 xl:self-start">
          <div className="mb-3 flex flex-wrap gap-2">
            {['a4', 'desktop', 'mobile'].map((m) => (
              <button
                key={m}
                type="button"
                className={previewMode === m ? 'btn-primary !py-1.5 !text-xs' : 'btn-secondary !py-1.5 !text-xs'}
                onClick={() => setPreviewMode(m)}
              >
                {m.toUpperCase()}
              </button>
            ))}
            <button type="button" className="btn-secondary !py-1.5 !text-xs" onClick={() => navigate('/admin/invoices/history')}>
              History
            </button>
          </div>
          <div ref={previewRef}>
            <InvoicePreview invoice={invoice} previewMode={previewMode} />
          </div>
        </aside>
      </div>
    </div>
  )
}
