import axios from 'axios'
import toast from 'react-hot-toast'

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})

// Response interceptor — centralised error toasting
client.interceptors.response.use(
  (res) => res,
  (error) => {
    const msg =
      error.response?.data?.detail ||
      error.message ||
      'An unexpected error occurred.'
    // Don't double-toast 404 for lookups — callers handle those
    if (error.response?.status !== 404) {
      toast.error(typeof msg === 'string' ? msg : JSON.stringify(msg))
    }
    return Promise.reject(error)
  }
)

// ── Products ──────────────────────────────────────────────────────────────────
export const productsApi = {
  list:   (params) => client.get('/products', { params }),
  get:    (id)     => client.get(`/products/${id}`),
  create: (data)   => client.post('/products', data),
  update: (id, data) => client.put(`/products/${id}`, data),
  delete: (id)     => client.delete(`/products/${id}`),
}

// ── Customers ─────────────────────────────────────────────────────────────────
export const customersApi = {
  list:   (params) => client.get('/customers', { params }),
  get:    (id)     => client.get(`/customers/${id}`),
  create: (data)   => client.post('/customers', data),
  update: (id, data) => client.put(`/customers/${id}`, data),
  delete: (id)     => client.delete(`/customers/${id}`),
}

// ── Orders ────────────────────────────────────────────────────────────────────
export const ordersApi = {
  list:         (params)     => client.get('/orders', { params }),
  get:          (id)         => client.get(`/orders/${id}`),
  create:       (data)       => client.post('/orders', data),
  updateStatus: (id, status) => client.patch(`/orders/${id}/status`, { status }),
  delete:       (id)         => client.delete(`/orders/${id}`),
}

// ── Dashboard ─────────────────────────────────────────────────────────────────
export const dashboardApi = {
  stats: () => client.get('/dashboard/stats'),
}

export default client
