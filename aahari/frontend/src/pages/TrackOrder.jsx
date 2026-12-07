import { useState } from 'react'
import { Search } from 'lucide-react'
import { api } from '../api/client'
import { formatDateTime, money } from '../utils/format'
import { OrderItems, OrderTimeline } from '../components/OrderParts'
import { PageHeader } from '../components/ui'

export default function TrackOrder() {
  const [code, setCode] = useState('')
  const [order, setOrder] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (!code.trim()) return
    setBusy(true)
    setError('')
    try {
      setOrder(await api.get(`/orders/track/${encodeURIComponent(code.trim())}`))
    } catch (err) {
      setOrder(null)
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <PageHeader title="Track your order" text="Enter the order number from your confirmation, for example ORD-1045." />
      <div className="wrap max-w-3xl py-10">
        <form onSubmit={submit} className="flex gap-2">
          <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Order number" className="input" />
          <button disabled={busy} className="btn btn-primary shrink-0"><Search className="h-4 w-4" /> Track</button>
        </form>
        {error && <p className="mt-4 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

        {order && (
          <div className="card mt-8 p-6 sm:p-8">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-2xl font-semibold">{order.order_number}</h3>
                <p className="text-sm text-muted">Placed {formatDateTime(order.created_at)}</p>
              </div>
              <p className="text-lg font-bold">{money(order.total)}</p>
            </div>
            <OrderTimeline order={order} />
            <div className="mt-8 border-t border-line pt-4">
              <OrderItems items={order.items} />
            </div>
          </div>
        )}
      </div>
    </>
  )
}
