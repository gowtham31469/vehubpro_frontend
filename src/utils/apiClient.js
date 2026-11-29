import { safeGetItem, safeRemoveItem, safeSessionRemoveItem, safeSetItem } from './safeStorage'

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')

let refreshPromise = null

// In-memory fallback for devices/browsers where localStorage writes are
// silently rejected (some mobile Chrome builds with strict "block site data"
// settings — confirmed in production on at least one Android device).
// localStorage is always tried first and is what makes a session survive a
// page refresh; this is just a last-resort so the app still works for the
// current tab's lifetime when storage is fully blocked, rather than bouncing
// the user back to the login screen on every request. It does NOT survive a
// refresh/new tab — see STORAGE_DEGRADED below for surfacing that to the UI.
let memoryAccessToken = null
let memoryRefreshToken = null
let memoryCurrentUser = null

// Set true the first time we detect a token write didn't actually persist.
// AdminShell.jsx / AdminLogin.jsx read this to warn the user that refreshing
// the page on this device/browser will log them out.
export let isStorageDegraded = false

function getAccessToken() {
  return safeGetItem('access_token') || memoryAccessToken
}

export function isAuthenticated() {
  return Boolean(getAccessToken())
}

function getRefreshToken() {
  return safeGetItem('refresh_token') || memoryRefreshToken
}

export function setTokens({ access, refresh }) {
  if (access) {
    safeSetItem('access_token', access)
    memoryAccessToken = access
    if (safeGetItem('access_token') !== access) isStorageDegraded = true
  }
  if (refresh) {
    safeSetItem('refresh_token', refresh)
    memoryRefreshToken = refresh
  }
}

export function clearSession() {
  safeRemoveItem('access_token')
  safeRemoveItem('refresh_token')
  safeRemoveItem('current_user')
  memoryAccessToken = null
  memoryRefreshToken = null
  memoryCurrentUser = null
  isStorageDegraded = false
  // Must match AdminShell.jsx's NAV_CACHE_KEY — otherwise the next login in
  // this tab reuses the previous session's sidebar instead of refetching it.
  safeSessionRemoveItem('vehubpro_nav_modules')
}

export function getCurrentUser() {
  const raw = safeGetItem('current_user')
  if (!raw) return memoryCurrentUser
  try {
    return JSON.parse(raw)
  } catch {
    return memoryCurrentUser
  }
}

export function setCurrentUser(user) {
  memoryCurrentUser = user || null
  if (user) {
    safeSetItem('current_user', JSON.stringify(user))
  } else {
    safeRemoveItem('current_user')
  }
}

function parseJsonSafe(text) {
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

function isExpiredAccessTokenPayload(payload) {
  const code = payload?.error?.code
  if (code !== 'token_not_valid') return false
  const messages = payload?.error?.messages
  if (!Array.isArray(messages)) return true
  return messages.some((m) => String(m?.message || '').toLowerCase().includes('expired'))
}

export function extractApiError(payload, fallback) {
  if (!payload) return fallback
  if (typeof payload === 'string') return payload

  const err = payload.error
  if (typeof err === 'string') return err
  if (Array.isArray(err) && err.length) return String(err[0])
  if (err && typeof err === 'object') {
    if (Array.isArray(err.non_field_errors) && err.non_field_errors.length) {
      return String(err.non_field_errors[0])
    }
    const first = Object.values(err)[0]
    if (Array.isArray(first) && first.length) return String(first[0])
    if (typeof first === 'string') return first
  }

  if (typeof payload.message === 'string') return payload.message
  return fallback
}

async function refreshAccessToken() {
  if (refreshPromise) return refreshPromise

  refreshPromise = (async () => {
    const refresh = getRefreshToken()
    if (!refresh) throw new Error('SESSION_EXPIRED')

    const response = await fetch(`${API_BASE_URL}/api/v1/auth/refresh/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh }),
    })

    const text = await response.text()
    const payload = parseJsonSafe(text)

    if (!response.ok) {
      throw new Error('SESSION_EXPIRED')
    }

    const data = payload?.data || payload || {}
    if (!data?.access) {
      throw new Error('SESSION_EXPIRED')
    }

    setTokens({ access: data.access, refresh: data.refresh })
    return data.access
  })()

  try {
    return await refreshPromise
  } finally {
    refreshPromise = null
  }
}

export async function apiFetch(path, options = {}, { retryOnAuthError = true } = {}) {
  if (!API_BASE_URL) {
    throw new Error('Missing VITE_API_BASE_URL in frontend .env file.')
  }

  const headers = { ...(options.headers || {}) }
  const access = getAccessToken()
  if (access) headers.Authorization = `Bearer ${access}`

  const response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers })
  const text = await response.text()
  const payload = parseJsonSafe(text)

  if (
    response.status === 401 &&
    retryOnAuthError &&
    isExpiredAccessTokenPayload(payload)
  ) {
    try {
      const newAccess = await refreshAccessToken()
      const retryHeaders = { ...(options.headers || {}), Authorization: `Bearer ${newAccess}` }
      const retryResponse = await fetch(`${API_BASE_URL}${path}`, { ...options, headers: retryHeaders })
      const retryText = await retryResponse.text()
      const retryPayload = parseJsonSafe(retryText)
      return { response: retryResponse, payload: retryPayload, text: retryText }
    } catch {
      clearSession()
      throw new Error('SESSION_EXPIRED')
    }
  }

  return { response, payload, text }
}

/**
 * Like apiFetch, but for binary/file responses (e.g. a CSV report export) —
 * reads the body as a Blob instead of JSON text, so a large streamed response
 * is handed to the browser's own (disk-backed) blob storage rather than held
 * as one big JS string. Same 401-refresh-and-retry behavior as apiFetch.
 */
export async function apiFetchBlob(path, options = {}) {
  if (!API_BASE_URL) {
    throw new Error('Missing VITE_API_BASE_URL in frontend .env file.')
  }

  const headers = { ...(options.headers || {}) }
  const access = getAccessToken()
  if (access) headers.Authorization = `Bearer ${access}`

  let response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers })

  if (response.status === 401) {
    try {
      const newAccess = await refreshAccessToken()
      response = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        headers: { ...(options.headers || {}), Authorization: `Bearer ${newAccess}` },
      })
    } catch {
      clearSession()
      throw new Error('SESSION_EXPIRED')
    }
  }

  if (!response.ok) {
    let message = `Request failed (${response.status}).`
    try {
      const payload = JSON.parse(await response.text())
      message = extractApiError(payload, message)
    } catch {
      // Response wasn't JSON (or already consumed) — fall back to the generic message.
    }
    throw new Error(message)
  }

  return response.blob()
}

export function unwrapData(payload) {
  // `payload?.data ?? payload` looks equivalent but isn't: `??` treats an
  // explicit `data: null` (a valid envelope meaning "no record yet" — e.g.
  // GET acquisition/invoice/settlement before one has been created) the same
  // as a missing `data` key, and falls back to returning the whole envelope
  // object instead of null. Callers that then do `if (data) {...}` see a
  // truthy (but bogus) object. Only fall back when the key is genuinely absent.
  if (payload && typeof payload === 'object' && 'data' in payload) {
    return payload.data
  }
  return payload
}
