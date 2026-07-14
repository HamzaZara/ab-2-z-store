import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { toast } from 'react-toastify'
import SEO from '../../components/ui/SEO'
import { useAuth } from '../../contexts/AuthProvider'
import { isSupabaseConfigured } from '../../services/supabase'

export default function ResetPassword() {
  const navigate = useNavigate()
  const { updatePassword } = useAuth()
  const { register, handleSubmit, watch, formState: { isSubmitting, errors } } = useForm()

  const onSubmit = async ({ password }) => {
    if (!isSupabaseConfigured) {
      toast.error('Configure Supabase first.')
      return
    }
    try {
      await updatePassword(password)
      toast.success('Password updated. You can sign in now.')
      navigate('/login')
    } catch (err) {
      toast.error(err.message || 'Unable to update password')
    }
  }

  return (
    <div className="container-store flex min-h-[60vh] items-center py-12">
      <SEO title="Reset Password" path="/reset-password" />
      <div className="mx-auto w-full max-w-md rounded-xl border border-ink/8 bg-white/80 p-8 dark:border-sand/10 dark:bg-ink-soft/80">
        <h1 className="section-title text-2xl">Set new password</h1>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-3">
          <input
            type="password"
            className="input-field"
            placeholder="New password"
            {...register('password', { required: true, minLength: 6 })}
          />
          <input
            type="password"
            className="input-field"
            placeholder="Confirm password"
            {...register('confirm', {
              validate: (v) => v === watch('password') || 'Passwords must match',
            })}
          />
          {errors.confirm && <p className="text-xs text-danger">{errors.confirm.message}</p>}
          <button type="submit" className="btn-primary w-full" disabled={isSubmitting}>
            Update password
          </button>
        </form>
      </div>
    </div>
  )
}
