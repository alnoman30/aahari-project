import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CheckCircle2 } from 'lucide-react'
import { api } from '../api/client'
import { money, PAYMENT_LABEL } from '../utils/format'
import { Loader } from '../components/ui'

export default function OrderSuccess() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)

  useEffect(() => {
    api.get(`/orders/${id}`).then(setOrder).catch(() => setOrder(false))
  }, [id])

  if (order === null) return <Loader className="py-40" />

  return (
    <div className="wrap flex flex-col items-center py-20 text-center">
      <span className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
        <CheckCircle2 className="h-10 w-10" />
      </span>
      <h1 className="mt-6 text-4xl font-semibold">Order placed. Thank you!</h1>
      <p className="mt-3 max-w-md text-muted">We have received your order and the kitchen will confirm it shortly.</p>

      {order && (
        <div className="card mt-8 grid w-full max-w-md grid-cols-3 divide-x divide-line py-5 text-sm">
          <div><p className="text-xs text-muted">Order number</p><p className="mt-1 font-bold">{order.order_number}</p></div>
          <div><p className="text-xs text-muted">Total</p><p className="mt-1 font-bold">{money(order.total)}</p></div>
          <div><p className="text-xs text-muted">Payment</p><p className="mt-1 px-2 font-bold">{PAYMENT_LABEL[order.payment_method]?.split(' /')[0]}</p></div>
        </div>
      )}

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to={order ? `/orders/${order.id}` : '/orders'} className="btn btn-primary">Track this order</Link>
        <Link to="/menu" className="btn btn-outline">Order more</Link>
      </div>
    </div>
  )
}
