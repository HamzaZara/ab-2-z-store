import { useEffect, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import SEO from '../../components/ui/SEO'
import AdminTablePage from './AdminTablePage'
import Spinner from '../../components/ui/Spinner'
import { formatPrice, formatDate } from '../../utils/format'
import { paymentService } from '../../services/payments/paymentService'
import { shippingService } from '../../services/shipping/shippingService'
import { taxService } from '../../services/tax/taxService'
import { blogService } from '../../services/blog/blogService'
import { marketingService } from '../../services/marketing/marketingService'
import { emailService } from '../../services/email/emailService'
import { pdfService } from '../../services/pdf/pdfService'
import { monitoringService } from '../../services/monitoring/monitoringService'
import { auditSeo } from '../../utils/seo/schema'
import { SITE } from '../../constants'
import { isSupabaseConfigured } from '../../services/supabase'

export function AdminPayments() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-payments'],
    queryFn: () => paymentService.list(),
  })
  const providers = paymentService.getCheckoutProviders()

  return (
    <>
      <SEO title="Payments" path="/admin/payments" />
      <h2 className="font-display text-3xl font-semibold">Payments</h2>
      <p className="mt-2 text-steel">Provider adapters · COD active · Stripe/PayPal ready via env keys.</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {providers.map((p) => (
          <div key={p.id} className="rounded-xl border border-ink/10 bg-white p-4 dark:border-sand/10 dark:bg-ink-soft">
            <p className="font-semibold">{p.label}</p>
            <p className="text-sm text-steel">{p.active ? 'Active' : 'Inactive (configure env)'}</p>
          </div>
        ))}
      </div>
      {isLoading ? (
        <div className="mt-10 flex justify-center">
          <Spinner />
        </div>
      ) : (
        <AdminTablePage
          title="Transaction log"
          path="/admin/payments"
          columns={['Ref', 'Order', 'Provider', 'Amount', 'Status', 'Date']}
          rows={(data?.data || []).map((p) => [
            p.provider_ref || p.id.slice(0, 8),
            p.orders?.order_number || '—',
            p.provider,
            formatPrice(p.amount),
            p.status,
            formatDate(p.created_at),
          ])}
        />
      )}
      {!isSupabaseConfigured && (
        <p className="mt-4 text-sm text-steel">Connect Supabase and run migration 003+ to persist payments.</p>
      )}
    </>
  )
}

export function AdminShipping() {
  const [methods, setMethods] = useState([])
  useEffect(() => {
    shippingService.getMethods('IE').then(setMethods)
  }, [])

  return (
    <>
      <SEO title="Shipping" path="/admin/shipping" />
      <h2 className="font-display text-3xl font-semibold">Shipping settings</h2>
      <p className="mt-2 text-steel">Zones, methods, free shipping, express, pickup, weight/price rules.</p>
      <AdminTablePage
        title=""
        path="/admin/shipping"
        columns={['Code', 'Name', 'Type', 'Rate', 'Free over', 'Est. days']}
        rows={methods.map((m) => [
          m.code,
          m.name,
          m.type,
          formatPrice(m.base_rate),
          m.free_over != null ? formatPrice(m.free_over) : '—',
          `${m.est_days_min ?? 3}–${m.est_days_max ?? 7}`,
        ])}
      />
      <p className="mt-4 text-sm text-steel">
        Defaults: free over {formatPrice(SITE.freeShippingThreshold)} · Express {formatPrice(SITE.expressShipping)} · Local pickup €0
      </p>
    </>
  )
}

