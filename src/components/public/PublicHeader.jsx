import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Car, Heart, LogIn, LogOut, Menu, User, X } from 'lucide-react'
import { DARK_BG, DARK_PURPLE, DARK_TEXT } from './theme'
import AccountNav from './AccountNav.jsx'
import { getCustomerUser, isCustomerAuthenticated, logoutCustomer } from '../../utils/customerAuth'

/**
 * Shared header for every public page — dark bar, logo in a light rounded tile
 * next to the tenant name, page links, then account + "Get in touch".
 *
 * Desktop (≥ 900px): three columns (1fr | auto | 1fr) so the page links stay
 * exactly centred whatever the width of the logo/name or the account button.
 *
 * Mobile: logo + a menu button on one row; the menu opens as a full-width
 * panel under the bar with the page links, account options and Get in touch —
 * no floating dropdown that can spill off the edge of a narrow screen.
 */
const NAV_LINK = 'relative whitespace-nowrap transition hover:text-[#62d8ce]'
// Current page: mint text plus a short mint underline.
const NAV_LINK_ACTIVE =
  'relative whitespace-nowrap font-semibold text-[#62d8ce] after:absolute after:-bottom-1.5 after:left-0 after:right-0 after:h-0.5 after:rounded-full after:bg-[#62d8ce]'
const navCls = (active) => (active ? NAV_LINK_ACTIVE : NAV_LINK)

// Mobile menu rows: big tap targets, mint highlight for the current page.
const MOBILE_ROW = 'flex w-full items-center gap-3 rounded-xl px-3 py-3 text-[15px] font-medium transition'
const mobileRowCls = (active) =>
  `${MOBILE_ROW} ${active ? 'bg-white/[0.06] text-[#62d8ce]' : 'text-[#faf8fc] hover:bg-white/[0.04]'}`

