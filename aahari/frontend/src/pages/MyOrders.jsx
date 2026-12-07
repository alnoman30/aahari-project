import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, Package } from 'lucide-react'
import { api } from '../api/client'
import { formatDateTime, money } from '../utils/format'
import { Badge, Empty, Img, Loader, PageHeader } from '../components/ui'

export default function MyOrders() {
  const [orders, setOrders] = useState(null)

  useEffect(() => {
    api.get('/orders').then(setOrders).catch(() => setOrders([]))
  }, [])

  return (
    <>
      <PageHeader title="My orders" text="Open any order to see its live status." />
      <div className="wrap py-10">
        {!orders ? (
          <Loader />
        ) : orders.length === 0 ? (
          <Empty icon={Package} title="No orders yet" text="When you place an order it will appear here." action={<Link to="/menu" className="btn btn-primary">Browse menu</Link>} />
        ) : (
          <ul className="space-y-4">
            {orders.map((o) => (
              <li key={o.id}>
                <Link to={`/orders/${o.id}`} className="card flex items-center gap-4 p-4 transition hover:border-ink/30 sm:p-5">
                  <div className="flex -space-x-4">
                    {o.items.slice(0, 3).map((i, idx) => (
                      <Img key={idx} src={i.image} alt={i.name} className="h-14 w-14 border-2 border-white object-cover" />
                    ))}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-bold">{o.order_number}</p>
                      <Badge status={o.status} />
                    </div>
                    <p className="mt-1 truncate text-sm text-muted">{o.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}</p>
                    <p className="text-xs text-muted">{formatDateTime(o.created_at)}</p>
                  </div>
                  <p className="hidden font-bold sm:block">{money(o.total)}</p>
                  <ChevronRight className="h-5 w-5 shrink-0 text-muted" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  )
}
