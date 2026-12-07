import { useEffect, useState } from 'react'
import { CalendarCheck, Clock, MapPin, Phone } from 'lucide-react'
import toast from 'react-hot-toast'
import { api } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useSettings } from '../context/SettingsContext'
import { formatDate } from '../utils/format'
import { PageHeader } from '../components/ui'

export default function Reservation() {
  const { user } = useAuth()
  const { settings } = useSettings()
  const today = new Date().toISOString().slice(0, 10)
  const blank = { name: user?.name || '', email: user?.email || '', phone: user?.phone || '', date: today, time: '19:00', guests: 2, message: '' }
  const [form, setForm] = useState(blank)
  const [busy, setBusy] = useState(false)
  const [booked, setBooked] = useState(null)
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  // The account loads a moment after the page; fill in what the customer has not typed yet.
  useEffect(() => {
    if (!user) return
    setForm((f) => ({ ...f, name: f.name || user.name || '', email: f.email || user.email || '', phone: f.phone || user.phone || '' }))
  }, [user])

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      setBooked(await api.post('/reservations', form))
      setForm(blank)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <PageHeader title="Book a table" text="Tell us when you are coming and we will keep a table ready." />
      <div className="wrap grid gap-10 py-10 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {booked ? (
            <div className="card flex flex-col items-center px-6 py-14 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600"><CalendarCheck className="h-8 w-8" /></span>
              <h2 className="mt-5 text-3xl font-semibold">Request received</h2>
              <p className="mt-3 max-w-md text-muted">
                Table for {booked.guests} on {formatDate(booked.date)} at {booked.time}. We will call {booked.phone} to confirm.
              </p>
              <button onClick={() => setBooked(null)} className="btn btn-outline mt-6">Book another table</button>
            </div>
          ) : (
            <form onSubmit={submit} className="card grid gap-4 p-6 sm:grid-cols-2 sm:p-8">
              <div>
                <label className="label">Your name</label>
                <input required value={form.name} onChange={set('name')} className="input" />
              </div>
              <div>
                <label className="label">Phone number</label>
                <input required value={form.phone} onChange={set('phone')} placeholder="01XXXXXXXXX" className="input" />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Email <span className="font-normal text-muted">(optional)</span></label>
                <input type="email" value={form.email} onChange={set('email')} className="input" />
              </div>
              <div>
                <label className="label">Date</label>
                <input required type="date" min={today} value={form.date} onChange={set('date')} className="input" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Time</label>
                  <input required type="time" value={form.time} onChange={set('time')} className="input" />
                </div>
                <div>
                  <label className="label">Guests</label>
                  <input required type="number" min={1} max={30} value={form.guests} onChange={set('guests')} className="input" />
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="label">Anything we should know? <span className="font-normal text-muted">(optional)</span></label>
                <textarea value={form.message} onChange={set('message')} rows={3} placeholder="Birthday, high chair, window seat…" className="input resize-none" />
              </div>
              <div className="sm:col-span-2">
                <button disabled={busy} className="btn btn-primary">{busy ? 'Sending…' : 'Request reservation'}</button>
              </div>
            </form>
          )}
        </div>

        <aside className="card h-fit space-y-5 p-6 text-sm">
          <h3 className="text-xl font-semibold">Visit us</h3>
          <p className="flex gap-3"><MapPin className="h-4 w-4 shrink-0 text-gold-deep" /> {settings.address}</p>
          <p className="flex gap-3"><Clock className="h-4 w-4 shrink-0 text-gold-deep" /> {settings.opening_hours}</p>
          <p className="flex gap-3"><Phone className="h-4 w-4 shrink-0 text-gold-deep" /> {settings.phone}</p>
        </aside>
      </div>
    </>
  )
}
