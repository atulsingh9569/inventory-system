import { useState, useEffect } from 'react'
import { Package, Users, ShoppingCart, AlertTriangle, DollarSign, Clock } from 'lucide-react'
import { dashboardApi } from '../api/client'
import StatCard from '../components/StatCard'
import PageHeader from '../components/PageHeader'

const STATUS_BADGE = {
  pending:   { cls: 'badge-yellow', label: 'Pending'   },
  confirmed: { cls: 'badge-blue',   label: 'Confirmed' },
  shipped:   { cls: 'badge-blue',   label: 'Shipped'   },
  delivered: { cls: 'badge-green',  label: 'Delivered' },
  cancelled: { cls: 'badge-red',    label: 'Cancelled' },
}

export default function Dashboard() {
  const [stats, setStats]   = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchStats = () => {
    setLoading(true)
    dashboardApi.stats()
      .then((r) => setStats(r.data))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchStats() }, [])

  const fmt = (n) => typeof n === 'number' ? n.toLocaleString() : '—'
  const fmtCurrency = (n) => typeof n === 'number'
    ? `₹${n.toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '—'

  return (
    <div className="page-enter space-y-8">
      <PageHeader
        title="Dashboard"
        description="Live overview of your inventory and order system."
        action={
          <button className="btn-ghost text-xs" onClick={fetchStats}>
            Refresh
          </button>
        }
      />

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard label="Products"       value={fmt(stats?.total_products)}   icon={Package}      color="brand"  loading={loading} />
        <StatCard label="Customers"      value={fmt(stats?.total_customers)}  icon={Users}        color="blue"   loading={loading} />
        <StatCard label="Orders"         value={fmt(stats?.total_orders)}     icon={ShoppingCart} color="blue"   loading={loading} />
        <StatCard label="Pending Orders" value={fmt(stats?.pending_orders)}   icon={Clock}        color="yellow" loading={loading} />
        <StatCard label="Low Stock"      value={fmt(stats?.low_stock_products)} icon={AlertTriangle} color="red" loading={loading} sub="≤ 10 units" />
        <StatCard label="Revenue"        value={fmtCurrency(stats?.revenue_total)} icon={DollarSign} color="brand" loading={loading} sub="non-cancelled" />
      </div>

      {/* Low stock table */}
      <div className="card overflow-hidden">
        <div
          className="flex items-center justify-between px-5 py-4 border-b"
          style={{ borderColor: 'var(--border)' }}
        >
          <div className="flex items-center gap-2">
            <AlertTriangle size={15} style={{ color: 'var(--warn)' }} />
            <h2 className="text-sm font-semibold" style={{ fontFamily: 'Syne, sans-serif' }}>
              Low Stock Alert
            </h2>
            {stats?.low_stock_products > 0 && (
              <span className="badge badge-yellow">{stats.low_stock_products}</span>
            )}
          </div>
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Threshold: ≤ 10 units</span>
        </div>

        {loading ? (
          <div className="p-5 space-y-3">
            {[1, 2, 3].map((i) => <div key={i} className="skeleton h-8" />)}
          </div>
        ) : !stats?.low_stock_items?.length ? (
          <div className="flex flex-col items-center py-12 gap-2">
            <Package size={32} style={{ color: 'var(--text-muted)' }} />
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              All products have sufficient stock.
            </p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Stock</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {stats.low_stock_items.map((item) => (
                <tr key={item.id}>
                  <td className="font-medium">{item.name}</td>
                  <td>
                    <span className="font-mono text-xs px-2 py-0.5 rounded" style={{ background: 'var(--bg-overlay)', color: 'var(--text-secondary)' }}>
                      {item.sku}
                    </span>
                  </td>
                  <td>
                    <span className="font-mono font-bold" style={{ color: item.quantity === 0 ? 'var(--danger)' : 'var(--warn)' }}>
                      {item.quantity}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${item.quantity === 0 ? 'badge-red' : 'badge-yellow'}`}>
                      {item.quantity === 0 ? 'Out of Stock' : 'Low Stock'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
