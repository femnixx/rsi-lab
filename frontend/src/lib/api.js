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

// Workshop & registration API functions (§16.4)
export function listWorkshops(token) {
  return apiFetch('/api/workshops', { method: 'GET', token });
}

export function getWorkshop(id, token) {
  return apiFetch(`/api/workshops/${id}`, { method: 'GET', token });
}

export function requestPrefill(workshopId, token) {
  return apiFetch(`/api/registrations/prefill?workshopId=${workshopId}`, { method: 'GET', token });
}

export function submitRegistration(body, token) {
  return apiFetch('/api/registrations', { method: 'POST', token, body });
}

export function getMyRegistrations(token) {
  return apiFetch('/api/registrations/me', { method: 'GET', token });
}

// Attendance & participation API functions (§16.4)
export function submitAttendance(body, token) {
  return apiFetch('/api/attendance', { method: 'POST', token, body });
}

export function getMyParticipation(token) {
  return apiFetch('/api/attendance/participation/me', { method: 'GET', token });
}

// Verification API functions (§16.4) — admin only
export function getPresentList(workshopId, token) {
  return apiFetch(`/api/verification/${workshopId}/present`, { method: 'GET', token });
}

export function updateEntry(workshopId, payload, token) {
  return apiFetch(`/api/verification/${workshopId}/entries`, { method: 'POST', token, body: payload });
}

export function finalizeAttendance(workshopId, token) {
  return apiFetch(`/api/verification/${workshopId}/finalize`, { method: 'POST', token, body: { workshopId } });
}

// Admin API functions (§16.4)
export function createWorkshop(body, token) {
  return apiFetch('/api/admin/workshops', { method: 'POST', token, body });
}

export function updateWorkshop(id, body, token) {
  return apiFetch(`/api/admin/workshops/${id}`, { method: 'PATCH', token, body });
}

export function changeWorkshopStatus(id, status, token) {
  return apiFetch(`/api/admin/workshops/${id}/status`, { method: 'PATCH', token, body: { status } });
}

export function getRoster(workshopId, token) {
  return apiFetch(`/api/admin/workshops/${workshopId}/roster`, { method: 'GET', token });
}

export function uploadMaterial(workshopId, formData, token) {
  return apiFetch(`/api/admin/workshops/${workshopId}/materials`, { method: 'POST', token, body: formData });
}

export function deleteMaterial(id, token) {
  return apiFetch(`/api/admin/materials/${id}`, { method: 'DELETE', token });
}

// Materials API functions (§16.4)
export function listMaterials(workshopId, token) {
  return apiFetch(`/api/workshops/${workshopId}/materials`, { method: 'GET', token });
}

export function downloadMaterial(id) {
  return `${window.location.origin}/api/materials/${id}/download`;
}
