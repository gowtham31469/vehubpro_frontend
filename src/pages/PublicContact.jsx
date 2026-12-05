import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import QRCode from 'qrcode'
import { Camera, MapPin, MessageCircle, Phone } from 'lucide-react'
import { useTenantBranding } from '../context/TenantBrandingContext.jsx'
import PublicHeader from '../components/public/PublicHeader.jsx'
import PublicFooter from '../components/public/PublicFooter.jsx'
import { DARK_CARD_STYLE, DarkSectionHeading, GRADIENT_BTN_STYLE, OUTLINE_BTN_STYLE, PILL } from '../components/public/darkUi.jsx'

// Dark storefront theme (see components/public/darkUi.jsx), deliberately NOT
// the tenant's dynamic brand color.
const MINT = '#62d8ce'
const ICON_TILE = { backgroundColor: '#1c1823', border: '1px solid #43414c' }

export default function PublicContact() {
  const { branding, brandingLogoUrl, tenantName, tenantError } = useTenantBranding()
  const navigate = useNavigate()
  const [qrDataUrl, setQrDataUrl] = useState('')

  const instagramHandle = branding?.instagram_handle || ''

  useEffect(() => {
    let cancelled = false
    async function generate() {
      if (!instagramHandle) {
        setQrDataUrl('')
        return
      }
      try {
        const url = await QRCode.toDataURL(`https://instagram.com/${instagramHandle}`, {
          margin: 1,
          width: 220,
          color: { dark: '#100e15', light: '#FFFFFF' },
        })
        if (!cancelled) setQrDataUrl(url)
      } catch {
        if (!cancelled) setQrDataUrl('')
      }
    }
    void generate()
    return () => { cancelled = true }
  }, [instagramHandle])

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

  // Contact is a shared page — useful regardless of which module(s) a
  // tenant has, so it's never gated on has_portfolio_access. Only the nav
  // links below vary by module.
  const hasPortfolio = branding?.has_portfolio_access === true
  const hasServices = branding?.has_services_access === true
  const whatsappNumber = branding?.whatsapp_number || ''

  return (
    <div className="flex min-h-screen flex-col bg-[#100e15] font-sans text-[#faf8fc]">
      <PublicHeader
        brandingLogoUrl={brandingLogoUrl}
        tenantName={tenantName}
        showInventory={hasPortfolio}
        showServices={hasServices}
        onHomeClick={() => navigate('/')}
      />

      <main
        className="flex flex-1 flex-col justify-center px-[5%] py-11 sm:px-[6%] sm:py-16"
        style={{ background: 'radial-gradient(ellipse at 15% 60%, #35113e, transparent 48%), radial-gradient(ellipse at 85% 60%, #063b40, transparent 46%), #100e15' }}
      >
        <DarkSectionHeading
          eyebrow="Contact"
          title="Get In Touch"
          subtitle={`Reach out to ${tenantName || 'our team'} — we're happy to help you find the right vehicle or answer any questions.`}
        />

        {/* Single column when there's no Instagram handle to show a QR for —
            two columns (info + follow-us) otherwise. */}
        <div className={`mx-auto grid w-full max-w-[900px] grid-cols-1 gap-5 ${instagramHandle ? 'md:grid-cols-2' : ''}`}>
          {/* Contact details card */}
          <div className="flex flex-col justify-center rounded-[22px] p-7" style={DARK_CARD_STYLE}>
            <h2 className="text-xl font-bold">Contact Details</h2>

            <div className="mt-5 space-y-4">
              <div className="flex items-start gap-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl" style={ICON_TILE}>
                  <Phone size={17} style={{ color: MINT }} />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[3px]" style={{ color: MINT }}>Phone</p>
                  {branding?.phone ? (
                    <a href={`tel:${branding.phone}`} className="text-sm font-bold text-[#faf8fc] hover:underline">
                      {branding.phone}
                    </a>
                  ) : (
                    <p className="text-sm text-[#a9a1b4]">Not available yet</p>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl" style={ICON_TILE}>
                  <MapPin size={17} style={{ color: MINT }} />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[3px]" style={{ color: MINT }}>Address</p>
                  <p className="text-sm text-[#bfb9c7]">{branding?.address || 'Address not available yet'}</p>
                </div>
              </div>
            </div>

            {whatsappNumber ? (
              <a
                href={`https://wa.me/${whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
                className={`mt-6 ${PILL}`}
                style={GRADIENT_BTN_STYLE}
              >
                <MessageCircle size={16} />
                Chat on WhatsApp
              </a>
            ) : null}
          </div>

          {/* Follow us — Instagram QR */}
          {instagramHandle ? (
            <div className="flex flex-col items-center justify-center rounded-[22px] p-7 text-center" style={DARK_CARD_STYLE}>
              <h2 className="text-xl font-bold">Follow Us</h2>
              <div className="mt-4 flex h-[132px] w-[132px] items-center justify-center rounded-2xl bg-white p-2.5">
                {qrDataUrl ? (
                  <img src={qrDataUrl} alt={`Instagram QR code for @${instagramHandle}`} className="h-full w-full" />
                ) : (
                  <div className="h-full w-full animate-pulse rounded-lg bg-slate-200" />
                )}
              </div>
              <div className="mt-3 flex items-center justify-center gap-2">
                <span className="text-sm font-bold">@{instagramHandle}</span>
                <span
                  className="rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide"
                  style={{ backgroundColor: 'rgba(98,216,206,0.12)', color: MINT }}
                >
                  INSTAGRAM
                </span>
              </div>
              <p className="mx-auto mt-1.5 max-w-[220px] text-xs text-[#bfb9c7]">
                Scan with your camera, or tap below to follow on Instagram.
              </p>
              <a
                href={`https://instagram.com/${instagramHandle}`}
                target="_blank"
                rel="noreferrer"
                className={`mt-4 ${PILL}`}
                style={OUTLINE_BTN_STYLE}
              >
                <Camera size={16} />
                Follow on Instagram
              </a>
            </div>
          ) : null}
        </div>
      </main>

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
