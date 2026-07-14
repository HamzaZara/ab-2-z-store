import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useSelector } from 'react-redux'
import { toast } from 'react-toastify'
import { categories } from '../../data/categories'
import { products, reviews, brands } from '../../data/products'
import { SITE } from '../../constants'
import AdminTablePage from './AdminTablePage'
import SEO from '../../components/ui/SEO'
import Spinner from '../../components/ui/Spinner'
import { formatPrice } from '../../utils/format'
import {
  isSupabaseConfigured,
  customerDb,
  couponDb,
  productDb,
  supportDb,
  notificationDb,
  chatDb,
} from '../../services/supabase'

export function AdminCategories() {
  return (
    <AdminTablePage
      title="Categories"
      path="/admin/categories"
      columns={['Name', 'Slug', 'Subcategories', 'SEO Title']}
      actions={
        <button type="button" className="btn-primary" onClick={() => toast.info('Category editor (demo)')}>
          Add category
        </button>
      }
      rows={categories.map((c) => [c.name, c.slug, c.subcategories?.length || 0, c.seo?.title || '—'])}
    />
  )
}

export function AdminSubcategories() {
  const rows = categories.flatMap((c) =>
    (c.subcategories || []).map((s) => [c.name, s.name, s.slug, s.children?.length || 0]),
  )
  return (
    <AdminTablePage
      title="Sub Categories"
      path="/admin/categories"
      columns={['Parent', 'Name', 'Slug', 'Children']}
      rows={rows}
    />
  )
}

export function AdminOrders() {
  return <AdminOrdersLive />
}

