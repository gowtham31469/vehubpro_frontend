import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Car } from 'lucide-react'
import { DARK_BG, DARK_GRADIENT, DARK_MINT, DARK_MUTED, DARK_TEXT } from './theme'
import {
  addToWishlist,
  fetchWishlist,
  isCustomerAuthenticated,
  removeFromWishlist,
} from '../../utils/customerAuth'

function fmtMoney(n) {
  return `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`
}

// Card styling ported from the "Explore Our Cars" cards in
// Cheziyan-Cars-Updated.html: dark gradient card, type tag top-left, round
// heart button top-right, image, then name / details / pill button. The second
// card gets the highlighted "★ Featured" treatment (purple border, lifted, glow).
const CARD = {
  background: 'linear-gradient(150deg, #24232b, #17171e)',
  border: '1px solid #43414c',
}
const CARD_HIGHLIGHT = {
  background: 'linear-gradient(145deg, #35263d, #172d30)',
  border: '1px solid #9b5fae',
  boxShadow: '0 0 34px rgba(100, 33, 110, 0.21)',
}
const PILL =
  'inline-flex items-center justify-center gap-2 rounded-[28px] font-semibold text-white cursor-pointer transition duration-200 hover:-translate-y-0.5 hover:brightness-110 hover:shadow-[0_6px_16px_-8px_rgba(98,216,206,0.35)] active:translate-y-0'
const OUTLINE = { backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid #847185' }

/**
 * Only vehicles the tenant has explicitly flagged as "Featured" (via
 * AdminInventoryVehicleForm.jsx) show here — not just the cheapest/newest of
 * the whole inventory. Renders nothing if there are none, so callers don't
 * need their own conditional wrapper.
 */
export default function FeaturedVehiclesSection({ vehicles, tenantName }) {
  const navigate = useNavigate()
  const [wishlist, setWishlist] = useState(() => new Set())

  useEffect(() => {
    if (!isCustomerAuthenticated()) return
    fetchWishlist()
      .then((data) => setWishlist(new Set((Array.isArray(data) ? data : []).map((v) => v.id))))
      .catch(() => {})
  }, [])

  const featuredVehicles = vehicles
    .filter((v) => v.is_featured)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 6)

  if (featuredVehicles.length === 0) return null

  const toggleWishlist = (id) => {
    if (!isCustomerAuthenticated()) {
      navigate('/portfolio/login')
      return
    }
    const next = !wishlist.has(id)
    const update = (add) =>
      setWishlist((prev) => {
        const s = new Set(prev)
        if (add) s.add(id)
        else s.delete(id)
        return s
      })
    update(next)
    ;(next ? addToWishlist(id) : removeFromWishlist(id)).catch(() => update(!next))
  }

  return (
    <section style={{ backgroundColor: DARK_BG, color: DARK_TEXT }}>
      <div className="mx-auto max-w-[1500px] px-[5%] py-11 sm:px-[6%] sm:py-16">
        <div className="mb-[30px] text-center">
          <div className="text-xs font-semibold uppercase" style={{ letterSpacing: '4px', color: DARK_MINT }}>
            Our Collection
          </div>
          <h2
            className="my-2.5 font-bold"
            style={{ fontSize: 'clamp(30px, 4vw, 48px)', letterSpacing: '-0.04em', lineHeight: 1.15 }}
          >
            Featured {tenantName || 'Showroom'} Cars
          </h2>
          <p style={{ color: DARK_MUTED }}>Hand-picked from our current stock, ready for their next owner.</p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-[22px] pt-3">
          {featuredVehicles.map((v, i) => {
            const highlight = i === 1
            const saved = wishlist.has(v.id)
            const title = `${v.brand_name || ''} ${v.vehicle_model_name || ''}`.trim()
            const photo = v.cover_thumbnail_url || v.photo_urls?.[0]
            const details = [
              v.year,
              v.mileage_km != null ? `${Number(v.mileage_km).toLocaleString('en-IN')} km` : null,
              v.fuel_type_name,
              v.transmission,
            ].filter(Boolean)

            return (
              <article
                key={v.id}
                className={`relative w-full min-w-0 overflow-hidden rounded-[22px] sm:w-[calc(50%-11px)] md:w-[calc((100%-44px)/3)] transition duration-200 hover:!border-[#62d8ce] ${
                  highlight ? 'md:-translate-y-3 md:hover:-translate-y-5' : 'hover:-translate-y-2'
                }`}
                style={highlight ? CARD_HIGHLIGHT : CARD}
              >
                <span
                  className="absolute left-4 top-[17px] z-[1] text-xs capitalize"
                  style={{ color: '#e8caef' }}
                >
                  {highlight ? '★ Featured' : v.vehicle_type_name || 'Featured'}
                </span>
                <button
                  type="button"
                  onClick={() => toggleWishlist(v.id)}
                  aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
                  aria-pressed={saved}
                  className="absolute right-3 top-3 z-[1] inline-flex items-center justify-center rounded-[28px] px-2.5 py-[5px] text-xl transition hover:opacity-90"
                  style={{
                    backgroundColor: 'rgba(18,16,24,0.47)',
                    border: '1px solid rgba(255,255,255,0.15)',
                    color: saved ? '#f5a0ce' : DARK_TEXT,
                  }}
                >
                  {saved ? '♥' : '♡'}
                </button>

                {photo ? (
                  <img
                    src={photo}
                    alt={title}
                    className="mt-8 block w-full object-cover"
                    style={{ aspectRatio: 1.75, mixBlendMode: 'lighten' }}
                  />
                ) : (
                  <div className="mt-8 flex w-full items-center justify-center" style={{ aspectRatio: 1.75 }}>
                    <Car size={48} className="text-white/20" />
                  </div>
                )}

                <div className="px-[22px] pb-6 pt-[18px]">
                  <h3 className="my-1 text-[23px] font-bold">{title}</h3>
                  <p className="mb-1.5 mt-1.5 text-sm" style={{ color: DARK_MUTED }}>
                    {details.join(' · ')}
                  </p>
                  <p className="mb-[18px] text-base font-bold" style={{ color: DARK_MINT }}>
                    {fmtMoney(v.listing_price)}
                  </p>
                  <Link
                    to={`/portfolio/inventory/${v.id}`}
                    className={`${PILL} px-4 py-[9px] text-[13px]`}
                    style={highlight ? { background: DARK_GRADIENT, border: '1px solid rgba(255,255,255,0.15)' } : OUTLINE}
                  >
                    View Car →
                  </Link>
                </div>
              </article>
            )
          })}
        </div>

        <div className="mt-8 flex justify-center">
          <Link to="/portfolio/inventory" className={`${PILL} px-[23px] py-3`} style={OUTLINE}>
            View All Cars →
          </Link>
        </div>
      </div>
    </section>
  )
}
