import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { api } from '../api/client'
import { formatDateTime, money, PAYMENT_LABEL, STATUS_LABEL } from '../utils/format'
import { OrderItems, orderTotals, TotalsBox } from '../components/OrderParts'
import { Badge, Loader, Modal } from '../components/ui'

const TABS = ['', 'pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled']

export default function Orders() {
  const [status, setStatus] = useState('')
  const [orders, setOrders] = useState(null)
  const [riders, setRiders] = useState([])
  const [open, setOpen] = useState(null)

  const load = useCallback(() => {
    return api.get('/admin/orders', status ? { status } : undefined).then(setOrders).catch((e) => toast.error(e.message))
  }, [status])

  useEffect(() => {
    setOrders(null)
    load()
  }, [load])

  useEffect(() => {
    api.get('/admin/users', { role: 'delivery' }).then(setRiders).catch(() => {})
  }, [])

  const update = async (patch) => {
    try {
      const saved = await api.put(`/admin/orders/${open.id}`, patch)
      setOpen(saved)
      toast.success('Order updated')
      load()
    } catch (e) {
      toast.error(e.message)
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">Orders</h1>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setStatus(t)}
            className={`shrink-0 cursor-pointer border px-4 py-2 text-sm font-medium ${status === t ? 'border-ink bg-ink text-white' : 'border-line bg-white hover:border-ink'}`}
          >
            {t ? STATUS_LABEL[t] : 'All'}
          </button>
        ))}
      </div>

      <div className="card overflow-hidden">
        {!orders ? (
          <Loader />
        ) : orders.length === 0 ? (
          <p className="px-6 py-14 text-center text-sm text-muted">No orders here yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-line bg-soft/60 text-left text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-5 py-3">Order</th>
                  <th className="px-3 py-3">Customer</th>
                  <th className="px-3 py-3">Placed</th>
                  <th className="px-3 py-3">Payment</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {orders.map((o) => (
                  <tr key={o.id} onClick={() => setOpen(o)} className="cursor-pointer hover:bg-soft/60">
                    <td className="whitespace-nowrap px-5 py-3.5 font-semibold">{o.order_number}</td>
                    <td className="px-3 py-3.5">
                      <p className="font-medium">{o.customer_name}</p>
                      <p className="text-xs text-muted">{o.phone}</p>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5 text-muted">{formatDateTime(o.created_at)}</td>
                    <td className="whitespace-nowrap px-3 py-3.5">
                      <span className="mr-2 uppercase text-muted">{o.payment_method}</span>
                      <Badge status={o.payment_status} />
                    </td>
                    <td className="px-3 py-3.5"><Badge status={o.status} /></td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-right font-semibold">{money(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {open && (
        <Modal title={`Order ${open.order_number}`} onClose={() => setOpen(null)} wide>
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <h4 className="mb-1 text-sm font-semibold">Items</h4>
              <OrderItems items={open.items} />
              <div className="mt-4 bg-soft p-4">
                <TotalsBox totals={orderTotals(open)} />
              </div>
            </div>

            <div className="space-y-4">
              <div className=" border border-line p-4 text-sm">
                <p className="font-semibold">{open.customer_name} · {open.phone}</p>
                <p className="mt-1 text-muted">{open.address}</p>
                {open.note && <p className="mt-2 text-muted">Note: {open.note}</p>}
                <p className="mt-2 text-xs text-muted">{PAYMENT_LABEL[open.payment_method]} · placed {formatDateTime(open.created_at)}</p>
              </div>

              <div>
                <label className="label">Order status</label>
                <select value={open.status} onChange={(e) => update({ status: e.target.value })} className="input">
                  {TABS.filter(Boolean).map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Payment</label>
                <select value={open.payment_status} onChange={(e) => update({ payment_status: e.target.value })} className="input">
                  <option value="unpaid">Unpaid</option>
                  <option value="paid">Paid</option>
                </select>
              </div>
              <div>
                <label className="label">Delivery rider</label>
                <select value={open.delivery_man_id || ''} onChange={(e) => update({ delivery_man_id: e.target.value || null })} className="input">
                  <option value="">Not assigned</option>
                  {riders.map((r) => <option key={r.id} value={r.id}>{r.name} ({r.phone})</option>)}
                </select>
              </div>
              <LocationNote key={open.id} value={open.location_note} onSave={(location_note) => update({ location_note })} />
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

// Short text the customer sees on the tracking page, e.g. "Rider is at Gulshan 2".
function LocationNote({ value, onSave }) {
  const [text, setText] = useState(value || '')
  return (
    <div>
      <label className="label">Location update for the customer</label>
      <div className="flex gap-2">
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Rider is near…" className="input" />
        <button onClick={() => onSave(text)} className="btn btn-dark shrink-0">Save</button>
      </div>
    </div>
  )
}
