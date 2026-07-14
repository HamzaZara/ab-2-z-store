import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useSelector } from 'react-redux'
import { toast } from 'react-toastify'
import SEO from '../../components/ui/SEO'
import Spinner from '../../components/ui/Spinner'
import { supportDb, isSupabaseConfigured } from '../../services/supabase'

export default function Support() {
  const user = useSelector((s) => s.auth.user)
  const qc = useQueryClient()
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')

  const { data: tickets = [], isLoading } = useQuery({
    queryKey: ['support-tickets', user?.id],
    enabled: Boolean(user?.id) && isSupabaseConfigured,
    queryFn: () => supportDb.listForUser(user.id),
  })

  const createMut = useMutation({
    mutationFn: () =>
      supportDb.create({
        userId: user.id,
        subject: subject.trim(),
        body: body.trim() || subject.trim(),
      }),
    onSuccess: () => {
      toast.success('Ticket created')
      setSubject('')
      setBody('')
      qc.invalidateQueries({ queryKey: ['support-tickets', user.id] })
    },
    onError: (e) => toast.error(e.message),
  })

  if (!isSupabaseConfigured) {
    return (
      <>
        <SEO title="Support" path="/account/support" />
        <h1 className="section-title">Support Tickets</h1>
        <p className="mt-4 text-sm text-steel">Connect Supabase to open support tickets.</p>
      </>
    )
  }

  return (
    <>
      <SEO title="Support" path="/account/support" />
      <h1 className="section-title">Support Tickets</h1>
      <form
        className="mt-6 max-w-lg space-y-2"
        onSubmit={(e) => {
          e.preventDefault()
          if (!subject.trim()) return
          createMut.mutate()
        }}
      >
        <input
          className="input-field"
          placeholder="Subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          required
        />
        <textarea
          className="input-field min-h-24"
          placeholder="Describe your issue (optional details)"
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />
        <button className="btn-primary" type="submit" disabled={createMut.isPending}>
          Open ticket
        </button>
      </form>
      {isLoading ? (
        <Spinner className="mt-8" />
      ) : (
        <ul className="mt-6 space-y-3">
          {tickets.map((t) => (
            <li key={t.id} className="card-interactive flex justify-between p-4">
              <div>
                <p className="font-semibold">{t.ticket_number}</p>
                <p className="text-sm text-steel">{t.subject}</p>
              </div>
              <span className="badge bg-mist capitalize dark:bg-ink">{t.status}</span>
            </li>
          ))}
          {!tickets.length && <p className="text-sm text-steel">No tickets yet.</p>}
        </ul>
      )}
    </>
  )
}
