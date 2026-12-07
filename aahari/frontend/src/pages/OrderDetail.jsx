import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import toast from 'react-hot-toast'
import { api } from '../api/client'
import { formatDateTime, PAYMENT_LABEL } from '../utils/format'
import { OrderItems, OrderTimeline, orderTotals, TotalsBox } from '../components/OrderParts'
import { Badge, Loader } from '../components/ui'
import NotFound from './NotFound'

export default function OrderDetail() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)

  const load = useCallback(() => api.get(`/orders/${id}`).then(setOrder).catch(() => setOrder(false)), [id])

  // Refresh every 20 seconds so the status moves without reloading the page.
  useEffect(() => {
    load()
    const t = setInterval(load, 20000)
    return () => clearInterval(t)
  }, [load])

  if (order === null) return <Loader className="py-40" />
  if (order === false) return <NotFound />

  const cancel = async () => {
    if (!window.confirm('Cancel this order?')) return
    try {
      setOrder(await api.post(`/orders/${id}/cancel`))
      toast.success('Order cancelled')
    } catch (err) {
      toast.error(err.message)
    }
  }

  return (
    <div className="wrap py-10">
      <Link to="/orders" className="mb-6 inline-flex items-center gap-1 text-sm font-medium text-muted hover:text-ink">
        <ChevronLeft className="h-4 w-4" /> All orders
      </Link>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold sm:text-4xl">Order {order.order_number}</h1>
          <p className="mt-1 text-sm text-muted">Placed {formatDateTime(order.created_at)}</p>
        </div>
        {order.status === 'pending' && <button onClick={cancel} className="btn btn-outline">Cancel order</button>}
      </div>

      <div className="card mb-8 p-6 sm:p-8">
        <OrderTimeline order={order} />
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <h3 className="mb-2 text-xl font-semibold">Items</h3>
          <OrderItems items={order.items} />
          {order.status === 'delivered' && (
            <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
              <span className="w-full text-sm text-muted">Enjoyed it? Rate what you ordered:</span>
              {order.items.map((i) => (
                <Link key={i.product_id} to={`/menu/${i.product_id}`} className="btn btn-outline btn-sm">Rate {i.name}</Link>
              ))}
            </div>
          )}
        </div>
        <div className="space-y-6">
          <div className="card p-6">
            <h3 className="mb-4 text-xl font-semibold">Summary</h3>
            <TotalsBox totals={orderTotals(order)} />
            <div className="mt-4 flex items-center justify-between border-t border-line pt-4 text-sm">
              <span className="text-muted">{PAYMENT_LABEL[order.payment_method]}</span>
              <Badge status={order.payment_status} />
            </div>
          </div>
          <div className="card p-6 text-sm">
            <h3 className="mb-3 text-xl font-semibold">Delivery to</h3>
            <p className="font-semibold">{order.customer_name}</p>
            <p className="text-muted">{order.phone}</p>
            <p className="mt-1 text-muted">{order.address}</p>
            {order.note && <p className="mt-3 bg-soft px-3 py-2 text-muted">Note: {order.note}</p>}
          </div>
        </div>
      </div>
    </div>
  )
}
