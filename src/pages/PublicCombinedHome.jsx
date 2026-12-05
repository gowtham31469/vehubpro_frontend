import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTenantBranding } from '../context/TenantBrandingContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { fetchPublicInventoryVehicles, fetchPublicVehicleBrands } from '../utils/publicPortfolio'
import { fetchPublicServiceCategories, fetchPublicServiceItems } from '../utils/publicServices'
import HomeHero from '../components/public/HomeHero.jsx'
import PublicHeader from '../components/public/PublicHeader.jsx'
import PublicFooter from '../components/public/PublicFooter.jsx'
import CTASection from '../components/public/CTASection.jsx'
import FeaturedVehiclesSection from '../components/public/FeaturedVehiclesSection.jsx'
import BrowseByBodyTypeSection from '../components/public/BrowseByBodyTypeSection.jsx'
import PopularBrandsSection from '../components/public/PopularBrandsSection.jsx'
import PopularServicesSection from '../components/public/PopularServicesSection.jsx'
import BrowseByCategorySection from '../components/public/BrowseByCategorySection.jsx'

// Combined homepage for tenants with BOTH the Portfolio and Services modules
// enabled — one Header/Hero/Footer (not duplicated per module), then both
// modules' content sections in turn. Every section below is the exact same
// component PublicPortfolio.jsx / PublicServicesHome.jsx use standalone, so
// nothing here is a copy of their markup.
export default function PublicCombinedHome() {
  const { branding, brandingLogoUrl, tenantName, subdomain, tenantError } = useTenantBranding()
  const { showToast } = useToast()

  const [vehicles, setVehicles] = useState([])
  const [allBrands, setAllBrands] = useState([])
  const [categories, setCategories] = useState([])
  const [items, setItems] = useState([])

  useEffect(() => {
    if (!subdomain) return undefined
    let cancelled = false
    fetchPublicInventoryVehicles(subdomain)
      .then((data) => { if (!cancelled) setVehicles(Array.isArray(data) ? data : []) })
      .catch(() => { if (!cancelled) setVehicles([]) })
    fetchPublicVehicleBrands(subdomain)
      .then((data) => { if (!cancelled) setAllBrands(Array.isArray(data) ? data : []) })
      .catch(() => { if (!cancelled) setAllBrands([]) })
    fetchPublicServiceCategories(subdomain)
      .then((data) => { if (!cancelled) setCategories(Array.isArray(data) ? data : []) })
      .catch(() => { if (!cancelled) setCategories([]) })
    fetchPublicServiceItems(subdomain)
      .then((data) => { if (!cancelled) setItems(Array.isArray(data) ? data : []) })
      .catch(() => { if (!cancelled) setItems([]) })
    return () => { cancelled = true }
  }, [subdomain])

  const scrollToId = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleContactClick = () => {
    showToast('info', `Contact ${tenantName || 'us'} directly — we're happy to help.`)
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

  return (
    <div className="min-h-screen bg-[#100e15] text-[#faf8fc]">
      <PublicHeader
        brandingLogoUrl={brandingLogoUrl}
        tenantName={tenantName}
        showInventory
        showServices
        onHomeClick={() => scrollToId('top')}
      />

      <HomeHero tenantName={tenantName} showInventory showServices />

      <FeaturedVehiclesSection vehicles={vehicles} tenantName={tenantName} />
      <PopularServicesSection items={items} tenantName={tenantName} />
      <BrowseByBodyTypeSection vehicles={vehicles} />
      <BrowseByCategorySection categories={categories} items={items} />
      <PopularBrandsSection vehicles={vehicles} allBrands={allBrands} />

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
            <p className="text-xs font-semibold uppercase tracking-[3px] text-[#62d8ce]">Questions about anything?</p>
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
            <p className="text-xs font-semibold uppercase tracking-[3px] text-[#62d8ce]">{vehicles.length} vehicles · {items.length} services</p>
            <h3 className="mt-2 text-xl font-bold text-[#faf8fc]">See Everything We Offer</h3>
            <p className="mt-2 text-sm text-[#bfb9c7]">Browse all our cars or every service we handle.</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link
                to="/portfolio/inventory"
                className="inline-block rounded-[28px] border border-[#847185] bg-white/[0.03] px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10 cursor-pointer transition duration-200 hover:-translate-y-0.5 hover:brightness-110 hover:shadow-[0_6px_16px_-8px_rgba(98,216,206,0.35)] active:translate-y-0"
              >
                View All Cars
              </Link>
              <Link
                to="/portfolio/services"
                className="inline-block rounded-[28px] border border-[#847185] bg-white/[0.03] px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10 cursor-pointer transition duration-200 hover:-translate-y-0.5 hover:brightness-110 hover:shadow-[0_6px_16px_-8px_rgba(98,216,206,0.35)] active:translate-y-0"
              >
                View Services
              </Link>
            </div>
          </div>
        </div>
      </section>

      <CTASection
        heading="Ready to get started?"
        subtext={`Reach out to ${tenantName || 'our team'} — for a car to buy or a service to book, we're here to help.`}
      />

      <PublicFooter
        brandingLogoUrl={brandingLogoUrl}
        tenantName={tenantName}
        branding={branding}
        showInventory
        showServices
        onHomeClick={() => scrollToId('top')}
      />
    </div>
  )
}