const GRADIENT_BTN = { background: 'linear-gradient(110deg, #64216e, #00636b)', border: '1px solid rgba(255,255,255,0.15)', color: '#fff' }
const OUTLINE_BTN = { backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid #847185', color: DARK_TEXT }

// "Sell Car" and "Get in touch" both open the contact page; the ?topic=sell
// marker tells them apart so only the one that was clicked lights up.
const SELL_CAR_TO = '/portfolio/contact?topic=sell'

export default function PublicHeader({ brandingLogoUrl, tenantName, showInventory, showServices, onHomeClick }) {
  const navigate = useNavigate()
  const { pathname, search } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)

  const onContact = pathname.startsWith('/portfolio/contact')
  const sellTopic = new URLSearchParams(search).get('topic') === 'sell'
  const active = {
    home: pathname === '/',
    cars: pathname.startsWith('/portfolio/inventory'),
    sell: onContact && sellTopic,
    service: pathname.startsWith('/portfolio/services'),
    login: pathname.startsWith('/portfolio/login') || pathname.startsWith('/portfolio/signup'),
    profile: pathname.startsWith('/portfolio/account'),
    wishlist: pathname.startsWith('/portfolio/wishlist'),
    contact: onContact && !sellTopic,
  }
  active.account = active.profile || active.wishlist
  const current = (on) => (on ? 'page' : undefined)

  const authed = isCustomerAuthenticated()
  const user = authed ? getCustomerUser() : null
  const fullName = (user?.full_name || '').trim() || 'My account'

  // Close the mobile menu whenever the page changes, and on Escape.
  useEffect(() => {
    setMenuOpen(false)
  }, [pathname, search])
  useEffect(() => {
    if (!menuOpen) return undefined
    const onKey = (e) => { if (e.key === 'Escape') setMenuOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  const handleHome = () => {
    setMenuOpen(false)
    onHomeClick?.()
  }

  const handleLogout = () => {
    logoutCustomer()
    setMenuOpen(false)
    navigate('/')
  }

  const logo = (
    <button type="button" onClick={handleHome} className="inline-flex min-w-0 items-center gap-3">
      {brandingLogoUrl ? (
        <img
          src={brandingLogoUrl}
          alt={tenantName ? `${tenantName} logo` : 'Logo'}
          className="h-11 w-[52px] shrink-0 rounded-[7px] bg-[#f7f7f7] object-contain min-[900px]:h-[60px] min-[900px]:w-[70px]"
        />
      ) : (
        <span className="flex h-11 w-[52px] shrink-0 items-center justify-center rounded-[7px] bg-[#f7f7f7] min-[900px]:h-[60px] min-[900px]:w-[70px]">
          <Car size={24} style={{ color: DARK_PURPLE }} />
        </span>
      )}
      <span className="truncate text-[18px] font-black min-[900px]:text-[22px]" style={{ letterSpacing: '-0.8px', color: DARK_TEXT }}>
        {tenantName || 'Showroom'}
      </span>
    </button>
  )

  return (
    <header
      className="sticky top-0 z-30 border-b"
      style={{ backgroundColor: DARK_BG, borderColor: 'rgba(255,255,255,0.07)', color: DARK_TEXT }}
    >
      {/* ---------- Desktop ---------- */}
      <div className="hidden grid-cols-[1fr_auto_1fr] items-center gap-6 px-[6%] py-5 min-[900px]:grid">
        <div className="flex min-w-0 justify-start">{logo}</div>

        <nav aria-label="Main navigation" className="flex items-center justify-center gap-x-[30px] text-sm">
          <button type="button" onClick={handleHome} className={navCls(active.home)} aria-current={current(active.home)}>
            Home
          </button>
          {showInventory ? (
            <Link to="/portfolio/inventory" className={navCls(active.cars)} aria-current={current(active.cars)}>
              Buy Cars
            </Link>
          ) : null}
          {showInventory ? (
            <Link to={SELL_CAR_TO} className={navCls(active.sell)} aria-current={current(active.sell)}>
              Sell Car
            </Link>
          ) : null}
          {showServices ? (
            <Link to="/portfolio/services" className={navCls(active.service)} aria-current={current(active.service)}>
              Service
            </Link>
          ) : null}
        </nav>

        <div className="flex items-center justify-end gap-4 text-sm">
          <AccountNav className={navCls(active.login)} variant="dark" active={active.account} />
          <Link
            to="/portfolio/contact"
            className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-[28px] px-5 py-2.5 font-semibold cursor-pointer transition duration-200 hover:-translate-y-0.5 hover:brightness-110 hover:shadow-[0_6px_16px_-8px_rgba(98,216,206,0.35)] active:translate-y-0"
            style={active.contact ? GRADIENT_BTN : OUTLINE_BTN}
            aria-current={current(active.contact)}
          >
            Get in touch ↗
          </Link>
        </div>
      </div>

      {/* ---------- Mobile ---------- */}
      <div className="flex items-center justify-between gap-3 px-[5%] py-3 min-[900px]:hidden">
        <div className="min-w-0">{logo}</div>
        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-expanded={menuOpen}
          aria-controls="public-mobile-menu"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.03] transition hover:bg-white/10"
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {menuOpen ? (
        <>
          {/* Tap outside to close */}
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 top-[69px] z-20 bg-black/50 min-[900px]:hidden"
          />
          <div
            id="public-mobile-menu"
            className="absolute inset-x-0 top-full z-30 max-h-[calc(100vh-69px)] overflow-y-auto border-b px-[5%] pb-5 pt-2 min-[900px]:hidden"
            style={{ backgroundColor: DARK_BG, borderColor: 'rgba(255,255,255,0.07)' }}
          >
            <nav aria-label="Main navigation" className="flex flex-col">
              <button type="button" onClick={handleHome} className={mobileRowCls(active.home)} aria-current={current(active.home)}>
                Home
              </button>
              {showInventory ? (
                <Link to="/portfolio/inventory" className={mobileRowCls(active.cars)} aria-current={current(active.cars)}>
                  Buy Cars
                </Link>
              ) : null}
              {showInventory ? (
                <Link to={SELL_CAR_TO} className={mobileRowCls(active.sell)} aria-current={current(active.sell)}>
                  Sell Car
                </Link>
              ) : null}
              {showServices ? (
                <Link to="/portfolio/services" className={mobileRowCls(active.service)} aria-current={current(active.service)}>
                  Service
                </Link>
              ) : null}
            </nav>

            <div className="my-3 border-t border-white/[0.07]" />

            {authed ? (
              <div className="flex flex-col">
                <div className="flex items-center gap-3 px-3 pb-2 pt-1">
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                    style={{ background: 'linear-gradient(110deg, #64216e, #00636b)' }}
                  >
                    {fullName.charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{fullName}</p>
                    {user?.email ? <p className="truncate text-xs text-[#a9a1b4]">{user.email}</p> : null}
                  </div>
                </div>
                <Link to="/portfolio/account" className={mobileRowCls(active.profile)} aria-current={current(active.profile)}>
                  <User size={17} /> My Profile
                </Link>
                <Link to="/portfolio/wishlist" className={mobileRowCls(active.wishlist)} aria-current={current(active.wishlist)}>
                  <Heart size={17} /> My Wishlist
                </Link>
                <button type="button" onClick={handleLogout} className={`${MOBILE_ROW} text-rose-300 hover:bg-rose-500/10`}>
                  <LogOut size={17} /> Logout
                </button>
              </div>
            ) : (
              <Link to="/portfolio/login" className={mobileRowCls(active.login)} aria-current={current(active.login)}>
                <LogIn size={17} /> Login
              </Link>
            )}

            <Link
              to="/portfolio/contact"
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-[28px] py-3 text-[15px] font-semibold"
              style={GRADIENT_BTN}
              aria-current={current(active.contact)}
            >
              Get in touch ↗
            </Link>
          </div>
        </>
      ) : null}
    </header>
  )
}
