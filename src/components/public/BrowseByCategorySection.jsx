import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Wrench } from 'lucide-react'
import { DARK_GRADIENT, DARK_MINT, DARK_MUTED, DARK_TEXT } from './theme'
import {
  DARK_CARD_STYLE,
  DARK_SECTION_BORDER,
  DarkSectionHeading,
  GRADIENT_BTN_STYLE,
  OUTLINE_BTN_STYLE,
  PILL,
} from './darkUi.jsx'

function fmtMoney(n) {
  return `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`
}

/**
 * Only categories the tenant has explicitly flagged as "Featured" (via
 * AdminServices.jsx) show as chips here — mirrors is_featured on
 * ServiceItem/InventoryVehicle. The full catalog page (PublicServicesListing.jsx)
 * shows every category regardless of this flag.
 *
 * ServiceCategory.icon_code exists on the model but has no admin UI to set
 * it and no frontend icon lookup table today — chips are plain text/pills,
 * not per-category icons.
 */
export default function BrowseByCategorySection({ categories, items }) {
  const featuredCategories = categories.filter((c) => c.is_featured)
  const [selectedCategoryId, setSelectedCategoryId] = useState('')
  const effectiveCategoryId = selectedCategoryId || featuredCategories[0]?.id || ''
  const effectiveCategory = featuredCategories.find((c) => c.id === effectiveCategoryId)

  if (featuredCategories.length === 0) return null

  const categoryItems = items.filter((i) => i.category === effectiveCategoryId)

  return (
    <section className="border-t" style={{ borderColor: DARK_SECTION_BORDER }}>
      <div className="mx-auto max-w-[1500px] px-[5%] py-11 sm:px-[6%] sm:py-16">
        <DarkSectionHeading eyebrow="Services" title="Browse By Category" />
        <div className="flex justify-center">
          <div
            className="flex flex-wrap justify-center gap-2 rounded-[22px] p-3"
            style={{ backgroundColor: '#1c1823', border: '1px solid #43414c' }}
          >
            {featuredCategories.map((c) => {
              const active = effectiveCategoryId === c.id
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedCategoryId(c.id)}
                  aria-pressed={active}
                  className={`rounded-2xl px-4 py-2.5 text-sm font-semibold transition ${active ? '' : 'hover:bg-white/5 hover:text-white'}`}
                  style={active ? { background: DARK_GRADIENT, color: '#fff' } : { color: DARK_MUTED }}
                >
                  {c.name}
                </button>
              )
            })}
          </div>
        </div>

        {categoryItems.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categoryItems.map((i) => (
              <div key={i.id} className="flex items-center gap-4 rounded-[22px] p-4" style={DARK_CARD_STYLE}>
                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-black/20">
                  {i.image_url ? (
                    <img src={i.image_url} alt={i.name} className="h-full w-full object-cover" />
                  ) : (
                    <Wrench size={22} className="text-white/20" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold" style={{ color: DARK_TEXT }}>{i.name}</p>
                  <p className="text-sm font-bold" style={{ color: DARK_MINT }}>{fmtMoney(i.base_price)}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-10 text-center text-sm" style={{ color: DARK_MUTED }}>
            No {effectiveCategory?.name || 'services'} listed yet — check back soon.
          </p>
        )}

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/portfolio/services" className={PILL} style={GRADIENT_BTN_STYLE}>
            View All Services →
          </Link>
          <Link to="/portfolio/contact" className={PILL} style={OUTLINE_BTN_STYLE}>
            Ask About a Service
          </Link>
        </div>
      </div>
    </section>
  )
}
