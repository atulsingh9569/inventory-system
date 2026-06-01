import clsx from 'clsx'

export default function StatCard({ label, value, icon: Icon, color = 'brand', sub, loading }) {
  const colors = {
    brand:  { bg: 'var(--brand-dim)',  icon: 'var(--brand)',  ring: 'rgba(21,179,113,0.2)'  },
    red:    { bg: 'var(--danger-dim)', icon: 'var(--danger)', ring: 'rgba(240,97,79,0.2)'   },
    yellow: { bg: 'var(--warn-dim)',   icon: 'var(--warn)',   ring: 'rgba(245,158,11,0.2)'  },
    blue:   { bg: 'var(--info-dim)',   icon: 'var(--info)',   ring: 'rgba(59,130,246,0.2)'  },
  }
  const c = colors[color] || colors.brand

  if (loading) {
    return (
      <div className="card p-5">
        <div className="skeleton h-4 w-24 mb-3" />
        <div className="skeleton h-8 w-16 mb-2" />
        <div className="skeleton h-3 w-32" />
      </div>
    )
  }

  return (
    <div
      className="card p-5 transition-all duration-200 hover:shadow-card-hover"
      style={{ '--hover-border': c.ring }}
      onMouseEnter={e => e.currentTarget.style.borderColor = c.ring}
      onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
    >
      <div className="flex items-start justify-between mb-3">
        <p className="text-xs uppercase tracking-widest font-medium" style={{ color: 'var(--text-muted)' }}>
          {label}
        </p>
        <div
          className="flex items-center justify-center w-8 h-8 rounded-lg"
          style={{ background: c.bg, border: `1px solid ${c.ring}` }}
        >
          <Icon size={15} style={{ color: c.icon }} strokeWidth={2} />
        </div>
      </div>
      <p className="text-3xl font-bold mb-1" style={{ fontFamily: 'Syne, sans-serif', color: 'var(--text-primary)' }}>
        {value ?? '—'}
      </p>
      {sub && (
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{sub}</p>
      )}
    </div>
  )
}
