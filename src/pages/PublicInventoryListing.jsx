import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Car, Check, ChevronDown, Heart, Search, SlidersHorizontal, X } from 'lucide-react'
import { useTenantBranding } from '../context/TenantBrandingContext.jsx'
import { fetchPublicInventoryVehicles } from '../utils/publicPortfolio'
import PublicHeader from '../components/public/PublicHeader.jsx'
import PublicFooter from '../components/public/PublicFooter.jsx'
import {
  DARK_CARD_STYLE,
  GRADIENT_BTN_STYLE,
  OUTLINE_BTN_STYLE,
  PILL,
  PHOTO_BADGE_CLS,
  PHOTO_BADGE_STYLE,
  BOOKED_BADGE_CLS,
  NEW_BADGE_CLS,
  PHOTO_HEART_BTN_CLS,
  PHOTO_HEART_BTN_STYLE,
  PHOTO_TOP_FADE,
  HEART_SAVED_COLOR,
} from '../components/public/darkUi.jsx'
import { addToWishlist, fetchWishlist, isCustomerAuthenticated, removeFromWishlist } from '../utils/customerAuth'

// Dark storefront theme (see components/public/darkUi.jsx) — mint accent for
// filter controls, deliberately NOT the tenant's dynamic brand color.
const ACCENT = '#62d8ce'
const MUTED = '#bfb9c7'
const CONTROL_BORDER = '#5a5163'

// Matches the "vehicle_types" master rows seeded for portfolio use (see
// backend/apps/platform/vehicles/migrations/0011_seed_body_type_vehicle_types.py).
const BODY_TYPE_OPTIONS = ['Hatchback', 'Sedan', 'SUV', 'MUV', 'Luxury Sedan', 'Luxury SUV']
const TRANSMISSION_OPTIONS = ['automatic', 'manual']
// A fixed palette, not tenant-managed master data — mirrors
// InventoryVehicle.COLOR_CHOICES in backend/apps/platform/portfolio/models.py
// (also duplicated in AdminInventoryVehicleForm.jsx). Keep the `code`s in
// sync if that list changes.
const COLOR_OPTIONS = [
  { code: 'yellow', name: 'Yellow', hex: '#FDE94B', light: true },
  { code: 'red', name: 'Red', hex: '#C0392B' },
  { code: 'beige', name: 'Beige', hex: '#D8C7A1', light: true },
  { code: 'purple', name: 'Purple', hex: '#9C3FD4' },
  { code: 'white', name: 'White', hex: '#FFFFFF', light: true },
  { code: 'silver', name: 'Silver', hex: '#C8C8C8', light: true },
  { code: 'gray', name: 'Gray', hex: '#8C8C8C' },
  { code: 'black', name: 'Black', hex: '#1A1A1A' },
  { code: 'blue', name: 'Blue', hex: '#3B6FD4' },
  { code: 'green', name: 'Green', hex: '#4FAE5C' },
  { code: 'orange', name: 'Orange', hex: '#E8912B' },
]
const KM_BUCKETS = [10000, 30000, 50000, 75000, 100000, 125000, 150000]
// 8 "& above" buckets, two years apart, anchored to the current year so the
// list never goes stale (no hardcoded "2024" left behind after this year).
const CURRENT_YEAR = new Date().getFullYear()
const YEAR_BUCKETS = Array.from({ length: 8 }, (_, i) => CURRENT_YEAR - i * 2)

const PAGE_SIZE = 12

const inputCls = "w-full rounded-xl border border-[#48404e] bg-[#1c1823] px-3 py-2.5 text-sm text-white outline-none placeholder:text-[#7d7487] focus:border-[#62d8ce]"
const labelCls = "mb-2 block text-[10px] font-semibold uppercase tracking-[3px] text-[#62d8ce]"

function fmtMoney(n) {
  return `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`
}

function isNewListing(createdAt) {
  if (!createdAt) return false
  const days = (Date.now() - new Date(createdAt).getTime()) / (1000 * 60 * 60 * 24)
  return days <= 10
}

