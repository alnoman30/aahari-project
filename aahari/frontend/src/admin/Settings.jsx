import { useState } from 'react'
import toast from 'react-hot-toast'
import { api } from '../api/client'
import { useSettings } from '../context/SettingsContext'
import Field from './Field'

const sections = [
  ['Brand', [
    { name: 'site_name', label: 'Restaurant name', required: true },
    { name: 'tagline', label: 'Tagline', type: 'textarea', rows: 2 },
  ]],
  ['About section (home page)', [
    { name: 'about_title', label: 'Heading' },
    { name: 'about_text', label: 'Text', type: 'textarea', rows: 5 },
    { name: 'about_image', label: 'Image', type: 'image' },
    { name: 'reserve_image', label: 'Photo behind the "Book a table" band', type: 'image' },
  ]],
  ['Contact', [
    { name: 'phone', label: 'Phone' },
    { name: 'email', label: 'Email', type: 'email' },
    { name: 'address', label: 'Address' },
    { name: 'opening_hours', label: 'Opening hours' },
    { name: 'facebook', label: 'Facebook page link' },
    { name: 'instagram', label: 'Instagram link' },
  ]],
]

export default function Settings() {
  const { settings, setSettings } = useSettings()
  const [form, setForm] = useState(settings)
  const [saving, setSaving] = useState(false)

  const save = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const saved = await api.put('/admin/settings', form)
      setSettings((s) => ({ ...s, ...saved }))
      toast.success('Settings saved')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={save} className="max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold">Website settings</h1>
        <button disabled={saving} className="btn btn-primary">{saving ? 'Saving…' : 'Save settings'}</button>
      </div>
      {sections.map(([title, fields]) => (
        <div key={title} className="card space-y-4 p-6">
          <h3 className="text-lg font-semibold">{title}</h3>
          {fields.map((f) => (
            <Field key={f.name} field={f} value={form[f.name]} onChange={(v) => setForm((s) => ({ ...s, [f.name]: v }))} />
          ))}
        </div>
      ))}
    </form>
  )
}
