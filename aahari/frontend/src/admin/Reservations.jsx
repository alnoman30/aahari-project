import { useCallback, useEffect, useState } from 'react'
import { Check, Trash2, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { api } from '../api/client'
import { formatDate } from '../utils/format'
import { Badge, Loader } from '../components/ui'

export default function Reservations() {
  const [rows, setRows] = useState(null)

  const load = useCallback(() => api.get('/admin/reservations').then(setRows).catch((e) => toast.error(e.message)), [])
  useEffect(() => {
    load()
  }, [load])

  const setStatus = async (r, status) => {
    try {
      await api.put(`/admin/reservations/${r.id}`, { status })
      toast.success(`Reservation ${status}`)
      load()
    } catch (e) {
      toast.error(e.message)
    }
  }

  const remove = async (r) => {
    if (!window.confirm('Delete this reservation?')) return
    try {
      await api.delete(`/admin/reservations/${r.id}`)
      load()
    } catch (e) {
      toast.error(e.message)
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">Reservations</h1>
      <div className="card overflow-hidden">
        {!rows ? (
          <Loader />
        ) : rows.length === 0 ? (
          <p className="px-6 py-14 text-center text-sm text-muted">No table bookings yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-line bg-soft/60 text-left text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-5 py-3">Guest</th>
                  <th className="px-3 py-3">When</th>
                  <th className="px-3 py-3">Guests</th>
                  <th className="px-3 py-3">Message</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td className="px-5 py-3.5">
                      <p className="font-medium">{r.name}</p>
                      <p className="text-xs text-muted">{r.phone}{r.email ? ` · ${r.email}` : ''}</p>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5">{formatDate(r.date)} · {String(r.time).slice(0, 5)}</td>
                    <td className="px-3 py-3.5">{r.guests}</td>
                    <td className="max-w-56 px-3 py-3.5 text-muted">{r.message || '—'}</td>
                    <td className="px-3 py-3.5"><Badge status={r.status === 'confirmed' ? 'delivered' : r.status}>{r.status}</Badge></td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-1.5">
                        {r.status !== 'confirmed' && <IconBtn title="Confirm" onClick={() => setStatus(r, 'confirmed')} className="text-emerald-600"><Check className="h-4 w-4" /></IconBtn>}
                        {r.status !== 'cancelled' && <IconBtn title="Cancel" onClick={() => setStatus(r, 'cancelled')} className="text-amber-600"><X className="h-4 w-4" /></IconBtn>}
                        <IconBtn title="Delete" onClick={() => remove(r)} className="text-red-600"><Trash2 className="h-4 w-4" /></IconBtn>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

function IconBtn({ children, className = '', ...props }) {
  return (
    <button {...props} className={`flex h-9 w-9 cursor-pointer items-center justify-center border border-line bg-white hover:border-ink ${className}`}>
      {children}
    </button>
  )
}
