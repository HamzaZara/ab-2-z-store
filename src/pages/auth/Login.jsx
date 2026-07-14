import { useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useSelector } from 'react-redux'
import { toast } from 'react-toastify'
import SEO from '../../components/ui/SEO'
import { useAuth } from '../../contexts/AuthProvider'
import { isSupabaseConfigured } from '../../services/supabase'

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { isAuthenticated, user, error } = useSelector((s) => s.auth)
  const { signIn, signInWithGoogle } = useAuth()
  const from = location.state?.from || null

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { email: '', password: '', remember: true },
  })

  useEffect(() => {
    if (isAuthenticated && user) {
      const dest = from || (user.role === 'admin' || user.role === 'manager' ? '/admin' : '/account')
      navigate(dest, { replace: true })
    }
  }, [isAuthenticated, user, from, navigate])

  useEffect(() => {
    if (error) toast.error(error)
  }, [error])

  const onSubmit = async (data) => {
    if (!isSupabaseConfigured) {
      toast.error('Configure Supabase in .env to enable authentication. See docs/SUPABASE_SETUP.md')
      return
    }
    try {
      const profile = await signIn(data)
      toast.success(`Welcome back, ${profile.name}`)
    } catch {
      /* error in slice / toast */
    }
  }

  return (
    <div className="container-store flex min-h-[70vh] items-center py-12">
      <SEO title="Login" description="Sign in to your AB-2-Z Store account." path="/login" />
      <div className="mx-auto w-full max-w-md rounded-xl border border-ink/8 bg-white/80 p-8 dark:border-sand/10 dark:bg-ink-soft/80">
        <h1 className="section-title text-2xl sm:text-3xl">Login</h1>
        <p className="mt-2 text-sm text-steel">Access orders, wishlist sync, and faster checkout.</p>

        {!isSupabaseConfigured && (
          <p className="mt-4 rounded-md bg-copper/10 px-3 py-2 text-xs text-copper">
            Supabase is not configured. Add <code>VITE_SUPABASE_URL</code> and{' '}
            <code>VITE_SUPABASE_ANON_KEY</code> to enable real auth.
          </p>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4">
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Email</span>
            <input
              type="email"
              className="input-field"
              autoComplete="email"
              {...register('email', {
                required: 'Email is required',
                pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' },
              })}
            />
            {errors.email && <span className="mt-1 block text-xs text-danger">{errors.email.message}</span>}
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Password</span>
            <input
              type="password"
              className="input-field"
              autoComplete="current-password"
              {...register('password', { required: 'Password is required' })}
            />
            {errors.password && (
              <span className="mt-1 block text-xs text-danger">{errors.password.message}</span>
            )}
          </label>
          <div className="flex items-center justify-between gap-3 text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" {...register('remember')} />
              Stay signed in
            </label>
            <Link to="/forgot-password" className="text-copper hover:underline">
              Forgot password?
            </Link>
          </div>
          <button type="submit" className="btn-primary w-full" disabled={isSubmitting}>
            {isSubmitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <div className="relative my-6 text-center text-xs text-steel">
          <span className="bg-white px-2 dark:bg-ink-soft">or</span>
          <div className="absolute inset-x-0 top-1/2 -z-10 h-px bg-ink/10 dark:bg-sand/15" />
        </div>

        <button
          type="button"
          className="btn-secondary w-full"
          disabled={!isSupabaseConfigured}
          onClick={async () => {
            if (!isSupabaseConfigured) {
              toast.error('Configure Supabase to enable Google Sign-In.')
              return
            }
            try {
              await signInWithGoogle()
            } catch {
              /* toasted in provider */
            }
          }}
        >
          Continue with Google
        </button>

        <p className="mt-6 text-center text-sm text-steel">
          New here?{' '}
          <Link to="/signup" className="font-semibold text-copper hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  )
}
