import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Car } from 'lucide-react'
import { DARK_GRADIENT, DARK_MINT, DARK_MUTED, DARK_TEXT } from './theme'
import {
  CARD_HOVER,
  DARK_CARD_STYLE,
  DARK_SECTION_BORDER,
  DarkSectionHeading,
  OUTLINE_BTN_STYLE,
  PILL,
} from './darkUi.jsx'
import hatchbackIcon from '../../assets/images/body-types/hatchback.png'
import sedanIcon from '../../assets/images/body-types/sedan.png'
import suvIcon from '../../assets/images/body-types/suv.png'
import muvIcon from '../../assets/images/body-types/muv.png'
import luxurySedanIcon from '../../assets/images/body-types/luxury-sedan.png'
import luxurySuvIcon from '../../assets/images/body-types/luxury-suv.png'

function fmtMoney(n) {
  return `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`
}

// Matches the "body_types" master rows seeded for portfolio use (see
// backend/apps/platform/vehicles/migrations/0015_seed_body_types.py).
// Shown unconditionally so the section always has all body types on display,
// regardless of whether this tenant currently has listings in every one.
const BODY_TYPES = ['Hatchback', 'Sedan', 'SUV', 'MUV', 'Luxury Sedan', 'Luxury SUV']

const BODY_TYPE_ICON_SRC = {
  Hatchback: hatchbackIcon,
  Sedan: sedanIcon,
  SUV: suvIcon,
  MUV: muvIcon,
  'Luxury Sedan': luxurySedanIcon,
  'Luxury SUV': luxurySuvIcon,
}

// Icons are black-outline PNGs; on the dark theme they're flipped to white
// (brightness-0 invert) and dimmed when inactive — raster images can't use
// currentColor, so a CSS filter swap is the only way to recolor them.
function BodyTypeIcon({ type, size = 26, active = false }) {
  const src = BODY_TYPE_ICON_SRC[type]
  if (!src) return <Car size={size} className={active ? 'text-white' : 'text-white/70'} />
  return (
    <img
      src={src}
      alt=""
      width={size}
      height={size}
      className={`object-contain brightness-0 invert ${active ? '' : 'opacity-70'}`}
    />
  )
}

export default function BrowseByBodyTypeSection({ vehicles }) {
  const [selectedBodyType, setSelectedBodyType] = useState('')
  const effectiveBodyType = selectedBodyType || BODY_TYPES[0]

  const bodyTypeVehicles = vehicles
    .filter((v) => v.vehicle_type_name === effectiveBodyType)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
  const visibleBodyTypeVehicles = bodyTypeVehicles.slice(0, 4)

  return (
    <section className="border-t" style={{ borderColor: DARK_SECTION_BORDER }}>
      <div className="mx-auto max-w-[1500px] px-[5%] py-11 sm:px-[6%] sm:py-16">
        <DarkSectionHeading eyebrow="Find your fit" title="Browse By Body Type" />
        <div className="flex justify-center">
          <div
            className="flex flex-wrap justify-center gap-2 rounded-[22px] p-3"
            style={{ backgroundColor: '#1c1823', border: '1px solid #43414c' }}
          >
            {BODY_TYPES.map((type) => {
              const active = effectiveBodyType === type
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setSelectedBodyType(type)}
                  aria-pressed={active}
                  className={`flex w-24 flex-col items-center gap-1.5 rounded-2xl px-3 py-3 text-xs font-semibold uppercase tracking-wide transition ${active ? '' : 'hover:bg-white/5 hover:text-white'}`}
                  style={active ? { background: DARK_GRADIENT, color: '#fff' } : { color: DARK_MUTED }}
                >
                  <BodyTypeIcon type={type} size={30} active={active} />
                  {type}
                </button>
              )
            })}
          </div>
        </div>

        {visibleBodyTypeVehicles.length > 0 ? (
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {visibleBodyTypeVehicles.map((v) => (
              <Link
                key={v.id}
                to={`/portfolio/inventory/${v.id}`}
                className={`block overflow-hidden rounded-[22px] ${CARD_HOVER}`}
                style={DARK_CARD_STYLE}
              >
                <div className="relative aspect-[4/3] bg-black/20">
                  {v.cover_thumbnail_url || v.photo_urls?.[0] ? (
                    <img src={v.cover_thumbnail_url || v.photo_urls[0]} alt={`${v.brand_name} ${v.vehicle_model_name}`} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <Car size={32} className="text-white/20" />
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <p className="text-sm font-bold sm:text-base" style={{ color: DARK_TEXT }}>{v.brand_name} {v.vehicle_model_name}</p>
                  <p className="mt-0.5 text-xs" style={{ color: DARK_MUTED }}>
                    <span className="text-sm font-bold" style={{ color: DARK_MINT }}>{fmtMoney(v.listing_price)}</span> onwards
                  </p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="mt-10 text-center text-sm" style={{ color: DARK_MUTED }}>
            No {effectiveBodyType} listings yet — check back soon.
          </p>
        )}

        {bodyTypeVehicles.length > 0 ? (
          <div className="mt-8 flex justify-center">
            <Link
              to={`/portfolio/inventory?bodyType=${encodeURIComponent(effectiveBodyType)}`}
              className={PILL}
              style={OUTLINE_BTN_STYLE}
            >
              View {effectiveBodyType} Cars →
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  )
}
