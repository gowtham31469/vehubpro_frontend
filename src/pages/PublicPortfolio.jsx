import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTenantBranding } from '../context/TenantBrandingContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { fetchPublicInventoryVehicles, fetchPublicVehicleBrands } from '../utils/publicPortfolio'
import HomeHero from '../components/public/HomeHero.jsx'
import PublicHeader from '../components/public/PublicHeader.jsx'
import PublicFooter from '../components/public/PublicFooter.jsx'
import CTASection from '../components/public/CTASection.jsx'
import FeaturedVehiclesSection from '../components/public/FeaturedVehiclesSection.jsx'
import BrowseByBodyTypeSection from '../components/public/BrowseByBodyTypeSection.jsx'
import PopularBrandsSection from '../components/public/PopularBrandsSection.jsx'

export default function PublicPortfolio() {
  const { branding, brandingLogoUrl, tenantName, subdomain, tenantError } = useTenantBranding()
  const { showToast } = useToast()

  const [vehicles, setVehicles] = useState([])
  const [allBrands, setAllBrands] = useState([])

  useEffect(() => {
    if (!subdomain) return undefined
    let cancelled = false
    fetchPublicInventoryVehicles(subdomain)
      .then((data) => { if (!cancelled) setVehicles(Array.isArray(data) ? data : []) })
      .catch(() => { if (!cancelled) setVehicles([]) })
    fetchPublicVehicleBrands(subdomain)
      .then((data) => { if (!cancelled) setAllBrands(Array.isArray(data) ? data : []) })
      .catch(() => { if (!cancelled) setAllBrands([]) })
    return () => { cancelled = true }
  }, [subdomain])

  const scrollToId = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleContactClick = () => {
    showToast('info', `Contact ${tenantName || 'the dealership'} directly to enquire about this vehicle.`)
  }

  if (tenantError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white px-4 text-center text-slate-900">
        <div>
          <h1 className="text-xl font-bold">Dealership not found</h1>
          <p className="mt-2 text-sm text-[#bfb9c7]">Please check the URL and try again.</p>
        </div>
      </div>
    )
  }

  if (branding?.has_portfolio_access === false) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white px-4 text-center text-slate-900">
        <div>
          <h1 className="text-xl font-bold">Portfolio Not Available</h1>
          <p className="mt-2 text-sm text-[#bfb9c7]">This dealership does not have the Portfolio module enabled.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#100e15] text-[#faf8fc]">
      <PublicHeader
        brandingLogoUrl={brandingLogoUrl}
        tenantName={tenantName}
        showInventory
        showServices={false}
        onHomeClick={() => scrollToId('top')}
      />

      <HomeHero tenantName={tenantName} showInventory showServices={false} />

      <FeaturedVehiclesSection vehicles={vehicles} tenantName={tenantName} />
      <BrowseByBodyTypeSection vehicles={vehicles} />

      {/* Promotional banner row */}
      <section className="border-t border-white/[0.07] px-[5%] py-11 sm:px-[6%] sm:py-16">
        <div className="mx-auto grid max-w-[1500px] grid-cols-1 gap-5 md:grid-cols-3">
          <div className="rounded-[22px] border border-[#43414c] bg-[linear-gradient(150deg,#24232b,#17171e)] p-7">
            <p className="text-xs font-semibold uppercase tracking-[3px] text-[#62d8ce]">Have a car to sell?</p>
            <h3 className="mt-2 text-xl font-bold text-[#faf8fc]">Sell Your Car With Us</h3>
            <p className="mt-2 text-sm text-[#bfb9c7]">Get a fair valuation and a hassle-free sale, handled directly by {tenantName || 'our team'}.</p>
            <Link
              to="/portfolio/contact"
              className="mt-5 inline-flex items-center rounded-[28px] border border-white/15 bg-[linear-gradient(110deg,#64216e,#00636b)] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer transition duration-200 hover:-translate-y-0.5 hover:brightness-110 hover:shadow-[0_6px_16px_-8px_rgba(98,216,206,0.35)] active:translate-y-0"
            >
              Get Started
            </Link>
          </div>
          <div className="rounded-[22px] border border-[#43414c] bg-[linear-gradient(150deg,#24232b,#17171e)] p-7">
            <p className="text-xs font-semibold uppercase tracking-[3px] text-[#62d8ce]">Questions about a listing?</p>
            <h3 className="mt-2 text-xl font-bold text-[#faf8fc]">Talk to the Team</h3>
            <p className="mt-2 text-sm text-[#bfb9c7]">Reach out directly — we typically respond the same day.</p>
            <button
              type="button"
              onClick={handleContactClick}
              className="mt-5 rounded-[28px] border border-[#847185] bg-white/[0.03] px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10 cursor-pointer transition duration-200 hover:-translate-y-0.5 hover:brightness-110 hover:shadow-[0_6px_16px_-8px_rgba(98,216,206,0.35)] active:translate-y-0"
            >
              Enquire Now
            </button>
          </div>
          <div className="rounded-[22px] border border-[#43414c] bg-[linear-gradient(150deg,#24232b,#17171e)] p-7">
            <p className="text-xs font-semibold uppercase tracking-[3px] text-[#62d8ce]">{vehicles.length} vehicles listed</p>
            <h3 className="mt-2 text-xl font-bold text-[#faf8fc]">See Everything In Stock</h3>
            <p className="mt-2 text-sm text-[#bfb9c7]">Browse the full, filterable list of cars in one place.</p>
            <Link
              to="/portfolio/inventory"
              className="mt-5 inline-block rounded-[28px] border border-[#847185] bg-white/[0.03] px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10 cursor-pointer transition duration-200 hover:-translate-y-0.5 hover:brightness-110 hover:shadow-[0_6px_16px_-8px_rgba(98,216,206,0.35)] active:translate-y-0"
            >
              View All Cars
            </Link>
          </div>
        </div>
      </section>

      <PopularBrandsSection vehicles={vehicles} allBrands={allBrands} />

      <CTASection
        heading="Ready to find your next car?"
        subtext={`Reach out to ${tenantName || 'our team'} — we're happy to help you find the right vehicle.`}
      />

      <PublicFooter
        brandingLogoUrl={brandingLogoUrl}
        tenantName={tenantName}
        branding={branding}
        showInventory
        showServices={false}
        onHomeClick={() => scrollToId('top')}
      />
    </div>
  )
}
