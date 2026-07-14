import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useDispatch, useSelector } from 'react-redux'
import { useQuery } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import SEO from '../components/ui/SEO'
import { formatPrice } from '../utils/format'
import { applyCoupon, removeCoupon, clearCart } from '../redux/slices/cartSlice'
import { selectCartSubtotal } from '../redux/slices/cartSlice'
import { SITE } from '../constants'
import { orderDb, settingsDb, cartDb } from '../services/supabase'
import { paymentService } from '../services/payments/paymentService'
import { shippingService } from '../services/shipping/shippingService'
import { taxService } from '../services/tax/taxService'

const addressFields = [
  { name: 'fullName', label: 'Full name', required: true },
  { name: 'email', label: 'Email', type: 'email', required: true },
  { name: 'phone', label: 'Phone', required: true },
  { name: 'line1', label: 'Address line 1', required: true },
  { name: 'line2', label: 'Address line 2', required: false },
  { name: 'city', label: 'City', required: true },
  { name: 'county', label: 'County / Region', required: true },
  { name: 'eircode', label: 'Eircode / Postcode', required: true },
  { name: 'country', label: 'Country', required: true },
]

export default function Checkout() {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const items = useSelector((s) => s.cart.items)
  const coupon = useSelector((s) => s.cart.coupon)
  const subtotal = useSelector(selectCartSubtotal)
  const { isAuthenticated, user } = useSelector((s) => s.auth)
  const [guestCheckout, setGuestCheckout] = useState(!isAuthenticated)
  const [sameAsShipping, setSameAsShipping] = useState(true)
  const [deliveryMethod, setDeliveryMethod] = useState('standard')
  const [payment, setPayment] = useState('cod')
  const [code, setCode] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [taxAmount, setTaxAmount] = useState(0)
  const [taxLabel, setTaxLabel] = useState(`VAT ${Math.round(SITE.taxRate * 100)}%`)

  const providers = useMemo(() => paymentService.getCheckoutProviders(), [])

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      shipping: {
        fullName: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || '',
        line1: '',
        line2: '',
        city: 'Dublin',
        county: 'Dublin',
        eircode: '',
        country: 'Ireland',
      },
      billing: {
        fullName: '',
        email: '',
        phone: '',
        line1: '',
        line2: '',
        city: '',
        county: '',
        eircode: '',
        country: 'Ireland',
      },
      notes: '',
      terms: false,
    },
  })

  const countryRaw = watch('shipping.country') || 'Ireland'
  const countyRaw = watch('shipping.county')
  const countryCode = /ireland/i.test(countryRaw) ? 'IE' : countryRaw.slice(0, 2).toUpperCase() || 'IE'

  let discount = 0
  if (coupon) {
    if (coupon.type === 'percent') discount = (subtotal * coupon.value) / 100
    else if (coupon.type === 'fixed' || coupon.type === 'giftcard') discount = coupon.value
  }
  discount = Math.min(discount, subtotal)

  const weight = items.reduce((s, i) => s + (Number(i.weight) || 1) * i.quantity, 0)

  const { data: shippingQuotes = [] } = useQuery({
    queryKey: ['shipping-quotes', subtotal, countryCode, weight, coupon?.code],
    queryFn: () =>
      shippingService.calculate({
        subtotal: Math.max(0, subtotal - discount),
        weight,
        country: countryCode,
      }),
  })

  useEffect(() => {
    if (shippingQuotes.length && !shippingQuotes.find((q) => q.code === deliveryMethod)) {
      setDeliveryMethod(shippingQuotes[0].code)
    }
  }, [shippingQuotes, deliveryMethod])

  const selectedShip = shippingQuotes.find((q) => q.code === deliveryMethod) || shippingQuotes[0]
  let shipping = selectedShip?.rate ?? SITE.flatShipping
  if (coupon?.type === 'shipping') shipping = 0

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const result = await taxService.calculate({
        items: items.map((i) => ({
          price: i.price,
          quantity: i.quantity,
          taxExempt: i.taxExempt || i.tax_exempt,
        })),
        country: countryCode,
        region: countyRaw,
      })
      if (!cancelled) {
        const taxableBase = Math.max(0, result.taxableSubtotal - discount)
        const adjustedTax =
          result.taxableSubtotal > 0
            ? (taxableBase / result.taxableSubtotal) * result.tax
            : 0
        setTaxAmount(adjustedTax)
        setTaxLabel(`${result.name} (${Math.round(result.rate * 100)}%)`)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [items, countryCode, countyRaw, discount])

  const grandTotal = Math.max(0, subtotal - discount + taxAmount + shipping)

  const onApplyCoupon = async (e) => {
    e.preventDefault()
    if (!code.trim()) return
    const res = await settingsDb.validateCoupon(code.trim(), subtotal)
    if (!res.ok) return toast.error(res.message)
    dispatch(applyCoupon(res.coupon))
    if (user?.id) await cartDb.applyCoupon(user.id, res.coupon.code)
    toast.success(`Coupon ${res.coupon.code} applied`)
    setCode('')
  }

  const onSubmit = async (formData) => {
    if (items.length === 0) {
      toast.error('Your cart is empty')
      return
    }
    if (!formData.terms) {
      toast.error('Please accept the terms to continue')
      return
    }
    const provider = providers.find((p) => p.id === payment)
    if (!provider?.active) {
      toast.info('This payment method is not active yet. Use Cash on Delivery or configure provider keys.')
      return
    }
    setSubmitting(true)
    try {
      const shippingAddress = formData.shipping
      const billingAddress = sameAsShipping ? formData.shipping : formData.billing
      const order = await orderDb.create({
        userId: isAuthenticated && !guestCheckout ? user?.id : null,
        guestEmail: shippingAddress.email,
        items,
        totals: { subtotal, discount, tax: taxAmount, shipping, grandTotal },
        shippingAddress,
        billingAddress,
        deliveryMethod,
        paymentMethod: payment,
        couponCode: coupon?.code || null,
        notes: formData.notes,
        estimatedDelivery: selectedShip?.estimatedDelivery?.to || null,
      })
      dispatch(clearCart())
      if (user?.id) await cartDb.setItems(user.id, [])
      toast.success('Order placed successfully!')
      navigate('/order-success', {
        state: {
          orderId: order.order_number || order.id,
          order,
          items,
          total: grandTotal,
          paymentMethod: payment,
        },
      })
    } catch (err) {
      toast.error(err.message || 'Unable to place order')
    } finally {
      setSubmitting(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="container-store py-20 text-center">
        <SEO title="Checkout" path="/checkout" />
        <h1 className="section-title">Nothing to checkout</h1>
        <p className="section-sub mx-auto">Add products to your cart before checking out.</p>
        <Link to="/shop" className="btn-primary mt-6 inline-flex">
          Continue Shopping
        </Link>
      </div>
    )
  }

  const renderAddress = (prefix) =>
    addressFields.map((field) => (
      <label key={`${prefix}.${field.name}`} className="block text-sm">
        <span className="mb-1 block font-medium">
          {field.label}
          {field.required ? ' *' : ''}
        </span>
        <input
          type={field.type || 'text'}
          className="input-field"
          {...register(`${prefix}.${field.name}`, {
            required: field.required ? `${field.label} is required` : false,
          })}
        />
        {errors[prefix]?.[field.name] && (
          <span className="mt-1 block text-xs text-danger">{errors[prefix][field.name].message}</span>
        )}
      </label>
    ))

  return (
    <div className="container-store py-10">
      <SEO title="Checkout" description="Complete your AB-2-Z Store order." path="/checkout" />
      <h1 className="section-title">Checkout</h1>
      <p className="section-sub">Secure guest or account checkout — {SITE.address}.</p>

      {!isAuthenticated && (
        <div className="mt-6 flex flex-wrap gap-3 rounded-xl border border-ink/8 p-4 dark:border-sand/10">
          <button
            type="button"
            className={guestCheckout ? 'btn-primary' : 'btn-secondary'}
            onClick={() => setGuestCheckout(true)}
          >
            Guest checkout
          </button>
          <Link
            to="/login"
            state={{ from: '/checkout' }}
            className={!guestCheckout ? 'btn-primary' : 'btn-secondary'}
            onClick={() => setGuestCheckout(false)}
          >
            Login to checkout
          </Link>
        </div>
      )}

      {isAuthenticated && (
        <p className="mt-4 text-sm text-steel">
          Checking out as <span className="font-semibold text-ink dark:text-sand">{user?.name || user?.email}</span>
        </p>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 grid gap-10 lg:grid-cols-[1fr_360px]">
        <div className="space-y-8">
          <section>
            <h2 className="text-xl font-semibold">Shipping address</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">{renderAddress('shipping')}</div>
          </section>

          <section>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-semibold">Billing address</h2>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={sameAsShipping}
                  onChange={(e) => setSameAsShipping(e.target.checked)}
                />
                Same as shipping
              </label>
            </div>
            {!sameAsShipping && (
              <div className="mt-4 grid gap-4 sm:grid-cols-2">{renderAddress('billing')}</div>
            )}
          </section>

          <section>
            <h2 className="text-xl font-semibold">Delivery method</h2>
            <div className="mt-4 space-y-3">
              {(shippingQuotes.length
                ? shippingQuotes
                : [
                    { code: 'standard', name: 'Standard delivery', rate: SITE.flatShipping },
                    { code: 'express', name: 'Express delivery', rate: SITE.expressShipping },
                  ]
              ).map((q) => (
                <label
                  key={q.code}
                  className="flex cursor-pointer items-start gap-3 rounded-lg border border-ink/10 p-4 dark:border-sand/15"
                >
                  <input
                    type="radio"
                    name="delivery"
                    value={q.code}
                    checked={deliveryMethod === q.code}
                    onChange={() => setDeliveryMethod(q.code)}
                  />
                  <span>
                    <span className="font-semibold">{q.name}</span>
                    <span className="mt-1 block text-sm text-steel">
                      {q.estimatedDelivery
                        ? `Est. ${q.estimatedDelivery.from} – ${q.estimatedDelivery.to} · `
                        : ''}
                      {q.rate === 0 ? 'Free' : formatPrice(q.rate)}
                      {q.trackingPlaceholder ? ` · ${q.trackingPlaceholder}` : ''}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-xl font-semibold">Payment method</h2>
            <div className="mt-4 space-y-3">
              {providers.map((p) => (
                <label
                  key={p.id}
                  className={`flex items-start gap-3 rounded-lg border border-ink/10 p-4 dark:border-sand/15 ${
                    p.active ? 'cursor-pointer' : 'cursor-not-allowed opacity-60'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value={p.id}
                    checked={payment === p.id}
                    disabled={!p.active}
                    onChange={() => setPayment(p.id)}
                  />
                  <span>
                    <span className="font-semibold">{p.label}</span>
                    <span className="mt-1 block text-sm text-steel">
                      {p.id === 'cod' && 'Pay when your order arrives in Ireland.'}
                      {p.id === 'stripe' && (p.active ? 'Card payments via Stripe' : 'Ready — set VITE_STRIPE_PUBLISHABLE_KEY')}
                      {p.id === 'paypal' && (p.active ? 'Pay with PayPal' : 'Ready — set VITE_PAYPAL_CLIENT_ID')}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </section>

          <label className="block text-sm">
            <span className="mb-1 block font-medium">Order notes (optional)</span>
            <textarea className="input-field min-h-[100px]" placeholder="Delivery instructions, gate codes…" {...register('notes')} />
          </label>
        </div>

        <aside className="h-fit rounded-xl border border-ink/8 bg-white/80 p-6 dark:border-sand/10 dark:bg-ink-soft/80">
          <h2 className="text-lg font-semibold">Invoice preview</h2>
          <ul className="mt-4 max-h-64 space-y-3 overflow-y-auto text-sm">
            {items.map((item) => (
              <li key={item.id} className="flex justify-between gap-3">
                <span className="line-clamp-2">
                  {item.name} × {item.quantity}
                </span>
                <span className="shrink-0 font-medium">{formatPrice(item.price * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-2 border-t border-ink/10 pt-4 text-sm dark:border-sand/10">
            <div className="flex justify-between">
              <dt className="text-steel">Subtotal</dt>
              <dd>{formatPrice(subtotal)}</dd>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-copper">
                <dt>Discount</dt>
                <dd>-{formatPrice(discount)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-steel">Tax ({taxLabel})</dt>
              <dd>{formatPrice(taxAmount)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-steel">Shipping ({selectedShip?.name || deliveryMethod})</dt>
              <dd>{shipping === 0 ? 'Free' : formatPrice(shipping)}</dd>
            </div>
            <div className="flex justify-between text-base font-bold">
              <dt>Total</dt>
              <dd className="text-copper">{formatPrice(grandTotal)}</dd>
            </div>
          </dl>

          {coupon ? (
            <div className="mt-4 flex items-center justify-between rounded-md bg-copper/10 px-3 py-2 text-sm">
              <span>{coupon.code}</span>
              <button type="button" className="font-semibold text-copper" onClick={() => dispatch(removeCoupon())}>
                Remove
              </button>
            </div>
          ) : (
            <div className="mt-4 flex gap-2">
              <input
                className="input-field"
                placeholder="Coupon"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
              <button type="button" className="btn-secondary shrink-0" onClick={onApplyCoupon}>
                Apply
              </button>
            </div>
          )}

          <label className="mt-5 flex items-start gap-2 text-sm">
            <input
              type="checkbox"
              className="mt-1"
              {...register('terms', { required: 'You must accept the terms to place an order' })}
            />
            <span>
              I agree to the{' '}
              <Link to="/terms" className="text-copper underline">
                Terms
              </Link>{' '}
              and{' '}
              <Link to="/privacy" className="text-copper underline">
                Privacy Policy
              </Link>
              .
            </span>
          </label>
          {errors.terms && <p className="mt-1 text-xs text-danger">{errors.terms.message}</p>}

          <button type="submit" className="btn-primary mt-4 w-full" disabled={submitting}>
            {submitting ? 'Placing order…' : 'Place order'}
          </button>
        </aside>
      </form>
    </div>
  )
}
