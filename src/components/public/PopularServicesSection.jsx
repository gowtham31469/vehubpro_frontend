import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Wrench } from 'lucide-react'
import { DARK_MINT, DARK_MUTED, DARK_TEXT } from './theme'
import {
  CARD_HOVER,
  DARK_CARD_STYLE,
  DARK_SECTION_BORDER,
  DarkSectionHeading,
  GRADIENT_BTN_STYLE,
  PILL_SM,
} from './darkUi.jsx'

function fmtMoney(n) {
  return `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`
}

/**
 * Only services the tenant has explicitly flagged as "Featured" (via
 * AdminServices.jsx) show here. Renders nothing if there are none, so
 * callers don't need their own conditional wrapper.
 */
export default function PopularServicesSection({ items, tenantName }) {
  const scrollRef = useRef(null)
  const featuredItems = items.filter((i) => i.is_featured)

  if (featuredItems.length === 0) return null

  const scroll = (dir) => scrollRef.current?.scrollBy({ left: dir * 320, behavior: 'smooth' })
  const arrowStyle = { ...DARK_CARD_STYLE, color: DARK_MINT }

  return (
    <section className="border-t" style={{ borderColor: DARK_SECTION_BORDER }}>
      <div className="mx-auto max-w-[1500px] px-[5%] py-11 sm:px-[6%] sm:py-16">
        <DarkSectionHeading eyebrow="Expert car care" title={`Popular Services at ${tenantName || 'Our Garage'}`} />

        <div className="relative">
          <div
            ref={scrollRef}
            className="flex gap-5 overflow-x-auto pb-2 pt-2 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {featuredItems.map((i) => (
              <div key={i.id} className={`w-72 shrink-0 overflow-hidden rounded-[22px] ${CARD_HOVER}`} style={DARK_CARD_STYLE}>
                <div className="relative h-40 bg-black/20">
                  {i.image_url ? (
                    <img src={i.image_url} alt={i.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <Wrench size={32} className="text-white/20" />
                    </div>
                  )}
                </div>
                <div className="px-5 pb-5 pt-4">
                  {i.category_name ? (
                    <p className="text-xs" style={{ color: '#e8caef' }}>{i.category_name}</p>
                  ) : null}
                  <p className="mt-0.5 text-lg font-bold" style={{ color: DARK_TEXT }}>{i.name}</p>
                  <p className="mt-0.5 font-bold" style={{ color: DARK_MINT }}>{fmtMoney(i.base_price)}</p>
                  {i.description ? (
                    <p className="mt-2 line-clamp-2 text-xs" style={{ color: DARK_MUTED }}>{i.description}</p>
                  ) : null}
                  <Link to="/portfolio/contact" className={`mt-4 ${PILL_SM}`} style={GRADIENT_BTN_STYLE}>
                    Enquire Now →
                  </Link>
                </div>
              </div>
            ))}
          </div>
          {featuredItems.length > 3 ? (
            <>
              <button
                type="button"
                onClick={() => scroll(-1)}
                className="absolute -left-4 top-1/3 flex h-10 w-10 items-center justify-center rounded-full shadow-lg transition hover:opacity-90"
                style={arrowStyle}
                aria-label="Scroll left"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                onClick={() => scroll(1)}
                className="absolute -right-4 top-1/3 flex h-10 w-10 items-center justify-center rounded-full shadow-lg transition hover:opacity-90"
                style={arrowStyle}
                aria-label="Scroll right"
              >
                <ChevronRight size={18} />
              </button>
            </>
          ) : null}
        </div>
      </div>
    </section>
  )
}
