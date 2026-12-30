import { useState } from 'react'

export const Card = ({ title, children, className = '' }) => (
  <section className={`card ${className}`}>
    {title && <h3>{title}</h3>}
    {children}
  </section>
)
export const Empty = ({ text = 'لا توجد بيانات بعد.' }) => <p className="empty">{text}</p>
export const Badge = ({ children, tone = 'gray' }) => <span className={`badge ${tone}`}>{children}</span>
export const Stat = ({ icon, value, label }) => (
  <div className="stat-card">
    <div className="stat-icon">{icon}</div>
    <div className="stat-value">{value}</div>
    <div className="stat-label">{label}</div>
  </div>
)
export function Field({ label, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  )
}
export function SearchBar({ value, onChange, placeholder = 'ابحث بالاسم…' }) {
  return (
    <div className="search-bar">
      <input value={value} onChange={e => onChange(e.target.value)} placeholder={`🔎 ${placeholder}`} />
    </div>
  )
}
// نموذج صغير بحقول تُدار محلياً؛ onSubmit يستقبل القيم ويعيد رسالة خطأ أو ''
export function MiniForm({ fields, initial = {}, submitLabel = 'حفظ', onSubmit, onCancel }) {
  const [values, setValues] = useState(() => {
    const v = { ...initial }
    fields.forEach(f => { if (v[f.name] === undefined) v[f.name] = f.default ?? '' })
    return v
  })
  const [err, setErr] = useState('')
  const set = (name, val) => setValues(v => ({ ...v, [name]: val }))
  return (
    <form
      className="form-grid"
      onSubmit={e => {
        e.preventDefault()
        const r = onSubmit(values)
        if (r) setErr(r)
        else if (!initial.id) {
          const v = {}
          fields.forEach(f => { v[f.name] = f.default ?? '' })
          setValues(v); setErr('')
        }
      }}
    >
      {fields.map(f => (
        <Field key={f.name} label={f.label}>
          {f.type === 'select' ? (
            <select value={values[f.name]} onChange={e => set(f.name, e.target.value)} required={f.required}>
              {f.placeholder && <option value="">{f.placeholder}</option>}
              {f.options.map(o => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          ) : f.type === 'textarea' ? (
            <textarea value={values[f.name]} onChange={e => set(f.name, e.target.value)}
              placeholder={f.placeholder || ''} required={f.required} rows={3} />
          ) : f.type === 'checkbox' ? (
            <input type="checkbox" checked={!!values[f.name]} onChange={e => set(f.name, e.target.checked)} />
          ) : (
            <input type={f.type || 'text'} value={values[f.name]} min={f.min} max={f.max} step={f.step}
              onChange={e => set(f.name, e.target.value)} placeholder={f.placeholder || ''} required={f.required} />
          )}
        </Field>
      ))}
      {err && <p className="alert-err">{err}</p>}
      <div className="row-actions">
        <button className="btn primary" type="submit">{submitLabel}</button>
        {onCancel && <button className="btn ghost" type="button" onClick={onCancel}>إلغاء</button>}
      </div>
    </form>
  )
}
export const ConfirmDelete = ({ onDelete, label = 'حذف' }) => (
  <button className="btn danger small" type="button"
    onClick={() => { if (window.confirm('متأكد من الحذف؟ لا يمكن التراجع.')) onDelete() }}>
    {label}
  </button>
)
