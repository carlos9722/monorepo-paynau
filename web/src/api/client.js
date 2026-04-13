const TOKEN_KEY = 'alumnos_jwt'

export const getApiBase = () =>
  import.meta.env.VITE_API_URL?.replace(/\/$/, '') || 'http://localhost:4000'

export const getToken = () => localStorage.getItem(TOKEN_KEY)

export const setToken = (token) => {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token)
  } else {
    localStorage.removeItem(TOKEN_KEY)
  }
}

export const apiFetch = async (path, options = {}) => {
  const base = getApiBase()
  const token = getToken()
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }
  const res = await fetch(`${base}${path}`, {
    ...options,
    headers
  })
  const text = await res.text()
  let body = null
  if (text) {
    try {
      body = JSON.parse(text)
    } catch {
      body = { message: text }
    }
  }
  if (!res.ok) {
    const err = new Error(body?.message || res.statusText || 'Error de red')
    err.status = res.status
    err.code = body?.code
    err.details = body
    throw err
  }
  return body
}

export const loginRequest = async (username, password) => {
  const base = getApiBase()
  const res = await fetch(`${base}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data.message || 'No se pudo iniciar sesión')
    err.status = res.status
    err.code = data.code
    throw err
  }
  return data
}
