import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import { DEMO } from '../api/client'

function Shell({ title, text, children, footer }) {
  return (
    <div className="wrap flex justify-center py-16">
      <div className="w-full max-w-md">
        <h1 className="text-4xl font-semibold">{title}</h1>
        <p className="mt-2 text-muted">{text}</p>
        <div className="card mt-8 p-6 sm:p-8">{children}</div>
        <p className="mt-6 text-center text-sm text-muted">{footer}</p>
      </div>
    </div>
  )
}

function useAuthForm(action, initial) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState(initial)
  const [busy, setBusy] = useState(false)
  const from = location.state?.from
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      const u = await action(form)
      toast.success(`Welcome, ${u.name}`)
      navigate(from || (u.role === 'admin' ? '/admin' : '/'), { replace: true })
    } catch (err) {
      toast.error(err.message)
      setBusy(false)
    }
  }
  return { user, form, setForm, set, busy, submit, from }
}

export function Login() {
  const { login } = useAuth()
  const f = useAuthForm((d) => login(d.email, d.password), { email: '', password: '' })
  if (f.user && !f.busy) return <Navigate to="/" replace />

  return (
    <Shell
      title="Welcome back"
      text="Log in to order, track deliveries and rate dishes."
      footer={<>New here? <Link to="/register" state={{ from: f.from }} className="font-medium underline decoration-gold decoration-2 underline-offset-4">Create an account</Link></>}
    >
      <form onSubmit={f.submit} className="space-y-4">
        <div>
          <label className="label">Email</label>
          <input required type="email" value={f.form.email} onChange={f.set('email')} className="input" autoComplete="email" />
        </div>
        <div>
          <label className="label">Password</label>
          <input required type="password" value={f.form.password} onChange={f.set('password')} className="input" autoComplete="current-password" />
        </div>
        <button disabled={f.busy} className="btn btn-primary w-full">{f.busy ? 'Logging in…' : 'Log in'}</button>
      </form>
      {DEMO && (
        <div className="mt-5 grid grid-cols-2 gap-2 border-t border-line pt-5">
          <button type="button" onClick={() => f.setForm({ email: 'customer@demo.com', password: 'password' })} className="btn btn-outline btn-sm">Fill demo customer</button>
          <button type="button" onClick={() => f.setForm({ email: 'admin@demo.com', password: 'password' })} className="btn btn-outline btn-sm">Fill demo admin</button>
        </div>
      )}
    </Shell>
  )
}

export function Register() {
  const { register } = useAuth()
  const f = useAuthForm(register, { name: '', email: '', phone: '', password: '' })
  if (f.user && !f.busy) return <Navigate to="/" replace />

  return (
    <Shell
      title="Create your account"
      text="It takes less than a minute."
      footer={<>Already have an account? <Link to="/login" state={{ from: f.from }} className="font-medium underline decoration-gold decoration-2 underline-offset-4">Log in</Link></>}
    >
      <form onSubmit={f.submit} className="space-y-4">
        <div>
          <label className="label">Full name</label>
          <input required value={f.form.name} onChange={f.set('name')} className="input" autoComplete="name" />
        </div>
        <div>
          <label className="label">Email</label>
          <input required type="email" value={f.form.email} onChange={f.set('email')} className="input" autoComplete="email" />
        </div>
        <div>
          <label className="label">Phone number</label>
          <input required value={f.form.phone} onChange={f.set('phone')} placeholder="01XXXXXXXXX" className="input" autoComplete="tel" />
        </div>
        <div>
          <label className="label">Password</label>
          <input required type="password" minLength={6} value={f.form.password} onChange={f.set('password')} className="input" autoComplete="new-password" />
          <p className="mt-1.5 text-xs text-muted">At least 6 characters.</p>
        </div>
        <button disabled={f.busy} className="btn btn-primary w-full">{f.busy ? 'Creating account…' : 'Create account'}</button>
      </form>
    </Shell>
  )
}
