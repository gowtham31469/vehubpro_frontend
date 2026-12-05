import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Car, Heart } from 'lucide-react'
import { useTenantBranding } from '../context/TenantBrandingContext.jsx'
import PublicHeader from '../components/public/PublicHeader.jsx'
import PublicFooter from '../components/public/PublicFooter.jsx'
import {
  DARK_CARD_STYLE,
  GRADIENT_BTN_STYLE,
  OUTLINE_BTN_STYLE,
  PILL,
  PHOTO_BADGE_CLS,
  PHOTO_BADGE_STYLE,
  PHOTO_HEART_BTN_CLS,
  PHOTO_HEART_BTN_STYLE,
  PHOTO_TOP_FADE,
  HEART_SAVED_COLOR,
} from '../components/public/darkUi.jsx'
import { fetchWishlist, isCustomerAuthenticated, removeFromWishlist } from '../utils/customerAuth'

function fmtMoney(n) {
  return `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`
}

const MINT = '#62d8ce'
const MUTED = '#bfb9c7'

export default function PublicCustomerWishlist() {
  const { branding, brandingLogoUrl, tenantName, tenantError } = useTenantBranding()
  const navigate = useNavigate()

  const [vehicles, setVehicles] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const hasPortfolio = branding?.has_portfolio_access === true
  const hasServices = branding?.has_services_access === true

  useEffect(() => {
    if (!isCustomerAuthenticated()) {
      navigate('/portfolio/login')
      return
    }
    fetchWishlist()
      .then((data) => setVehicles(Array.isArray(data) ? data : []))
      .catch(() => setLoadError('Could not load your wishlist.'))
      .finally(() => setLoading(false))
  }, [navigate])

  const handleRemove = async (vehicleId) => {
    setVehicles((prev) => prev.filter((v) => v.id !== vehicleId))
    try {
      await removeFromWishlist(vehicleId)
    } catch {
      // Best-effort optimistic removal — a stale item reappearing on next visit is harmless.
    }
  }

  if (tenantError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#100e15] px-4 text-center text-[#faf8fc]">
        <div>
          <h1 className="text-xl font-bold">Dealership not found</h1>
          <p className="mt-2 text-sm text-[#bfb9c7]">Please check the URL and try again.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#100e15] font-sans text-[#faf8fc]">
      <PublicHeader
        brandingLogoUrl={brandingLogoUrl}
        tenantName={tenantName}
        showInventory={hasPortfolio}
        showServices={hasServices}
        onHomeClick={() => navigate('/')}
      />

      <div className="mx-auto w-full max-w-[1500px] flex-1 px-[5%] pb-14 pt-6 sm:px-[6%]">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
          <div>
            <div className="text-[11px] font-semibold uppercase" style={{ letterSpacing: '4px', color: MINT }}>Your account</div>
            <h1 className="mt-1 text-[28px] font-bold leading-tight" style={{ letterSpacing: '-0.04em' }}>My Wishlist</h1>
          </div>
          <p className="text-sm" style={{ color: MUTED }}>
            {loading ? 'Loading…' : `${vehicles.length} saved vehicle${vehicles.length === 1 ? '' : 's'}`}
          </p>
        </div>

        {loading ? (
          <p className="mt-8 text-sm text-[#a9a1b4]">Loading…</p>
        ) : loadError ? (
          <p className="mt-8 text-sm text-rose-400">{loadError}</p>
        ) : vehicles.length === 0 ? (
          <div className="mt-4 rounded-[22px] border border-dashed border-[#48404e] bg-white/[0.02] py-16 text-center">
            <p className="text-3xl" style={{ color: '#f5a0ce' }}>♡</p>
            <p className="mt-2 text-sm" style={{ color: MUTED }}>No saved vehicles yet — tap ♡ on any car to save it here.</p>
            {hasPortfolio ? (
              <Link to="/portfolio/inventory" className={`mt-5 ${PILL}`} style={GRADIENT_BTN_STYLE}>
                Browse All Cars →
              </Link>
            ) : null}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {vehicles.map((v) => {
              const photo = v.cover_thumbnail_url || v.photo_urls?.[0]
              const detailsTop = [v.year, `${Number(v.mileage_km || 0).toLocaleString('en-IN')} km`].filter(Boolean)
              const detailsBottom = [
                v.fuel_type_name,
                v.transmission ? v.transmission.charAt(0).toUpperCase() + v.transmission.slice(1) : null,
              ].filter(Boolean)
              return (
                <article
                  key={v.id}
                  className="relative min-w-0 overflow-hidden rounded-[18px] transition duration-200 hover:-translate-y-1 hover:!border-[#62d8ce]"
                  style={DARK_CARD_STYLE}
                >
                  <div className="relative bg-black/20" style={{ aspectRatio: 1.7 }}>
                    {photo ? (
                      <img src={photo} alt={`${v.brand_name} ${v.vehicle_model_name}`} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <Car size={36} className="text-white/20" />
                      </div>
                    )}
                    <span className={PHOTO_TOP_FADE} />
                    {v.vehicle_type_name ? (
                      <span className={`absolute left-2.5 top-2.5 ${PHOTO_BADGE_CLS}`} style={PHOTO_BADGE_STYLE}>
                        {v.vehicle_type_name}
                      </span>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => handleRemove(v.id)}
                      aria-label="Remove from wishlist"
                      title="Remove from wishlist"
                      className={PHOTO_HEART_BTN_CLS}
                      style={PHOTO_HEART_BTN_STYLE}
                    >
                      <Heart size={17} strokeWidth={2.2} color={HEART_SAVED_COLOR} fill={HEART_SAVED_COLOR} />
                    </button>
                  </div>

                  <div className="px-4 pb-4 pt-3">
                    <h3 className="truncate text-base font-bold">{v.brand_name} {v.vehicle_model_name}</h3>
                    <p className="mt-0.5 truncate text-xs" style={{ color: MUTED }}>{detailsTop.join(' · ')}</p>
                    <p className="mt-0.5 min-h-[1rem] truncate text-xs" style={{ color: MUTED }}>{detailsBottom.join(' · ')}</p>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <p className="text-[15px] font-bold" style={{ color: MINT }}>{fmtMoney(v.listing_price)}</p>
                      <Link
                        to={`/portfolio/inventory/${v.id}`}
                        className="inline-flex shrink-0 items-center rounded-[28px] px-3 py-1.5 text-xs font-semibold text-white transition hover:opacity-90"
                        style={OUTLINE_BTN_STYLE}
                      >
                        View Car →
                      </Link>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>

      <PublicFooter
        brandingLogoUrl={brandingLogoUrl}
        tenantName={tenantName}
        branding={branding}
        showInventory={hasPortfolio}
        showServices={hasServices}
        onHomeClick={() => navigate('/')}
      />
    </div>
  )
}
