import { useRef, useState } from 'react'
import { Upload } from 'lucide-react'
import toast from 'react-hot-toast'
import { api } from '../api/client'
import { Img } from '../components/ui'

// One form input for the admin panel. `field.type` picks the control.
export default function Field({ field, value, onChange, options }) {
  const { type = 'text', label, placeholder, help, required } = field
  const common = { required, placeholder, className: 'input' }
  let control

  if (type === 'textarea') {
    control = <textarea {...common} rows={field.rows || 3} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
  } else if (type === 'select') {
    control = (
      <select {...common} value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
        <option value="">Choose…</option>
        {(options || field.options || []).map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    )
  } else if (type === 'checkbox') {
    return (
      <label className="flex cursor-pointer items-center gap-3 border border-line px-4 py-3 text-sm font-medium">
        <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-black" />
        {label}
      </label>
    )
  } else if (type === 'image') {
    control = <ImageInput value={value} onChange={onChange} />
  } else {
    control = (
      <input
        {...common}
        type={type}
        step={type === 'number' ? 'any' : undefined}
        min={type === 'number' ? 0 : undefined}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={type === 'password' ? 'new-password' : 'off'}
      />
    )
  }

  return (
    <div>
      <label className="label">{label}</label>
      {control}
      {help && <p className="mt-1.5 text-xs text-muted">{help}</p>}
    </div>
  )
}

function ImageInput({ value, onChange }) {
  const ref = useRef(null)
  const [busy, setBusy] = useState(false)

  const pick = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setBusy(true)
    try {
      onChange(await api.upload(file))
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex items-center gap-3">
      <Img src={value} className="h-16 w-16 shrink-0 border border-line object-cover" />
      <div className="flex-1 space-y-2">
        <input value={value?.startsWith('data:') ? '' : value ?? ''} onChange={(e) => onChange(e.target.value)} placeholder="Paste an image link, or upload" className="input" />
        <input ref={ref} type="file" accept="image/*" onChange={pick} className="hidden" />
        <button type="button" onClick={() => ref.current.click()} disabled={busy} className="btn btn-outline btn-sm">
          <Upload className="h-3.5 w-3.5" /> {busy ? 'Uploading…' : 'Upload image'}
        </button>
      </div>
    </div>
  )
}
