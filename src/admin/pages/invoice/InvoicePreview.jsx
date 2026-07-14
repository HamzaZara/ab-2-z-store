import { DOC_TYPES, formatMoney, calculateTotals } from '../../../services/invoice/invoiceModel'
import { invoiceExport } from '../../../services/invoice/invoiceExport'
import './invoice.css'

export default function InvoicePreview({ invoice, previewMode = 'a4' }) {
  const totals = calculateTotals(invoice)
  const typeLabel = DOC_TYPES.find((d) => d.id === invoice.document_type)?.label || 'Invoice'
  const accent = invoice.branding?.accent || '#b8652f'
  const primary = invoice.branding?.primary || '#14181d'
  const shop = invoice.shop || {}
  const customer = invoice.customer || {}
  const qrData = `${shop.website || ''}/invoice/${invoice.invoice_number || ''}`

  return (
    <div className={`inv-preview-wrap ${previewMode === 'mobile' ? 'mobile' : ''}`}>
      <div
        id="invoice-print-root"
        className={`inv-shell tpl-${invoice.template || 'classic'}`}
        style={{ '--inv-accent': accent, '--inv-primary': primary }}
      >
        {invoice.branding?.watermark ? (
          <div className="inv-watermark">{invoice.branding.watermark}</div>
        ) : null}

        <header className="inv-header">
          <div>
            {shop.logo ? <img className="inv-logo" src={shop.logo} alt="" /> : null}
            <p className="inv-shop-name">{shop.name}</p>
            <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--inv-muted)' }}>
              {[shop.address, shop.email, shop.phoneDisplay || shop.phone].filter(Boolean).join(' · ')}
            </p>
            {shop.website && (
              <p style={{ margin: '2px 0 0', fontSize: 12, color: 'var(--inv-muted)' }}>{shop.website}</p>
            )}
            {(shop.taxNumber || shop.registrationNumber) && (
              <p style={{ margin: '2px 0 0', fontSize: 11, color: 'var(--inv-muted)' }}>
                {shop.taxNumber ? `Tax: ${shop.taxNumber}` : ''}
                {shop.taxNumber && shop.registrationNumber ? ' · ' : ''}
                {shop.registrationNumber ? `Reg: ${shop.registrationNumber}` : ''}
              </p>
            )}
          </div>
          <div className="inv-meta">
            <h2 className="inv-doc-title">{typeLabel}</h2>
            <div>
              <strong>No.</strong> {invoice.invoice_number || '—'}
            </div>
            <div>
              <strong>Date</strong> {invoice.invoice_date || '—'}
            </div>
            {invoice.due_date && (
              <div>
                <strong>Due</strong> {invoice.due_date}
              </div>
            )}
            {invoice.order_number && (
              <div>
                <strong>Order</strong> {invoice.order_number}
              </div>
            )}
            {invoice.reference_number && (
              <div>
                <strong>Ref</strong> {invoice.reference_number}
              </div>
            )}
            {invoice.sales_person && (
              <div>
                <strong>Sales</strong> {invoice.sales_person}
              </div>
            )}
            <div style={{ marginTop: 6, textTransform: 'capitalize' }}>Status: {invoice.status}</div>
          </div>
        </header>

        <div className="inv-parties">
          <div className="inv-box">
            <h3>From</h3>
            <strong>{shop.name}</strong>
            <div>{shop.address}</div>
            <div>{shop.email}</div>
            <div>{shop.phoneDisplay || shop.phone}</div>
          </div>
          <div className="inv-box">
            <h3>Bill to</h3>
            {customer.company && <div>{customer.company}</div>}
            <strong>{customer.name || 'Walk-in customer'}</strong>
            <div>{customer.address}</div>
            <div>
              {[customer.city, customer.postal_code, customer.country].filter(Boolean).join(', ')}
            </div>
            <div>{customer.email}</div>
            <div>{customer.phone}</div>
            {customer.tax_number && <div>Tax: {customer.tax_number}</div>}
          </div>
        </div>

        <table className="inv-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Item</th>
              <th>Qty</th>
              <th>Unit</th>
              <th>Price</th>
              <th>Disc</th>
              <th>Tax</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {totals.items.map((it, i) => (
              <tr key={it.id || i}>
                <td>{i + 1}</td>
                <td>
                  <strong>{it.product_name || 'Item'}</strong>
                  {it.sku ? <div style={{ opacity: 0.7 }}>SKU: {it.sku}</div> : null}
                  {it.description ? <div style={{ opacity: 0.8 }}>{it.description}</div> : null}
                </td>
                <td>{it.quantity}</td>
                <td>{it.unit}</td>
                <td>{formatMoney(it.unit_price, invoice.currency)}</td>
                <td>{formatMoney(it.discount, invoice.currency)}</td>
                <td>{formatMoney(it.tax, invoice.currency)}</td>
                <td>{formatMoney(it.line_total, invoice.currency)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="inv-totals">
          <div className="row">
            <span>Subtotal</span>
            <span>{formatMoney(totals.subtotal, invoice.currency)}</span>
          </div>
          <div className="row">
            <span>Discount</span>
            <span>-{formatMoney(totals.discount_total, invoice.currency)}</span>
          </div>
          <div className="row">
            <span>{invoice.tax?.label || 'Tax'}</span>
            <span>{formatMoney(totals.tax_total, invoice.currency)}</span>
          </div>
          {totals.shipping > 0 && (
            <div className="row">
              <span>Shipping</span>
              <span>{formatMoney(totals.shipping, invoice.currency)}</span>
            </div>
          )}
          {totals.extras > 0 && (
            <div className="row">
              <span>Extra charges</span>
              <span>{formatMoney(totals.extras, invoice.currency)}</span>
            </div>
          )}
          {totals.round_off !== 0 && (
            <div className="row">
              <span>Round off</span>
              <span>{formatMoney(totals.round_off, invoice.currency)}</span>
            </div>
          )}
          <div className="row grand">
            <span>Grand Total</span>
            <span>{formatMoney(totals.grand_total, invoice.currency)}</span>
          </div>
          <div className="row">
            <span>Amount paid</span>
            <span>{formatMoney(totals.amount_paid, invoice.currency)}</span>
          </div>
          <div className="row">
            <span>Balance due</span>
            <span>{formatMoney(totals.balance_due, invoice.currency)}</span>
          </div>
        </div>

        <div className="inv-notes">
          <div>
            <strong>Notes</strong>
            <p style={{ marginTop: 6, whiteSpace: 'pre-wrap' }}>{invoice.notes || '—'}</p>
          </div>
          <div>
            <strong>Terms & conditions</strong>
            <p style={{ marginTop: 6, whiteSpace: 'pre-wrap' }}>{invoice.terms || '—'}</p>
          </div>
        </div>

        <div className="inv-codes">
          <div>
            <div style={{ fontSize: 10, marginBottom: 4 }}>QR</div>
            <img src={invoiceExport.qrUrl(qrData)} alt="QR" width={80} height={80} />
          </div>
          <div>
            <div style={{ fontSize: 10, marginBottom: 4 }}>Barcode</div>
            <div className="inv-barcode">{invoice.invoice_number || 'DRAFT'}</div>
          </div>
        </div>

        <div className="inv-sign">
          <div>
            {invoice.branding?.stampUrl ? <img src={invoice.branding.stampUrl} alt="Stamp" /> : null}
            <div className="line">Company stamp</div>
          </div>
          <div>
            {invoice.branding?.signatureUrl ? (
              <img src={invoice.branding.signatureUrl} alt="Signature" />
            ) : null}
            <div className="line">Authorized signature</div>
          </div>
          <div>
            <div className="line">Customer signature</div>
          </div>
        </div>
      </div>
    </div>
  )
}
