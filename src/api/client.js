async function request(path, options = {}) {
  const response = await fetch(path, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.error || 'Request failed');
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const api = {
  getCatalog: () => request('/api/catalog'),
  submitApplication: (payload) =>
    request('/api/applications', { method: 'POST', body: JSON.stringify(payload) }),
  submitFeedback: (payload) =>
    request('/api/feedback', { method: 'POST', body: JSON.stringify(payload) }),
  adminLogin: (password) =>
    request('/api/admin/login', { method: 'POST', body: JSON.stringify({ password }) }),
  adminLogout: () => request('/api/admin/logout', { method: 'POST' }),
  adminGetData: () => request('/api/admin/data'),
  adminUpdateCatalog: (itemId, updates) =>
    request('/api/admin/catalog', {
      method: 'PUT',
      body: JSON.stringify({ itemId, updates }),
    }),
  adminResetCatalog: () =>
    request('/api/admin/catalog', { method: 'PUT', body: JSON.stringify({ reset: true }) }),
  adminUpdateApplication: (id, status) =>
    request('/api/admin/applications', {
      method: 'PATCH',
      body: JSON.stringify({ id, status }),
    }),
  adminTestTelegram: () =>
    request('/api/telegram', {
      method: 'POST',
      body: JSON.stringify({ text: '✅ Тестовое сообщение от ABZAKOVO24 Admin' }),
    }),
};
