//trailing slash removed so `${API_URL}/api/...` never ends up with //
const API_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/$/, '')
const TOKEN_KEY = 'linkshort_token'

//I keep the token in localStorage so a page refresh doesn't log you out
export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function saveToken(token) {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY)
}

async function send(path, method = 'GET', data = null) {
  const headers = { 'Content-Type': 'application/json', Accept: 'application/json' }
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`

  const options = { method, headers }
  if (data) options.body = JSON.stringify(data)

  const res = await fetch(API_URL + path, options)
  if (res.status === 401) clearToken() //token expired or logged out somewhere else

  let body = {}
  try {
    body = await res.json()
  } catch {
    //empty or non-json body, body stays {}
  }

  if (!res.ok) throw new Error(body.message || body.error || 'Request failed') //laravel puts validation errors in message
  return body
}

export function register(name, email, password) {
  return send('/api/register', 'POST', { name, email, password })
}

export function login(email, password) {
  return send('/api/login', 'POST', { email, password })
}

export function logout() {
  return send('/api/logout', 'POST')
}

export function me() {
  return send('/api/me')
}

export function listLinks() {
  return send('/api/links')
}

export function createLink(url, slug) {
  return send('/api/links', 'POST', { url, slug: slug || null }) //null = let the api pick a random slug
}

export function linkStats(slug) {
  return send(`/api/links/${slug}`)
}

export function deleteLink(slug) {
  return send(`/api/links/${slug}`, 'DELETE')
}