/**
 * Filled circular checkbox badge, standing in for a native checkbox in the
 * Brands+Models tree. `state`: 'checked' | 'partial' | 'unchecked' — 'partial'
 * is a brand whose models are only partly selected (a small square instead
 * of a checkmark, matching the standard indeterminate-checkbox convention).
 */
function CheckBadge({ state, accentColor, size = 20 }) {
  const filled = state !== 'unchecked'
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-full border-2 transition"
      style={{
        width: size, height: size,
        borderColor: filled ? accentColor : CONTROL_BORDER,
        backgroundColor: filled ? accentColor : 'transparent',
      }}
    >
      {state === 'checked' ? <Check size={Math.round(size * 0.6)} className="text-[#100e15]" strokeWidth={3} /> : null}
      {state === 'partial' ? (
        <span className="rounded-[2px] bg-[#100e15]" style={{ width: Math.round(size * 0.4), height: Math.round(size * 0.4) }} />
      ) : null}
    </span>
  )
}

const emptyFilters = {
  search: '',
  // Selected models, stored as "Brand||Model" so identically-named models
  // across different brands can't collide. A brand is "selected" only in
  // the derived sense of having all of its models in this list.
  models: [],
  minPrice: '',
  maxPrice: '',
  minYear: '',
  maxKm: '',
  fuelTypes: [],
  bodyTypes: [],
  transmissions: [],
  colors: [],
}

/** Overlapping dual <input type="range"> — no slider library in this repo, so hand-rolled. */
function PriceRangeSlider({ min, max, valueMin, valueMax, onChange, accentColor }) {
  const span = Math.max(1, max - min)
  const minPct = ((valueMin - min) / span) * 100
  const maxPct = ((valueMax - min) / span) * 100
  const thumbCls =
    "range-thumb pointer-events-none absolute left-0 right-0 top-1/2 h-4 w-full -translate-y-1/2 appearance-none bg-transparent " +
    "[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 " +
    "[&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-current " +
    "[&::-webkit-slider-thumb]:shadow [&::-webkit-slider-thumb]:cursor-pointer " +
    "[&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 " +
    "[&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-current [&::-moz-range-thumb]:cursor-pointer"

  return (
    <div>
      <div className="flex items-center justify-between text-sm font-extrabold text-[#faf8fc]">
        <span>{fmtMoney(valueMin)}</span>
        <span>{fmtMoney(valueMax)}</span>
      </div>
      <div className="relative mt-4 h-4">
        <div className="absolute top-1/2 h-1.5 w-full -translate-y-1/2 rounded-full bg-white/10" />
        <div
          className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full"
          style={{ left: `${minPct}%`, right: `${100 - maxPct}%`, backgroundColor: accentColor }}
        />
        <input
          type="range"
          min={min}
          max={max}
          value={valueMin}
          onChange={(e) => onChange(Math.min(Number(e.target.value), valueMax - 1), valueMax)}
          className={thumbCls}
          style={{ color: accentColor }}
          aria-label="Minimum price"
        />
        <input
          type="range"
          min={min}
          max={max}
          value={valueMax}
          onChange={(e) => onChange(valueMin, Math.max(Number(e.target.value), valueMin + 1))}
          className={thumbCls}
          style={{ color: accentColor }}
          aria-label="Maximum price"
        />
      </div>
      <div className="mt-2 flex items-center justify-between text-xs font-semibold text-[#a9a1b4]">
        <span>Minimum</span>
        <span>Maximum</span>
      </div>
    </div>
  )
}

/** Single-select "bucket" list — a radio look, but clicking the active one clears it. */
function BucketFilterGroup({ value, options, formatLabel, onSelect, accentColor }) {
  return (
    <div className="space-y-0.5">
      {options.map((opt) => {
        const selected = value === String(opt)
        return (
          <button
            key={opt}
            type="button"
            onClick={() => onSelect(selected ? '' : String(opt))}
            className="flex w-full items-center gap-2.5 py-1.5 text-left"
          >
            <span
              className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 transition"
              style={{ borderColor: selected ? accentColor : CONTROL_BORDER }}
            >
              {selected ? <span className="h-2 w-2 rounded-full" style={{ backgroundColor: accentColor }} /> : null}
            </span>
            <span className="text-sm text-[#bfb9c7]">{formatLabel(opt)}</span>
          </button>
        )
      })}
    </div>
  )
}

