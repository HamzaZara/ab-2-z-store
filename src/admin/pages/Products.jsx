import { useMemo, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import Papa from 'papaparse'
import { toast } from 'react-toastify'
import SEO from '../../components/ui/SEO'
import Spinner from '../../components/ui/Spinner'
import { formatPrice } from '../../utils/format'
import {
  productDb,
  storageService,
  isSupabaseConfigured,
} from '../../services/supabase'
import { products as seedProducts } from '../../data/products'

export default function AdminProducts() {
  const qc = useQueryClient()
  const fileRef = useRef(null)
  const [selected, setSelected] = useState([])
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({
    name: '',
    slug: '',
    sku: '',
    price: '',
    stock: '',
    description: '',
  })

  const { data = [], isLoading } = useQuery({
    queryKey: ['admin-products'],
    queryFn: async () => {
      if (!isSupabaseConfigured) return seedProducts
      return productDb.getAllActive()
    },
  })

  const createMut = useMutation({
    mutationFn: async ({ payload, files }) => {
      let urls = []
      if (files?.length) {
        const uploaded = await storageService.uploadMany('products', [...files], 'catalog/')
        urls = uploaded.map((u) => u.url)
      }
      return productDb.create(
        {
          ...payload,
          price: Number(payload.price),
          stock: Number(payload.stock || 0),
          is_active: true,
        },
        urls,
      )
    },
    onSuccess: () => {
      toast.success('Product created')
      qc.invalidateQueries({ queryKey: ['admin-products'] })
      setForm({ name: '', slug: '', sku: '', price: '', stock: '', description: '' })
    },
    onError: (e) => toast.error(e.message),
  })

  const updateMut = useMutation({
    mutationFn: ({ id, payload }) => productDb.update(id, payload),
    onSuccess: () => {
      toast.success('Product updated')
      qc.invalidateQueries({ queryKey: ['admin-products'] })
      setEditing(null)
    },
    onError: (e) => toast.error(e.message),
  })

  const deleteMut = useMutation({
    mutationFn: (id) => productDb.remove(id),
    onSuccess: () => {
      toast.success('Product deleted')
      qc.invalidateQueries({ queryKey: ['admin-products'] })
    },
    onError: (e) => toast.error(e.message),
  })

  const bulkDeleteMut = useMutation({
    mutationFn: (ids) => productDb.bulkDelete(ids),
    onSuccess: () => {
      toast.success('Bulk delete complete')
      setSelected([])
      qc.invalidateQueries({ queryKey: ['admin-products'] })
    },
  })

  const exportCsv = () => {
    const csv = Papa.unparse(
      data.map((p) => ({
        sku: p.sku,
        name: p.name,
        slug: p.slug,
        price: p.price,
        stock: p.stock,
        category: p.category,
        brand: p.brand,
      })),
    )
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'ab2z-products.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  const importCsv = (file) => {
    Papa.parse(file, {
      header: true,
      complete: async (result) => {
        if (!isSupabaseConfigured) {
          toast.error('Connect Supabase to import products')
          return
        }
        let ok = 0
        for (const row of result.data) {
          if (!row.sku || !row.name) continue
          try {
            await productDb.create({
              name: row.name,
              slug: row.slug || row.name.toLowerCase().replace(/\s+/g, '-'),
              sku: row.sku,
              price: Number(row.price || 0),
              stock: Number(row.stock || 0),
              description: row.description || '',
              is_active: true,
            })
            ok++
          } catch {
            /* skip bad rows */
          }
        }
        toast.success(`Imported ${ok} products`)
        qc.invalidateQueries({ queryKey: ['admin-products'] })
      },
    })
  }

  const toggle = (id) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))

  const rows = useMemo(() => data, [data])

  return (
    <>
      <SEO title="Admin Products" path="/admin/products" />
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-3xl font-semibold">Products</h2>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-secondary" onClick={exportCsv}>
            Export CSV
          </button>
          <button type="button" className="btn-secondary" onClick={() => fileRef.current?.click()}>
            Import CSV
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".csv"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && importCsv(e.target.files[0])}
          />
          {selected.length > 0 && (
            <button
              type="button"
              className="btn-ghost text-danger"
              onClick={() => bulkDeleteMut.mutate(selected)}
              disabled={!isSupabaseConfigured}
            >
              Bulk delete ({selected.length})
            </button>
          )}
        </div>
      </div>

      {!isSupabaseConfigured && (
        <p className="mb-4 rounded-md bg-copper/10 px-3 py-2 text-sm text-copper">
          Showing seed catalog. Configure Supabase to enable create/update/delete and image uploads.
        </p>
      )}

      <form
        className="mb-8 grid gap-3 rounded-xl border border-ink/10 bg-white p-4 dark:border-sand/10 dark:bg-ink-soft md:grid-cols-3"
        onSubmit={(e) => {
          e.preventDefault()
          if (!isSupabaseConfigured) return toast.error('Configure Supabase first')
          const files = e.target.images?.files
          createMut.mutate({
            payload: {
              name: form.name,
              slug: form.slug || form.name.toLowerCase().replace(/\s+/g, '-'),
              sku: form.sku,
              price: form.price,
              stock: form.stock,
              description: form.description,
            },
            files,
          })
        }}
      >
        <input
          className="input-field"
          placeholder="Name"
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          required
        />
        <input
          className="input-field"
          placeholder="SKU"
          value={form.sku}
          onChange={(e) => setForm((f) => ({ ...f, sku: e.target.value }))}
          required
        />
        <input
          className="input-field"
          placeholder="Slug"
          value={form.slug}
          onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
        />
        <input
          className="input-field"
          placeholder="Price"
          type="number"
          step="0.01"
          value={form.price}
          onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
          required
        />
        <input
          className="input-field"
          placeholder="Stock"
          type="number"
          value={form.stock}
          onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))}
        />
        <input name="images" type="file" accept="image/*" multiple className="input-field" />
        <textarea
          className="input-field md:col-span-3"
          placeholder="Description"
          value={form.description}
          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
        />
        <button type="submit" className="btn-primary md:col-span-3" disabled={createMut.isPending}>
          Create product
        </button>
      </form>

      {isLoading ? (
        <Spinner />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-ink/10 bg-white dark:border-sand/10 dark:bg-ink-soft">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-ink/10 bg-mist/50 dark:bg-ink">
              <tr>
                <th className="px-3 py-2"> </th>
                <th className="px-3 py-2">Product</th>
                <th className="px-3 py-2">SKU</th>
                <th className="px-3 py-2">Price</th>
                <th className="px-3 py-2">Stock</th>
                <th className="px-3 py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id} className="border-b border-ink/5">
                  <td className="px-3 py-2">
                    <input type="checkbox" checked={selected.includes(p.id)} onChange={() => toggle(p.id)} />
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <img src={p.images?.[0]} alt="" className="h-10 w-10 rounded object-cover" />
                      <span className="font-medium">{p.name}</span>
                    </div>
                  </td>
                  <td className="px-3 py-2">{p.sku}</td>
                  <td className="px-3 py-2">{formatPrice(p.price)}</td>
                  <td className="px-3 py-2">
                    <span className={p.stock <= 5 ? 'font-semibold text-danger' : ''}>{p.stock}</span>
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        className="text-copper"
                        onClick={() => {
                          setEditing(p.id)
                          setForm({
                            name: p.name,
                            slug: p.slug,
                            sku: p.sku,
                            price: String(p.price),
                            stock: String(p.stock),
                            description: p.description || '',
                          })
                        }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="text-copper"
                        disabled={!isSupabaseConfigured}
                        onClick={() =>
                          productDb.duplicate(p.id).then(() => {
                            toast.success('Duplicated')
                            qc.invalidateQueries({ queryKey: ['admin-products'] })
                          })
                        }
                      >
                        Duplicate
                      </button>
                      <button
                        type="button"
                        className="text-danger"
                        disabled={!isSupabaseConfigured}
                        onClick={() => deleteMut.mutate(p.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4">
          <form
            className="w-full max-w-lg space-y-3 rounded-xl bg-white p-6 dark:bg-ink-soft"
            onSubmit={(e) => {
              e.preventDefault()
              updateMut.mutate({
                id: editing,
                payload: {
                  name: form.name,
                  slug: form.slug,
                  sku: form.sku,
                  price: Number(form.price),
                  stock: Number(form.stock),
                  description: form.description,
                },
              })
            }}
          >
            <h3 className="font-semibold">Edit product</h3>
            <input className="input-field" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            <input className="input-field" value={form.sku} onChange={(e) => setForm((f) => ({ ...f, sku: e.target.value }))} />
            <input className="input-field" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} />
            <input className="input-field" value={form.stock} onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))} />
            <div className="flex gap-2">
              <button type="submit" className="btn-primary">
                Save
              </button>
              <button type="button" className="btn-secondary" onClick={() => setEditing(null)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  )
}