export function AdminTax() {
  const { data: rates = [], refetch } = useQuery({
    queryKey: ['tax-rates'],
    queryFn: () => taxService.listRates(),
  })
  const [form, setForm] = useState({ name: 'Ireland VAT', country: 'IE', region: '', rate: SITE.taxRate })

  return (
    <>
      <SEO title="Tax" path="/admin/tax" />
      <h2 className="font-display text-3xl font-semibold">Tax settings</h2>
      <AdminTablePage
        title=""
        path="/admin/tax"
        columns={['Name', 'Country', 'Region', 'Rate']}
        rows={rates.map((r) => [r.name, r.country, r.region || '—', `${(Number(r.rate) * 100).toFixed(1)}%`])}
      />
      {isSupabaseConfigured && (
        <form
          className="mt-6 grid max-w-xl gap-3 sm:grid-cols-2"
          onSubmit={async (e) => {
            e.preventDefault()
            try {
              await taxService.upsertRate({
                ...form,
                rate: Number(form.rate),
                region: form.region || null,
              })
              toast.success('Tax rate saved')
              refetch()
            } catch (err) {
              toast.error(err.message)
            }
          }}
        >
          {['name', 'country', 'region', 'rate'].map((k) => (
            <label key={k} className="text-sm">
              {k}
              <input
                className="input-field mt-1"
                value={form[k]}
                onChange={(e) => setForm((f) => ({ ...f, [k]: e.target.value }))}
              />
            </label>
          ))}
          <div className="sm:col-span-2">
            <button type="submit" className="btn-primary">
              Save rate
            </button>
          </div>
        </form>
      )}
    </>
  )
}

export function AdminBlog() {
  const qc = useQueryClient()
  const { data, isLoading } = useQuery({
    queryKey: ['admin-blog'],
    queryFn: () => blogService.list({ status: 'all', pageSize: 50 }),
  })
  const [draft, setDraft] = useState({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    status: 'draft',
    tags: '',
    seo_title: '',
    seo_description: '',
    featured_image: '/images/banners/offer-1.jpg',
  })

  const save = async (e) => {
    e.preventDefault()
    if (!isSupabaseConfigured) {
      toast.info('Connect Supabase to publish blog posts to the database.')
      return
    }
    try {
      await blogService.save({
        ...draft,
        tags: draft.tags
          ? draft.tags.split(',').map((t) => t.trim())
          : [],
        published_at: draft.status === 'published' ? new Date().toISOString() : null,
      })
      toast.success('Article saved')
      qc.invalidateQueries({ queryKey: ['admin-blog'] })
    } catch (err) {
      toast.error(err.message)
    }
  }

  return (
    <>
      <SEO title="Blog CMS" path="/admin/blog" />
      <h2 className="font-display text-3xl font-semibold">Blog CMS</h2>
      <form className="mt-6 grid max-w-2xl gap-3" onSubmit={save}>
        <input
          className="input-field"
          placeholder="Title"
          value={draft.title}
          onChange={(e) =>
            setDraft((d) => ({
              ...d,
              title: e.target.value,
              slug: e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
            }))
          }
        />
        <input className="input-field" placeholder="Slug" value={draft.slug} onChange={(e) => setDraft((d) => ({ ...d, slug: e.target.value }))} />
        <textarea className="input-field" placeholder="Excerpt" value={draft.excerpt} onChange={(e) => setDraft((d) => ({ ...d, excerpt: e.target.value }))} />
        <textarea className="input-field min-h-40" placeholder="Content" value={draft.content} onChange={(e) => setDraft((d) => ({ ...d, content: e.target.value }))} />
        <input className="input-field" placeholder="Tags (comma)" value={draft.tags} onChange={(e) => setDraft((d) => ({ ...d, tags: e.target.value }))} />
        <input className="input-field" placeholder="SEO title" value={draft.seo_title} onChange={(e) => setDraft((d) => ({ ...d, seo_title: e.target.value }))} />
        <input className="input-field" placeholder="SEO description" value={draft.seo_description} onChange={(e) => setDraft((d) => ({ ...d, seo_description: e.target.value }))} />
        <select className="input-field" value={draft.status} onChange={(e) => setDraft((d) => ({ ...d, status: e.target.value }))}>
          <option value="draft">Draft</option>
          <option value="published">Publish</option>
          <option value="scheduled">Schedule</option>
        </select>
        <button type="submit" className="btn-primary">
          Save article
        </button>
      </form>
      {isLoading ? (
        <Spinner />
      ) : (
        <AdminTablePage
          title="Articles"
          path="/admin/blog"
          columns={['Title', 'Status', 'Slug', '']}
          rows={(data?.data || []).map((p) => [
            p.title,
            p.status,
            p.slug,
            <button
              key="del"
              type="button"
              className="text-sm text-danger"
              onClick={async () => {
                if (!isSupabaseConfigured) return toast.info('Supabase required')
                await blogService.remove(p.id)
                toast.success('Deleted')
                qc.invalidateQueries({ queryKey: ['admin-blog'] })
              }}
            >
              Delete
            </button>,
          ])}
        />
      )}
    </>
  )
}

