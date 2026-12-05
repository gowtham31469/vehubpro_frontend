/* eslint-disable react-refresh/only-export-components -- hook + provider pattern */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { isAuthenticated } from '../utils/apiClient'
import { DEFAULT_BRANDING, fetchBrandingByToken, fetchPublicTenantBranding, getStoredBranding, getSubdomain } from '../utils/branding'
import { safeGetItem, safeSetItem } from '../utils/safeStorage'
import { hexToRgba } from '../utils/themeColors'

const TenantBrandingContext = createContext(null)

export function TenantBrandingProvider({ children }) {
  const [branding, setBranding] = useState(() => getStoredBranding())
  const [subdomain] = useState(() => getSubdomain())
  const [tenantError, setTenantError] = useState(null)
  const [tenantErrorCode, setTenantErrorCode] = useState(null)

  const [themeMode, setThemeModeState] = useState(() => safeGetItem('theme_mode') || 'system')

  useEffect(() => {
    const root = document.documentElement
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    
    function applyTheme() {
      if (themeMode === 'dark' || (themeMode === 'system' && media.matches)) {
        root.classList.add('dark')
      } else {
        root.classList.remove('dark')
      }
    }
    
    applyTheme()
    
    if (themeMode === 'system') {
      media.addEventListener('change', applyTheme)
      return () => media.removeEventListener('change', applyTheme)
    }
  }, [themeMode])

  const setThemeMode = useCallback((newMode) => {
    safeSetItem('theme_mode', newMode)
    setThemeModeState(newMode)
  }, [])

  const theme = useMemo(() => {
    const primary = branding?.primary_color || DEFAULT_BRANDING.primary_color
    return {
      accent: primary,
      accentSoft: hexToRgba(primary, 0.12),
    }
  }, [branding])

  // On mount: if running on a tenant subdomain, fetch public branding (no auth needed)
  useEffect(() => {
    if (!subdomain) return
    let cancelled = false
    void (async () => {
      try {
        const data = await fetchPublicTenantBranding(subdomain)
        if (!cancelled) {
          // Merge, don't replace — see saveBranding() in utils/branding.js.
          setBranding((prev) => ({ ...prev, ...data }))
          setTenantError(null)
          setTenantErrorCode(null)
        }
      } catch (error) {
        if (!cancelled) {
          setTenantError(error.message || 'Tenant not found')
          setTenantErrorCode(error.code || null)
        }
      }
    })()
    return () => { cancelled = true }
  }, [subdomain])

  const refresh = useCallback(async (signal) => {
    // Goes through apiClient's isAuthenticated() (not a raw storage read) so
    // this still works when the access token only exists in the in-memory
    // fallback (storage blocked on this device/browser) rather than localStorage.
    if (!isAuthenticated()) return
    const data = await fetchBrandingByToken(signal)
    // The staff endpoint has no module flags / phone / address — merge so it
    // can't wipe the ones the public endpoint already loaded.
    setBranding((prev) => ({ ...prev, ...data }))
    return data
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    void (async () => {
      try {
        await refresh(controller.signal)
      } catch (error) {
        if (error.name !== 'AbortError') setBranding(getStoredBranding())
      }
    })()
    return () => controller.abort()
  }, [refresh])

  useEffect(() => {
    const primary = branding?.primary_color || DEFAULT_BRANDING.primary_color
    document.documentElement.style.setProperty('--tenant-primary', primary)
    document.documentElement.style.setProperty('--tenant-primary-soft', hexToRgba(primary, 0.12))
  }, [branding])

  const value = useMemo(
    () => ({
      branding,
      brandingLogoUrl: branding?.logo_url || '',
      tenantName: branding?.business_name || '',
      subdomain,
      tenantError,
      tenantErrorCode,
      theme,
      themeMode,
      setThemeMode,
      refresh,
      setBranding,
    }),
    [branding, subdomain, tenantError, tenantErrorCode, theme, themeMode, setThemeMode, refresh],
  )

  return <TenantBrandingContext.Provider value={value}>{children}</TenantBrandingContext.Provider>
}

export function useTenantBranding() {
  const ctx = useContext(TenantBrandingContext)
  if (!ctx) {
    const b = getStoredBranding()
    const primary = b?.primary_color || DEFAULT_BRANDING.primary_color
    return {
      branding: b,
      brandingLogoUrl: b?.logo_url || '',
      tenantName: b?.business_name || '',
      subdomain: getSubdomain(),
      tenantError: null,
      tenantErrorCode: null,
      theme: {
        accent: primary,
        accentSoft: hexToRgba(primary, 0.12),
      },
      themeMode: 'system',
      setThemeMode: () => {},
      refresh: () => {},
      setBranding: () => {},
    }
  }
  return ctx
}
