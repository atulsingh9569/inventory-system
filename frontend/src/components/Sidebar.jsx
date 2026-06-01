import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, Package, Users, ShoppingCart,
  Layers, Activity
} from 'lucide-react'
import clsx from 'clsx'

const NAV = [
  { to: '/dashboard', label: 'Dashboard',  Icon: LayoutDashboard },
  { to: '/products',  label: 'Products',   Icon: Package },
  { to: '/customers', label: 'Customers',  Icon: Users },
  { to: '/orders',    label: 'Orders',     Icon: ShoppingCart },
]

export default function Sidebar() {
  return (
    <aside
      className="flex flex-col w-60 shrink-0 h-full border-r"
      style={{
        background: 'var(--bg-surface)',
        borderColor: 'var(--border)',
      }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b" style={{ borderColor: 'var(--border)' }}>
        <div
          className="flex items-center justify-center w-8 h-8 rounded-lg"
          style={{ background: 'var(--brand)', boxShadow: '0 0 12px var(--brand-glow)' }}
        >
          <Layers size={16} color="#fff" strokeWidth={2.5} />
        </div>
        <div>
          <p className="font-display font-700 text-sm leading-tight" style={{ color: 'var(--text-primary)', fontFamily: 'Syne, sans-serif', fontWeight: 700 }}>
            Inventory OS
          </p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Management System</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        <p className="px-2 pb-2 text-xs uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>
          Main Menu
        </p>
        {NAV.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150',
                isActive
                  ? 'text-white'
                  : 'hover:bg-white/5'
              )
            }
            style={({ isActive }) =>
              isActive
                ? { background: 'var(--brand-dim)', color: 'var(--brand)', border: '1px solid rgba(21,179,113,0.2)' }
                : { color: 'var(--text-secondary)', border: '1px solid transparent' }
            }
          >
            <Icon size={16} strokeWidth={2} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Footer status */}
      <div className="px-5 py-4 border-t" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ background: 'var(--brand)' }} />
            <span className="relative inline-flex rounded-full h-2 w-2" style={{ background: 'var(--brand)' }} />
          </span>
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            System Online
          </span>
        </div>
      </div>
    </aside>
  )
}
