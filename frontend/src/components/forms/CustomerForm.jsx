import { useState } from 'react'

const EMPTY = { name: '', email: '', phone: '', address: '' }

function validate(fields) {
  const errors = {}
  if (!fields.name.trim())  errors.name  = 'Name is required.'
  if (!fields.email.trim()) errors.email = 'Email is required.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email))
    errors.email = 'Enter a valid email address.'
  return errors
}

export default function CustomerForm({ initial, onSubmit, loading }) {
  const [fields, setFields] = useState(initial || EMPTY)
  const [errors, setErrors] = useState({})

  const set = (key) => (e) => setFields((f) => ({ ...f, [key]: e.target.value }))

  const handleSubmit = (e) => {
    e.preventDefault()
    const errs = validate(fields)
    if (Object.keys(errs).length) { setErrors(errs); return }
    setErrors({})
    onSubmit({
      name:    fields.name.trim(),
      email:   fields.email.trim().toLowerCase(),
      phone:   fields.phone.trim()   || null,
      address: fields.address.trim() || null,
    })
  }

  const field = (key, label, props = {}) => (
    <div>
      <label className="label">{label}</label>
      <input
        className={`input ${errors[key] ? 'error' : ''}`}
        value={fields[key]}
        onChange={set(key)}
        {...props}
      />
      {errors[key] && <p className="mt-1 text-xs" style={{ color: 'var(--danger)' }}>{errors[key]}</p>}
    </div>
  )

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        {field('name',  'Full Name',     { placeholder: 'e.g. Jane Doe' })}
        {field('email', 'Email Address', { type: 'email', placeholder: 'jane@example.com' })}
      </div>
      <div className="grid grid-cols-2 gap-4">
        {field('phone', 'Phone (optional)', { placeholder: '+91 98765 43210' })}
        {field('address', 'Address (optional)', { placeholder: 'Street, City' })}
      </div>
      <div className="flex gap-2 justify-end pt-2">
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Saving…' : initial ? 'Save Changes' : 'Create Customer'}
        </button>
      </div>
    </form>
  )
}
