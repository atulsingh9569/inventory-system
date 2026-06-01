import { useState, useEffect, useCallback } from 'react'
import { Plus, Pencil, Trash2, Users, Search, Mail, Phone } from 'lucide-react'
import toast from 'react-hot-toast'
import { customersApi } from '../api/client'
import PageHeader from '../components/PageHeader'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import CustomerForm from '../components/forms/CustomerForm'

export default function Customers() {
  const [customers, setCustomers] = useState([])
  const [search,    setSearch]    = useState('')
  const [loading,   setLoading]   = useState(true)
  const [saving,    setSaving]    = useState(false)
  const [deleting,  setDeleting]  = useState(false)

  const [createOpen,   setCreateOpen]   = useState(false)
  const [editTarget,   setEditTarget]   = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const load = useCallback(() => {
    setLoading(true)
    customersApi.list({ limit: 500 })
      .then((r) => setCustomers(r.data))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { load() }, [load])

  const filtered = customers.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase())
  )

  const handleCreate = async (data) => {
    setSaving(true)
    try {
      await customersApi.create(data)
      toast.success('Customer created!')
      setCreateOpen(false)
      load()
    } catch { /* interceptor */ } finally { setSaving(false) }
  }

  const handleEdit = async (data) => {
    setSaving(true)
    try {
      await customersApi.update(editTarget.id, data)
      toast.success('Customer updated!')
      setEditTarget(null)
      load()
    } catch { /* interceptor */ } finally { setSaving(false) }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await customersApi.delete(deleteTarget.id)
      toast.success('Customer deleted.')
      setDeleteTarget(null)
      load()
    } catch { /* interceptor */ } finally { setDeleting(false) }
  }

  // Avatar initials
  const initials = (name) => name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)

  return (
    <div className="page-enter space-y-6">
      <PageHeader
        title="Customers"
        description={`${customers.length} registered customer${customers.length !== 1 ? 's' : ''}`}
        action={
          <button className="btn-primary" onClick={() => setCreateOpen(true)}>
            <Plus size={15} /> Add Customer
          </button>
        }
      />

      <div className="relative max-w-sm">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
        <input
          className="input pl-9"
          placeholder="Search by name or email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-5 space-y-3">{[1,2,3,4].map(i => <div key={i} className="skeleton h-12" />)}</div>
        ) : !filtered.length ? (
          <div className="flex flex-col items-center py-16 gap-3">
            <Users size={40} style={{ color: 'var(--text-muted)' }} />
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              {search ? 'No customers match.' : 'No customers yet. Add your first customer!'}
            </p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Address</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div
                        className="flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold shrink-0"
                        style={{ background: 'var(--brand-dim)', color: 'var(--brand)', fontFamily: 'Syne, sans-serif' }}
                      >
                        {initials(c.name)}
                      </div>
                      <span className="font-medium">{c.name}</span>
                    </div>
                  </td>
                  <td>
                    <div className="flex items-center gap-1.5 text-sm" style={{ color: 'var(--text-secondary)' }}>
                      <Mail size={12} />
                      {c.email}
                    </div>
                  </td>
                  <td>
                    {c.phone ? (
                      <div className="flex items-center gap-1.5 text-sm" style={{ color: 'var(--text-secondary)' }}>
                        <Phone size={12} />{c.phone}
                      </div>
                    ) : <span style={{ color: 'var(--text-muted)' }}>—</span>}
                  </td>
                  <td>
                    <span className="text-sm max-w-xs truncate block" style={{ color: 'var(--text-secondary)' }}>
                      {c.address || '—'}
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center gap-1">
                      <button className="btn-ghost py-1 px-2 text-xs" onClick={() => setEditTarget(c)}>
                        <Pencil size={12} /> Edit
                      </button>
                      <button className="btn-danger py-1 px-2 text-xs" onClick={() => setDeleteTarget(c)}>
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

      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="Add New Customer">
        <CustomerForm onSubmit={handleCreate} loading={saving} />
      </Modal>

      <Modal isOpen={!!editTarget} onClose={() => setEditTarget(null)} title="Edit Customer">
        {editTarget && (
          <CustomerForm
            initial={{ name: editTarget.name, email: editTarget.email, phone: editTarget.phone || '', address: editTarget.address || '' }}
            onSubmit={handleEdit}
            loading={saving}
          />
        )}
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title={`Delete "${deleteTarget?.name}"?`}
        message="Customers with existing orders cannot be deleted. Delete their orders first."
      />
    </div>
  )
}
