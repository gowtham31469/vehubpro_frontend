import { Link } from 'react-router-dom'
import { DARK_MINT, DARK_MUTED, DARK_TEXT } from './theme'
import {
  CARD_HOVER,
  DARK_CARD_STYLE,
  DARK_SECTION_BORDER,
  DarkSectionHeading,
  OUTLINE_BTN_STYLE,
  PILL,
} from './darkUi.jsx'

/**
 * Only brands with live inventory get shown here — brand masters with zero
 * current listings are catalog housekeeping, not something a visitor
 * browsing available cars needs to see. Renders nothing if there are none.
 */
export default function PopularBrandsSection({ vehicles, allBrands }) {
  const countByName = new Map()
  vehicles.forEach((v) => {
    if (!v.brand_name) return
    countByName.set(v.brand_name, (countByName.get(v.brand_name) || 0) + 1)
  })

  // Every brand the tenant has created shows up here, even ones with zero
  // current inventory — not just brands derived from existing listings.
  const rows = allBrands.map((b) => ({
    name: b.name,
    logoUrl: b.logo_url || null,
    count: countByName.get(b.name) || 0,
  }))

  // Any inventory brand not present in allBrands (e.g. brand archived after
  // listing) still gets shown so counts aren't silently dropped.
  countByName.forEach((count, name) => {
    if (!rows.some((r) => r.name === name)) {
      const fromVehicle = vehicles.find((v) => v.brand_name === name)
      rows.push({ name, logoUrl: fromVehicle?.brand_logo_url || null, count })
    }
  })

  const brandCounts = rows.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
  const popularBrands = brandCounts.filter((b) => b.count > 0)

  if (brandCounts.length === 0) return null

  return (
    <section id="brands" className="border-t" style={{ borderColor: DARK_SECTION_BORDER }}>
      <div className="mx-auto max-w-[1500px] px-[5%] py-11 sm:px-[6%] sm:py-16">
        <DarkSectionHeading eyebrow="Top makes" title="Explore Popular Brands" />

        {popularBrands.length > 0 ? (
          <div className="flex flex-wrap justify-center gap-4">
            {/* brandCounts (and therefore popularBrands) is already sorted
                by count descending, so this is simply the top 12. */}
            {popularBrands.slice(0, 12).map((b) => (
              <Link
                key={b.name}
                to={`/portfolio/inventory?brand=${encodeURIComponent(b.name)}`}
                className={`group flex w-[calc(50%-8px)] flex-col items-center gap-2.5 rounded-[22px] px-4 py-6 text-center sm:w-[calc((100%-32px)/3)] md:w-[calc((100%-48px)/4)] lg:w-[calc((100%-80px)/6)] ${CARD_HOVER}`}
                style={DARK_CARD_STYLE}
              >
                {b.logoUrl ? (
                  <span className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-[#f7f7f7] p-2 transition group-hover:scale-105">
                    <img src={b.logoUrl} alt={b.name} className="h-full w-full object-contain" />
                  </span>
                ) : (
                  <span
                    className="flex h-12 w-12 items-center justify-center rounded-full text-base font-bold transition group-hover:scale-105"
                    style={{ backgroundColor: '#1c1823', border: '1px solid #43414c', color: DARK_MINT }}
                  >
                    {b.name.slice(0, 1).toUpperCase()}
                  </span>
                )}
                <span className="text-sm font-semibold" style={{ color: DARK_TEXT }}>{b.name}</span>
                <span className="text-xs font-bold" style={{ color: DARK_MINT }}>
                  {b.count} {b.count === 1 ? 'car' : 'cars'}
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <p className="mt-6 text-center text-sm" style={{ color: DARK_MUTED }}>No listings yet — check back soon.</p>
        )}

        <div className="mt-8 flex justify-center">
          <Link to="/portfolio/inventory" className={PILL} style={OUTLINE_BTN_STYLE}>
            View All Cars →
          </Link>
        </div>
      </div>
    </section>
  )
}
