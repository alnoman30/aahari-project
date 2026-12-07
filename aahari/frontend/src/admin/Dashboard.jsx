import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarCheck, Clock, ShoppingCart, Users, UtensilsCrossed, Wallet } from 'lucide-react'
import { api } from '../api/client'
import { formatDateTime, money } from '../utils/format'
import { Badge, Loader } from '../components/ui'

export default function Dashboard() {
  const [stats, setStats] = useState(null)

  useEffect(() => {
    api.get('/admin/stats').then(setStats).catch(() => {})
  }, [])

  if (!stats) return <Loader />

  const cards = [
    { label: 'Revenue', value: money(stats.revenue), icon: Wallet, to: '/admin/orders' },
    { label: 'Total orders', value: stats.total_orders, icon: ShoppingCart, to: '/admin/orders' },
    { label: 'Pending orders', value: stats.pending_orders, icon: Clock, to: '/admin/orders', alert: stats.pending_orders > 0 },
    { label: 'Pending bookings', value: stats.pending_reservations, icon: CalendarCheck, to: '/admin/reservations', alert: stats.pending_reservations > 0 },
    { label: 'Customers', value: stats.customers, icon: Users, to: '/admin/customers' },
    { label: 'Dishes', value: stats.products, icon: UtensilsCrossed, to: '/admin/products' },
  ]
  const max = Math.max(1, ...stats.sales_by_day.map((d) => Number(d.total)))

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-semibold">Dashboard</h1>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((c) => (
          <Link key={c.label} to={c.to} className="card flex items-center gap-4 p-5 transition hover:border-ink/30">
            <span className={`flex h-12 w-12 items-center justify-center ${c.alert ? 'bg-brand text-white' : 'bg-brand-soft text-brand'}`}>
              <c.icon className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm text-muted">{c.label}</p>
              <p className="text-2xl font-bold">{c.value}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-5">
        <div className="card p-6 xl:col-span-2">
          <h3 className="text-lg font-semibold">Sales, last 7 days</h3>
          <div className="mt-6 flex h-48 items-end gap-3">
            {stats.sales_by_day.map((d) => (
              <div key={d.date} className="flex h-full flex-1 flex-col items-center justify-end gap-2" title={money(d.total)}>
                <span className="text-[10px] font-semibold text-muted">{Number(d.total) > 0 ? Math.round(d.total) : ''}</span>
                <div className="w-full bg-brand" style={{ height: `${Math.max(2, (Number(d.total) / max) * 100)}%`, opacity: Number(d.total) > 0 ? 1 : 0.15 }} />
                <span className="text-[11px] text-muted">{new Date(d.date).toLocaleDateString('en-GB', { weekday: 'short' })}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card overflow-hidden xl:col-span-3">
          <div className="flex items-center justify-between p-6 pb-3">
            <h3 className="text-lg font-semibold">Recent orders</h3>
            <Link to="/admin/orders" className="text-sm font-semibold text-brand">View all</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <tbody className="divide-y divide-line">
                {stats.recent_orders.map((o) => (
                  <tr key={o.id}>
                    <td className="whitespace-nowrap px-6 py-3 font-semibold">{o.order_number}</td>
                    <td className="px-2 py-3">{o.customer_name}</td>
                    <td className="whitespace-nowrap px-2 py-3 text-muted">{formatDateTime(o.created_at)}</td>
                    <td className="px-2 py-3"><Badge status={o.status} /></td>
                    <td className="whitespace-nowrap px-6 py-3 text-right font-semibold">{money(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