function AdminOrdersLive() {
  const [rows, setRows] = useState([])
  useEffect(() => {
    import('../../services/supabase').then(async ({ orderDb, isSupabaseConfigured }) => {
      const { pdfService } = await import('../../services/pdf/pdfService')
      if (!isSupabaseConfigured) {
        setRows([
          ['—', 'Connect Supabase', '—', '—', '', ''],
        ])
        return
      }
      const { data } = await orderDb.listAll()
      setRows(
        data.map((o) => [
          o.order_number,
          o.profiles?.full_name || o.guest_email || '—',
          <select
            key="st"
            className="input-field !py-1"
            defaultValue={o.status}
            onChange={async (e) => {
              await orderDb.updateStatus(o.id, e.target.value)
              toast.success('Status updated')
            }}
          >
            {['pending','confirmed','processing','packed','shipped','delivered','cancelled','refunded','returned'].map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>,
          formatPrice(o.grand_total),
          `${(o.order_items || []).length} items`,
          <span key="pdf" className="flex gap-1">
            <button type="button" className="text-xs text-copper" onClick={() => pdfService.invoice(o)}>Invoice</button>
            <button type="button" className="text-xs text-copper" onClick={() => pdfService.packingSlip(o)}>Slip</button>
          </span>,
        ]),
      )
    })
  }, [])
  return (
    <AdminTablePage
      title="Orders"
      path="/admin/orders"
      columns={['Order', 'Customer', 'Status', 'Total', 'Items', 'PDF']}
      rows={rows}
    />
  )
}

export function AdminCustomers() {
  const { data = [], isLoading } = useQuery({
    queryKey: ['admin-customers'],
    queryFn: async () => {
      if (!isSupabaseConfigured) return []
      return customerDb.list()
    },
  })

  if (isLoading) return <Spinner className="mt-12" />

  return (
    <AdminTablePage
      title="Customers"
      path="/admin/customers"
      columns={['Name', 'Email', 'Role', 'Orders']}
      rows={data.map((c) => [
        c.full_name || c.profiles?.full_name || '—',
        c.email || c.profiles?.email || '—',
        c.profiles?.role || 'customer',
        c.total_orders ?? 0,
      ])}
    />
  )
}

export function AdminReviews() {
  return (
    <AdminTablePage
      title="Reviews"
      path="/admin/reviews"
      columns={['Product', 'User', 'Rating', 'Comment', 'Reply']}
      rows={reviews.map((r) => [
        r.productId,
        r.user,
        `${r.rating}★`,
        r.comment,
        r.adminReply || (
          <button
            key={`reply-${r.id || r.productId}`}
            type="button"
            className="text-copper"
            onClick={() => toast.success('Reply saved (demo)')}
          >
            Reply
          </button>
        ),
      ])}
    />
  )
}

export function AdminCoupons() {
  const qc = useQueryClient()
  const [form, setForm] = useState({
    code: '',
    type: 'percent',
    value: '',
    minOrder: '0',
    label: '',
  })

  const { data = [], isLoading } = useQuery({
    queryKey: ['admin-coupons'],
    queryFn: () => couponDb.list(),
  })

  const createMut = useMutation({
    mutationFn: () => couponDb.create(form),
    onSuccess: () => {
      toast.success('Coupon created')
      setForm({ code: '', type: 'percent', value: '', minOrder: '0', label: '' })
      qc.invalidateQueries({ queryKey: ['admin-coupons'] })
    },
    onError: (e) => toast.error(e.message),
  })

  if (isLoading) return <Spinner className="mt-12" />

  return (
    <>
      <AdminTablePage
        title="Coupons & gift cards"
        path="/admin/coupons"
        columns={['Code', 'Type', 'Value', 'Min order', 'Label', 'Active']}
        rows={data.map((c) => [
          c.code,
          c.type,
          c.value,
          c.minOrder,
          c.label || '—',
          c.isActive === false ? 'No' : 'Yes',
        ])}
      />
      {isSupabaseConfigured && (
        <form
          className="mx-auto mt-6 max-w-xl space-y-3 rounded-xl border border-ink/10 p-4 dark:border-sand/10"
          onSubmit={(e) => {
            e.preventDefault()
            if (!form.code || !form.value) {
              toast.error('Code and value required')
              return
            }
            createMut.mutate()
          }}
        >
          <h3 className="font-semibold">Create coupon / gift card</h3>
          <input
            className="input-field"
            placeholder="Code"
            value={form.code}
            onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))}
          />
          <select
            className="input-field"
            value={form.type}
            onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
          >
            <option value="percent">Percent</option>
            <option value="fixed">Fixed</option>
            <option value="shipping">Free shipping</option>
            <option value="giftcard">Gift card</option>
          </select>
          <input
            className="input-field"
            placeholder="Value"
            value={form.value}
            onChange={(e) => setForm((f) => ({ ...f, value: e.target.value }))}
          />
          <input
            className="input-field"
            placeholder="Min order"
            value={form.minOrder}
            onChange={(e) => setForm((f) => ({ ...f, minOrder: e.target.value }))}
          />
          <input
            className="input-field"
            placeholder="Label"
            value={form.label}
            onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
          />
          <button type="submit" className="btn-primary" disabled={createMut.isPending}>
            Create
          </button>
        </form>
      )}
    </>
  )
}

export function AdminInventory() {
  const qc = useQueryClient()
  const { data = [], isLoading } = useQuery({
    queryKey: ['admin-inventory'],
    queryFn: async () => {
      if (!isSupabaseConfigured) return products
      return productDb.getAllActive()
    },
  })

  const restockMut = useMutation({
    mutationFn: ({ id, amount }) => productDb.adjustStock(id, amount, 'admin-restock'),
    onSuccess: () => {
      toast.success('Stock updated')
      qc.invalidateQueries({ queryKey: ['admin-inventory'] })
    },
    onError: (e) => toast.error(e.message),
  })

  if (isLoading) return <Spinner className="mt-12" />

  return (
    <AdminTablePage
      title="Inventory"
      path="/admin/inventory"
      columns={['SKU', 'Product', 'Stock', 'Status', 'Action']}
      rows={data.map((p) => {
        const stock = p.stock ?? 0
        return [
          p.sku,
          p.name,
          stock,
          stock === 0 ? 'Out of stock' : stock <= 10 ? 'Low stock' : 'In stock',
          isSupabaseConfigured ? (
            <button
              key={`r-${p.id}`}
              type="button"
              className="text-copper"
              onClick={() => {
                const n = window.prompt('Add units', '10')
                const amount = Number(n)
                if (!amount || Number.isNaN(amount)) return
                restockMut.mutate({ id: p.id, amount })
              }}
            >
              Restock
            </button>
          ) : (
            '—'
          ),
        ]
      })}
    />
  )
}

