import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { marketingService } from '../../services/marketing/marketingService'

const DISMISS_KEY = 'ab2z_popup_dismissed'

export default function PopupManager() {
  const [popup, setPopup] = useState(null)

  useEffect(() => {
    if (sessionStorage.getItem(DISMISS_KEY)) return
    marketingService.listPopups().then((list) => {
      if (list?.[0]) setPopup(list[0])
    })
  }, [])

  if (!popup) return null

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/50 p-4" role="dialog" aria-modal>
      <div className="max-w-md rounded-xl bg-white p-6 shadow-xl dark:bg-ink-soft">
        <h2 className="font-display text-2xl font-semibold">{popup.title}</h2>
        <p className="mt-2 text-sm text-steel">{popup.body}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          {popup.cta_url && (
            <Link to={popup.cta_url} className="btn-primary" onClick={() => sessionStorage.setItem(DISMISS_KEY, '1')}>
              {popup.cta_label || 'Continue'}
            </Link>
          )}
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              sessionStorage.setItem(DISMISS_KEY, '1')
              setPopup(null)
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
