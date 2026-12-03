export function apiFetch(path, { method = 'GET', token, body } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers['Content-Type'] = 'application/json';

  return fetch(path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  }).then(async (res) => {
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.message ?? 'REQUEST_FAILED');
      err.status = res.status;
      err.code = data.message;
      throw err;
    }
    return data;
  });
}

export const api = (base = '/api') => ({
  get: (path, opts) => apiFetch(`${base}${path}`, { ...opts, method: 'GET' }),
  post: (path, body, opts) => apiFetch(`${base}${path}`, { ...opts, method: 'POST', body }),
});
