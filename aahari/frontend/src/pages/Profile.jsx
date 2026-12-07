import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { api } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { formatDate } from '../utils/format'
import { Badge, PageHeader } from '../components/ui'

export default function Profile() {
  const { user, updateProfile } = useAuth()
  const [form, setForm] = useState({ name: user.name || '', phone: user.phone || '', address: user.address || '', password: '' })
  const [busy, setBusy] = useState(false)
  const [reservations, setReservations] = useState([])
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  useEffect(() => {
    api.get('/reservations').then(setReservations).catch(() => {})
  }, [])

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      const data = { ...form }
      if (!data.password) delete data.password
      await updateProfile(data)
      setForm((f) => ({ ...f, password: '' }))
      toast.success('Profile saved')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <PageHeader title="My profile" text={user.email} />
      <div className="wrap grid gap-8 py-10 lg:grid-cols-2">
        <form onSubmit={submit} className="card h-fit space-y-4 p-6 sm:p-8">
          <h3 className="text-xl font-semibold">Your details</h3>
          <div>
            <label className="label">Full name</label>
            <input required value={form.name} onChange={set('name')} className="input" />
          </div>
          <div>
            <label className="label">Phone number</label>
            <input value={form.phone} onChange={set('phone')} className="input" />
          </div>
          <div>
            <label className="label">Default delivery address</label>
            <textarea value={form.address} onChange={set('address')} rows={3} className="input resize-none" />
          </div>
          <div>
            <label className="label">New password <span className="font-normal text-muted">(leave empty to keep the current one)</span></label>
            <input type="password" minLength={6} value={form.password} onChange={set('password')} className="input" autoComplete="new-password" />
          </div>
          <button disabled={busy} className="btn btn-primary">{busy ? 'Saving…' : 'Save changes'}</button>
        </form>

        <div className="card h-fit p-6 sm:p-8">
          <h3 className="mb-4 text-xl font-semibold">My table bookings</h3>
          {reservations.length === 0 ? (
            <p className="text-sm text-muted">You have not booked a table yet.</p>
          ) : (
            <ul className="divide-y divide-line">
              {reservations.map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div>
                    <p className="font-semibold">{formatDate(r.date)} · {r.time}</p>
                    <p className="text-muted">{r.guests} guests</p>
                  </div>
                  <Badge status={r.status === 'confirmed' ? 'delivered' : r.status}>{r.status}</Badge>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  )
}
