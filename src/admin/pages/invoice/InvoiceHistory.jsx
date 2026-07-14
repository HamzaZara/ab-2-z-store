import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import { FaFileInvoice, FaPlus } from 'react-icons/fa'
import SEO from '../../../components/ui/SEO'
import { formatMoney } from '../../../services/invoice/invoiceModel'
import { invoiceService } from '../../../services/invoice/invoiceService'
import { formatDate } from '../../../utils/format'

export default function InvoiceHistory() {
  const [rows, setRows] = useState([])
  const [stats, setStats] = useState(null)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [document_type, setDocumentType] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')

  const load = async () => {
    const [list, s] = await Promise.all([
      invoiceService.list({ query, status, document_type, from, to }),
      invoiceService.stats(),
    ])
    setRows(list)
    setStats(s)
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- load on mount; Apply button reloads
  }, [])

  const remove = async (id) => {
    if (!confirm('Delete this invoice?')) return
    await invoiceService.remove(id)
    toast.success('Deleted')
    load()
  }

  const preset = (key) => {
    const now = new Date()
    const iso = (d) => d.toISOString().slice(0, 10)
    if (key === 'today') {
      setFrom(iso(now))
      setTo(iso(now))
    } else if (key === 'week') {
      const start = new Date(now)
      start.setDate(now.getDate() - 7)
      setFrom(iso(start))
      setTo(iso(now))
    } else if (key === 'month') {
      setFrom(`${iso(now).slice(0, 7)}-01`)
      setTo(iso(now))
    }
  }

  return (
    <div>
      <SEO title="Invoice History" path="/admin/invoices/history" />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-3xl font-semibold">Invoice History</h2>
          <p className="mt-1 text-sm text-steel">Search, filter, reopen and manage documents</p>
        </div>
        <Link to="/admin/invoices" className="btn-primary">
          <FaPlus className="mr-2 inline" /> New invoice
        </Link>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {[
          ['Total invoices', stats?.totalInvoices],
          ['Quotations', stats?.totalQuotations],
          ['Revenue (paid)', formatMoney(stats?.revenue || 0)],
          ['Pending', formatMoney(stats?.pending || 0)],
          ["Today's revenue", formatMoney(stats?.todayRevenue || 0)],
          ['Monthly', formatMoney(stats?.monthlyRevenue || 0)],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl border border-ink/10 bg-white p-4 dark:border-sand/10 dark:bg-ink-soft">
            <p className="text-xs text-steel">{label}</p>
            <p className="mt-1 text-lg font-semibold">{value ?? '—'}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        <input
          className="input-field max-w-xs"
          placeholder="Search number, customer, email, phone, amount"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select className="input-field w-auto" value={document_type} onChange={(e) => setDocumentType(e.target.value)}>
          <option value="">All types</option>
          <option value="invoice">Invoice</option>
          <option value="quotation">Quotation</option>
          <option value="estimate">Estimate</option>
          <option value="proforma">Proforma</option>
        </select>
        <select className="input-field w-auto" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          <option value="draft">Draft</option>
          <option value="pending">Pending</option>
          <option value="paid">Paid</option>
          <option value="sent">Sent</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <input type="date" className="input-field w-auto" value={from} onChange={(e) => setFrom(e.target.value)} />
        <input type="date" className="input-field w-auto" value={to} onChange={(e) => setTo(e.target.value)} />
        <button type="button" className="btn-secondary !py-2" onClick={() => preset('today')}>
          Today
        </button>
        <button type="button" className="btn-secondary !py-2" onClick={() => preset('week')}>
          This week
        </button>
        <button type="button" className="btn-secondary !py-2" onClick={() => preset('month')}>
          This month
        </button>
        <button type="button" className="btn-primary !py-2" onClick={load}>
          Apply
        </button>
      </div>

      <div className="mt-6 overflow-x-auto rounded-xl border border-ink/10 bg-white dark:border-sand/10 dark:bg-ink-soft">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-ink/10 text-xs uppercase text-steel dark:border-sand/10">
            <tr>
              <th className="px-4 py-3">Number</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-ink/5 dark:border-sand/10">
                <td className="px-4 py-3 font-semibold">
                  <FaFileInvoice className="mr-2 inline text-copper" />
                  {r.invoice_number}
                </td>
                <td className="px-4 py-3 capitalize">{r.document_type}</td>
                <td className="px-4 py-3">
                  {r.customer?.name || '—'}
                  <div className="text-xs text-steel">{r.customer?.email || r.customer?.phone || ''}</div>
                </td>
                <td className="px-4 py-3">{r.invoice_date ? formatDate(r.invoice_date) : '—'}</td>
                <td className="px-4 py-3 capitalize">{r.status}</td>
                <td className="px-4 py-3 font-semibold text-copper">
                  {formatMoney(r.grand_total, r.currency)}
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    <Link className="text-copper" to={`/admin/invoices?id=${r.id}`}>
                      Edit
                    </Link>
                    <Link
                      className="text-copper"
                      to={`/admin/invoices?id=${r.id}`}
                      onClick={(e) => {
                        e.preventDefault()
                        // Duplicate via generator: open then user clicks Duplicate, or inline:
                        invoiceService.get(r.id).then(async (doc) => {
                          if (!doc) return
                          const invoice_number = await invoiceService.nextInvoiceNumber(doc.document_type)
                          await invoiceService.save({
                            ...doc,
                            id: null,
                            invoice_number,
                            status: 'draft',
                            invoice_date: new Date().toISOString().slice(0, 10),
                          })
                          toast.success('Duplicated')
                          load()
                        })
                      }}
                    >
                      Duplicate
                    </Link>
                    <button type="button" className="text-danger" onClick={() => remove(r.id)}>
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-steel">
                  No invoices yet. <Link to="/admin/invoices" className="text-copper">Create one</Link>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