export function AdminMedia() {
  const images = products.flatMap((p) => p.images).slice(0, 24)
  return (
    <>
      <SEO title="Media Library" path="/admin/media" />
      <h2 className="font-display text-3xl font-semibold">Media Library</h2>
      <div className="mt-6 grid grid-cols-3 gap-3 md:grid-cols-6">
        {images.map((src) => (
          <img key={src} src={src} alt="" className="aspect-square rounded-lg object-cover" />
        ))}
      </div>
    </>
  )
}

export function AdminBanners() {
  return (
    <>
      <SEO title="Banners" path="/admin/banners" />
      <h2 className="font-display text-3xl font-semibold">Banners</h2>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {['hero-1', 'hero-2', 'hero-3'].map((b) => (
          <div key={b} className="overflow-hidden rounded-xl border border-ink/10 dark:border-sand/10">
            <img src={`/images/banners/${b}.svg`} alt={b} className="aspect-video w-full object-cover" />
            <div className="flex justify-between p-3 text-sm">
              <span>{b}</span>
              <button type="button" className="text-copper" onClick={() => toast.info('Replace banner')}>
                Edit
              </button>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

export function AdminNotifications() {
  const [title, setTitle] = useState('AB-2-Z update')
  const [message, setMessage] = useState('')
  const broadcastMut = useMutation({
    mutationFn: () => notificationDb.broadcast({ title, message, type: 'system' }),
    onSuccess: () => toast.success('Notification broadcast to all users'),
    onError: (e) => toast.error(e.message),
  })

  return (
    <>
      <SEO title="Admin Notifications" path="/admin/notifications" />
      <h2 className="font-display text-3xl font-semibold">Notifications</h2>
      <p className="mt-2 text-steel">Broadcast order updates, offers, and announcements.</p>
      <form
        className="mt-6 max-w-lg space-y-3"
        onSubmit={(e) => {
          e.preventDefault()
          if (!isSupabaseConfigured) {
            toast.error('Supabase required for broadcasts')
            return
          }
          if (!message.trim()) {
            toast.error('Message required')
            return
          }
          broadcastMut.mutate()
        }}
      >
        <input className="input-field" value={title} onChange={(e) => setTitle(e.target.value)} />
        <textarea
          className="input-field min-h-28"
          placeholder="Message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
        <button type="submit" className="btn-primary" disabled={broadcastMut.isPending}>
          Send broadcast
        </button>
      </form>
    </>
  )
}

export function AdminNewsletter() {
  return <AdminNewsletterLive />
}

function AdminNewsletterLive() {
  const [rows, setRows] = useState([])
  useEffect(() => {
    import('../../services/marketing/marketingService').then(async ({ marketingService }) => {
      const subs = await marketingService.listSubscribers()
      setRows(subs.map((s) => [s.email, s.status || 'active', s.source || '—']))
    })
  }, [])
  return (
    <>
      <SEO title="Newsletter" path="/admin/newsletter" />
      <h2 className="font-display text-3xl font-semibold">Newsletter</h2>
      <p className="mt-2 text-steel">Subscribers sync with Supabase when configured.</p>
      <div className="mt-4">
        <button
          type="button"
          className="btn-secondary"
          onClick={async () => {
            const { marketingService } = await import('../../services/marketing/marketingService')
            const subs = await marketingService.listSubscribers()
            marketingService.exportCsv(subs)
          }}
        >
          Export CSV
        </button>
      </div>
      <AdminTablePage title="" path="/admin/newsletter" columns={['Email', 'Status', 'Source']} rows={rows} />
    </>
  )
}

export function AdminChat() {
  const qc = useQueryClient()
  const user = useSelector((s) => s.auth.user)
  const [activeId, setActiveId] = useState(null)
  const [reply, setReply] = useState('')

  const { data: conversations = [], refetch } = useQuery({
    queryKey: ['admin-chat-conversations'],
    queryFn: () => chatDb.listConversations(),
    refetchInterval: 15000,
  })

  const { data: messages = [] } = useQuery({
    queryKey: ['admin-chat-messages', activeId],
    enabled: Boolean(activeId),
    queryFn: () => chatDb.listMessages(activeId),
  })

  const sendMut = useMutation({
    mutationFn: () =>
      chatDb.send({
        conversationId: activeId,
        senderId: user?.id,
        body: reply.trim(),
        isAdmin: true,
      }),
    onSuccess: () => {
      setReply('')
      qc.invalidateQueries({ queryKey: ['admin-chat-messages', activeId] })
      refetch()
    },
    onError: (e) => toast.error(e.message),
  })

  return (
    <>
      <SEO title="Admin Chat" path="/admin/chat" />
      <h2 className="font-display text-3xl font-semibold">Live Chat</h2>
      {!isSupabaseConfigured ? (
        <p className="mt-4 text-sm text-steel">Connect Supabase to manage live chat.</p>
      ) : (
        <div className="mt-6 grid gap-4 lg:grid-cols-[280px_1fr]">
          <div className="rounded-xl border border-ink/10 bg-white p-3 dark:border-sand/10 dark:bg-ink-soft">
            <p className="font-semibold">Conversations</p>
            <div className="mt-3 max-h-[420px] space-y-2 overflow-y-auto">
              {conversations.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveId(c.id)}
                  className={`w-full rounded-lg p-3 text-left text-sm ${
                    activeId === c.id ? 'bg-copper/15' : 'bg-mist dark:bg-ink'
                  }`}
                >
                  <p className="truncate font-medium">{c.id}</p>
                  <p className="truncate text-xs text-steel">{c.lastMessage}</p>
                </button>
              ))}
              {!conversations.length && <p className="text-xs text-steel">No conversations yet.</p>}
            </div>
          </div>
          <div className="rounded-xl border border-ink/10 bg-white p-4 dark:border-sand/10 dark:bg-ink-soft">
            {!activeId ? (
              <p className="text-sm text-steel">Select a conversation to reply.</p>
            ) : (
              <>
                <div className="mb-3 max-h-[340px] space-y-2 overflow-y-auto">
                  {messages.map((m) => (
                    <div
                      key={m.id}
                      className={`max-w-[70%] rounded-2xl px-3 py-2 text-sm ${
                        m.is_admin ? 'ml-auto bg-copper text-white' : 'bg-mist dark:bg-ink'
                      }`}
                    >
                      {m.body}
                    </div>
                  ))}
                </div>
                <form
                  className="flex gap-2"
                  onSubmit={(e) => {
                    e.preventDefault()
                    if (!reply.trim()) return
                    sendMut.mutate()
                  }}
                >
                  <input
                    className="input-field flex-1"
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    placeholder="Reply as admin…"
                  />
                  <button type="submit" className="btn-primary" disabled={sendMut.isPending}>
                    Send
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </>
  )
}

export function AdminSEO() {
  return (
    <>
      <SEO title="SEO Settings" path="/admin/seo" />
      <h2 className="font-display text-3xl font-semibold">SEO</h2>
      <form
        className="mt-6 max-w-xl space-y-3"
        onSubmit={(e) => {
          e.preventDefault()
          toast.success('SEO settings saved (local demo)')
        }}
      >
        <input className="input-field" defaultValue={SITE.name} placeholder="Default title" />
        <textarea className="input-field min-h-28" defaultValue={SITE.tagline} placeholder="Meta description" />
        <input className="input-field" defaultValue={SITE.domain} placeholder="Canonical base URL" />
        <button className="btn-primary" type="submit">
          Save
        </button>
      </form>
    </>
  )
}

export function AdminSettings() {
  return (
    <>
      <SEO title="Site Settings" path="/admin/settings" />
      <h2 className="font-display text-3xl font-semibold">Site Settings</h2>
      <form
        className="mt-6 grid max-w-2xl gap-3 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault()
          toast.success('Settings saved')
        }}
      >
        {[
          ['Business Name', SITE.name],
          ['Email', SITE.email],
          ['Phone', SITE.phone],
          ['Currency', SITE.currency],
          ['Tax rate', String(SITE.taxRate)],
          ['Flat shipping', String(SITE.flatShipping)],
          ['Timezone', SITE.timezone],
          ['Domain', SITE.domain],
        ].map(([label, value]) => (
          <label key={label} className="block text-sm">
            {label}
            <input className="input-field mt-1" defaultValue={value} />
          </label>
        ))}
        <label className="block text-sm sm:col-span-2">
          Footer text
          <textarea className="input-field mt-1" defaultValue={`${SITE.name} — ${SITE.tagline}`} />
        </label>
        <div className="sm:col-span-2">
          <button className="btn-primary" type="submit">
            Save settings
          </button>
        </div>
      </form>
    </>
  )
}

export function AdminAnalytics() {
  return <AdminAnalyticsLive />
}

function AdminAnalyticsLive() {
  const [from, setFrom] = useState(() => new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10))
  const [to, setTo] = useState(() => new Date().toISOString().slice(0, 10))
  const [stats, setStats] = useState(null)

  useEffect(() => {
    import('../../services/supabase').then(async ({ analyticsDb }) => {
      const dash = await analyticsDb.dashboard({ from, to })
      setStats(dash)
    })
  }, [from, to])

  return (
    <>
      <SEO title="Analytics" path="/admin/analytics" />
      <h2 className="font-display text-3xl font-semibold">Analytics</h2>
      <div className="mt-4 flex flex-wrap gap-3">
        <label className="text-sm">
          From
          <input type="date" className="input-field mt-1" value={from} onChange={(e) => setFrom(e.target.value)} />
        </label>
        <label className="text-sm">
          To
          <input type="date" className="input-field mt-1" value={to} onChange={(e) => setTo(e.target.value)} />
        </label>
      </div>
      <div className="mt-8 grid gap-4 md:grid-cols-3 lg:grid-cols-4">
        {[
          ['Revenue', formatPrice(stats?.revenue || 0)],
          ['Orders', stats?.orders ?? '—'],
          ['Customers', stats?.customers ?? '—'],
          ['Products', stats?.products ?? '—'],
          ['Low stock', stats?.lowStock ?? '—'],
          ['Conversion', stats?.conversionLabel || '—'],
          ['Top category', stats?.topCategory || '—'],
          ['Source', stats?.source || '—'],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl border border-ink/10 bg-white p-6 dark:border-sand/10 dark:bg-ink-soft">
            <p className="text-sm text-steel">{label}</p>
            <p className="mt-2 text-xl font-semibold">{value}</p>
          </div>
        ))}
      </div>
      <h3 className="mt-10 text-lg font-semibold">Top products</h3>
      <ul className="mt-3 space-y-2 text-sm">
        {(stats?.topProducts || []).map((p) => (
          <li key={p.id || p.name} className="flex justify-between border-b border-ink/5 py-2 dark:border-sand/10">
            <span>{p.name}</span>
            <span className="text-steel">{p.views != null ? `${p.views} views` : formatPrice(p.price)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-sm text-steel">Funnel: views → cart → checkout → paid (extend via analytics events table).</p>
    </>
  )
}

export function AdminRoles() {
  return (
    <AdminTablePage
      title="Roles & Permissions"
      path="/admin/roles"
      columns={['Role', 'Permissions']}
      rows={[
        ['admin', 'Full access'],
        ['manager', 'Products, Orders, Inventory'],
        ['support', 'Chat, Tickets, Reviews'],
        ['customer', 'Storefront account'],
      ]}
    />
  )
}

export function AdminBrands() {
  return (
    <AdminTablePage
      title="Brands"
      path="/admin/products"
      columns={['Brand', 'Slug']}
      rows={brands.map((b) => [b.name, b.slug])}
    />
  )
}

export function AdminUsers() {
  return (
    <AdminTablePage
      title="Users / Admins"
      path="/admin/roles"
      columns={['Name', 'Email', 'Role']}
      rows={[
        ['Store Admin', 'admin@ab-2-z.store', 'admin'],
        ['Demo Customer', 'customer@example.com', 'customer'],
      ]}
    />
  )
}

export function AdminFooterEditor() {
  return (
    <>
      <SEO title="Footer editor" path="/admin/footer" />
      <h2 className="font-display text-3xl font-semibold">Footer editor</h2>
      <form
        className="mt-6 max-w-2xl space-y-3"
        onSubmit={(e) => {
          e.preventDefault()
          toast.success('Footer content saved (demo)')
        }}
      >
        <textarea className="input-field min-h-28" defaultValue={`${SITE.name} — ${SITE.tagline}`} />
        <input className="input-field" defaultValue={SITE.email} />
        <input className="input-field" defaultValue={SITE.phone} />
        <input className="input-field" defaultValue={SITE.businessHours.weekdays} />
        <button className="btn-primary" type="submit">
          Save footer
        </button>
      </form>
    </>
  )
}

export function AdminHomepageEditor() {
  return (
    <>
      <SEO title="Homepage editor" path="/admin/homepage" />
      <h2 className="font-display text-3xl font-semibold">Homepage editor</h2>
      <p className="mt-2 text-steel">Toggle storefront sections (demo persistence).</p>
      <div className="mt-6 max-w-md space-y-3">
        {['Hero slider', 'Promo banners', 'Shop by room', 'Flash sale', 'Newsletter', 'Instagram'].map((s) => (
          <label key={s} className="flex items-center gap-2 text-sm">
            <input type="checkbox" defaultChecked /> {s}
          </label>
        ))}
        <button type="button" className="btn-primary" onClick={() => toast.success('Homepage layout saved')}>
          Save layout
        </button>
      </div>
    </>
  )
}

export function AdminTickets() {
  const qc = useQueryClient()
  const { data = [], isLoading, refetch } = useQuery({
    queryKey: ['admin-tickets'],
    queryFn: async () => {
      if (!isSupabaseConfigured) return []
      return supportDb.listAll()
    },
  })

  const statusMut = useMutation({
    mutationFn: ({ id, status }) => supportDb.updateStatus(id, status),
    onSuccess: () => {
      toast.success('Ticket updated')
      qc.invalidateQueries({ queryKey: ['admin-tickets'] })
    },
    onError: (e) => toast.error(e.message),
  })

  if (isLoading) return <Spinner className="mt-12" />

  return (
    <AdminTablePage
      title="Support tickets"
      path="/admin/tickets"
      columns={['ID', 'Subject', 'Status', 'Customer', 'Action']}
      rows={data.map((t) => [
        t.ticket_number,
        t.subject,
        t.status,
        t.profiles?.full_name || t.profiles?.email || '—',
        isSupabaseConfigured ? (
          <select
            key={t.id}
            className="input-field !w-auto !py-1 text-xs"
            value={t.status}
            onChange={(e) => statusMut.mutate({ id: t.id, status: e.target.value })}
          >
            <option value="open">open</option>
            <option value="pending">pending</option>
            <option value="closed">closed</option>
          </select>
        ) : (
          '—'
        ),
      ])}
      actions={
        <button type="button" className="btn-primary" onClick={() => refetch()}>
          Refresh
        </button>
      }
    />
  )
}
