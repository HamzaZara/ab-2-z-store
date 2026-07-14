import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { FaEnvelope, FaPhone, FaMapMarkerAlt, FaClock } from 'react-icons/fa'
import { toast } from 'react-toastify'
import SEO from '../components/ui/SEO'
import { SITE } from '../constants'

export default function Contact() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm()

  const onSubmit = async (data) => {
    await new Promise((r) => setTimeout(r, 400))
    toast.success(`Thanks ${data.name}! We will reply to ${data.email} shortly.`)
    reset()
  }

  return (
    <div className="container-store py-10">
      <SEO
        title="Contact"
        description={`Contact AB-2-Z Store in Dublin — ${SITE.email}, ${SITE.phoneDisplay}.`}
        path="/contact"
      />
      <h1 className="section-title">Contact us</h1>
      <p className="section-sub">Questions about orders, equipment, or wholesale? We are here to help.</p>

      <div className="mt-10 grid gap-10 lg:grid-cols-2">
        <div className="space-y-6">
          <div className="space-y-4 text-sm">
            <a href={`mailto:${SITE.email}`} className="flex items-center gap-3 hover:text-copper">
              <FaEnvelope className="text-copper" /> {SITE.email}
            </a>
            <a href={`tel:${SITE.phone}`} className="flex items-center gap-3 hover:text-copper">
              <FaPhone className="text-copper" /> {SITE.phoneDisplay}
            </a>
            <p className="flex items-center gap-3">
              <FaMapMarkerAlt className="text-copper" /> {SITE.address}
            </p>
            <div className="flex gap-3">
              <FaClock className="mt-0.5 shrink-0 text-copper" />
              <div>
                <p>{SITE.businessHours.weekdays}</p>
                <p>{SITE.businessHours.saturday}</p>
                <p>{SITE.businessHours.sunday}</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 rounded-xl border border-ink/8 p-6 dark:border-sand/10">
            <label className="block text-sm">
              <span className="mb-1 block font-medium">Name *</span>
              <input
                className="input-field"
                {...register('name', { required: 'Name is required' })}
              />
              {errors.name && <span className="mt-1 block text-xs text-danger">{errors.name.message}</span>}
            </label>
            <label className="block text-sm">
              <span className="mb-1 block font-medium">Email *</span>
              <input
                type="email"
                className="input-field"
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' },
                })}
              />
              {errors.email && <span className="mt-1 block text-xs text-danger">{errors.email.message}</span>}
            </label>
            <label className="block text-sm">
              <span className="mb-1 block font-medium">Subject *</span>
              <input
                className="input-field"
                {...register('subject', { required: 'Subject is required' })}
              />
              {errors.subject && (
                <span className="mt-1 block text-xs text-danger">{errors.subject.message}</span>
              )}
            </label>
            <label className="block text-sm">
              <span className="mb-1 block font-medium">Message *</span>
              <textarea
                className="input-field min-h-[140px]"
                {...register('message', {
                  required: 'Message is required',
                  minLength: { value: 10, message: 'Please write a bit more detail' },
                })}
              />
              {errors.message && (
                <span className="mt-1 block text-xs text-danger">{errors.message.message}</span>
              )}
            </label>
            <button type="submit" className="btn-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Sending…' : 'Send message'}
            </button>
          </form>

          <p className="text-sm text-steel">
            Looking for quick answers? Visit our{' '}
            <Link to="/faq" className="font-semibold text-copper hover:underline">
              FAQ page
            </Link>
            .
          </p>
        </div>

        <div>
          <h2 className="mb-4 text-lg font-semibold">Find us in Dublin</h2>
          <div className="overflow-hidden rounded-xl border border-ink/8 dark:border-sand/10">
            <iframe
              title="AB-2-Z Store Dublin map"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d95317.69798728088!2d-6.34877245!3d53.32444279999999!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x48670e80ea27ac2f%3A0xa00c7a9973171a0!2sDublin%2C%20Ireland!5e0!3m2!1sen!2sie!4v1710000000000!5m2!1sen!2sie"
              width="100%"
              height="420"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
