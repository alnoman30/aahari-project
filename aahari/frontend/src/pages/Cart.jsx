import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { api } from '../api/client'
import { useCart } from '../context/CartContext'
import { money } from '../utils/format'
import { calcTotals } from '../utils/pricing'
import { TotalsBox } from '../components/OrderParts'
import { Empty, Img, PageHeader } from '../components/ui'

// Loads the active extra charges (delivery, VAT…) and returns live totals.
export function useCartTotals() {
  const { items, coupon } = useCart()
  const [charges, setCharges] = useState([])
  useEffect(() => {
    api.get('/charges').then(setCharges).catch(() => {})
  }, [])
  const totals = calcTotals(items, charges, coupon)
  return { ...totals, coupon_code: totals.discount > 0 ? coupon?.code : null }
}

export function CouponBox() {
  const { coupon, setCoupon, subtotal } = useCart()
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)

  const apply = async (e) => {
    e.preventDefault()
    if (!code.trim()) return
    setBusy(true)
    try {
      setCoupon(await api.post('/coupons/apply', { code: code.trim(), subtotal }))
      setCode('')
      toast.success('Coupon applied')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  if (coupon) {
    const short = subtotal < Number(coupon.min_order || 0)
    return (
      <div className=" bg-brand-soft px-4 py-3 text-sm">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 font-semibold text-brand"><Tag className="h-4 w-4" /> {coupon.code}</span>
          <button onClick={() => setCoupon(null)} className="cursor-pointer text-muted hover:text-ink" aria-label="Remove coupon"><X className="h-4 w-4" /></button>
        </div>
        {short && <p className="mt-1 text-xs text-muted">Add {money(coupon.min_order - subtotal)} more to use this coupon.</p>}
      </div>
    )
  }
  return (
    <form onSubmit={apply} className="flex gap-2">
      <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Coupon code" className="input uppercase placeholder:normal-case" />
      <button disabled={busy} className="btn btn-outline shrink-0">Apply</button>
    </form>
  )
}

export default function Cart() {
  const { items, setQty, remove } = useCart()
  const totals = useCartTotals()

  return (
    <>
      <PageHeader title="Your cart" />
      <div className="wrap py-10">
        {items.length === 0 ? (
          <Empty icon={ShoppingBag} title="Your cart is empty" text="Add a few dishes from the menu and they will show up here." action={<Link to="/menu" className="btn btn-primary">Browse menu</Link>} />
        ) : (
          <div className="grid gap-8 lg:grid-cols-3">
            <ul className="card divide-y divide-line lg:col-span-2">
              {items.map((i) => (
                <li key={i.id} className="flex items-center gap-4 p-4 sm:p-5">
                  <Img src={i.image} alt={i.name} className="h-20 w-20 shrink-0 object-cover" />
                  <div className="min-w-0 flex-1">
                    <Link to={`/menu/${i.id}`} className="block truncate font-display text-lg font-semibold hover:text-brand">{i.name}</Link>
                    <p className="text-sm text-muted">{money(i.price)} each</p>
                    <div className="mt-2 inline-flex items-center border border-line">
                      <button onClick={() => setQty(i.id, i.quantity - 1)} className="flex h-9 w-9 cursor-pointer items-center justify-center" aria-label="Less"><Minus className="h-3.5 w-3.5" /></button>
                      <span className="w-7 text-center text-sm font-semibold">{i.quantity}</span>
                      <button onClick={() => setQty(i.id, i.quantity + 1)} className="flex h-9 w-9 cursor-pointer items-center justify-center" aria-label="More"><Plus className="h-3.5 w-3.5" /></button>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-3">
                    <p className="font-bold">{money(i.price * i.quantity)}</p>
                    <button onClick={() => remove(i.id)} className="cursor-pointer text-muted hover:text-red-600" aria-label={`Remove ${i.name}`}><Trash2 className="h-4 w-4" /></button>
                  </div>
                </li>
              ))}
            </ul>

            <div>
              <div className="card sticky top-28 space-y-5 p-6">
                <h3 className="text-xl font-semibold">Order summary</h3>
                <CouponBox />
                <TotalsBox totals={totals} />
                <Link to="/checkout" className="btn btn-primary w-full">Checkout <ArrowRight className="h-4 w-4" /></Link>
                <Link to="/menu" className="block text-center text-sm font-medium text-muted hover:text-ink">Add more dishes</Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
