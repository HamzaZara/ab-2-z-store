import { useDispatch, useSelector } from 'react-redux'
import { toast } from 'react-toastify'
import SEO from '../../components/ui/SEO'
import { markRead, markAllRead, setNotifications } from '../../redux/slices/notificationSlice'
import { notificationDb, isSupabaseConfigured } from '../../services/supabase'
import { formatDate } from '../../utils/format'

export default function AccountNotifications() {
  const items = useSelector((s) => s.notifications.items)
  const user = useSelector((s) => s.auth.user)
  const dispatch = useDispatch()

  const onMarkRead = async (id) => {
    dispatch(markRead(id))
    if (isSupabaseConfigured && user?.id) {
      try {
        await notificationDb.markRead(id)
      } catch {
        /* local already updated */
      }
    }
  }

  const onMarkAll = async () => {
    dispatch(markAllRead())
    if (isSupabaseConfigured && user?.id) {
      try {
        await notificationDb.markAllRead(user.id)
        const notes = await notificationDb.list(user.id)
        dispatch(setNotifications(notes))
      } catch (e) {
        toast.error(e.message)
      }
    }
  }

  return (
    <>
      <SEO title="Notifications" path="/account/notifications" />
      <div className="mb-4 flex items-center justify-between">
        <h1 className="section-title">Notifications</h1>
        <button type="button" className="btn-secondary" onClick={onMarkAll}>
          Mark all read
        </button>
      </div>
      <ul className="space-y-3">
        {items.map((n) => (
          <li
            key={n.id}
            className={`card-interactive cursor-pointer p-4 ${n.read ? 'opacity-70' : ''}`}
            onClick={() => onMarkRead(n.id)}
          >
            <p className="font-semibold">{n.title}</p>
            <p className="text-sm text-steel">{n.message}</p>
            <p className="mt-1 text-xs text-steel">{formatDate(n.createdAt)}</p>
          </li>
        ))}
        {!items.length && <p className="text-sm text-steel">No notifications yet.</p>}
      </ul>
    </>
  )
}
