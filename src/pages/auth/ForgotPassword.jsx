import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { toast } from 'react-toastify'
import SEO from '../../components/ui/SEO'
import { useAuth } from '../../contexts/AuthProvider'
import { isSupabaseConfigured } from '../../services/supabase'

export default function ForgotPassword() {
  const { resetPassword } = useAuth()
  const { register, handleSubmit, formState: { isSubmitting } } = useForm()

  const onSubmit = async ({ email }) => {
    if (!isSupabaseConfigured) {
      toast.error('Configure Supabase to send reset emails.')
      return
    }
    try {
      await resetPassword(email)
      toast.success('Password reset email sent. Check your inbox.')
    } catch (err) {
      toast.error(err.message || 'Unable to send reset email')
    }
  }

  return (
    <div className="container-store flex min-h-[60vh] items-center py-12">
      <SEO title="Forgot Password" path="/forgot-password" />
      <div className="mx-auto w-full max-w-md rounded-xl border border-ink/8 bg-white/80 p-8 dark:border-sand/10 dark:bg-ink-soft/80">
        <h1 className="section-title text-2xl">Forgot password</h1>
        <p className="mt-2 text-sm text-steel">We will email you a secure reset link.</p>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-3">
          <input type="email" className="input-field" placeholder="Email" required {...register('email')} />
          <button type="submit" className="btn-primary w-full" disabled={isSubmitting}>
            Send reset link
          </button>
        </form>
        <Link to="/login" className="mt-4 inline-block text-sm text-copper">
          Back to login
        </Link>
      </div>
    </div>
  )
}
