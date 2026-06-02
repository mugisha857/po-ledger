const BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(BASE + path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  return res.status === 204 ? null : res.json();
}

export const api = {
  // Suppliers
  listSuppliers:   (status)      => request(`/suppliers${status ? `?status=${status}` : ''}`),
  createSupplier:  (data)        => request('/suppliers', { method: 'POST', body: JSON.stringify(data) }),
  updateSupplier:  (id, data)    => request(`/suppliers/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteSupplier:  (id)          => request(`/suppliers/${id}`, { method: 'DELETE' }),

  // Orders
  listOrders:      ()            => request('/orders'),
  getOrder:        (id)          => request(`/orders/${id}`),
  createOrder:     (data)        => request('/orders', { method: 'POST', body: JSON.stringify(data) }),
  transitionOrder: (id, status)  => request(`/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),

  // Analytics
  supplierAnalytics: () => request('/analytics/suppliers'),
  summary:           () => request('/analytics/summary'),
};
