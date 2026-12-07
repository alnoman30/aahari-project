import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, Minus, Plus, ShoppingBag } from 'lucide-react'
import toast from 'react-hot-toast'
import { api } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { formatDate, money } from '../utils/format'
import { unitPrice } from '../utils/pricing'
import { Loader, Stars } from '../components/ui'
import { ClipImage, MaskText } from '../components/motion'
import NotFound from './NotFound'

export default function ProductDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const { add } = useCart()
  const navigate = useNavigate()
  const [product, setProduct] = useState(null)
  const [missing, setMissing] = useState(false)
  const [qty, setQty] = useState(1)
  const [review, setReview] = useState({ rating: 0, comment: '' })
  const [saving, setSaving] = useState(false)

  const load = useCallback(() => {
    return api.get(`/products/${id}`).then(setProduct).catch(() => setMissing(true))
  }, [id])

  useEffect(() => {
    setProduct(null)
    setMissing(false)
    setQty(1)
    load()
  }, [load])

  // Pre-fill the form when this customer already reviewed the dish.
  useEffect(() => {
    const mine = product?.reviews?.find((r) => r.user_id === user?.id)
    setReview(mine ? { rating: mine.rating, comment: mine.comment || '' } : { rating: 0, comment: '' })
  }, [product, user])

  if (missing) return <NotFound />
  if (!product) return <Loader className="py-40" />

  const onSale = Number(product.discount_price) > 0

  const submitReview = async (e) => {
    e.preventDefault()
    if (!review.rating) return toast.error('Please choose a star rating.')
    setSaving(true)
    try {
      await api.post(`/products/${id}/reviews`, review)
      toast.success('Thanks for your review!')
      await load()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="wrap py-10">
      <Link to="/menu" className="mb-6 inline-flex items-center gap-1 text-sm font-medium text-muted hover:text-ink">
        <ChevronLeft className="h-4 w-4" /> Back to menu
      </Link>

      <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <ClipImage key={product.id} src={product.image} alt={product.name} className="aspect-[4/5] w-full" />

        <div className="lg:py-6">
          <p className="mb-4 text-sm text-muted">{product.category?.name}</p>
          <MaskText as="h1" immediate text={product.name} className="text-[clamp(2.75rem,5.5vw,5rem)] leading-[0.98]" />
          <div className="mt-4 flex items-center gap-2 text-sm text-muted">
            <Stars value={product.rating_avg} size={16} />
            {product.rating_count > 0 ? `${product.rating_avg} · ${product.rating_count} review${product.rating_count > 1 ? 's' : ''}` : 'No reviews yet'}
          </div>
          <p className="mt-6 leading-relaxed text-muted">{product.description}</p>

          <div className="mt-8 flex items-baseline gap-3">
            <span className="font-display text-5xl">{money(unitPrice(product))}</span>
            {onSale && <span className="text-lg text-muted line-through">{money(product.price)}</span>}
          </div>

          {product.is_available ? (
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <div className="flex items-center border border-line">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="flex h-12 w-12 cursor-pointer items-center justify-center" aria-label="Less"><Minus className="h-4 w-4" /></button>
                <span className="w-8 text-center font-semibold">{qty}</span>
                <button onClick={() => setQty((q) => q + 1)} className="flex h-12 w-12 cursor-pointer items-center justify-center" aria-label="More"><Plus className="h-4 w-4" /></button>
              </div>
              <button onClick={() => add(product, qty)} className="btn btn-primary h-12">
                <ShoppingBag className="h-4 w-4" /> Add to cart · {money(unitPrice(product) * qty)}
              </button>
              <button onClick={() => { add(product, qty, { reveal: false }); navigate('/cart') }} className="btn btn-outline h-12">Order now</button>
            </div>
          ) : (
            <p className="mt-8 bg-soft px-5 py-4 text-sm font-medium">This dish is not available right now.</p>
          )}
        </div>
      </div>

      <section className="mt-20 grid gap-10 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h2 className="mb-8 text-4xl">What customers said</h2>
          {product.reviews.length === 0 ? (
            <p className="card px-6 py-10 text-center text-sm text-muted">No one has reviewed this dish yet. Be the first.</p>
          ) : (
            <ul className="space-y-4">
              {product.reviews.map((r) => (
                <li key={r.id} className="card p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink font-medium text-gold">{r.user_name?.[0]?.toUpperCase()}</span>
                      <div>
                        <p className="text-sm font-semibold">{r.user_name}</p>
                        <Stars value={r.rating} />
                      </div>
                    </div>
                    <span className="text-xs text-muted">{formatDate(r.created_at)}</span>
                  </div>
                  {r.comment && <p className="mt-3 text-sm text-muted">{r.comment}</p>}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <div className="card p-6">
            <h3 className="text-xl font-semibold">Rate this dish</h3>
            {user ? (
              <form onSubmit={submitReview} className="mt-4 space-y-4">
                <Stars value={review.rating} size={28} onChange={(rating) => setReview((r) => ({ ...r, rating }))} />
                <textarea value={review.comment} onChange={(e) => setReview((r) => ({ ...r, comment: e.target.value }))} rows={4} placeholder="How was it? (optional)" className="input resize-none" />
                <button disabled={saving} className="btn btn-dark w-full">{saving ? 'Saving…' : 'Submit review'}</button>
              </form>
            ) : (
              <p className="mt-3 text-sm text-muted">
                <Link to="/login" state={{ from: `/menu/${id}` }} className="font-medium underline decoration-gold decoration-2 underline-offset-4">Log in</Link> to leave a rating.
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
