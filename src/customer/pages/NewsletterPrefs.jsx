import { useState } from 'react'
import { useSelector } from 'react-redux'
import { toast } from 'react-toastify'
import SEO from '../../components/ui/SEO'
import { useAuth } from '../../contexts/AuthProvider'
import { isSupabaseConfigured } from '../../services/supabase'

export default function NewsletterPrefs() {
  const user = useSelector((s) => s.auth.user)
  const { updateProfile } = useAuth()
  const [prefs, setPrefs] = useState({
    deals: true,
    launches: true,
    tips: false,
    optIn: user?.newsletterOptIn !== false,
  })

  return (
    <>
      <SEO title="Newsletter preferences" path="/account/newsletter" />
      <h1 className="section-title">Newsletter preferences</h1>
      <div className="mt-6 max-w-md space-y-3">
        <label className="flex items-center gap-3 text-sm font-medium">
          <input
            type="checkbox"
            checked={prefs.optIn}
            onChange={(e) => setPrefs((p) => ({ ...p, optIn: e.target.checked }))}
          />
          Subscribe to AB-2-Z emails
        </label>
        {[
          ['deals', 'Deals & flash sales'],
          ['launches', 'New product launches'],
          ['tips', 'Kitchen tips & guides'],
        ].map(([key, label]) => (
          <label key={key} className="flex items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={prefs[key]}
              disabled={!prefs.optIn}
              onChange={(e) => setPrefs((p) => ({ ...p, [key]: e.target.checked }))}
            />
            {label}
          </label>
        ))}
        <button
          type="button"
          className="btn-primary"
          onClick={async () => {
            if (!isSupabaseConfigured) {
              toast.error('Connect Supabase to save preferences')
              return
            }
            try {
              await updateProfile({ newsletterOptIn: prefs.optIn })
            } catch (e) {
              toast.error(e.message || 'Could not save')
            }
          }}
        >
          Save preferences
        </button>
      </div>
    </>
  )
}
