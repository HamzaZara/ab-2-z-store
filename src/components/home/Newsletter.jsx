import { useState } from 'react'
import { toast } from 'react-toastify'
import { marketingService } from '../../services/marketing/marketingService'

export default function Newsletter() {
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)

  const onSubmit = async (e) => {
    e.preventDefault()
    if (!email.includes('@')) return toast.error('Please enter a valid email')
    setBusy(true)
    try {
      await marketingService.subscribe(email, 'homepage')
      toast.success('Welcome to the AB-2-Z list')
      setEmail('')
    } catch (err) {
      toast.error(err.message || 'Subscribe failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="container-store py-16">
      <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-ink via-ink-soft to-copper px-6 py-12 text-sand sm:px-12">
        <div className="max-w-xl">
          <h2 className="font-display text-3xl font-semibold sm:text-4xl">Stay in the loop</h2>
          <p className="mt-3 text-sand/80">
            New products, kitchen tips, and exclusive offers — straight to your inbox.
          </p>
          <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-3 sm:flex-row">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              className="input-field flex-1 !border-sand/20 !bg-sand/10 !text-sand"
            />
            <button type="submit" className="btn-primary !bg-sand !text-ink hover:!bg-white" disabled={busy}>
              {busy ? '…' : 'Subscribe'}
            </button>
          </form>
        </div>
      </div>
    </section>
  )
}
