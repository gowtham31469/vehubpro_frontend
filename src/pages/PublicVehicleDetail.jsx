import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Calendar, Car, Check, CheckCircle2, ChevronLeft, ChevronRight, Cog, Copy, Fuel, Gauge, Heart, Mail, Maximize2, Phone, Share2, ShieldCheck, Sparkles, Users, X } from 'lucide-react'
import { useTenantBranding } from '../context/TenantBrandingContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { fetchPublicInventoryVehicleDetail } from '../utils/publicPortfolio'
import PublicHeader from '../components/public/PublicHeader.jsx'
import PublicFooter from '../components/public/PublicFooter.jsx'
import { BTN_HOVER, DARK_CARD_STYLE, DARK_PANEL_STYLE, GRADIENT_BTN_STYLE, OUTLINE_BTN_STYLE } from '../components/public/darkUi.jsx'
import {
  addToWishlist,
  bookVisit,
  fetchMyVisitRequests,
  fetchWishlist,
  isCustomerAuthenticated,
  removeFromWishlist,
} from '../utils/customerAuth'

// Dark storefront theme (see components/public/darkUi.jsx) — mint accent,
// deliberately NOT the tenant's dynamic brand color.
const ACCENT = '#62d8ce'
const ACCENT_SOFT = 'rgba(98, 216, 206, 0.12)'
const CARD_CLS = 'rounded-[22px] p-6'
const DARK_INPUT_CLS =
  'mt-2 block w-full rounded-xl border border-[#48404e] bg-[#1c1823] px-4 py-2.5 text-sm text-white outline-none [color-scheme:dark] placeholder:text-[#7d7487] focus:border-[#62d8ce]'
const ROUND_ICON_BTN =
  'flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-[#bfb9c7] transition hover:text-white'
