import { useState, useEffect, useCallback } from 'react'
import { Plus, Trash2, ShoppingCart, ChevronDown, ChevronUp, Eye } from 'lucide-react'
import toast from 'react-hot-toast'
import { ordersApi } from '../api/client'
import PageHeader from '../components/PageHeader'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import OrderForm from '../components/forms/OrderForm'

const STATUS_OPTIONS = ['pending','confirmed','shipped','delivered','cancelled']

const STATUS_STYLE = {
  pending:   'badge-yellow',
  confirmed: 'badge-blue',
  shipped:   'badge-blue',
  delivered: 'badge-green',
  cancelled: 'badge-red',
}

function OrderDetailRow({ order }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <tr>
        <td>
          <span className="font-mono text-xs px-2 py-0.5 rounded" style={{ background: 'var(--bg-overlay)', color: 'var(--text-secondary)' }}>
            #{order.id}
          </span>
        </td>
        <td>
          <div>
            <p className="font-medium">{order.customer.name}</p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{order.customer.email}</p>
          </div>
        </td>
        <td>
          <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            {order.items.length} item{order.items.length !== 1 ? 's' : ''}
          </span>
        </td>
        <td>
          <span className="font-mono font-semibold" style={{ color: 'var(--brand)' }}>
            ₹{parseFloat(order.total_price).toFixed(2)}
          </span>
        </td>
        <td>
          <span className={`badge ${STATUS_STYLE[order.status] || 'badge-gray'}`}>
            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
          </span>
        </td>
        <td>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {new Date(order.created_at).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}
          </p>
        </td>
        <td>
          <button
            className="btn-ghost py-1 px-2 text-xs"
            onClick={() => setOpen(!open)}
          >
            <Eye size={12} />
            {open ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          </button>
        </td>
      </tr>

      {/* Expanded detail */}
      {open && (
        <tr>
          <td colSpan={7} style={{ background: 'var(--bg-elevated)', padding: 0 }}>
            <div className="px-6 py-4 space-y-3">
              {/* Items breakdown */}
              <div className="rounded-xl overflow-hidden" style={{ border: '1px solid var(--border)' }}>
                <table className="w-full text-sm">
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border)' }}>
                      <th className="text-left px-4 py-2 text-xs uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Product</th>
                      <th className="text-left px-4 py-2 text-xs uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>SKU</th>
                      <th className="text-right px-4 py-2 text-xs uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Unit Price</th>
                      <th className="text-right px-4 py-2 text-xs uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Qty</th>
                      <th className="text-right px-4 py-2 text-xs uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {order.items.map((item) => (
                      <tr key={item.id} style={{ borderBottom: '1px solid var(--border)' }}>
                        <td className="px-4 py-2 font-medium">{item.product.name}</td>
                        <td className="px-4 py-2">
                          <span className="font-mono text-xs px-1.5 py-0.5 rounded" style={{ background: 'var(--bg-base)', color: 'var(--text-secondary)' }}>
                            {item.product.sku}
                          </span>
                        </td>
                        <td className="px-4 py-2 text-right font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
                          ₹{parseFloat(item.unit_price).toFixed(2)}
                        </td>
                        <td className="px-4 py-2 text-right font-mono">{item.quantity}</td>
                        <td className="px-4 py-2 text-right font-mono font-semibold" style={{ color: 'var(--brand)' }}>
                          ₹{parseFloat(item.subtotal).toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td colSpan={4} className="px-4 py-2 text-right text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                        Total
                      </td>
                      <td className="px-4 py-2 text-right font-mono font-bold" style={{ color: 'var(--brand)' }}>
                        ₹{parseFloat(order.total_price).toFixed(2)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {order.notes && (
                <p className="text-xs italic px-1" style={{ color: 'var(--text-secondary)' }}>
                  Note: {order.notes}
                </p>
              )}
            </div>
          </td>
        </tr>
      )}
    </>
  )
}

export default function Orders() {
  const [orders,      setOrders]      = useState([])
  const [loading,     setLoading]     = useState(true)
  const [saving,      setSaving]      = useState(false)
  const [deleting,    setDeleting]    = useState(false)
  const [updatingId,  setUpdatingId]  = useState(null)

  const [createOpen,   setCreateOpen]   = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const load = useCallback(() => {
    setLoading(true)
    ordersApi.list({ limit: 500 })
      .then((r) => setOrders(r.data))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { load() }, [load])

  const handleCreate = async (data) => {
    setSaving(true)
    try {
      await ordersApi.create(data)
      toast.success('Order placed successfully!')
      setCreateOpen(false)
      load()
    } catch { /* interceptor */ } finally { setSaving(false) }
  }

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId)
    try {
      await ordersApi.updateStatus(orderId, newStatus)
      toast.success(`Status updated to "${newStatus}".`)
      load()
    } catch { /* interceptor */ } finally { setUpdatingId(null) }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await ordersApi.delete(deleteTarget.id)
      toast.success('Order deleted and stock restored.')
      setDeleteTarget(null)
      load()
    } catch { /* interceptor */ } finally { setDeleting(false) }
  }

  return (
    <div className="page-enter space-y-6">
      <PageHeader
        title="Orders"
        description={`${orders.length} order${orders.length !== 1 ? 's' : ''} total`}
        action={
          <button className="btn-primary" onClick={() => setCreateOpen(true)}>
            <Plus size={15} /> New Order
          </button>
        }
      />

      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-5 space-y-3">{[1,2,3,4].map(i => <div key={i} className="skeleton h-12" />)}</div>
        ) : !orders.length ? (
          <div className="flex flex-col items-center py-16 gap-3">
            <ShoppingCart size={40} style={{ color: 'var(--text-muted)' }} />
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No orders yet. Place your first order!</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td>
                    <span className="font-mono text-xs px-2 py-0.5 rounded" style={{ background: 'var(--bg-overlay)', color: 'var(--text-secondary)' }}>
                      #{order.id}
                    </span>
                  </td>
                  <td>
                    <div>
                      <p className="font-medium">{order.customer.name}</p>
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{order.customer.email}</p>
                    </div>
                  </td>
                  <td>
                    <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                      {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                    </span>
                  </td>
                  <td>
                    <span className="font-mono font-semibold" style={{ color: 'var(--brand)' }}>
                      ₹{parseFloat(order.total_price).toFixed(2)}
                    </span>
                  </td>
                  <td>
                    <select
                      className="input py-1 px-2 text-xs w-32"
                      value={order.status}
                      disabled={updatingId === order.id}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s.charAt(0).toUpperCase() + s.slice(1)}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      {new Date(order.created_at).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}
                    </p>
                  </td>
                  <td>
                    <div className="flex items-center gap-1">
                      <button
                        className="btn-danger py-1 px-2 text-xs"
                        onClick={() => setDeleteTarget(order)}
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Order detail drawer rows — shown inline per row above */}

      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="Place New Order" size="lg">
        <OrderForm onSubmit={handleCreate} loading={saving} />
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title={`Delete Order #${deleteTarget?.id}?`}
        message="This will permanently delete the order and restore all product stock quantities."
      />
    </div>
  )
}
