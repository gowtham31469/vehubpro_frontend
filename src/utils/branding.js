import { apiFetch, unwrapData } from './apiClient'
import { safeGetItem, safeSetItem } from './safeStorage'

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')
const BRANDING_STORAGE_KEY = 'tenant_branding'

export const DEFAULT_BRANDING = {
  primary_color: '#1e378a',
  logo_url: '',
  hero_banner_url: '',
  business_name: '',
}

export function getSubdomain() {
  const hostname = window.location.hostname // e.g. "chezhiyancars.localhost"
  const parts = hostname.split('.')
  if (parts.length > 1 && parts[0] !== 'www' && parts[0] !== 'localhost') {
    return parts[0]
  }
  return null
}

export function getStoredBranding() {
  try {
    const raw = safeGetItem(BRANDING_STORAGE_KEY)
    if (!raw) return DEFAULT_BRANDING
    const parsed = JSON.parse(raw)
    return {
      ...DEFAULT_BRANDING,
      ...parsed,
    }
  } catch {
    return DEFAULT_BRANDING
  }
}

// Merges into what's already stored rather than replacing it. Two endpoints
// feed this cache and each returns a different subset of fields: the public
// storefront one (/public/tenants/<sub>/branding/) has the module flags
// (has_portfolio_access / has_services_access), phone and address; the staff
// one (/tenants/branding/me/) doesn't. Replacing outright meant whichever
// request finished last wiped the other's fields — e.g. the public header
// losing Buy Cars / Sell Car / Service when the browser was also logged into
// the staff portal.
export function saveBranding(branding) {
  const normalized = {
    ...getStoredBranding(),
    ...(branding || {}),
  }
  safeSetItem(BRANDING_STORAGE_KEY, JSON.stringify(normalized))
  return normalized
}

export async function fetchBrandingByToken(signal) {
  const { response, payload } = await apiFetch('/api/v1/tenants/branding/me/', { method: 'GET', signal })
  if (!response.ok) {
    throw new Error('Could not fetch tenant branding.')
  }
  const data = unwrapData(payload) || {}
  return saveBranding(data)
}

export async function fetchPublicTenantBranding(subdomain) {
  if (!API_BASE_URL) throw new Error('Missing VITE_API_BASE_URL')
  const response = await fetch(`${API_BASE_URL}/api/v1/public/tenants/${subdomain}/branding/`)
  let payload = null
  try { payload = await response.json() } catch { payload = null }
  if (!response.ok) {
    const err = new Error(payload?.error || payload?.message || 'Could not fetch public tenant branding')
    err.code = payload?.code
    throw err
  }
  const data = (payload?.data ?? payload) || {}
  return saveBranding(data)
}
