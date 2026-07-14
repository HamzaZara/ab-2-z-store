import { useQuery } from '@tanstack/react-query'
import { useSelector } from 'react-redux'
import { toast } from 'react-toastify'
import SEO from '../../components/ui/SEO'
import Spinner from '../../components/ui/Spinner'
import { pdfService } from '../../services/pdf/pdfService'
import { downloadDb, isSupabaseConfigured } from '../../services/supabase'
import { formatDate } from '../../utils/format'

export default function Downloads() {
  const user = useSelector((s) => s.auth.user)

  const { data: files = [], isLoading } = useQuery({
    queryKey: ['downloads', user?.id],
    enabled: Boolean(user?.id) && isSupabaseConfigured,
    queryFn: () => downloadDb.listForUser(user.id),
  })

  const onDownload = (file) => {
    if (file.type === 'invoice' && file.order) {
      pdfService.invoice(file.order)
      return
    }
    if (file.type === 'manual') {
      const blob = new Blob([file.text || ''], { type: 'text/plain' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${file.product?.slug || 'manual'}-notes.txt`
      a.click()
      URL.revokeObjectURL(url)
      return
    }
    toast.info('File unavailable')
  }

  if (!isSupabaseConfigured) {
    return (
      <>
        <SEO title="Downloads" path="/account/downloads" />
        <h1 className="section-title">Downloads</h1>
        <p className="mt-4 text-sm text-steel">Connect Supabase to access order invoices and manuals.</p>
      </>
    )
  }

  return (
    <>
      <SEO title="Downloads" path="/account/downloads" />
      <h1 className="section-title">Downloads</h1>
      <p className="section-sub">Invoices and manuals for your purchases.</p>
      {isLoading ? (
        <Spinner className="mt-8" />
      ) : (
        <ul className="mt-6 space-y-3">
          {files.map((f) => (
            <li key={f.id} className="card-interactive flex items-center justify-between p-4">
              <div>
                <p className="font-medium">{f.name}</p>
                <p className="text-xs text-steel">{f.date ? formatDate(f.date) : '—'}</p>
              </div>
              <button type="button" className="btn-secondary" onClick={() => onDownload(f)}>
                Download
              </button>
            </li>
          ))}
          {!files.length && (
            <p className="text-sm text-steel">No downloads yet. Place an order to unlock invoices.</p>
          )}
        </ul>
      )}
    </>
  )
}
