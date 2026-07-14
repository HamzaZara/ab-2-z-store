import { useForm } from 'react-hook-form'
import { toast } from 'react-toastify'
import SEO from '../../components/ui/SEO'
import { useAuth } from '../../contexts/AuthProvider'

export default function Security() {
  const { updatePassword, signOut } = useAuth()
  const { register, handleSubmit, reset } = useForm()

  return (
    <>
      <SEO title="Security" path="/account/security" />
      <h1 className="section-title">Security</h1>
      <form
        className="mt-6 max-w-md space-y-3"
        onSubmit={handleSubmit(async ({ next }) => {
          try {
            await updatePassword(next)
            toast.success('Password updated')
            reset()
          } catch (err) {
            toast.error(err.message || 'Unable to update password')
          }
        })}
      >
        <h2 className="font-semibold">Change password</h2>
        <input
          type="password"
          className="input-field"
          placeholder="New password"
          {...register('next', { required: true, minLength: 6 })}
        />
        <button type="submit" className="btn-primary">
          Update password
        </button>
      </form>
      <div className="mt-10 max-w-md rounded-xl border border-danger/30 p-4">
        <h2 className="font-semibold text-danger">Delete account</h2>
        <p className="mt-1 text-sm text-steel">
          Account deletion signs you out. Full purge can be completed by an admin or via a secure
          Edge Function.
        </p>
        <button
          type="button"
          className="btn-ghost mt-3 text-danger"
          onClick={async () => {
            if (confirm('Delete local session / sign out?')) {
              await signOut()
              toast.success('Signed out')
            }
          }}
        >
          Delete my account
        </button>
      </div>
    </>
  )
}
