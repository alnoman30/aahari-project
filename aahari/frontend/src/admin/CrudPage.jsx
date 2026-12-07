import { useCallback, useEffect, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { api } from '../api/client'
import { formatDate, money } from '../utils/format'
import { Img, Loader, Modal } from '../components/ui'
import Field from './Field'

// A complete list + add/edit/delete screen driven by a config object
// (see resources.js). Every simple admin page reuses this component.
export default function CrudPage({ title, singular, resource, params, columns, fields, defaults = {}, canCreate = true }) {
  const [rows, setRows] = useState(null)
  const [editing, setEditing] = useState(null) // null = closed, {} = new, row = edit
  const [form, setForm] = useState({})
  const [saving, setSaving] = useState(false)
  const [options, setOptions] = useState({})

  const load = useCallback(() => {
    return api.get(`/admin/${resource}`, params).then(setRows).catch((e) => toast.error(e.message))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resource, JSON.stringify(params)])

  useEffect(() => {
    setRows(null)
    load()
    // Fill dropdowns whose choices come from another list (e.g. categories).
    fields
      .filter((f) => f.optionsFrom)
      .forEach((f) =>
        api
          .get(`/admin/${f.optionsFrom}`)
          .then((list) => setOptions((o) => ({ ...o, [f.name]: list.map((x) => ({ value: x.id, label: x.name })) })))
          .catch(() => {}),
      )
  }, [load, fields])

  const openForm = (row) => {
    setForm(row ? { ...row, password: '' } : { ...defaults })
    setEditing(row || {})
  }

  const save = async (e) => {
    e.preventDefault()
    const data = {}
    for (const f of fields) {
      let v = form[f.name]
      if (f.type === 'number' || f.optionsFrom) v = v === '' || v == null ? null : Number(v)
      else if (f.type === 'checkbox') v = !!v
      else if (f.type === 'date') v = v || null
      if (f.type === 'password' && !v) continue
      data[f.name] = v
    }
    setSaving(true)
    try {
      if (editing.id) await api.put(`/admin/${resource}/${editing.id}`, data)
      else await api.post(`/admin/${resource}`, data)
      toast.success('Saved')
      setEditing(null)
      load()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const remove = async (row) => {
    if (!window.confirm(`Delete this ${singular}? This cannot be undone.`)) return
    try {
      await api.delete(`/admin/${resource}/${row.id}`)
      toast.success('Deleted')
      load()
    } catch (err) {
      toast.error(err.message)
    }
  }

  const cell = (row, c) => {
    const v = c.get ? c.get(row) : row[c.key]
    if (c.type === 'image') return <Img src={v} className="h-12 w-12 object-cover" />
    if (c.type === 'money') return v == null || v === '' ? '—' : money(v)
    if (c.type === 'date') return v ? formatDate(v) : '—'
    if (c.type === 'bool')
      return (
        <span className={` px-2.5 py-1 text-xs font-semibold ${v ? 'bg-emerald-50 text-emerald-700' : 'bg-soft text-muted'}`}>
          {v ? c.yes || 'Yes' : c.no || 'No'}
        </span>
      )
    return v == null || v === '' ? '—' : String(v)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold">{title}</h1>
        {canCreate && (
          <button onClick={() => openForm(null)} className="btn btn-primary">
            <Plus className="h-4 w-4" /> Add {singular}
          </button>
        )}
      </div>

      <div className="card overflow-hidden">
        {!rows ? (
          <Loader />
        ) : rows.length === 0 ? (
          <p className="px-6 py-14 text-center text-sm text-muted">Nothing here yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-line bg-soft/60 text-left text-xs uppercase tracking-wide text-muted">
                <tr>
                  {columns.map((c) => <th key={c.label} className="px-5 py-3">{c.label}</th>)}
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((row) => (
                  <tr key={row.id}>
                    {columns.map((c) => (
                      <td key={c.label} className={`px-5 py-3 ${c.strong ? 'font-semibold' : ''} ${c.wrap ? 'max-w-64' : 'whitespace-nowrap'}`}>
                        {cell(row, c)}
                      </td>
                    ))}
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-1.5">
                        <button onClick={() => openForm(row)} title="Edit" className="flex h-9 w-9 cursor-pointer items-center justify-center border border-line bg-white hover:border-ink"><Pencil className="h-4 w-4" /></button>
                        <button onClick={() => remove(row)} title="Delete" className="flex h-9 w-9 cursor-pointer items-center justify-center border border-line bg-white text-red-600 hover:border-red-600"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editing && (
        <Modal title={`${editing.id ? 'Edit' : 'Add'} ${singular}`} onClose={() => setEditing(null)}>
          <form onSubmit={save} className="space-y-4">
            {fields
              .filter((f) => !(f.createOnly && editing.id))
              .map((f) => (
                <Field
                  key={f.name}
                  field={{ ...f, required: f.type === 'password' ? !editing.id : f.required }}
                  value={form[f.name]}
                  options={options[f.name]}
                  onChange={(v) => setForm((s) => ({ ...s, [f.name]: v }))}
                />
              ))}
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditing(null)} className="btn btn-outline">Cancel</button>
              <button disabled={saving} className="btn btn-primary">{saving ? 'Saving…' : 'Save'}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
