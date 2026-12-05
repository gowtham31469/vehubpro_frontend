import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ChevronDown, Heart, LogOut, User } from 'lucide-react'
import { ACCENT, ACCENT_SOFT } from './theme'
import { getCustomerUser, isCustomerAuthenticated, logoutCustomer } from '../../utils/customerAuth'

/**
 * Shared "Login" link / logged-in avatar dropdown for every public page's
 * header — reused instead of duplicating auth-state branching per page.
 */
export default function AccountNav({ className = 'transition hover:text-slate-900', variant = 'light', active = false }) {
  const dark = variant === 'dark'
  const { pathname } = useLocation()
  // Light (original) vs dark storefront styling for the logged-in menu.
  const ui = dark
    ? {
        trigger: `border ${active ? 'border-[#62d8ce]' : 'border-white/15'} bg-white/[0.03] hover:bg-white/10`,
        avatar: { background: 'linear-gradient(110deg, #64216e, #00636b)', color: '#fff' },
        name: 'text-white',
        chevron: 'text-[#a9a1b4]',
        panel: 'border-[#43414c] bg-[#1c1823] shadow-[0_20px_45px_-15px_rgba(0,0,0,0.6)]',
        divider: 'border-white/[0.07]',
        fullName: 'text-[#faf8fc]',
        email: 'text-[#a9a1b4]',
        item: 'text-[#e5e0ea] hover:bg-white/5',
        itemActive: 'text-[#62d8ce] bg-white/5',
        logout: 'text-rose-300 hover:bg-rose-500/10',
      }
    : {
        trigger: 'hover:bg-slate-100',
        avatar: { backgroundColor: ACCENT_SOFT, color: ACCENT },
        name: 'text-slate-900',
        chevron: 'text-slate-400',
        panel: 'border-slate-200 bg-white shadow-lg',
        divider: 'border-slate-100',
        fullName: 'text-slate-900',
        email: 'text-slate-400',
        item: 'text-slate-700 hover:bg-slate-50',
        itemActive: 'text-slate-900 bg-slate-50',
        logout: 'text-rose-600 hover:bg-rose-50',
      }
  const itemCls = (to) => `flex w-full items-center gap-2 px-4 py-2.5 text-sm font-semibold transition ${pathname.startsWith(to) ? ui.itemActive : ui.item}`
  const navigate = useNavigate()
  const authed = isCustomerAuthenticated()
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)

  useEffect(() => {
    if (!open) return
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [open])

  if (!authed) {
    return <Link to="/portfolio/login" className={className}>Login</Link>
  }

  const user = getCustomerUser()
  const fullName = (user?.full_name || '').trim() || 'Account'
  const firstName = fullName.split(' ')[0]
  const initial = fullName.charAt(0).toUpperCase()

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className={`flex items-center gap-2 rounded-full py-1 pl-1 pr-3 transition ${ui.trigger}`}
      >
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold" style={ui.avatar}>
          {initial}
        </span>
        <span className={`max-w-[120px] truncate ${ui.name}`}>{firstName}</span>
        <ChevronDown size={14} className={`${ui.chevron} transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open ? (
        <div className={`absolute right-0 top-full z-40 mt-2 w-56 overflow-hidden rounded-xl border py-1.5 text-left ${ui.panel}`}>
          <div className={`border-b px-4 py-2.5 ${ui.divider}`}>
            <p className={`truncate text-sm font-semibold ${ui.fullName}`}>{fullName}</p>
            {user?.email ? <p className={`truncate text-xs ${ui.email}`}>{user.email}</p> : null}
          </div>
          <Link
            to="/portfolio/account"
            onClick={() => setOpen(false)}
            className={itemCls('/portfolio/account')}
          >
            <User size={15} />
            My Profile
          </Link>
          <Link
            to="/portfolio/wishlist"
            onClick={() => setOpen(false)}
            className={itemCls('/portfolio/wishlist')}
          >
            <Heart size={15} />
            My Wishlist
          </Link>
          <button
            type="button"
            onClick={() => {
              logoutCustomer()
              setOpen(false)
              navigate('/')
            }}
            className={`flex w-full items-center gap-2 border-t px-4 py-2.5 text-sm font-semibold transition ${ui.divider} ${ui.logout}`}
          >
            <LogOut size={15} />
            Logout
          </button>
        </div>
      ) : null}
    </div>
  )
}
