import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTenantBranding } from '../context/TenantBrandingContext.jsx'
import PublicHeader from '../components/public/PublicHeader.jsx'
import PublicFooter from '../components/public/PublicFooter.jsx'
import { BTN_HOVER, DARK_PANEL_STYLE, GRADIENT_BTN_STYLE } from '../components/public/darkUi.jsx'
import { loginCustomer } from '../utils/customerAuth'

const inputCls = 'mt-2 block w-full rounded-xl border border-[#48404e] bg-[#1c1823] px-4 py-3 text-sm text-white outline-none placeholder:text-[#7d7487] focus:border-[#62d8ce]'

export default function PublicCustomerLogin() {
  const { branding, brandingLogoUrl, tenantName, tenantError, subdomain } = useTenantBranding()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const hasPortfolio = branding?.has_portfolio_access === true
  const hasServices = branding?.has_services_access === true

  if (tenantError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#100e15] px-4 text-center text-[#faf8fc]">
        <div>
          <h1 className="text-xl font-bold">Dealership not found</h1>
          <p className="mt-2 text-sm text-[#bfb9c7]">Please check the URL and try again.</p>
        </div>
      </div>
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorMessage('')
    if (!email.trim() || !password) {
      setErrorMessage('Please enter your email and password.')
      return
    }
    setIsLoading(true)
    try {
      await loginCustomer(subdomain, { email: email.trim(), password })
      navigate('/')
    } catch (err) {
      setErrorMessage(err.message || 'Invalid email or password.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div
      className="flex min-h-screen flex-col font-sans text-[#faf8fc]"
      style={{ background: 'radial-gradient(ellipse at 15% 60%, #35113e, transparent 48%), radial-gradient(ellipse at 85% 60%, #063b40, transparent 46%), #100e15' }}
    >
      <PublicHeader
        brandingLogoUrl={brandingLogoUrl}
        tenantName={tenantName}
        showInventory={hasPortfolio}
        showServices={hasServices}
        onHomeClick={() => navigate('/')}
      />

      <div className="flex flex-1 items-center justify-center px-4 py-14">
        <div className="w-full max-w-md rounded-[22px] p-8 shadow-[0_0_34px_rgba(100,33,110,0.21)]" style={DARK_PANEL_STYLE}>
          <h1 className="text-3xl font-bold tracking-[-0.04em] text-[#faf8fc]">Welcome back</h1>
          <p className="mt-1 text-sm text-[#bfb9c7]">Sign in to your {tenantName || 'account'}.</p>

          <form className="mt-8 space-y-5" onSubmit={handleSubmit} noValidate>
            <div>
              <label className="text-xs font-semibold uppercase tracking-[3px] text-[#62d8ce]" htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputCls}
                placeholder="you@example.com"
                autoComplete="email"
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-[3px] text-[#62d8ce]" htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputCls}
                placeholder="Enter your password"
                autoComplete="current-password"
              />
            </div>

            {errorMessage ? (
              <div className="rounded-xl border border-rose-400/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-300">
                {errorMessage}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={isLoading}
              className={`flex w-full justify-center rounded-[28px] px-4 py-3 text-sm font-semibold text-white ${BTN_HOVER}`}
              style={GRADIENT_BTN_STYLE}
            >
              {isLoading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#bfb9c7]">
            Don't have an account?{' '}
            <Link to="/portfolio/signup" className="font-semibold text-[#62d8ce] hover:underline">Sign up</Link>
          </p>
        </div>
      </div>

      <PublicFooter
        brandingLogoUrl={brandingLogoUrl}
        tenantName={tenantName}
        branding={branding}
        showInventory={hasPortfolio}
        showServices={hasServices}
        onHomeClick={() => navigate('/')}
      />
    </div>
  )
}
