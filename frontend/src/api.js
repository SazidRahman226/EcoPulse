// API service layer – all calls to the backend
const BASE = '/api'

function getToken() {
  return localStorage.getItem('ecopulse_token')
}

function authHeaders() {
  const token = getToken()
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  }
}

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: authHeaders(),
    ...options,
  })
  if (!res.ok) {
    let msg = `HTTP ${res.status}`
    try { const d = await res.json(); msg = d.message || msg } catch (_) {}
    throw new Error(msg)
  }
  const text = await res.text()
  return text ? JSON.parse(text) : null
}

// Auth
export const authApi = {
  register: (email, password) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify({ email, password }) }),
  login: (email, password) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
}

// Carbon Logs
export const logsApi = {
  getAll: () => request('/logs'),
  create: (date, category, emissionsValue) =>
    request('/logs', { method: 'POST', body: JSON.stringify({ date, category, emissionsValue }) }),
  delete: (id) => request(`/logs/${id}`, { method: 'DELETE' }),
}

// Analytics
export const analyticsApi = {
  getTrends: () => request('/analytics/trends'),
}

// AI Suggestions
export const aiApi = {
  getSuggestions: () => request('/ai/suggestions'),
}

// Challenges
export const challengesApi = {
  getAll: () => request('/challenges'),
  getMine: () => request('/challenges/mine'),
  join: (id) => request(`/challenges/${id}/join`, { method: 'POST' }),
  leave: (id) => request(`/challenges/${id}/leave`, { method: 'DELETE' }),
  getProgress: (id) => request(`/challenges/${id}/progress`),
  toggleDay: (id, day) => request(`/challenges/${id}/checklist/${day}`, { method: 'POST' }),
  logDistance: (id, distanceKm) => request(`/challenges/${id}/distance`, { method: 'POST', body: JSON.stringify({ distanceKm }) }),
}
