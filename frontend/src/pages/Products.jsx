import { useState, useEffect, useCallback } from 'react'
import { Plus, Pencil, Trash2, Package, Search } from 'lucide-react'
import toast from 'react-hot-toast'
import { productsApi } from '../api/client'
import PageHeader from '../components/PageHeader'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import ProductForm from '../components/forms/ProductForm'

export default function Products() {
  const [products, setProducts] = useState([])
  const [search,   setSearch]   = useState('')
  const [loading,  setLoading]  = useState(true)
  const [saving,   setSaving]   = useState(false)
  const [deleting, setDeleting] = useState(false)

  const [createOpen, setCreateOpen] = useState(false)
  const [editTarget, setEditTarget] = useState(null)   // product object
  const [deleteTarget, setDeleteTarget] = useState(null) // product object

  const load = useCallback(() => {
    setLoading(true)
    productsApi.list({ limit: 500 })
      .then((r) => setProducts(r.data))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { load() }, [load])

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.sku.toLowerCase().includes(search.toLowerCase())
  )

  const handleCreate = async (data) => {
    setSaving(true)
    try {
      await productsApi.create(data)
      toast.success('Product created!')
      setCreateOpen(false)
      load()
    } catch (e) {
      /* error toasted by interceptor */
    } finally { setSaving(false) }
  }

  const handleEdit = async (data) => {
    setSaving(true)
    try {
      await productsApi.update(editTarget.id, data)
      toast.success('Product updated!')
      setEditTarget(null)
      load()
    } catch (e) {
      /* error toasted by interceptor */
    } finally { setSaving(false) }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await productsApi.delete(deleteTarget.id)
      toast.success('Product deleted.')
      setDeleteTarget(null)
      load()
    } catch (e) {
      /* error toasted by interceptor */
    } finally { setDeleting(false) }
  }

  const stockBadge = (qty) => {
    if (qty === 0)  return <span className="badge badge-red">Out of Stock</span>
    if (qty <= 10)  return <span className="badge badge-yellow">Low Stock</span>
    return <span className="badge badge-green">In Stock</span>
  }

  return (
    <div className="page-enter space-y-6">
      <PageHeader
        title="Products"
        description={`${products.length} product${products.length !== 1 ? 's' : ''} in catalogue`}
        action={
          <button className="btn-primary" onClick={() => setCreateOpen(true)}>
            <Plus size={15} /> Add Product
          </button>
        }
      />

      {/* Search */}
      <div className="relative max-w-sm">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
        <input
          className="input pl-9"
          placeholder="Search by name or SKU…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-5 space-y-3">{[1,2,3,4].map(i => <div key={i} className="skeleton h-10" />)}</div>
        ) : !filtered.length ? (
          <div className="flex flex-col items-center py-16 gap-3">
            <Package size={40} style={{ color: 'var(--text-muted)' }} />
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              {search ? 'No products match your search.' : 'No products yet. Add your first product!'}
            </p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>SKU</th>
                <th>Price</th>
                <th>Quantity</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div>
                      <p className="font-medium">{p.name}</p>
                      {p.description && (
                        <p className="text-xs mt-0.5 truncate max-w-xs" style={{ color: 'var(--text-muted)' }}>
                          {p.description}
                        </p>
                      )}
                    </div>
                  </td>
                  <td>
                    <span className="font-mono text-xs px-2 py-0.5 rounded" style={{ background: 'var(--bg-overlay)', color: 'var(--text-secondary)' }}>
                      {p.sku}
                    </span>
                  </td>
                  <td>
                    <span className="font-mono" style={{ color: 'var(--brand)' }}>
                      ₹{parseFloat(p.price).toFixed(2)}
                    </span>
                  </td>
                  <td>
                    <span className="font-mono font-semibold">{p.quantity}</span>
                  </td>
                  <td>{stockBadge(p.quantity)}</td>
                  <td>
                    <div className="flex items-center gap-1">
                      <button
                        className="btn-ghost py-1 px-2 text-xs"
                        onClick={() => setEditTarget(p)}
                      >
                        <Pencil size={12} /> Edit
                      </button>
                      <button
                        className="btn-danger py-1 px-2 text-xs"
                        onClick={() => setDeleteTarget(p)}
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

      {/* Create Modal */}
      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="Add New Product">
        <ProductForm onSubmit={handleCreate} loading={saving} />
      </Modal>

      {/* Edit Modal */}
      <Modal isOpen={!!editTarget} onClose={() => setEditTarget(null)} title="Edit Product">
        {editTarget && (
          <ProductForm
            initial={{
              name:        editTarget.name,
              sku:         editTarget.sku,
              description: editTarget.description || '',
              price:       editTarget.price,
              quantity:    editTarget.quantity,
            }}
            onSubmit={handleEdit}
            loading={saving}
          />
        )}
      </Modal>

      {/* Delete confirm */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title={`Delete "${deleteTarget?.name}"?`}
        message="This will permanently remove the product. Products referenced by orders cannot be deleted."
      />
    </div>
  )
}
