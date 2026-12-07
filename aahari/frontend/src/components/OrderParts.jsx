import { Bike, Check, ChefHat, ClipboardCheck, Clock, Home, Phone } from 'lucide-react'
import { money, ORDER_STEPS, STATUS_LABEL } from '../utils/format'
import { Img } from './ui'

const ICONS = { pending: Clock, confirmed: ClipboardCheck, preparing: ChefHat, out_for_delivery: Bike, delivered: Home }

// Horizontal progress of an order, used on the order page and the tracking page.
export function OrderTimeline({ order }) {
  if (order.status === 'cancelled') {
    return <div className=" bg-red-50 px-5 py-4 text-sm font-medium text-red-700">This order was cancelled.</div>
  }
  const current = ORDER_STEPS.indexOf(order.status)
  return (
    <div>
      <div className="flex">
        {ORDER_STEPS.map((step, i) => {
          const Icon = i < current ? Check : ICONS[step]
          const done = i <= current
          return (
            <div key={step} className="relative flex flex-1 flex-col items-center text-center">
              {i > 0 && <span className={`absolute right-1/2 top-5 h-0.5 w-full -translate-y-1/2 ${done ? 'bg-brand' : 'bg-line'}`} />}
              <span className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 ${done ? 'border-brand bg-brand text-white' : 'border-line bg-white text-muted'}`}>
                <Icon className="h-4 w-4" />
              </span>
              <span className={`mt-2 px-1 text-[11px] font-medium sm:text-xs ${done ? 'text-ink' : 'text-muted'}`}>{STATUS_LABEL[step]}</span>
            </div>
          )
        })}
      </div>
      {(order.delivery_man || order.location_note) && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 bg-soft px-5 py-4 text-sm">
          {order.delivery_man && (
            <div>
              <p className="text-xs text-muted">Your rider</p>
              <p className="font-semibold">{order.delivery_man.name}</p>
            </div>
          )}
          {order.location_note && (
            <div>
              <p className="text-xs text-muted">Latest update</p>
              <p className="font-semibold">{order.location_note}</p>
            </div>
          )}
          {order.delivery_man?.phone && (
            <a href={`tel:${order.delivery_man.phone}`} className="btn btn-outline btn-sm">
              <Phone className="h-3.5 w-3.5" /> {order.delivery_man.phone}
            </a>
          )}
        </div>
      )}
    </div>
  )
}

export function OrderItems({ items }) {
  return (
    <ul className="divide-y divide-line">
      {items.map((i, idx) => (
        <li key={idx} className="flex items-center gap-4 py-3">
          <Img src={i.image} alt={i.name} className="h-14 w-14 shrink-0 object-cover" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">{i.name}</p>
            <p className="text-sm text-muted">{money(i.price)} × {i.quantity}</p>
          </div>
          <p className="font-semibold">{money(i.price * i.quantity)}</p>
        </li>
      ))}
    </ul>
  )
}

// totals: { subtotal, discount, coupon_code?, lines: [{name, amount}], total }
export function TotalsBox({ totals }) {
  const Row = ({ label, value, strong }) => (
    <div className={`flex justify-between ${strong ? 'border-t border-line pt-3 text-base font-bold text-ink' : 'text-sm text-muted'}`}>
      <span>{label}</span>
      <span className={strong ? '' : 'font-medium text-ink'}>{value}</span>
    </div>
  )
  return (
    <div className="space-y-2.5">
      <Row label="Subtotal" value={money(totals.subtotal)} />
      {totals.discount > 0 && <Row label={`Discount${totals.coupon_code ? ` (${totals.coupon_code})` : ''}`} value={`− ${money(totals.discount)}`} />}
      {(totals.lines || []).map((l) => (
        <Row key={l.name} label={l.name} value={money(l.amount)} />
      ))}
      <Row label="Total" value={money(totals.total)} strong />
    </div>
  )
}

export const orderTotals = (o) => ({
  subtotal: o.subtotal,
  discount: o.discount,
  coupon_code: o.coupon_code,
  lines: o.charge_lines,
  total: o.total,
})