/** Plain multi-select checkbox list, used for fuel type / body type / transmission. */
function CheckboxFilterGroup({ options, selected, onToggle, accentColor, formatLabel }) {
  return (
    <div className="space-y-0.5">
      {options.map((opt) => (
        <label key={opt} className="flex items-center gap-2.5 py-1.5">
          <input
            type="checkbox"
            checked={selected.includes(opt)}
            onChange={() => onToggle(opt)}
            className="h-4 w-4 shrink-0 rounded border-[#5a5163] bg-transparent"
            style={{ accentColor }}
          />
          <span className="text-sm capitalize text-[#bfb9c7]">{formatLabel ? formatLabel(opt) : opt}</span>
        </label>
      ))}
    </div>
  )
}

/** Clickable color swatch grid, multi-select — used for the Color filter. */
function ColorSwatchGroup({ options, selected, onToggle, accentColor }) {
  return (
    <div className="flex flex-wrap gap-3">
      {options.map((c) => {
        const active = selected.includes(c.code)
        return (
          <button
            key={c.code}
            type="button"
            onClick={() => onToggle(c.code)}
            className="relative h-10 w-10 rounded-xl border-2 transition"
            style={{
              backgroundColor: c.hex,
              borderColor: active ? accentColor : c.code === 'white' || c.code === 'black' ? CONTROL_BORDER : 'transparent',
              boxShadow: active ? `0 0 0 2px ${accentColor}55` : undefined,
            }}
            aria-label={c.name}
            aria-pressed={active}
            title={c.name}
          >
            {active ? (
              <Check
                size={16}
                strokeWidth={3}
                className="absolute inset-0 m-auto"
                style={{ color: c.light ? '#141414' : '#fff' }}
              />
            ) : null}
          </button>
        )
      })}
    </div>
  )
}

