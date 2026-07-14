import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { toast } from 'react-toastify'
import SEO from '../../components/ui/SEO'
import { useAuth } from '../../contexts/AuthProvider'
import { isSupabaseConfigured } from '../../services/supabase'

export default function SignUp() {
  const navigate = useNavigate()
  const { signUp, signInWithGoogle } = useAuth()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm()

  const onSubmit = async (data) => {
    if (!isSupabaseConfigured) {
      toast.error('Configure Supabase in .env to enable signup.')
      return
    }
    try {
      const result = await signUp({
        name: data.name,
        email: data.email,
        password: data.password,
      })
      if (result.session) {
        toast.success('Account created')
        navigate('/account')
      } else {
        toast.success('Check your email to verify your account before signing in.')
        navigate('/login')
      }
    } catch (err) {
      toast.error(err.message || 'Signup failed')
    }
  }

  return (
    <div className="container-store flex min-h-[70vh] items-center py-12">
      <SEO title="Sign Up" path="/signup" />
      <div className="mx-auto w-full max-w-md rounded-xl border border-ink/8 bg-white/80 p-8 dark:border-sand/10 dark:bg-ink-soft/80">
        <h1 className="section-title text-2xl sm:text-3xl">Create account</h1>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4">
          <input className="input-field" placeholder="Full name" {...register('name', { required: true })} />
          {errors.name && <p className="text-xs text-danger">Name is required</p>}
          <input
            type="email"
            className="input-field"
            placeholder="Email"
            {...register('email', { required: true })}
          />
          <input
            type="password"
            className="input-field"
            placeholder="Password (min 6)"
            {...register('password', { required: true, minLength: 6 })}
          />
          <button type="submit" className="btn-primary w-full" disabled={isSubmitting}>
            {isSubmitting ? 'Creating…' : 'Sign up'}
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
            } catch (err) {
              toast.error(err.message || 'Google sign-in failed')
            }
          }}
        >
          Continue with Google
        </button>

        <p className="mt-6 text-center text-sm text-steel">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-copper">
            Login
          </Link>
        </p>
      </div>
    </div>
  )
}
