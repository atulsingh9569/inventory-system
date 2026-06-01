import { useState } from 'react'

const EMPTY = { name: '', sku: '', description: '', price: '', quantity: '' }

function validate(fields) {
  const errors = {}
  if (!fields.name.trim())           errors.name = 'Name is required.'
  if (!fields.sku.trim())            errors.sku  = 'SKU is required.'
  if (!fields.price || Number(fields.price) <= 0)
    errors.price = 'Price must be greater than 0.'
  if (fields.quantity === '' || Number(fields.quantity) < 0)
    errors.quantity = 'Quantity must be 0 or more.'
  return errors
}

export default function ProductForm({ initial, onSubmit, loading }) {
  const [fields, setFields] = useState(initial || EMPTY)
  const [errors, setErrors] = useState({})

  const set = (key) => (e) => setFields((f) => ({ ...f, [key]: e.target.value }))

  const handleSubmit = (e) => {
    e.preventDefault()
    const errs = validate(fields)
    if (Object.keys(errs).length) { setErrors(errs); return }
    setErrors({})
    onSubmit({
      name:        fields.name.trim(),
      sku:         fields.sku.trim().toUpperCase(),
      description: fields.description.trim() || null,
      price:       parseFloat(fields.price),
      quantity:    parseInt(fields.quantity, 10),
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
        {field('name', 'Product Name', { placeholder: 'e.g. Wireless Keyboard' })}
        {field('sku',  'SKU',          { placeholder: 'e.g. WKB-001' })}
      </div>
      <div>
        <label className="label">Description</label>
        <textarea
          className="input resize-none"
          rows={3}
          value={fields.description}
          onChange={set('description')}
          placeholder="Optional product description…"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        {field('price',    'Price (₹)',      { type: 'number', step: '0.01', min: '0.01', placeholder: '0.00' })}
        {field('quantity', 'Stock Quantity', { type: 'number', min: '0',     placeholder: '0'    })}
      </div>
      <div className="flex gap-2 justify-end pt-2">
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Saving…' : initial ? 'Save Changes' : 'Create Product'}
        </button>
      </div>
    </form>
  )
}
