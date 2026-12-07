import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Banknote, CreditCard, Smartphone } from 'lucide-react'
import toast from 'react-hot-toast'
import { api, DEMO } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useSettings } from '../context/SettingsContext'
import { useCart } from '../context/CartContext'
import { OrderItems, TotalsBox } from '../components/OrderParts'
import { PageHeader } from '../components/ui'
import { useCartTotals } from './Cart'

const METHODS = [
  { id: 'cod', label: 'Cash on delivery', text: 'Pay the rider when your food arrives.', icon: Banknote },
  { id: 'bkash', label: 'bKash', text: 'Pay now from your bKash wallet.', icon: Smartphone },
  { id: 'card', label: 'Card / Online', text: 'Visa, Mastercard, Nagad and more via SSLCommerz.', icon: CreditCard },
]

export default function Checkout() {
  const { user } = useAuth()
  const { settings } = useSettings()
  // Online options appear only when the backend has a payment gateway set up.
  const methods = settings.online_payment ? METHODS : METHODS.filter((m) => m.id === 'cod')
  const { items, coupon, clear } = useCart()
  const totals = useCartTotals()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const [form, setForm] = useState({
    customer_name: user.name || '',
    phone: user.phone || '',
    address: user.address || '',
    note: '',
    payment_method: 'cod',
  })
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  if (items.length === 0 && !done) return <Navigate to="/cart" replace />

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      const order = await api.post('/orders', {
        ...form,
        coupon_code: totals.coupon_code || null,
        items: items.map((i) => ({ product_id: i.id, quantity: i.quantity })),
      })
      setDone(true)
      clear()
      // For online payments the backend answers with a payment page to open.
      if (order.payment_url) {
        window.location.href = order.payment_url
        return
      }
      if (DEMO && form.payment_method !== 'cod') toast('Demo mode: online payment was simulated.')
      navigate(`/order-success/${order.id}`, { replace: true })
    } catch (err) {
      toast.error(err.message)
      setBusy(false)
    }
  }

  return (
    <>
      <PageHeader title="Checkout" />
      <form onSubmit={submit} className="wrap grid gap-8 py-10 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="card p-6">
            <h3 className="mb-5 text-xl font-semibold">Delivery details</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Full name</label>
                <input required value={form.customer_name} onChange={set('customer_name')} className="input" />
              </div>
              <div>
                <label className="label">Phone number</label>
                <input required value={form.phone} onChange={set('phone')} placeholder="01XXXXXXXXX" className="input" />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Delivery address</label>
                <textarea required value={form.address} onChange={set('address')} rows={3} placeholder="House, road, area" className="input resize-none" />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Note for the kitchen or rider <span className="font-normal text-muted">(optional)</span></label>
                <input value={form.note} onChange={set('note')} placeholder="Less spicy, call before arriving…" className="input" />
              </div>
            </div>
          </div>

          <div className="card p-6">
            <h3 className="mb-5 text-xl font-semibold">Payment method</h3>
            <div className="grid gap-3 sm:grid-cols-3">
              {methods.map((m) => {
                const active = form.payment_method === m.id
                return (
                  <label key={m.id} className={`cursor-pointer border p-4 transition ${active ? 'border-brand bg-brand-soft' : 'border-line hover:border-ink'}`}>
                    <input type="radio" name="payment" value={m.id} checked={active} onChange={set('payment_method')} className="sr-only" />
                    <m.icon className={`h-5 w-5 ${active ? 'text-brand' : 'text-muted'}`} />
                    <p className="mt-3 text-sm font-semibold">{m.label}</p>
                    <p className="mt-1 text-xs text-muted">{m.text}</p>
                  </label>
                )
              })}
            </div>
          </div>
        </div>

        <div>
          <div className="card sticky top-28 space-y-5 p-6">
            <h3 className="text-xl font-semibold">Your order</h3>
            <OrderItems items={items} />
            <TotalsBox totals={totals} />
            <button disabled={busy} className="btn btn-primary w-full">{busy ? 'Placing order…' : 'Place order'}</button>
          </div>
        </div>
      </form>
    </>
  )
}
