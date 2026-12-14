const BASE = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/$/, '')

export const token = {
  get: () => localStorage.getItem('linkshort_token'),
  set: (t) => localStorage.setItem('linkshort_token', t),
  clear: () => localStorage.removeItem('linkshort_token'),
}

async function req(path, options = {}) {
  const t = token.get()
  const res = await fetch(`${BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(t ? { Authorization: `Bearer ${t}` } : {}),
    },
    ...options,
  })
  if (res.status === 401) {
    token.clear()
  }
  const body = await res.json().catch(() => ({}))
  if (!res.ok) {
    const msg = body.message || body.error || 'Request failed'
    throw new Error(msg)
  }
  return body
}

export const register = (data) => req('/api/register', { method: 'POST', body: JSON.stringify(data) })
export const login = (data) => req('/api/login', { method: 'POST', body: JSON.stringify(data) })
export const logout = () => req('/api/logout', { method: 'POST' })
export const me = () => req('/api/me')

export const listLinks = () => req('/api/links')
export const createLink = (url, slug) =>
  req('/api/links', { method: 'POST', body: JSON.stringify({ url, slug: slug || null }) })
export const linkStats = (slug) => req(`/api/links/${slug}`)
export const deleteLink = (slug) => req(`/api/links/${slug}`, { method: 'DELETE' })
export const retargetLink = (slug, url) =>
  req(`/api/links/${slug}`, { method: 'PATCH', body: JSON.stringify({ url }) })
