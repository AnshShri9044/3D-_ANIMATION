const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, options);
  let payload = null;

  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const message = payload?.message || `Request failed with status ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return payload;
}

export async function checkHealth() {
  return request('/api/health');
}

export async function uploadModelFile(file) {
  const formData = new FormData();
  formData.append('model', file);

  return request('/api/models/upload', {
    method: 'POST',
    body: formData,
  });
}

export async function fetchUploadedModels() {
  return request('/api/models');
}

export async function saveViewerSettings(settings) {
  return request('/api/settings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(settings),
  });
}

export async function fetchViewerSettings(limit = 50) {
  return request(`/api/settings?limit=${limit}`);
}

export async function fetchLatestSettings() {
  return request('/api/settings/latest');
}

export async function deleteViewerSettings(id) {
  return request(`/api/settings/${id}`, {
    method: 'DELETE',
  });
}
