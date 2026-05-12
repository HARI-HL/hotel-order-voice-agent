import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// ─── Menu API ─────────────────────────────────────────────────────────────────
export const menuApi = {
  getAll: () => api.get('/api/menu/all'),
  getAvailable: () => api.get('/api/menu/available'),
  addItem: (data) => api.post('/api/menu/add', data),
  toggleItem: (id) => api.patch(`/api/menu/${id}/toggle`),
  deleteItem: (id) => api.delete(`/api/menu/${id}`),
};

// ─── Orders API ───────────────────────────────────────────────────────────────
export const ordersApi = {
  getAll: () => api.get('/api/orders/all'),
  createManual: (data) => api.post('/api/orders/manual', data),
  updateStatus: (id, status) => api.patch(`/api/orders/${id}/status`, { status }),
  deleteOrder: (id) => api.delete(`/api/orders/${id}`),
  patchPhone: (phone) => api.patch('/api/orders/patch-phone', { phone }),
};

export default api;