export default function PublicInventoryListing() {
  const { branding, brandingLogoUrl, tenantName, subdomain, tenantError } = useTenantBranding()
  const navigate = useNavigate()

  const [searchParams] = useSearchParams()

  const [vehicles, setVehicles] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const [filters, setFilters] = useState(() => ({ ...emptyFilters }))
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const [brandSearch, setBrandSearch] = useState('')
  const [expandedBrands, setExpandedBrands] = useState(() => new Set())

  const [wishlistIds, setWishlistIds] = useState(() => new Set())

  useEffect(() => {
    if (!isCustomerAuthenticated()) return
    fetchWishlist()
      .then((data) => setWishlistIds(new Set((Array.isArray(data) ? data : []).map((v) => v.id))))
      .catch(() => {})
  }, [])

  const handleToggleWishlist = (vehicleId) => {
    if (!isCustomerAuthenticated()) {
      navigate('/portfolio/login')
      return
    }
    const isWishlisted = wishlistIds.has(vehicleId)
    setWishlistIds((prev) => {
      const next = new Set(prev)
      if (isWishlisted) next.delete(vehicleId)
      else next.add(vehicleId)
      return next
    })
    const action = isWishlisted ? removeFromWishlist(vehicleId) : addToWishlist(vehicleId)
    action.catch(() => {
      // Revert on failure.
      setWishlistIds((prev) => {
        const next = new Set(prev)
        if (isWishlisted) next.add(vehicleId)
        else next.delete(vehicleId)
        return next
      })
    })
  }

  useEffect(() => {
    if (!subdomain) {
      setLoading(false)
      setLoadError('This page must be viewed from your dealership subdomain.')
      return
    }
    let cancelled = false
    setLoading(true)
    fetchPublicInventoryVehicles(subdomain)
      .then((data) => {
        if (cancelled) return
        const list = Array.isArray(data) ? data : []
        setVehicles(list)
        // A brand card on the home page links here as ?brand=<name> to land
        // the buyer pre-filtered to that brand — seed it from the models
        // this brand actually has, now that the list has loaded.
        const brandParam = searchParams.get('brand')
        if (brandParam) {
          const models = new Set(
            list.filter((v) => v.brand_name === brandParam && v.vehicle_model_name).map((v) => v.vehicle_model_name),
          )
          if (models.size > 0) {
            const keys = Array.from(models).map((m) => `${brandParam}||${m}`)
            setFilters((prev) => ({ ...prev, models: Array.from(new Set([...prev.models, ...keys])) }))
            setExpandedBrands((prev) => new Set(prev).add(brandParam))
          }
        }
        // A "Browse By Body Type" card on the home page links here as
        // ?bodyType=<type> to land the buyer pre-filtered to that body type.
        const bodyTypeParam = searchParams.get('bodyType')
        if (bodyTypeParam && BODY_TYPE_OPTIONS.includes(bodyTypeParam)) {
          setFilters((prev) => ({
            ...prev,
            bodyTypes: Array.from(new Set([...prev.bodyTypes, bodyTypeParam])),
          }))
        }
      })
      .catch((err) => { if (!cancelled) setLoadError(err.message || 'Could not load All Cars.') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- ?brand= is only meant to seed the filter once, at initial load
  }, [subdomain])

  const setFilter = (key, value) => {
    setVisibleCount(PAGE_SIZE)
    setFilters((prev) => ({ ...prev, [key]: value }))
  }

  const toggleFilterValue = (key, value) => {
    setVisibleCount(PAGE_SIZE)
    setFilters((prev) => {
      const arr = prev[key]
      const next = arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value]
      return { ...prev, [key]: next }
    })
  }

  const clearFilters = () => {
    setVisibleCount(PAGE_SIZE)
    setFilters(emptyFilters)
    setBrandSearch('')
  }

  const toggleExpanded = (name) => {
    setExpandedBrands((prev) => {
      const next = new Set(prev)
      if (next.has(name)) next.delete(name)
      else next.add(name)
      return next
    })
  }

  /** Brand checkbox toggles every model under it at once (select-all / clear-all). */
  const toggleBrandAll = (brand) => {
    setVisibleCount(PAGE_SIZE)
    setFilters((prev) => {
      const keys = brand.models.map((m) => `${brand.name}||${m}`)
      const allSelected = keys.length > 0 && keys.every((k) => prev.models.includes(k))
      const nextSet = new Set(prev.models)
      keys.forEach((k) => (allSelected ? nextSet.delete(k) : nextSet.add(k)))
      return { ...prev, models: Array.from(nextSet) }
    })
  }

  // Only brands actually present in the current inventory are offered here —
  // a brand master record with zero listings would just be a dead-end filter.
  const brandTree = useMemo(() => {
    const modelsByBrand = new Map()
    vehicles.forEach((v) => {
      if (!v.brand_name) return
      if (!modelsByBrand.has(v.brand_name)) modelsByBrand.set(v.brand_name, new Set())
      if (v.vehicle_model_name) modelsByBrand.get(v.brand_name).add(v.vehicle_model_name)
    })
    return Array.from(modelsByBrand.entries())
      .map(([name, models]) => ({ name, models: Array.from(models).sort() }))
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [vehicles])

  const visibleBrandTree = useMemo(() => {
    const q = brandSearch.trim().toLowerCase()
    if (!q) return brandTree
    return brandTree
      .map((b) => ({ ...b, models: b.models.filter((m) => m.toLowerCase().includes(q)) }))
      .filter((b) => b.name.toLowerCase().includes(q) || b.models.length > 0)
  }, [brandTree, brandSearch])

  const fuelTypeOptions = useMemo(() => {
    const names = new Set(vehicles.map((v) => v.fuel_type_name).filter(Boolean))
    return Array.from(names).sort()
  }, [vehicles])

  const priceBounds = useMemo(() => {
    const prices = vehicles.map((v) => Number(v.listing_price || 0)).filter((p) => p > 0)
    const max = prices.length ? Math.max(...prices) : 2000000
    return { min: 0, max: Math.max(10000, Math.ceil(max / 10000) * 10000) }
  }, [vehicles])
  const sliderMin = filters.minPrice === '' ? priceBounds.min : Number(filters.minPrice)
  const sliderMax = filters.maxPrice === '' ? priceBounds.max : Number(filters.maxPrice)

  const filteredVehicles = useMemo(() => {
    const q = filters.search.trim().toLowerCase()
    return vehicles.filter((v) => {
      const matchesSearch = !q ||
        v.brand_name?.toLowerCase().includes(q) ||
        v.vehicle_model_name?.toLowerCase().includes(q)
      const brandModelKey = `${v.brand_name}||${v.vehicle_model_name}`
      const matchesBrandOrModel = filters.models.length === 0 || filters.models.includes(brandModelKey)
      const matchesFuel = filters.fuelTypes.length === 0 || filters.fuelTypes.includes(v.fuel_type_name)
      const matchesBody = filters.bodyTypes.length === 0 || filters.bodyTypes.includes(v.vehicle_type_name)
      const matchesTransmission = filters.transmissions.length === 0 || filters.transmissions.includes(v.transmission)
      const matchesColor = filters.colors.length === 0 || filters.colors.includes(v.color)
      const price = Number(v.listing_price || 0)
      const matchesMinPrice = filters.minPrice === '' || price >= Number(filters.minPrice)
      const matchesMaxPrice = filters.maxPrice === '' || price <= Number(filters.maxPrice)
      const matchesMinYear = !filters.minYear || Number(v.year) >= Number(filters.minYear)
      const matchesMaxKm = !filters.maxKm || Number(v.mileage_km || 0) <= Number(filters.maxKm)
      return matchesSearch && matchesBrandOrModel && matchesFuel && matchesBody && matchesColor &&
        matchesTransmission && matchesMinPrice && matchesMaxPrice && matchesMinYear && matchesMaxKm
    })
  }, [vehicles, filters])

  const visibleVehicles = filteredVehicles.slice(0, visibleCount)
  const activeFilterCount =
    (filters.search ? 1 : 0) +
    filters.models.length +
    filters.fuelTypes.length +
    filters.bodyTypes.length +
    filters.transmissions.length +
    filters.colors.length +
    (filters.minPrice !== '' || filters.maxPrice !== '' ? 1 : 0) +
    (filters.minYear ? 1 : 0) +
    (filters.maxKm ? 1 : 0)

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
        <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
          <div>
            <div className="text-[11px] font-semibold uppercase" style={{ letterSpacing: '4px', color: ACCENT }}>Our Collection</div>
            <h1 className="mt-1 text-[28px] font-bold leading-tight" style={{ letterSpacing: '-0.04em' }}>All Cars</h1>
          </div>
          <p className="text-sm" style={{ color: MUTED }}>
            {loading ? 'Loading vehicles…' : `${filteredVehicles.length} vehicle${filteredVehicles.length === 1 ? '' : 's'} found`}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[260px_1fr]">
          {/* Filters sidebar — sticks below the header and scrolls within its
              own box once the filter list outgrows the viewport, instead of
              scrolling away with the results below it. */}
          <aside
            className={`${filtersOpen ? 'block' : 'hidden'} lg:sticky lg:top-[121px] lg:block lg:max-h-[calc(100vh-137px)] lg:self-start lg:overflow-y-auto`}
          >
            <div className="rounded-[22px] p-5" style={DARK_CARD_STYLE}>
              <div className="mb-4 flex items-center justify-between">
                <p className="text-sm font-extrabold uppercase tracking-wide text-[#faf8fc]">Filters</p>
                {activeFilterCount > 0 ? (
                  <button type="button" onClick={clearFilters} className="text-xs font-bold hover:underline" style={{ color: ACCENT }}>
                    Clear all ({activeFilterCount})
                  </button>
                ) : null}
              </div>

              <div className="divide-y divide-white/[0.07]">
                <div className="pb-4">
                  <label className={labelCls}>Search</label>
                  <div className="relative">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a9a1b4]" />
                    <input
                      value={filters.search}
                      onChange={(e) => setFilter('search', e.target.value)}
                      placeholder="Make or model…"
                      className={`${inputCls} pl-9`}
                    />
                  </div>
                </div>

                <div className="py-4">
                  <label className={labelCls}>Price Range</label>
                  <PriceRangeSlider
                    min={priceBounds.min}
                    max={priceBounds.max}
                    valueMin={sliderMin}
                    valueMax={sliderMax}
                    accentColor={ACCENT}
                    onChange={(lo, hi) => {
                      setVisibleCount(PAGE_SIZE)
                      setFilters((prev) => ({ ...prev, minPrice: String(lo), maxPrice: String(hi) }))
                    }}
                  />
                </div>

                <div className="py-4">
                  <label className={labelCls}>Brands + Models</label>
                  <div className="relative mb-3">
                    <input
                      value={brandSearch}
                      onChange={(e) => setBrandSearch(e.target.value)}
                      placeholder="Search"
                      className={`${inputCls} pr-9`}
                    />
                    <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#a9a1b4]" />
                  </div>
                  <div className="max-h-80 space-y-1 overflow-y-auto pr-1">
                    {visibleBrandTree.length === 0 ? (
                      <p className="py-2 text-xs text-[#a9a1b4]">No brands match your search.</p>
                    ) : (
                      visibleBrandTree.map((b) => {
                        const checkedModelCount = b.models.filter((m) => filters.models.includes(`${b.name}||${m}`)).length
                        const brandState =
                          checkedModelCount === 0 ? 'unchecked' : checkedModelCount === b.models.length ? 'checked' : 'partial'
                        // Auto-open a group that already has a selection so
                        // that's visible at a glance, without forcing it open
                        // on every render (the user can still collapse it).
                        const expanded = expandedBrands.has(b.name) || Boolean(brandSearch.trim()) || brandState !== 'unchecked'
                        const hasModels = b.models.length > 0
                        return (
                          <div key={b.name} className="rounded-xl border border-transparent px-1 transition hover:border-white/10">
                            <div
                              role={hasModels ? 'button' : undefined}
                              tabIndex={hasModels ? 0 : undefined}
                              onClick={() => hasModels && toggleExpanded(b.name)}
                              onKeyDown={(e) => {
                                if (hasModels && (e.key === 'Enter' || e.key === ' ')) {
                                  e.preventDefault()
                                  toggleExpanded(b.name)
                                }
                              }}
                              className={`flex items-center gap-3 py-2 ${hasModels ? 'cursor-pointer' : ''}`}
                              aria-expanded={hasModels ? expanded : undefined}
                            >
                              {/* Only this small label toggles selection — clicking
                                  it stops the click from also expanding/collapsing. */}
                              <label className="flex cursor-pointer items-center" onClick={(e) => e.stopPropagation()}>
                                <CheckBadge state={brandState} accentColor={ACCENT} />
                                <input
                                  type="checkbox"
                                  checked={brandState === 'checked'}
                                  onChange={() => toggleBrandAll(b)}
                                  className="sr-only"
                                />
                              </label>
                              <span className="flex-1 truncate text-sm font-semibold text-[#faf8fc]">{b.name}</span>
                              {hasModels ? (
                                <ChevronDown size={14} className={`shrink-0 text-[#a9a1b4] transition-transform ${expanded ? 'rotate-180' : ''}`} />
                              ) : null}
                            </div>
                            {expanded && b.models.length > 0 ? (
                              <div className="ml-2.5 space-y-0.5 border-l border-white/10 pb-1 pl-4">
                                {b.models.map((m) => {
                                  const key = `${b.name}||${m}`
                                  const modelChecked = filters.models.includes(key)
                                  return (
                                    <div key={key} className="flex items-center gap-3 py-1.5">
                                      <label className="flex cursor-pointer items-center">
                                        <CheckBadge state={modelChecked ? 'checked' : 'unchecked'} accentColor={ACCENT} size={18} />
                                        <input
                                          type="checkbox"
                                          checked={modelChecked}
                                          onChange={() => toggleFilterValue('models', key)}
                                          className="sr-only"
                                        />
                                      </label>
                                      <span className="text-sm text-[#bfb9c7]">{m}</span>
                                    </div>
                                  )
                                })}
                              </div>
                            ) : null}
                          </div>
                        )
                      })
                    )}
                  </div>
                </div>

                <div className="py-4">
                  <label className={labelCls}>Year</label>
                  <BucketFilterGroup
                    value={filters.minYear}
                    options={YEAR_BUCKETS}
                    formatLabel={(y) => `${y} & above`}
                    onSelect={(v) => setFilter('minYear', v)}
                    accentColor={ACCENT}
                  />
                </div>

                <div className="py-4">
                  <label className={labelCls}>Kms Driven</label>
                  <BucketFilterGroup
                    value={filters.maxKm}
                    options={KM_BUCKETS}
                    formatLabel={(km) => `${Number(km).toLocaleString('en-IN')} kms or less`}
                    onSelect={(v) => setFilter('maxKm', v)}
                    accentColor={ACCENT}
                  />
                </div>

                <div className="py-4">
                  <label className={labelCls}>Fuel Type</label>
                  {fuelTypeOptions.length === 0 ? (
                    <p className="text-xs text-[#a9a1b4]">No fuel types in current inventory.</p>
                  ) : (
                    <CheckboxFilterGroup
                      options={fuelTypeOptions}
                      selected={filters.fuelTypes}
                      onToggle={(v) => toggleFilterValue('fuelTypes', v)}
                      accentColor={ACCENT}
                    />
                  )}
                </div>

                <div className="py-4">
                  <label className={labelCls}>Body Type</label>
                  <CheckboxFilterGroup
                    options={BODY_TYPE_OPTIONS}
                    selected={filters.bodyTypes}
                    onToggle={(v) => toggleFilterValue('bodyTypes', v)}
                    accentColor={ACCENT}
                  />
                </div>

                <div className="py-4">
                  <label className={labelCls}>Transmission</label>
                  <CheckboxFilterGroup
                    options={TRANSMISSION_OPTIONS}
                    selected={filters.transmissions}
                    onToggle={(v) => toggleFilterValue('transmissions', v)}
                    accentColor={ACCENT}
                  />
                </div>

                <div className="pt-4">
                  <label className={labelCls}>Color</label>
                  {/* Static palette, unlike the other filters — colors aren't
                      derived from current inventory (see COLOR_OPTIONS above). */}
                  <ColorSwatchGroup
                    options={COLOR_OPTIONS}
                    selected={filters.colors}
                    onToggle={(v) => toggleFilterValue('colors', v)}
                    accentColor={ACCENT}
                  />
                </div>
              </div>
            </div>
          </aside>

          {/* Results */}
          <div>
            <button
              type="button"
              onClick={() => setFiltersOpen((v) => !v)}
              className="mb-4 flex w-full items-center justify-center gap-2 rounded-[28px] border border-[#847185] bg-white/[0.03] py-2.5 text-sm font-semibold text-white lg:hidden"
            >
              {filtersOpen ? <X size={16} /> : <SlidersHorizontal size={16} />}
              {filtersOpen ? 'Hide Filters' : `Show Filters${activeFilterCount ? ` (${activeFilterCount})` : ''}`}
            </button>

            {loading ? (
              <p className="py-16 text-center text-[#a9a1b4]">Loading All Cars…</p>
            ) : loadError ? (
              <p className="py-16 text-center text-rose-400">{loadError}</p>
            ) : filteredVehicles.length === 0 ? (
              <p className="py-16 text-center text-[#a9a1b4]">No vehicles match your filters right now.</p>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {visibleVehicles.map((v) => {
                    const saved = wishlistIds.has(v.id)
                    const booked = v.status === 'booked'
                    const photo = v.cover_thumbnail_url || v.photo_urls?.[0]
                    // Two short detail lines (year · km, then fuel · gearbox) so
                    // nothing gets cut off with "…" on narrower cards.
                    const detailsTop = [v.year, `${Number(v.mileage_km || 0).toLocaleString('en-IN')} km`].filter(Boolean)
                    const detailsBottom = [
                      v.fuel_type_name,
                      v.transmission ? v.transmission.charAt(0).toUpperCase() + v.transmission.slice(1) : null,
                    ].filter(Boolean)
                    return (
                      <article
                        key={v.id}
                        className="relative min-w-0 overflow-hidden rounded-[18px] transition duration-200 hover:-translate-y-1 hover:!border-[#62d8ce]"
                        style={DARK_CARD_STYLE}
                      >
                        <div className="relative bg-black/20" style={{ aspectRatio: 1.7 }}>
                          {photo ? (
                            <img
                              src={photo}
                              alt={`${v.brand_name} ${v.vehicle_model_name}`}
                              className={`h-full w-full object-cover ${booked ? 'opacity-70' : ''}`}
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center">
                              <Car size={36} className="text-white/20" />
                            </div>
                          )}
                          <span className={PHOTO_TOP_FADE} />
                          <span className="absolute left-2.5 right-14 top-2.5 flex flex-wrap items-center gap-1.5">
                            <span className={PHOTO_BADGE_CLS} style={PHOTO_BADGE_STYLE}>
                              {v.vehicle_type_name || 'Car'}
                            </span>
                            {booked ? (
                              <span className={BOOKED_BADGE_CLS}>
                                <span className="h-1.5 w-1.5 rounded-full bg-[#1a1206]" />
                                Booked
                              </span>
                            ) : isNewListing(v.created_at) ? (
                              <span className={NEW_BADGE_CLS} style={GRADIENT_BTN_STYLE}>
                                New
                              </span>
                            ) : null}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleToggleWishlist(v.id)}
                            aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
                            aria-pressed={saved}
                            title={saved ? 'Remove from wishlist' : 'Add to wishlist'}
                            className={PHOTO_HEART_BTN_CLS}
                            style={PHOTO_HEART_BTN_STYLE}
                          >
                            <Heart
                              size={17}
                              strokeWidth={2.2}
                              color={saved ? HEART_SAVED_COLOR : '#ffffff'}
                              fill={saved ? HEART_SAVED_COLOR : 'none'}
                            />
                          </button>
                        </div>

                        <div className="px-4 pb-4 pt-3">
                          <h3 className="truncate text-base font-bold">{v.brand_name} {v.vehicle_model_name}</h3>
                          <p className="mt-0.5 truncate text-xs" style={{ color: MUTED }}>{detailsTop.join(' · ')}</p>
                          <p className="mt-0.5 min-h-[1rem] truncate text-xs" style={{ color: MUTED }}>{detailsBottom.join(' · ')}</p>
                          <div className="mt-3 flex items-center justify-between gap-2">
                            <p className="text-[15px] font-bold" style={{ color: ACCENT }}>{fmtMoney(v.listing_price)}</p>
                            <Link
                              to={`/portfolio/inventory/${v.id}`}
                              className="inline-flex shrink-0 items-center rounded-[28px] px-3 py-1.5 text-xs font-semibold text-white transition hover:opacity-90"
                              style={OUTLINE_BTN_STYLE}
                            >
                              View Car →
                            </Link>
                          </div>
                        </div>
                      </article>
                    )
                  })}
                </div>

                {visibleCount < filteredVehicles.length ? (
                  <div className="mt-8 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                      className={PILL}
                      style={OUTLINE_BTN_STYLE}
                    >
                      Load More ({filteredVehicles.length - visibleCount} remaining)
                    </button>
                  </div>
                ) : null}
              </>
            )}
          </div>
        </div>
      </div>

      <PublicFooter
        brandingLogoUrl={brandingLogoUrl}
        tenantName={tenantName}
        branding={branding}
        showInventory
        showServices={hasServices}
        onHomeClick={() => navigate('/')}
      />
    </div>
  )
}
