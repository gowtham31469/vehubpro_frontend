import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTenantBranding } from '../context/TenantBrandingContext.jsx'
import PublicHeader from '../components/public/PublicHeader.jsx'
import PublicFooter from '../components/public/PublicFooter.jsx'
import { BTN_HOVER, DARK_PANEL_STYLE, GRADIENT_BTN_STYLE } from '../components/public/darkUi.jsx'
import { changePassword, getProfile, isCustomerAuthenticated, updateProfile } from '../utils/customerAuth'

const inputCls = 'mt-1.5 block w-full rounded-xl border border-[#48404e] bg-[#1c1823] px-4 py-2.5 text-sm text-white outline-none placeholder:text-[#7d7487] focus:border-[#62d8ce]'
const disabledInputCls = 'mt-1.5 block w-full cursor-not-allowed rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm text-[#a9a1b4] outline-none'
const labelCls = 'text-[11px] font-semibold uppercase tracking-[3px] text-[#62d8ce]'
const successCls = 'rounded-xl border border-emerald-400/40 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300'
const errorCls = 'rounded-xl border border-rose-400/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-300'
const submitCls = `rounded-[28px] px-6 py-2.5 text-sm font-semibold text-white ${BTN_HOVER}`

export default function PublicCustomerAccount() {
  const { branding, brandingLogoUrl, tenantName, tenantError } = useTenantBranding()
  const navigate = useNavigate()

  const [loading, setLoading] = useState(true)
  const [email, setEmail] = useState('')
  const [fullName, setFullName] = useState('')
  const [profileMessage, setProfileMessage] = useState('')
  const [profileError, setProfileError] = useState('')
  const [savingProfile, setSavingProfile] = useState(false)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordMessage, setPasswordMessage] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)

  const hasPortfolio = branding?.has_portfolio_access === true
  const hasServices = branding?.has_services_access === true

  useEffect(() => {
    if (!isCustomerAuthenticated()) {
      navigate('/portfolio/login')
      return
    }
    getProfile()
      .then((data) => {
        setFullName(data.full_name || '')
        setEmail(data.email || '')
      })
      .catch(() => setProfileError('Could not load your profile.'))
      .finally(() => setLoading(false))
  }, [navigate])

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

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    setProfileMessage('')
    setProfileError('')
    if (!fullName.trim()) {
      setProfileError('Name is required.')
      return
    }
    setSavingProfile(true)
    try {
      await updateProfile(fullName.trim())
      setProfileMessage('Profile updated successfully.')
    } catch (err) {
      setProfileError(err.message || 'Could not update your profile.')
    } finally {
      setSavingProfile(false)
    }
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()
    setPasswordMessage('')
    setPasswordError('')
    if (!currentPassword || !newPassword) {
      setPasswordError('Please fill in all password fields.')
      return
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirmation do not match.')
      return
    }
    setSavingPassword(true)
    try {
      await changePassword({ currentPassword, newPassword })
      setPasswordMessage('Password changed successfully.')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      setPasswordError(err.message || 'Could not change your password.')
    } finally {
      setSavingPassword(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col font-sans text-[#faf8fc]" style={{ background: 'radial-gradient(ellipse at 15% 60%, #35113e, transparent 48%), radial-gradient(ellipse at 85% 60%, #063b40, transparent 46%), #100e15' }}>
      <PublicHeader
        brandingLogoUrl={brandingLogoUrl}
        tenantName={tenantName}
        showInventory={hasPortfolio}
        showServices={hasServices}
        onHomeClick={() => navigate('/')}
      />

      <div className="mx-auto w-full max-w-5xl flex-1 px-[5%] pb-10 pt-6 sm:px-6">
        <div className="text-[11px] font-semibold uppercase" style={{ letterSpacing: '4px', color: '#62d8ce' }}>Your account</div>
        <h1 className="mt-1 text-[28px] font-bold leading-tight" style={{ letterSpacing: '-0.04em' }}>My Profile</h1>
        <p className="mt-1 text-sm text-[#bfb9c7]">Manage your profile and password.</p>

        {loading ? (
          <p className="mt-5 text-sm text-[#a9a1b4]">Loading…</p>
        ) : (
          <div className="mt-5 grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
            <div className="rounded-[22px] p-5 sm:p-6" style={DARK_PANEL_STYLE}>
              <h2 className="text-lg font-bold text-[#faf8fc]">Profile</h2>
              <form className="mt-4 space-y-3.5" onSubmit={handleSaveProfile} noValidate>
                <div>
                  <label className={labelCls} htmlFor="fullName">Name</label>
                  <input
                    id="fullName"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls} htmlFor="accountEmail">Email</label>
                  <input id="accountEmail" type="email" value={email} disabled className={disabledInputCls} />
                  <p className="mt-1 text-xs text-[#a9a1b4]">Email can't be changed.</p>
                </div>

                {profileMessage ? (
                  <div className={successCls}>{profileMessage}</div>
                ) : null}
                {profileError ? (
                  <div className={errorCls}>{profileError}</div>
                ) : null}

                <button
                  type="submit"
                  disabled={savingProfile}
                  className={submitCls}
                  style={GRADIENT_BTN_STYLE}
                >
                  {savingProfile ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            </div>

            <div className="rounded-[22px] p-5 sm:p-6" style={DARK_PANEL_STYLE}>
              <h2 className="text-lg font-bold text-[#faf8fc]">Change Password</h2>
              <form className="mt-4 space-y-3.5" onSubmit={handleChangePassword} noValidate>
                <div>
                  <label className={labelCls} htmlFor="currentPassword">Current Password</label>
                  <input
                    id="currentPassword"
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className={inputCls}
                    autoComplete="current-password"
                  />
                </div>
                <div>
                  <label className={labelCls} htmlFor="newPassword">New Password</label>
                  <input
                    id="newPassword"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className={inputCls}
                    autoComplete="new-password"
                  />
                </div>
                <div>
                  <label className={labelCls} htmlFor="confirmPassword">Confirm New Password</label>
                  <input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={inputCls}
                    autoComplete="new-password"
                  />
                </div>

                {passwordMessage ? (
                  <div className={successCls}>{passwordMessage}</div>
                ) : null}
                {passwordError ? (
                  <div className={errorCls}>{passwordError}</div>
                ) : null}

                <button
                  type="submit"
                  disabled={savingPassword}
                  className={submitCls}
                  style={GRADIENT_BTN_STYLE}
                >
                  {savingPassword ? 'Saving...' : 'Change Password'}
                </button>
              </form>
            </div>
          </div>
        )}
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
