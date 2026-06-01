import { useState, useEffect } from 'react'
import { Plus, Trash2, AlertCircle } from 'lucide-react'
import { productsApi, customersApi } from '../../api/client'

const EMPTY_ITEM = () => ({ product_id: '', quantity: 1 })

export default function OrderForm({ onSubmit, loading }) {
  const [customers, setCustomers]   = useState([])
  const [products, setProducts]     = useState([])
  const [customerId, setCustomerId] = useState('')
  const [items, setItems]           = useState([EMPTY_ITEM()])
  const [notes, setNotes]           = useState('')
  const [errors, setErrors]         = useState({})
  const [fetching, setFetching]     = useState(true)

  useEffect(() => {
    Promise.all([
      customersApi.list({ limit: 500 }),
      productsApi.list({ limit: 500 }),
    ]).then(([c, p]) => {
      setCustomers(c.data)
      setProducts(p.data)
    }).finally(() => setFetching(false))
  }, [])

  const addItem    = ()      => setItems((prev) => [...prev, EMPTY_ITEM()])
  const removeItem = (idx)   => setItems((prev) => prev.filter((_, i) => i !== idx))
  const setItem    = (idx, key, val) =>
    setItems((prev) => prev.map((it, i) => i === idx ? { ...it, [key]: val } : it))

  const productMap = Object.fromEntries(products.map((p) => [p.id, p]))

  // Live subtotal preview
  const lineSubtotal = (item) => {
    const p = productMap[item.product_id]
    if (!p || !item.quantity) return null
    return (parseFloat(p.price) * parseInt(item.quantity, 10)).toFixed(2)
  }
  const grandTotal = items.reduce((sum, item) => {
    const p = productMap[item.product_id]
    if (!p || !item.quantity) return sum
    return sum + parseFloat(p.price) * parseInt(item.quantity, 10)
  }, 0)

  function validate() {
    const errs = {}
    if (!customerId) errs.customer = 'Select a customer.'
    items.forEach((item, i) => {
      if (!item.product_id) errs[`product_${i}`] = 'Select a product.'
      if (!item.quantity || item.quantity < 1) errs[`qty_${i}`] = 'Min 1.'
      const p = productMap[item.product_id]
      if (p && parseInt(item.quantity, 10) > p.quantity)
        errs[`qty_${i}`] = `Only ${p.quantity} in stock.`
    })
    // Duplicate products
    const ids = items.map((it) => it.product_id).filter(Boolean)
    if (ids.length !== new Set(ids).size) errs.items = 'Duplicate products — combine quantities.'
    return errs
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setErrors({})
    onSubmit({
      customer_id: parseInt(customerId, 10),
      notes:       notes.trim() || null,
      items: items.map((it) => ({
        product_id: parseInt(it.product_id, 10),
        quantity:   parseInt(it.quantity, 10),
      })),
    })
  }

  if (fetching) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => <div key={i} className="skeleton h-10" />)}
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Customer */}
      <div>
        <label className="label">Customer</label>
        <select
          className={`input ${errors.customer ? 'error' : ''}`}
          value={customerId}
          onChange={(e) => setCustomerId(e.target.value)}
        >
          <option value="">— Select customer —</option>
          {customers.map((c) => (
            <option key={c.id} value={c.id}>{c.name} ({c.email})</option>
          ))}
        </select>
        {errors.customer && <p className="mt-1 text-xs" style={{ color: 'var(--danger)' }}>{errors.customer}</p>}
      </div>

      {/* Order items */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="label mb-0">Order Items</label>
          <button type="button" className="btn-ghost text-xs py-1 px-2" onClick={addItem}>
            <Plus size={13} /> Add Item
          </button>
        </div>

        {errors.items && (
          <div className="flex items-center gap-2 mb-2 p-2 rounded-lg text-xs" style={{ background: 'var(--danger-dim)', color: 'var(--danger)' }}>
            <AlertCircle size={13} /> {errors.items}
          </div>
        )}

        <div className="space-y-2">
          {items.map((item, idx) => {
            const p = productMap[item.product_id]
            const sub = lineSubtotal(item)
            return (
              <div
                key={idx}
                className="flex gap-2 items-start p-3 rounded-xl"
                style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}
              >
                {/* Product select */}
                <div className="flex-1 min-w-0">
                  <select
                    className={`input text-xs py-1.5 ${errors[`product_${idx}`] ? 'error' : ''}`}
                    value={item.product_id}
                    onChange={(e) => setItem(idx, 'product_id', e.target.value)}
                  >
                    <option value="">— Product —</option>
                    {products.map((pr) => (
                      <option key={pr.id} value={pr.id} disabled={pr.quantity === 0}>
                        {pr.name} · ₹{parseFloat(pr.price).toFixed(2)} · {pr.quantity} left
                      </option>
                    ))}
                  </select>
                  {errors[`product_${idx}`] && (
                    <p className="mt-0.5 text-xs" style={{ color: 'var(--danger)' }}>{errors[`product_${idx}`]}</p>
                  )}
                </div>

                {/* Quantity */}
                <div className="w-20 shrink-0">
                  <input
                    type="number"
                    min="1"
                    max={p?.quantity}
                    className={`input text-xs py-1.5 ${errors[`qty_${idx}`] ? 'error' : ''}`}
                    value={item.quantity}
                    onChange={(e) => setItem(idx, 'quantity', e.target.value)}
                    placeholder="Qty"
                  />
                  {errors[`qty_${idx}`] && (
                    <p className="mt-0.5 text-xs" style={{ color: 'var(--danger)' }}>{errors[`qty_${idx}`]}</p>
                  )}
                </div>

                {/* Subtotal */}
                <div className="w-20 shrink-0 flex items-center justify-end pt-1.5">
                  <span className="text-xs font-mono" style={{ color: sub ? 'var(--brand)' : 'var(--text-muted)' }}>
                    {sub ? `₹${sub}` : '—'}
                  </span>
                </div>

                {/* Remove */}
                <button
                  type="button"
                  onClick={() => removeItem(idx)}
                  disabled={items.length === 1}
                  className="mt-1 shrink-0 disabled:opacity-30"
                  style={{ color: 'var(--text-muted)' }}
                  onMouseEnter={e => e.currentTarget.style.color = 'var(--danger)'}
                  onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            )
          })}
        </div>
      </div>

      {/* Grand total preview */}
      {grandTotal > 0 && (
        <div
          className="flex items-center justify-between px-4 py-3 rounded-xl"
          style={{ background: 'var(--brand-dim)', border: '1px solid rgba(21,179,113,0.2)' }}
        >
          <span className="text-sm font-medium" style={{ color: 'var(--brand)' }}>Estimated Total</span>
          <span className="text-lg font-bold font-mono" style={{ color: 'var(--brand)', fontFamily: 'JetBrains Mono, monospace' }}>
            ₹{grandTotal.toFixed(2)}
          </span>
        </div>
      )}

      {/* Notes */}
      <div>
        <label className="label">Notes (optional)</label>
        <textarea
          className="input resize-none"
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Any special instructions…"
        />
      </div>

      <div className="flex gap-2 justify-end pt-1">
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Placing Order…' : 'Place Order'}
        </button>
      </div>
    </form>
  )
}
