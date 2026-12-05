import { Link } from 'react-router-dom'
// JPEG, not WebP: the production server didn't serve the .webp version
// (the only .webp in the build), while .jpg/.png assets load fine there.
import heroShowroomImage from '../../assets/images/hero-showroom.jpg'
import {
  DARK_GRADIENT,
  DARK_HEADING_GRADIENT,
  DARK_HERO_BG,
  DARK_MINT,
  DARK_MUTED,
  DARK_TEXT,
} from './theme.js'

// Homepage hero — port of the hero + trust strip from Cheziyan-Cars-Updated.html:
// centred copy, gradient headline, two pill CTAs, the showroom image faded
// top/bottom with a mask, then the four-point trust strip underneath.
const TRUST_POINTS = [
  { glyph: '◇', label: 'Verified Listings', sub: 'Find your next car' },
  { glyph: '⚒', label: 'Certified Technicians', sub: 'Service and support' },
  { glyph: '▱', label: 'Multiple Car Categories', sub: 'Discover your options' },
  { glyph: '◎', label: 'Transparent Pricing', sub: 'Know your costs' },
]

const IMAGE_MASK = 'linear-gradient(to bottom, transparent, black 12%, black 85%, transparent)'

const BTN_BASE =
  'inline-flex items-center justify-center gap-2 rounded-[28px] px-[23px] py-3 font-semibold text-white cursor-pointer transition duration-200 hover:-translate-y-0.5 hover:brightness-110 hover:shadow-[0_6px_16px_-8px_rgba(98,216,206,0.35)] active:translate-y-0'

export default function HomeHero({ tenantName, showInventory = true, showServices = true }) {
  const name = tenantName || 'We'

  return (
    <section id="top">
      <div className="relative overflow-hidden text-center" style={{ background: DARK_HERO_BG }}>
        <div className="relative z-[1] px-[5%] pt-7 sm:pt-[42px]">
          <div className="text-xs font-semibold uppercase" style={{ letterSpacing: '4px', color: DARK_MINT }}>
            Buy · Sell · Service
          </div>
          <h1
            className="my-[15px] font-bold"
            style={{ fontSize: 'clamp(36px, 5vw, 76px)', lineHeight: 1.07, letterSpacing: '-0.055em', color: DARK_TEXT }}
          >
            Your Journey.{' '}
            <span style={{ backgroundImage: DARK_HEADING_GRADIENT, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>
              Our Expertise.
            </span>
          </h1>
          <p className="mx-auto mb-[22px] mt-3 max-w-[720px]" style={{ color: DARK_MUTED }}>
            From finding your perfect car to selling your current vehicle and keeping it in peak condition,{' '}
            {name} {tenantName ? 'brings' : 'bring'} all your automotive needs together in one place.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {showInventory && (
              <Link
                to="/portfolio/inventory"
                className={BTN_BASE}
                style={{ background: DARK_GRADIENT, border: '1px solid rgba(255,255,255,0.15)' }}
              >
                Explore Cars →
              </Link>
            )}
            {showServices ? (
              <Link
                to="/portfolio/services"
                className={BTN_BASE}
                style={{ backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid #847185' }}
              >
                Book a Service
              </Link>
            ) : (
              <Link
                to="/portfolio/contact?topic=sell"
                className={BTN_BASE}
                style={{ backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid #847185' }}
              >
                Sell Your Car
              </Link>
            )}
          </div>
        </div>

        <div className="relative mx-auto max-w-[1500px]">
          <img
            src={heroShowroomImage}
            alt={tenantName ? `${tenantName} showroom` : 'Classic black BMW on a circular showroom platform'}
            className="block h-auto min-h-[220px] w-full object-cover sm:min-h-0"
            style={{ maskImage: IMAGE_MASK, WebkitMaskImage: IMAGE_MASK }}
          />
        </div>
      </div>

      <div
        className="grid grid-cols-2 gap-3.5 border-y px-[6%] py-[22px] text-xs sm:text-sm md:grid-cols-4"
        style={{ borderColor: 'rgba(255,255,255,0.09)', backgroundColor: '#15111b', color: DARK_TEXT }}
      >
        {TRUST_POINTS.map(({ glyph, label, sub }) => (
          <div key={label} className="flex items-center gap-3 text-left">
            <b className="text-[26px]" style={{ color: DARK_MINT }}>{glyph}</b>
            <span>
              {label}
              <small className="hidden sm:block" style={{ color: '#a9a1b4' }}>{sub}</small>
            </span>
          </div>
        ))}
      </div>
    </section>
  )
}
