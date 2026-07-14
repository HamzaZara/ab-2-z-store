import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useSelector } from 'react-redux'
import { toast } from 'react-toastify'
import SEO from '../../components/ui/SEO'
import Spinner from '../../components/ui/Spinner'
import { addressDb, isSupabaseConfigured } from '../../services/supabase'

const emptyForm = {
  label: 'Home',
  full_name: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  county: '',
  eircode: '',
  country: 'Ireland',
  is_default: false,
}

export default function Addresses() {
  const user = useSelector((s) => s.auth.user)
  const qc = useQueryClient()
  const [form, setForm] = useState(emptyForm)
  const [showForm, setShowForm] = useState(false)

  const { data: addresses = [], isLoading } = useQuery({
    queryKey: ['addresses', user?.id],
    enabled: Boolean(user?.id) && isSupabaseConfigured,
    queryFn: () => addressDb.list(user.id),
  })

  const createMut = useMutation({
    mutationFn: () => addressDb.create(user.id, form),
    onSuccess: () => {
      toast.success('Address saved')
      setForm(emptyForm)
      setShowForm(false)
      qc.invalidateQueries({ queryKey: ['addresses', user.id] })
    },
    onError: (e) => toast.error(e.message),
  })

  const removeMut = useMutation({
    mutationFn: (id) => addressDb.remove(id),
    onSuccess: () => {
      toast.info('Address removed')
      qc.invalidateQueries({ queryKey: ['addresses', user.id] })
    },
    onError: (e) => toast.error(e.message),
  })

  const defaultMut = useMutation({
    mutationFn: (id) => addressDb.setDefault(user.id, id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['addresses', user.id] }),
    onError: (e) => toast.error(e.message),
  })

  if (!isSupabaseConfigured) {
    return (
      <>
        <SEO title="Addresses" path="/account/addresses" />
        <h1 className="section-title">Addresses</h1>
        <p className="mt-4 text-sm text-steel">Connect Supabase to manage saved addresses.</p>
      </>
    )
  }

  return (
    <>
      <SEO title="Addresses" path="/account/addresses" />
      <h1 className="section-title">Addresses</h1>
      {isLoading ? (
        <Spinner className="mt-8" />
      ) : (
        <div className="mt-6 space-y-4">
          {addresses.map((a) => (
            <div key={a.id} className="card-interactive p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">
                    {a.label || 'Address'}
                    {a.is_default ? (
                      <span className="ml-2 text-xs font-normal text-copper">Default</span>
                    ) : null}
                  </p>
                  <p className="text-sm text-steel">
                    {[a.full_name, a.line1, a.line2, a.city, a.eircode, a.country]
                      .filter(Boolean)
                      .join(', ')}
                  </p>
                </div>
                <div className="flex flex-col gap-1 text-right">
                  {!a.is_default && (
                    <button
                      type="button"
                      className="btn-ghost text-xs text-copper"
                      onClick={() => defaultMut.mutate(a.id)}
                    >
                      Set default
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn-ghost text-xs text-danger"
                    onClick={() => removeMut.mutate(a.id)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
          {!addresses.length && <p className="text-sm text-steel">No saved addresses yet.</p>}

          {!showForm ? (
            <button type="button" className="btn-primary" onClick={() => setShowForm(true)}>
              Add address
            </button>
          ) : (
            <form
              className="max-w-lg space-y-3 rounded-xl border border-ink/10 p-4 dark:border-sand/10"
              onSubmit={(e) => {
                e.preventDefault()
                if (!form.line1 || !form.city) {
                  toast.error('Line 1 and city are required')
                  return
                }
                createMut.mutate()
              }}
            >
              <input
                className="input-field"
                placeholder="Label (Home, Work)"
                value={form.label}
                onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
              />
              <input
                className="input-field"
                placeholder="Full name"
                value={form.full_name}
                onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))}
              />
              <input
                className="input-field"
                placeholder="Phone"
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              />
              <input
                className="input-field"
                placeholder="Address line 1"
                required
                value={form.line1}
                onChange={(e) => setForm((f) => ({ ...f, line1: e.target.value }))}
              />
              <input
                className="input-field"
                placeholder="Address line 2"
                value={form.line2}
                onChange={(e) => setForm((f) => ({ ...f, line2: e.target.value }))}
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  className="input-field"
                  placeholder="City"
                  required
                  value={form.city}
                  onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                />
                <input
                  className="input-field"
                  placeholder="Eircode"
                  value={form.eircode}
                  onChange={(e) => setForm((f) => ({ ...f, eircode: e.target.value }))}
                />
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.is_default}
                  onChange={(e) => setForm((f) => ({ ...f, is_default: e.target.checked }))}
                />
                Default shipping address
              </label>
              <div className="flex gap-2">
                <button type="submit" className="btn-primary" disabled={createMut.isPending}>
                  Save
                </button>
                <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </>
  )
}