const ARROW_BTN = 'border border-[#43414c] bg-[#1c1823] text-[#62d8ce] shadow-lg transition hover:text-white'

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
      <div className="flex min-h-screen items-center justify-center bg-[#100e15] px-6 text-center text-[#bfb9c7]">
        <p>This dealership page could not be found.</p>
      </div>
    )
  }

  if (branding?.has_portfolio_access === false) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#100e15] px-6 text-center text-[#bfb9c7]">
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
    <div className="min-h-screen bg-[#100e15] font-sans text-[#faf8fc]">
      <PublicHeader
        brandingLogoUrl={brandingLogoUrl}
        tenantName={tenantName}
        showInventory
        showServices={hasServices}
        onHomeClick={() => navigate('/')}
      />

      <div className="mx-auto max-w-[1500px] px-[5%] pb-11 pt-6 sm:px-[6%]">
        <Link to="/portfolio/inventory" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#bfb9c7] transition hover:text-[#62d8ce]">
          <ArrowLeft size={15} /> Back to All Cars
        </Link>

        {loading ? (
          <p className="py-24 text-center text-[#a9a1b4]">Loading vehicle…</p>
        ) : loadError ? (
          <div className="py-24 text-center">
            <p className="text-[#bfb9c7]">{loadError}</p>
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
                className="relative aspect-video touch-pan-y overflow-hidden rounded-[22px] border border-[#43414c] bg-black/30"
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
                    <Car size={48} className="text-white/20" />
                  </div>
                )}
                {isNewListing(vehicle.created_at) ? (
                  <span className="absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-bold text-white shadow" style={GRADIENT_BTN_STYLE}>New</span>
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
                        style={{ borderColor: i === activePhoto ? ACCENT : '#43414c' }}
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
                        className={`absolute -left-3 top-1/2 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full ${ARROW_BTN} sm:flex`}
                        aria-label="Scroll thumbnails left"
                      >
                        <ChevronLeft size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => scrollThumbs(1)}
                        className={`absolute -right-3 top-1/2 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full ${ARROW_BTN} sm:flex`}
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
                <div className={`mt-8 ${CARD_CLS}`} style={DARK_CARD_STYLE}>
                  <h2 className="text-xl font-bold tracking-[-0.02em] text-[#faf8fc]">Description</h2>
                  <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#bfb9c7]">{vehicle.description}</p>
                </div>
              ) : null}

              {/* Reasons to Buy */}
              {(vehicle.reasons_to_buy || []).length > 0 ? (
                <div className={`mt-8 ${CARD_CLS}`} style={DARK_CARD_STYLE}>
                  <h2 className="text-xl font-bold tracking-[-0.02em] text-[#faf8fc]">Reasons to Buy</h2>
                  <div className="mt-4 divide-y divide-white/[0.07]">
                    {vehicle.reasons_to_buy.map((reason, i) => (
                      <div key={i} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                        <span
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
                          style={{ backgroundColor: ACCENT_SOFT, color: ACCENT }}
                        >
                          <Sparkles size={16} />
                        </span>
                        <div>
                          <p className="font-bold text-[#faf8fc]">{reason.title}</p>
                          {reason.description ? <p className="mt-0.5 text-sm text-[#bfb9c7]">{reason.description}</p> : null}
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
                <div className={`mt-8 ${CARD_CLS}`} style={DARK_CARD_STYLE}>
                  <h2 className="text-xl font-bold tracking-[-0.02em] text-[#faf8fc]">Top Features of this Car</h2>

                  <div className="relative mt-5">
                    <div
                      ref={featuresScrollRef}
                      className={`flex gap-8 overflow-x-auto pb-1 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${featureGroups.length > 3 ? 'px-9' : ''}`}
                    >
                      {featureGroups.map((group) => (
                        <div key={group.value} className="w-44 shrink-0">
                          <p className="mb-3 text-xs font-bold uppercase tracking-wide text-[#a9a1b4]">{group.label}</p>
                          <div className="space-y-2.5">
                            {group.features.map((f) => (
                              <div key={f.name} className="flex items-center gap-2 text-sm text-[#bfb9c7]">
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
                          className={`absolute -left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full ${ARROW_BTN}`}
                          aria-label="Scroll features left"
                        >
                          <ChevronLeft size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => scrollFeatures(1)}
                          className={`absolute -right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full ${ARROW_BTN}`}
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
                features on the left keep scrolling underneath it. Kept compact
                enough to fit on a laptop screen, so it never needs its own
                inner scrollbar. */}
            <div className="min-w-0 lg:sticky lg:top-[126px] lg:w-[380px] lg:self-start">
              <div className="rounded-[22px] p-5" style={DARK_PANEL_STYLE}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 text-sm font-semibold text-[#a9a1b4]">
                      {vehicle.brand_name}
                      {vehicle.status === 'booked' ? (
                        <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-300">
                          Booked
                        </span>
                      ) : null}
                    </p>
                    <h1 className="text-2xl font-bold tracking-[-0.03em] text-[#faf8fc]">{vehicle.year} {vehicle.vehicle_model_name}</h1>
                  </div>
                  <button
                    type="button"
                    onClick={handleToggleWishlist}
                    aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-black/30 transition hover:bg-white/10 ${isWishlisted ? 'text-[#f5a0ce]' : 'text-[#faf8fc]'}`}
                  >
                    <Heart size={18} fill={isWishlisted ? 'currentColor' : 'none'} />
                  </button>
                </div>
                {hasOffer ? (
                  <div className="mt-2">
                    {offerDaysLeft > 0 ? (
                      <p className="text-xs font-semibold text-[#bfb9c7]">
                        Valid for <span style={{ color: ACCENT }}>{offerDaysLeft} day{offerDaysLeft === 1 ? '' : 's'}</span>
                      </p>
                    ) : null}
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <p className="text-[28px] font-extrabold leading-tight" style={{ color: ACCENT }}>{fmtMoney(vehicle.listing_price)}</p>
                      <p className="text-sm font-semibold text-[#a9a1b4] line-through">{fmtMoney(vehicle.original_price)}</p>
                      <span className="rounded-full border border-rose-400/40 bg-rose-500/10 px-2.5 py-0.5 text-xs font-bold text-rose-300">
                        {fmtMoney(vehicle.original_price - vehicle.listing_price)} OFF
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="mt-1.5 text-[28px] font-extrabold leading-tight" style={{ color: ACCENT }}>{fmtMoney(vehicle.listing_price)}</p>
                )}

                <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-[#bfb9c7] sm:grid-cols-3">
                  <div className="flex min-w-0 items-center gap-1.5 rounded-xl border border-[#43414c] bg-[#1c1823] px-2.5 py-2">
                    <Gauge size={14} className="shrink-0 text-[#62d8ce]" />
                    {Number(vehicle.mileage_km || 0).toLocaleString('en-IN')} km
                  </div>
                  <div className="flex min-w-0 items-center gap-1.5 rounded-xl border border-[#43414c] bg-[#1c1823] px-2.5 py-2 capitalize">
                    <Cog size={14} className="shrink-0 text-[#62d8ce]" />
                    {vehicle.transmission}
                  </div>
                  <div className="flex min-w-0 items-center gap-1.5 rounded-xl border border-[#43414c] bg-[#1c1823] px-2.5 py-2">
                    <Fuel size={14} className="shrink-0 text-[#62d8ce]" />
                    {vehicle.fuel_type_name}
                  </div>
                  <div className="flex min-w-0 items-center gap-1.5 rounded-xl border border-[#43414c] bg-[#1c1823] px-2.5 py-2">
                    <Car size={14} className="shrink-0 text-[#62d8ce]" />
                    {vehicle.vehicle_type_name}
                  </div>
                  <div className="flex min-w-0 items-center gap-1.5 rounded-xl border border-[#43414c] bg-[#1c1823] px-2.5 py-2">
                    <Users size={14} className="shrink-0 text-[#62d8ce]" />
                    {vehicle.no_of_owners || 1} Owner{(vehicle.no_of_owners || 1) === 1 ? '' : 's'}
                  </div>
                </div>

                {vehicle.status === 'booked' ? (
                  <p className="mt-4 text-xs leading-relaxed text-[#bfb9c7]">
                    This vehicle is currently booked by another customer. You can still request a visit in case it becomes available again.
                  </p>
                ) : null}

                {alreadyRequestedVisit ? (
                  <button
                    type="button"
                    disabled
                    className="mt-3 flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-[28px] border border-white/10 bg-white/5 py-2.5 text-sm font-semibold text-[#a9a1b4]"
                  >
                    <CheckCircle2 size={16} />
                    Visit Requested
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleOpenVisitModal}
                    className={`${vehicle.status === 'booked' ? 'mt-3' : 'mt-4'} flex w-full items-center justify-center gap-2 rounded-[28px] py-2.5 text-sm font-semibold text-white ${BTN_HOVER}`}
                    style={GRADIENT_BTN_STYLE}
                  >
                    <Calendar size={16} />
                    Book a Visit
                  </button>
                )}

                {branding?.phone ? (
                  <a
                    href={`tel:${branding.phone}`}
                    className={`mt-2 flex w-full items-center justify-center gap-2 rounded-[28px] py-2.5 text-sm font-semibold text-white ${BTN_HOVER}`}
                    style={OUTLINE_BTN_STYLE}
                  >
                    <Phone size={16} />
                    Call {tenantName || 'Dealer'}
                  </a>
                ) : null}

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/[0.07] pt-4">
                  <div className="flex min-w-0 items-center gap-1.5 text-xs text-[#a9a1b4]">
                    <ShieldCheck size={14} className="shrink-0 text-[#62d8ce]" />
                    <span className="truncate">Verified listing</span>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                  <span className="text-xs font-semibold text-[#a9a1b4]">Share:</span>
                  <button
                    type="button"
                    onClick={handleNativeShare}
                    className={ROUND_ICON_BTN}
                    aria-label="Share this listing"
                  >
                    <Share2 size={14} />
                  </button>
                  <a
                    href={`mailto:?subject=${encodeURIComponent(`${vehicle.year} ${vehicle.brand_name} ${vehicle.vehicle_model_name}`)}&body=${encodeURIComponent(window.location.href)}`}
                    className={ROUND_ICON_BTN}
                    aria-label="Share via email"
                  >
                    <Mail size={14} />
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className={ROUND_ICON_BTN}
                    aria-label="Copy link"
                  >
                    <Copy size={14} />
                  </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <PublicFooter
        brandingLogoUrl={brandingLogoUrl}
        tenantName={tenantName}
        branding={branding}
        showInventory
        showServices={hasServices}
        onHomeClick={() => navigate('/')}
      />

      {visitModalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
          <div className="w-full max-w-sm rounded-[22px] p-6 shadow-xl" style={DARK_PANEL_STYLE}>
            <div className="flex items-start justify-between">
              <h2 className="text-xl font-bold text-[#faf8fc]">Book a Visit</h2>
              <button
                type="button"
                onClick={() => setVisitModalOpen(false)}
                aria-label="Close"
                className="text-[#a9a1b4] transition hover:text-white"
              >
                <X size={18} />
              </button>
            </div>
            <p className="mt-1 text-sm text-[#bfb9c7]">
              Let us know when you'd like to visit — we'll get in touch to confirm.
            </p>

            <form className="mt-5 space-y-4" onSubmit={handleSubmitVisit} noValidate>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold uppercase tracking-[2px] text-[#62d8ce]" htmlFor="preferredDate">Preferred Date (optional)</label>
                  <input
                    id="preferredDate"
                    type="date"
                    min={todayLocalDateString()}
                    value={visitPreferredDate}
                    onChange={(e) => setVisitPreferredDate(e.target.value)}
                    className={DARK_INPUT_CLS}
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold uppercase tracking-[2px] text-[#62d8ce]" htmlFor="preferredTime">Preferred Time (optional)</label>
                  <input
                    id="preferredTime"
                    type="time"
                    value={visitPreferredTime}
                    onChange={(e) => setVisitPreferredTime(e.target.value)}
                    className={DARK_INPUT_CLS}
                  />
                </div>
              </div>
              <div>
                <label className="text-[11px] font-semibold uppercase tracking-[2px] text-[#62d8ce]" htmlFor="visitMessage">Message (optional)</label>
                <textarea
                  id="visitMessage"
                  rows={3}
                  value={visitMessage}
                  onChange={(e) => setVisitMessage(e.target.value)}
                  placeholder="e.g. Available in the evenings"
                  className={`${DARK_INPUT_CLS} resize-none`}
                />
              </div>

              {visitError ? (
                <div className="rounded-xl border border-rose-400/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-300">{visitError}</div>
              ) : null}

              <button
                type="submit"
                disabled={bookingVisit}
                className="flex w-full items-center justify-center rounded-[28px] py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                style={GRADIENT_BTN_STYLE}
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
