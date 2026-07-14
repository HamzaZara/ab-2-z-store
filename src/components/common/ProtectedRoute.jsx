import { Navigate, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import Spinner from '../ui/Spinner'
import { isSupabaseConfigured } from '../../services/supabase'

export default function ProtectedRoute({ children, roles }) {
  const location = useLocation()
  const { isAuthenticated, user, loading, initialized } = useSelector((s) => s.auth)

  if (loading || (isSupabaseConfigured && !initialized)) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Spinner />
      </div>
    )
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (roles?.length && !roles.includes(user.role)) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/account'} replace />
  }

  return children
}