export function AdminMarketing() {
  const { data: subs = [], refetch } = useQuery({
    queryKey: ['subscribers'],
    queryFn: () => marketingService.listSubscribers(),
  })
  const { data: announcements = [] } = useQuery({
    queryKey: ['announcements'],
    queryFn: () => marketingService.listAnnouncements(),
  })

  return (
    <>
      <SEO title="Marketing" path="/admin/marketing" />
      <h2 className="font-display text-3xl font-semibold">Marketing</h2>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" className="btn-primary" onClick={() => marketingService.exportCsv(subs)}>
          Export subscribers
        </button>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => {
            refetch()
            toast.success('Refreshed')
          }}
        >
          Refresh
        </button>
      </div>
      <AdminTablePage
        title="Subscribers"
        path="/admin/marketing"
        columns={['Email', 'Status', 'Source']}
        rows={subs.map((s) => [s.email, s.status || 'active', s.source || '—'])}
      />
      <h3 className="mt-8 text-xl font-semibold">Homepage announcements</h3>
      <ul className="mt-3 space-y-2 text-sm">
        {announcements.map((a) => (
          <li key={a.id} className="rounded-lg border border-ink/10 p-3 dark:border-sand/10">
            <strong>{a.title}</strong> — {a.body}
          </li>
        ))}
      </ul>
      <p className="mt-6 text-sm text-steel">
        Coupon campaigns, popups, and abandoned-cart recovery use `marketingService` + tables in migration 003.
      </p>
    </>
  )
}

export function AdminEmails() {
  const { data: logs = [] } = useQuery({
    queryKey: ['email-logs'],
    queryFn: () => emailService.logList(),
  })
  return (
    <>
      <SEO title="Email logs" path="/admin/emails" />
      <h2 className="font-display text-3xl font-semibold">Email system</h2>
      <p className="mt-2 text-steel">Queued via `email_logs` — deliver with Edge Function / Resend / SMTP.</p>
      <AdminTablePage
        title=""
        path="/admin/emails"
        columns={['Template', 'To', 'Subject', 'Status', 'Date']}
        rows={logs.map((l) => [l.template, l.to_email, l.subject, l.status, formatDate(l.created_at)])}
      />
    </>
  )
}

export function AdminSystemHealth() {
  const diag = monitoringService.diagnostics()
  const audit = auditSeo({
    title: SITE.name,
    description: SITE.tagline,
    path: '/',
  })
  return (
    <>
      <SEO title="System" path="/admin/system" />
      <h2 className="font-display text-3xl font-semibold">System diagnostics</h2>
      <pre className="mt-6 overflow-auto rounded-xl border border-ink/10 bg-white p-4 text-sm dark:border-sand/10 dark:bg-ink-soft">
        {JSON.stringify({ diagnostics: diag, seoAudit: audit }, null, 2)}
      </pre>
      <p className="mt-4 text-sm text-steel">
        Packing inventory PDF tools available on order detail — use invoice / receipt / packing slip downloads.
      </p>
      <button
        type="button"
        className="btn-secondary mt-4"
        onClick={() =>
          pdfService.invoice({
            order_number: 'DEMO-001',
            status: 'pending',
            payment_method: 'cod',
            subtotal: 100,
            tax: 23,
            shipping: 0,
            grand_total: 123,
            order_items: [{ product_name: 'Demo', quantity: 1, line_total: 100 }],
          })
        }
      >
        Download sample invoice PDF
      </button>
    </>
  )
}
