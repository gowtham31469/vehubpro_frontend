import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTenantBranding } from '../context/TenantBrandingContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { fetchPublicServiceCategories, fetchPublicServiceItems } from '../utils/publicServices'
import HomeHero from '../components/public/HomeHero.jsx'
import PublicHeader from '../components/public/PublicHeader.jsx'
import PublicFooter from '../components/public/PublicFooter.jsx'
import CTASection from '../components/public/CTASection.jsx'
import PopularServicesSection from '../components/public/PopularServicesSection.jsx'
import BrowseByCategorySection from '../components/public/BrowseByCategorySection.jsx'

export default function PublicServicesHome() {
  const { branding, brandingLogoUrl, tenantName, subdomain, tenantError } = useTenantBranding()
  const { showToast } = useToast()

  const [categories, setCategories] = useState([])
  const [items, setItems] = useState([])

  useEffect(() => {
    if (!subdomain) return undefined
    let cancelled = false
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
    showToast('info', `Contact ${tenantName || 'the workshop'} directly to book a service.`)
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

  if (branding?.has_services_access === false) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white px-4 text-center text-slate-900">
        <div>
          <h1 className="text-xl font-bold">Services Not Available</h1>
          <p className="mt-2 text-sm text-[#bfb9c7]">This workshop does not have the Services module enabled.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#100e15] text-[#faf8fc]">
      <PublicHeader
        brandingLogoUrl={brandingLogoUrl}
        tenantName={tenantName}
        showInventory={false}
        showServices
        onHomeClick={() => scrollToId('top')}
      />

      <HomeHero tenantName={tenantName} showInventory={false} showServices />

      <PopularServicesSection items={items} tenantName={tenantName} />
      <BrowseByCategorySection categories={categories} items={items} />

      {/* Promotional banner row */}
      <section className="border-t border-white/[0.07] px-[5%] py-11 sm:px-[6%] sm:py-16">
        <div className="mx-auto grid max-w-[1500px] grid-cols-1 gap-5 md:grid-cols-3">
          <div className="rounded-[22px] border border-[#43414c] bg-[linear-gradient(150deg,#24232b,#17171e)] p-7">
            <p className="text-xs font-semibold uppercase tracking-[3px] text-[#62d8ce]">Need a service?</p>
            <h3 className="mt-2 text-xl font-bold text-[#faf8fc]">Book Your Service</h3>
            <p className="mt-2 text-sm text-[#bfb9c7]">Get a fair quote and a hassle-free service, handled directly by {tenantName || 'our team'}.</p>
            <Link
              to="/portfolio/contact"
              className="mt-5 inline-flex items-center rounded-[28px] border border-white/15 bg-[linear-gradient(110deg,#64216e,#00636b)] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer transition duration-200 hover:-translate-y-0.5 hover:brightness-110 hover:shadow-[0_6px_16px_-8px_rgba(98,216,206,0.35)] active:translate-y-0"
            >
              Get Started
            </Link>
          </div>
          <div className="rounded-[22px] border border-[#43414c] bg-[linear-gradient(150deg,#24232b,#17171e)] p-7">
            <p className="text-xs font-semibold uppercase tracking-[3px] text-[#62d8ce]">Questions about a service?</p>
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
            <p className="text-xs font-semibold uppercase tracking-[3px] text-[#62d8ce]">{items.length} services offered</p>
            <h3 className="mt-2 text-xl font-bold text-[#faf8fc]">See Everything We Offer</h3>
            <p className="mt-2 text-sm text-[#bfb9c7]">Browse every service category we handle in one place.</p>
            <Link
              to="/portfolio/services"
              className="mt-5 inline-block rounded-[28px] border border-[#847185] bg-white/[0.03] px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10 cursor-pointer transition duration-200 hover:-translate-y-0.5 hover:brightness-110 hover:shadow-[0_6px_16px_-8px_rgba(98,216,206,0.35)] active:translate-y-0"
            >
              View Services
            </Link>
          </div>
        </div>
      </section>

      <CTASection
        heading="Ready to service your vehicle?"
        subtext={`Reach out to ${tenantName || 'our team'} — we're happy to help keep your vehicle in top shape.`}
      />

      <PublicFooter
        brandingLogoUrl={brandingLogoUrl}
        tenantName={tenantName}
        branding={branding}
        showInventory={false}
        showServices
        onHomeClick={() => scrollToId('top')}
      />
    </div>
  )
}
