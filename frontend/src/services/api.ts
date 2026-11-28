import axios from 'axios'

export function getApiBaseUrl(): string {
  // 1. Saved custom Cloud Endpoint in Settings (useful on Android/iOS/Desktop/Self-hosted)
  const savedUrl = typeof localStorage !== 'undefined' ? localStorage.getItem('cp_api_url') : null
  if (savedUrl && savedUrl.trim()) {
    return savedUrl.trim().replace(/\/$/, '')
  }

  // 2. Build-time environment variable (e.g. VITE_API_URL=https://api.cloudpilot.ai/api)
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL.replace(/\/$/, '')
  }

  // 3. Web browser accessing a hosted domain (e.g. https://cloudpilot.ai)
  if (
    typeof window !== 'undefined' &&
    window.location.hostname !== 'localhost' &&
    window.location.hostname !== '127.0.0.1' &&
    !window.location.protocol.startsWith('file:') &&
    !window.location.protocol.startsWith('capacitor:')
  ) {
    return `${window.location.origin}/api`
  }

  // 4. Default local development fallback
  return 'http://localhost:8000/api'
}

export function setApiBaseUrl(url: string): void {
  if (typeof localStorage !== 'undefined') {
    if (url && url.trim()) {
      localStorage.setItem('cp_api_url', url.trim())
    } else {
      localStorage.removeItem('cp_api_url')
    }
  }
}

const api = axios.create({
  baseURL: getApiBaseUrl(),
  headers: { 'Content-Type': 'application/json' },
})

// Auto-attach JWT token & dynamic Base URL
api.interceptors.request.use((config) => {
  config.baseURL = getApiBaseUrl()
  const token = localStorage.getItem('cp_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Auto-logout on 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('cp_token')
      if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
        window.location.href = '/login'
      }
    }
    return Promise.reject(err)
  }
)

// ── Auth ─────────────────────────────────────────────────────
export const authApi = {
  register: (data: { name: string; email: string; password: string; organization_name?: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
}

// ── Organizations ─────────────────────────────────────────────
export const orgApi = {
  list: () => api.get('/organizations'),
  create: (name: string) => api.post('/organizations', { name }),
  get: (id: string) => api.get(`/organizations/${id}`),
  members: (id: string) => api.get(`/organizations/${id}/members`),
}

// ── Servers ───────────────────────────────────────────────────
export const serverApi = {
  list: (orgId: string) => api.get(`/servers/${orgId}/servers`),
  add: (orgId: string, data: { server_name: string; ip_address: string; region: string; instance_type: string }) =>
    api.post(`/servers/${orgId}/servers`, data),
  updateStatus: (orgId: string, serverId: string, status: string) =>
    api.patch(`/servers/${orgId}/servers/${serverId}/status?status=${status}`),
  remove: (orgId: string, serverId: string) =>
    api.delete(`/servers/${orgId}/servers/${serverId}`),
}

// ── Monitoring ────────────────────────────────────────────────
export const monitoringApi = {
  live: (orgId: string) => api.get(`/monitoring/${orgId}/metrics/live`),
  serverMetrics: (orgId: string, serverId: string) =>
    api.get(`/monitoring/${orgId}/metrics/${serverId}`),
  alerts: (orgId: string) => api.get(`/monitoring/${orgId}/alerts`),
}

// ── Load Balancer ─────────────────────────────────────────────
export const lbApi = {
  route: (orgId: string, algorithm = 'weighted') =>
    api.post(`/loadbalancer/${orgId}/route`, { algorithm }),
  logs: (orgId: string) => api.get(`/loadbalancer/${orgId}/routing-logs`),
}

// ── Predictions ───────────────────────────────────────────────
export const predictionApi = {
  forecast: (orgId: string, hours = 12) =>
    api.get(`/predictions/${orgId}/forecast?hours=${hours}`),
  history: (orgId: string) => api.get(`/predictions/${orgId}/history`),
}

export default api
