import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Calendar, Car, Check, CheckCircle2, ChevronLeft, ChevronRight, Cog, Copy, Fuel, Gauge, Heart, Mail, Maximize2, Phone, Share2, ShieldCheck, Sparkles, Users, X } from 'lucide-react'
import { useTenantBranding } from '../context/TenantBrandingContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { fetchPublicInventoryVehicleDetail } from '../utils/publicPortfolio'
import AccountNav from '../components/public/AccountNav.jsx'
import {
  addToWishlist,
  bookVisit,
  fetchMyVisitRequests,
  fetchWishlist,
  isCustomerAuthenticated,
  removeFromWishlist,
} from '../utils/customerAuth'

// Fixed portfolio theme — same palette as PublicPortfolio.jsx/PublicContact.jsx,
// deliberately NOT the tenant's dynamic brand color (theme.accent/accentSoft).
const ACCENT = '#4B116B'
const ACCENT_SOFT = '#F0E4F5'
const BTN_SHADOW = '0 10px 25px -8px rgba(75, 17, 107, 0.5)'

function fmtMoney(n) {
  return `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`
}

// Local YYYY-MM-DD for the date input's `min` — not toISOString(), which
// converts to UTC and can shift the date near midnight in some timezones.
function todayLocalDateString() {
  const d = new Date()
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function isNewListing(createdAt) {
  if (!createdAt) return false
  const days = (Date.now() - new Date(createdAt).getTime()) / (1000 * 60 * 60 * 24)
  return days <= 10
}

// Mirrors InventoryFeature.CATEGORY_CHOICES (backend/apps/platform/portfolio/models.py)
// — order here is the column display order below.
const FEATURE_CATEGORY_ORDER = [
  { value: 'comfort_convenience', label: 'Comfort & Convenience' },
  { value: 'safety', label: 'Safety' },
  { value: 'entertainment_communication', label: 'Entertainment & Communication' },
  { value: 'exterior', label: 'Exterior' },
  { value: 'interior', label: 'Interior' },
]

export default function PublicVehicleDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { branding, brandingLogoUrl, tenantName, subdomain, tenantError } = useTenantBranding()
  const { showToast } = useToast()

  const [vehicle, setVehicle] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [activePhoto, setActivePhoto] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [isWishlisted, setIsWishlisted] = useState(false)
  const [alreadyRequestedVisit, setAlreadyRequestedVisit] = useState(false)
  const [visitModalOpen, setVisitModalOpen] = useState(false)
  const [visitPreferredDate, setVisitPreferredDate] = useState('')
  const [visitPreferredTime, setVisitPreferredTime] = useState('')
  const [visitMessage, setVisitMessage] = useState('')
  const [bookingVisit, setBookingVisit] = useState(false)
  const [visitError, setVisitError] = useState('')
  const thumbScrollRef = useRef(null)
  const featuresScrollRef = useRef(null)
  const touchStartXRef = useRef(null)

  useEffect(() => {
    if (!isCustomerAuthenticated() || !id) return
    fetchWishlist()
      .then((data) => setIsWishlisted((Array.isArray(data) ? data : []).some((v) => v.id === id)))
      .catch(() => {})
    fetchMyVisitRequests()
      .then((data) => setAlreadyRequestedVisit((Array.isArray(data) ? data : []).some((r) => r.vehicle === id)))
      .catch(() => {})
  }, [id])

  const handleToggleWishlist = () => {
    if (!isCustomerAuthenticated()) {
      navigate('/portfolio/login')
      return
    }
    const next = !isWishlisted
    setIsWishlisted(next)
    const action = next ? addToWishlist(id) : removeFromWishlist(id)
    action.catch(() => setIsWishlisted(!next))
  }

  const handleOpenVisitModal = () => {
    if (!isCustomerAuthenticated()) {
      navigate('/portfolio/login')
      return
    }
    setVisitError('')
    setVisitModalOpen(true)
  }

  const handleSubmitVisit = async (e) => {
    e.preventDefault()
    setVisitError('')
    setBookingVisit(true)
    try {
      await bookVisit(id, { preferredDate: visitPreferredDate, preferredTime: visitPreferredTime, message: visitMessage })
      setAlreadyRequestedVisit(true)
      setVisitModalOpen(false)
    } catch (err) {
      setVisitError(err.message || 'Could not book a visit. Please try again.')
    } finally {
      setBookingVisit(false)
    }
  }

  const scrollThumbs = (dir) => thumbScrollRef.current?.scrollBy({ left: dir * 300, behavior: 'smooth' })
  const scrollFeatures = (dir) => featuresScrollRef.current?.scrollBy({ left: dir * 220, behavior: 'smooth' })

  // Swipe-to-change-photo on the main hero image — the prev/next arrow
  // buttons work on tap too, but swipe is the interaction mobile users
  // actually reach for first.
  const SWIPE_THRESHOLD_PX = 40
  const handlePhotoTouchStart = (e) => {
    touchStartXRef.current = e.touches[0].clientX
  }
  const handlePhotoTouchEnd = (e, photoCount) => {
    if (touchStartXRef.current == null || photoCount < 2) return
    const delta = e.changedTouches[0].clientX - touchStartXRef.current
    touchStartXRef.current = null
    if (Math.abs(delta) < SWIPE_THRESHOLD_PX) return
    if (delta < 0) setActivePhoto((p) => (p + 1) % photoCount)
    else setActivePhoto((p) => (p - 1 + photoCount) % photoCount)
  }

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      showToast('success', 'Link copied to clipboard.')
    } catch {
      showToast('error', 'Could not copy link.')
    }
  }

  const handleNativeShare = async () => {
    const shareData = { title: document.title, url: window.location.href }
    if (navigator.share) {
      try { await navigator.share(shareData) } catch { /* user cancelled — ignore */ }
    } else {
      handleCopyLink()
    }
  }

  useEffect(() => {
    if (!subdomain || !id) return
    let cancelled = false

    async function load() {
      setLoading(true)
      setLoadError('')
      try {
        const data = await fetchPublicInventoryVehicleDetail(subdomain, id)
        if (cancelled) return
        setVehicle(data)
        setActivePhoto(0)
      } catch (err) {
        if (cancelled) return
        setLoadError(err.status === 404 ? 'This listing is no longer available.' : (err.message || 'Could not load this vehicle.'))
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => { cancelled = true }
  }, [subdomain, id])

  if (tenantError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white px-6 text-center text-slate-500">
        <p>This dealership page could not be found.</p>
      </div>
    )
  }

  if (branding?.has_portfolio_access === false) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white px-6 text-center text-slate-500">
        <p>This dealership does not have the Portfolio module enabled.</p>
      </div>
    )
  }

  const hasServices = branding?.has_services_access === true

  const photos = vehicle?.photo_urls || []

  useEffect(() => {
    if (!lightboxOpen) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setLightboxOpen(false)
      else if (e.key === 'ArrowLeft') setActivePhoto((p) => (p - 1 + photos.length) % photos.length)
      else if (e.key === 'ArrowRight') setActivePhoto((p) => (p + 1) % photos.length)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [lightboxOpen, photos.length])

  // Backend already nulls both fields out once offer_valid_until has passed,
  // so a non-null original_price here always means a live, valid offer.
  const hasOffer = vehicle?.original_price != null && Number(vehicle.original_price) > Number(vehicle.listing_price)
  const offerDaysLeft = hasOffer && vehicle.offer_valid_until
    ? Math.max(1, Math.floor((new Date(`${vehicle.offer_valid_until}T00:00:00`) - new Date(new Date().toDateString())) / 86400000) + 1)
    : 0
  const featureGroups = FEATURE_CATEGORY_ORDER
    .map((cat) => ({ ...cat, features: (vehicle?.key_features_detail || []).filter((f) => f.category === cat.value) }))
    .filter((group) => group.features.length > 0)

  return (
    <div className="min-h-screen bg-[#F6F5FA] font-sans">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between px-6 py-4">
          <Link to="/" className="flex items-center gap-2.5">
            {brandingLogoUrl ? (
              <img src={brandingLogoUrl} alt={tenantName} className="h-12 w-12 rounded-lg object-contain" />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-lg" style={{ backgroundColor: ACCENT_SOFT }}>
                <Car size={22} style={{ color: ACCENT }} />
              </div>
            )}
            <span className="text-lg font-extrabold uppercase tracking-tight text-slate-900">{tenantName || 'Showroom'}</span>
          </Link>
          <nav className="hidden items-center gap-8 text-sm font-semibold text-slate-500 md:flex">
            <Link to="/" className="transition hover:text-slate-900">Home</Link>
            <Link to="/portfolio/inventory" className="text-slate-900">All Cars</Link>
            {hasServices ? (
              <Link to="/portfolio/services" className="transition hover:text-slate-900">Services</Link>
            ) : null}
            <Link to="/portfolio/contact" className="transition hover:text-slate-900">Contact</Link>
            <AccountNav />
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-[1240px] px-6 py-10">
        <Link to="/portfolio/inventory" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 transition hover:text-slate-900">
          <ArrowLeft size={15} /> Back to All Cars
        </Link>

        {loading ? (
          <p className="py-24 text-center text-slate-400">Loading vehicle…</p>
        ) : loadError ? (
          <div className="py-24 text-center">
            <p className="text-slate-500">{loadError}</p>
            <Link to="/portfolio/inventory" className="mt-4 inline-block text-sm font-bold" style={{ color: ACCENT }}>
              View other cars
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-[1fr_380px]">
            {/* Photos — one large hero with prev/next arrows overlaid on it,
                plus a thumbnail strip below to jump to a specific photo.
                min-w-0 is required: a grid item's default min-width is "auto"
                (sized to its content), which can force this 1fr track wider
                than the space left after the 380px panel and push that panel
                off-screen — min-w-0 lets it actually shrink to fit. */}
            <div className="min-w-0">
              <div
                className="relative aspect-video touch-pan-y overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm"
                onTouchStart={handlePhotoTouchStart}
                onTouchEnd={(e) => handlePhotoTouchEnd(e, photos.length)}
              >
                {photos[activePhoto] ? (
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    className="group block h-full w-full cursor-zoom-in"
                    aria-label="Open full-size photo"
                  >
                    <img
                      src={photos[activePhoto]}
                      alt={`${vehicle.brand_name} ${vehicle.vehicle_model_name} — photo ${activePhoto + 1}`}
                      className="h-full w-full object-contain"
                    />
                    <span className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-1 text-xs font-bold text-white opacity-90 transition group-hover:opacity-100">
                      <Maximize2 size={13} />
                      <span className="hidden sm:inline">View full size</span>
                    </span>
                  </button>
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <Car size={48} className="text-slate-300" />
                  </div>
                )}
                {isNewListing(vehicle.created_at) ? (
                  <span className="absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-bold text-white shadow" style={{ backgroundColor: ACCENT }}>New</span>
                ) : null}
                {photos.length > 1 ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setActivePhoto((p) => (p - 1 + photos.length) % photos.length)}
                      className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white transition hover:bg-black/70"
                      aria-label="Previous photo"
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActivePhoto((p) => (p + 1) % photos.length)}
                      className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white transition hover:bg-black/70"
                      aria-label="Next photo"
                    >
                      <ChevronRight size={18} />
                    </button>
                    <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-bold text-white">
                      {activePhoto + 1} / {photos.length}
                    </span>
                  </>
                ) : null}
              </div>

              {photos.length > 1 ? (
                <div className="relative mt-3">
                  <div
                    ref={thumbScrollRef}
                    className="flex snap-x snap-mandatory gap-2 overflow-x-auto pb-1 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                  >
                    {photos.map((url, i) => (
                      <button
                        key={url}
                        type="button"
                        onClick={() => setActivePhoto(i)}
                        className="h-14 w-20 shrink-0 snap-start overflow-hidden rounded-lg border-2 transition sm:h-16 sm:w-24"
                        style={{ borderColor: i === activePhoto ? ACCENT : '#E2E8F0' }}
                      >
                        <img src={url} alt="" className="h-full w-full object-cover" />
                      </button>
                    ))}
                  </div>
                  {photos.length > 6 ? (
                    <>
                      <button
                        type="button"
                        onClick={() => scrollThumbs(-1)}
                        className="absolute -left-3 top-1/2 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-lg transition hover:text-slate-900 sm:flex"
                        aria-label="Scroll thumbnails left"
                      >
                        <ChevronLeft size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => scrollThumbs(1)}
                        className="absolute -right-3 top-1/2 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-lg transition hover:text-slate-900 sm:flex"
                        aria-label="Scroll thumbnails right"
                      >
                        <ChevronRight size={14} />
                      </button>
                    </>
                  ) : null}
                </div>
              ) : null}

              {/* Description */}
              {vehicle.description ? (
                <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/70">
                  <h2 className="text-lg font-extrabold uppercase tracking-tight text-slate-900">Description</h2>
                  <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600">{vehicle.description}</p>
                </div>
              ) : null}

              {/* Reasons to Buy */}
              {(vehicle.reasons_to_buy || []).length > 0 ? (
                <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/70">
                  <h2 className="text-lg font-extrabold uppercase tracking-tight text-slate-900">Reasons to Buy</h2>
                  <div className="mt-4 divide-y divide-slate-100">
                    {vehicle.reasons_to_buy.map((reason, i) => (
                      <div key={i} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                        <span
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
                          style={{ backgroundColor: ACCENT_SOFT, color: ACCENT }}
                        >
                          <Sparkles size={16} />
                        </span>
                        <div>
                          <p className="font-bold text-slate-900">{reason.title}</p>
                          {reason.description ? <p className="mt-0.5 text-sm text-slate-500">{reason.description}</p> : null}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* Top Features — one column per category, matching how these are
                  grouped when a listing is created (see AdminInventoryVehicleForm.jsx).
                  A horizontal scroller with a right-edge arrow once there are
                  more categories than comfortably fit. */}
              {featureGroups.length > 0 ? (
                <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/70">
                  <h2 className="text-lg font-extrabold uppercase tracking-tight text-slate-900">Top Features of this Car</h2>

                  <div className="relative mt-5">
                    <div
                      ref={featuresScrollRef}
                      className={`flex gap-8 overflow-x-auto pb-1 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${featureGroups.length > 3 ? 'px-9' : ''}`}
                    >
                      {featureGroups.map((group) => (
                        <div key={group.value} className="w-44 shrink-0">
                          <p className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-400">{group.label}</p>
                          <div className="space-y-2.5">
                            {group.features.map((f) => (
                              <div key={f.name} className="flex items-center gap-2 text-sm text-slate-600">
                                <Check size={14} className="shrink-0" style={{ color: ACCENT }} /> {f.name}
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                    {featureGroups.length > 3 ? (
                      <>
                        <button
                          type="button"
                          onClick={() => scrollFeatures(-1)}
                          className="absolute -left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-lg transition hover:text-slate-900"
                          aria-label="Scroll features left"
                        >
                          <ChevronLeft size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => scrollFeatures(1)}
                          className="absolute -right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-lg transition hover:text-slate-900"
                          aria-label="Scroll features right"
                        >
                          <ChevronRight size={16} />
                        </button>
                      </>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </div>

            {/* Summary panel — sticks in place on desktop while the photos/
                features on the left keep scrolling underneath it. */}
            <div className="min-w-0 lg:sticky lg:top-[100px] lg:w-[380px] lg:max-h-[calc(100vh-120px)] lg:self-start lg:overflow-y-auto">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/70">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-400">{vehicle.brand_name}</p>
                    <h1 className="text-2xl font-extrabold text-slate-900">{vehicle.year} {vehicle.vehicle_model_name}</h1>
                    {vehicle.status === 'booked' ? (
                      <span className="mt-2 inline-flex items-center rounded-full bg-amber-100 px-3 py-1 text-xs font-bold uppercase tracking-wide text-amber-700">
                        Booked
                      </span>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={handleToggleWishlist}
                    aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 transition hover:bg-slate-200 ${isWishlisted ? 'text-rose-500' : 'text-slate-400'}`}
                  >
                    <Heart size={18} fill={isWishlisted ? 'currentColor' : 'none'} />
                  </button>
                </div>
                <p className="mt-1 text-sm text-slate-500">
                  {Number(vehicle.mileage_km || 0).toLocaleString('en-IN')} km · {vehicle.fuel_type_name} · <span className="capitalize">{vehicle.transmission}</span>
                </p>
                {hasOffer ? (
                  <div className="mt-2">
                    {offerDaysLeft > 0 ? (
                      <p className="text-xs font-semibold text-slate-500">
                        Valid for <span style={{ color: ACCENT }}>{offerDaysLeft} day{offerDaysLeft === 1 ? '' : 's'}</span>
                      </p>
                    ) : null}
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <p className="text-3xl font-extrabold" style={{ color: ACCENT }}>{fmtMoney(vehicle.listing_price)}</p>
                      <p className="text-sm font-semibold text-slate-400 line-through">{fmtMoney(vehicle.original_price)}</p>
                      <span className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-600">
                        {fmtMoney(vehicle.original_price - vehicle.listing_price)} OFF
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="mt-2 text-3xl font-extrabold" style={{ color: ACCENT }}>{fmtMoney(vehicle.listing_price)}</p>
                )}

                <div className="mt-6 grid grid-cols-2 gap-2 text-center text-xs text-slate-500 sm:grid-cols-3">
                  <div className="flex flex-col items-center gap-1.5 rounded-xl bg-slate-50 py-3">
                    <Gauge size={16} />
                    {Number(vehicle.mileage_km || 0).toLocaleString('en-IN')} km
                  </div>
                  <div className="flex flex-col items-center gap-1.5 rounded-xl bg-slate-50 py-3 capitalize">
                    <Cog size={16} />
                    {vehicle.transmission}
                  </div>
                  <div className="flex flex-col items-center gap-1.5 rounded-xl bg-slate-50 py-3">
                    <Fuel size={16} />
                    {vehicle.fuel_type_name}
                  </div>
                  <div className="flex flex-col items-center gap-1.5 rounded-xl bg-slate-50 py-3">
                    <Car size={16} />
                    {vehicle.vehicle_type_name}
                  </div>
                  <div className="flex flex-col items-center gap-1.5 rounded-xl bg-slate-50 py-3">
                    <Users size={16} />
                    {vehicle.no_of_owners || 1} Owner{(vehicle.no_of_owners || 1) === 1 ? '' : 's'}
                  </div>
                </div>

                {vehicle.status === 'booked' ? (
                  <p className="mt-6 text-xs text-slate-500">
                    This vehicle is currently booked by another customer. You can still request a visit in case it becomes available again.
                  </p>
                ) : null}

                {alreadyRequestedVisit ? (
                  <button
                    type="button"
                    disabled
                    className="mt-3 flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-full bg-slate-100 py-3 text-sm font-bold text-slate-400"
                  >
                    <CheckCircle2 size={16} />
                    Visit Requested
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleOpenVisitModal}
                    className={`${vehicle.status === 'booked' ? 'mt-3' : 'mt-6'} flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-bold text-white transition hover:opacity-90`}
                    style={{ backgroundColor: ACCENT, boxShadow: BTN_SHADOW }}
                  >
                    <Calendar size={16} />
                    Book a Visit
                  </button>
                )}

                {branding?.phone ? (
                  <a
                    href={`tel:${branding.phone}`}
                    className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-full border-2 py-3 text-sm font-bold transition hover:opacity-80"
                    style={{ borderColor: ACCENT, color: ACCENT }}
                  >
                    <Phone size={16} />
                    Call {tenantName || 'Dealer'}
                  </a>
                ) : null}

                <div className="mt-5 flex items-center gap-2 text-xs text-slate-400">
                  <ShieldCheck size={14} />
                  Verified listing from {tenantName || 'this dealership'}
                </div>

                <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-5">
                  <span className="text-xs font-semibold text-slate-400">Share:</span>
                  <button
                    type="button"
                    onClick={handleNativeShare}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition hover:text-slate-900"
                    aria-label="Share this listing"
                  >
                    <Share2 size={14} />
                  </button>
                  <a
                    href={`mailto:?subject=${encodeURIComponent(`${vehicle.year} ${vehicle.brand_name} ${vehicle.vehicle_model_name}`)}&body=${encodeURIComponent(window.location.href)}`}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition hover:text-slate-900"
                    aria-label="Share via email"
                  >
                    <Mail size={14} />
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition hover:text-slate-900"
                    aria-label="Copy link"
                  >
                    <Copy size={14} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <footer className="border-t border-slate-200 bg-white py-8">
        <div className="mx-auto max-w-[1240px] px-6 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} {tenantName || 'Showroom'}. All rights reserved.
        </div>
      </footer>

      {visitModalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between">
              <h2 className="text-lg font-bold text-slate-900">Book a Visit</h2>
              <button
                type="button"
                onClick={() => setVisitModalOpen(false)}
                aria-label="Close"
                className="text-slate-400 transition hover:text-slate-700"
              >
                <X size={18} />
              </button>
            </div>
            <p className="mt-1 text-sm text-slate-500">
              Let us know when you'd like to visit — we'll get in touch to confirm.
            </p>

            <form className="mt-5 space-y-4" onSubmit={handleSubmitVisit} noValidate>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wide text-slate-400" htmlFor="preferredDate">Preferred Date (optional)</label>
                  <input
                    id="preferredDate"
                    type="date"
                    min={todayLocalDateString()}
                    value={visitPreferredDate}
                    onChange={(e) => setVisitPreferredDate(e.target.value)}
                    className="mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-slate-300"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wide text-slate-400" htmlFor="preferredTime">Preferred Time (optional)</label>
                  <input
                    id="preferredTime"
                    type="time"
                    value={visitPreferredTime}
                    onChange={(e) => setVisitPreferredTime(e.target.value)}
                    className="mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-slate-300"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-wide text-slate-400" htmlFor="visitMessage">Message (optional)</label>
                <textarea
                  id="visitMessage"
                  rows={3}
                  value={visitMessage}
                  onChange={(e) => setVisitMessage(e.target.value)}
                  placeholder="e.g. Available in the evenings"
                  className="mt-2 block w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-slate-300"
                />
              </div>

              {visitError ? (
                <div className="rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-700">{visitError}</div>
              ) : null}

              <button
                type="submit"
                disabled={bookingVisit}
                className="flex w-full items-center justify-center rounded-full py-2.5 text-sm font-bold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                style={{ backgroundColor: ACCENT, boxShadow: BTN_SHADOW }}
              >
                {bookingVisit ? 'Submitting...' : 'Submit Request'}
              </button>
            </form>
          </div>
        </div>
      ) : null}

      {lightboxOpen && photos[activePhoto] ? (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4"
          onClick={() => setLightboxOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Photo preview"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close preview"
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
          >
            <X size={20} />
          </button>
          <span className="absolute left-4 top-4 rounded-full bg-white/10 px-3 py-1.5 text-sm font-bold text-white">
            {activePhoto + 1} / {photos.length}
          </span>

          {photos.length > 1 ? (
            <>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); setActivePhoto((p) => (p - 1 + photos.length) % photos.length) }}
                aria-label="Previous photo"
                className="absolute left-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 sm:left-4"
              >
                <ChevronLeft size={22} />
              </button>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); setActivePhoto((p) => (p + 1) % photos.length) }}
                aria-label="Next photo"
                className="absolute right-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 sm:right-4"
              >
                <ChevronRight size={22} />
              </button>
            </>
          ) : null}

          <img
            src={photos[activePhoto]}
            alt={`${vehicle.brand_name} ${vehicle.vehicle_model_name} — photo ${activePhoto + 1}`}
            className="max-h-[85vh] max-w-[92vw] touch-pan-y select-none object-contain sm:max-w-[85vw]"
            onClick={(e) => e.stopPropagation()}
            onTouchStart={handlePhotoTouchStart}
            onTouchEnd={(e) => handlePhotoTouchEnd(e, photos.length)}
          />

          {photos.length > 1 ? (
            <div
              className="absolute bottom-4 left-1/2 flex max-w-[90vw] -translate-x-1/2 gap-2 overflow-x-auto px-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {photos.map((url, i) => (
                <button
                  key={url}
                  type="button"
                  onClick={() => setActivePhoto(i)}
                  className="h-12 w-16 shrink-0 overflow-hidden rounded-md border-2 opacity-70 transition hover:opacity-100"
                  style={{ borderColor: i === activePhoto ? ACCENT : 'transparent', opacity: i === activePhoto ? 1 : undefined }}
                >
                  <img src={url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
