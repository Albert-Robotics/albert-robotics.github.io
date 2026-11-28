export type ApplicationStatus = 'Pending' | 'Approved' | 'Rejected'

export interface ApplicationInput {
  name: string
  githubUsername: string
  email: string
  department: string
  reason: string
}

export interface Application extends ApplicationInput {
  id: string
  status: ApplicationStatus
  createdAt: string
  reviewedAt?: string
  reviewerNote?: string
}

const baseUrl = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '')

export const apiConfigured = Boolean(baseUrl) && !baseUrl.includes('example.com')

// Short-lived owner session kept only in JavaScript memory; it is never persisted in browser storage.
let ownerSession: string | null = null
export const setOwnerSession = (token: string | null) => { ownerSession = token }
export const getOwnerSession = () => ownerSession

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  if (!apiConfigured) throw new Error('API 尚未配置。请在部署环境中设置 VITE_API_BASE_URL。')
  let response: Response
  try {
    response = await fetch(`${baseUrl}${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...init?.headers },
    })
  } catch {
    throw new Error('无法连接申请服务，请稍后重试。')
  }
  const payload = await response.json().catch(() => ({})) as { message?: string }
  if (!response.ok) throw new Error(payload.message || `请求失败 (${response.status})`)
  return payload as T
}

export const api = {
  submit: (data: ApplicationInput) => request<Application>('/applications', { method: 'POST', body: JSON.stringify(data) }),
  lookup: (id: string) => request<Application>(`/applications/${encodeURIComponent(id)}`),
  login: (email: string, password: string) => request<{ token: string }>('/owner/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  list: (token: string) => request<Application[]>('/owner/applications', { headers: { Authorization: `Bearer ${token}` } }),
  review: (id: string, status: 'Approved' | 'Rejected', token: string, reviewerNote?: string) => request<Application>(`/owner/applications/${encodeURIComponent(id)}/review`, {
    method: 'PATCH', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify({ status, reviewerNote }),
  }),
}
