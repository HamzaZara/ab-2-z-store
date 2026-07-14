import { useForm } from 'react-hook-form'
import { useSelector } from 'react-redux'
import { toast } from 'react-toastify'
import SEO from '../../components/ui/SEO'
import { useAuth } from '../../contexts/AuthProvider'

export default function Profile() {
  const user = useSelector((s) => s.auth.user)
  const { updateProfile, signOut } = useAuth()
  const { register, handleSubmit } = useForm({
    defaultValues: { name: user?.name || '', phone: user?.phone || '', email: user?.email || '' },
  })

  const onSubmit = async (data) => {
    try {
      await updateProfile({ name: data.name, phone: data.phone })
    } catch (err) {
      toast.error(err.message || 'Update failed')
    }
  }

  return (
    <>
      <SEO title="Profile" path="/account/profile" />
      <h1 className="section-title">Profile</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 max-w-lg space-y-4">
        <input className="input-field" placeholder="Name" {...register('name', { required: true })} />
        <input className="input-field" placeholder="Email" disabled {...register('email')} />
        <input className="input-field" placeholder="Phone" {...register('phone')} />
        <div className="flex flex-wrap gap-3">
          <button type="submit" className="btn-primary">
            Save changes
          </button>
          <button
            type="button"
            className="btn-ghost text-danger"
            onClick={async () => {
              if (confirm('Sign out and remove local session?')) {
                await signOut()
                toast.success('Signed out')
              }
            }}
          >
            Sign out
          </button>
        </div>
      </form>
    </>
  )
}
