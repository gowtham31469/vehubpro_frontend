import { Link } from 'react-router-dom'
import { DARK_BG, DARK_TEXT } from './theme'

/**
 * Shared homepage footer — see PublicHeader.jsx for why this is a shared
 * component rather than duplicated per homepage variant. Dark, to match the
 * dark header.
 */
const FOOTER_LINK = 'transition hover:text-[#62d8ce]'

export default function PublicFooter({ brandingLogoUrl, tenantName, branding, showInventory, showServices, onHomeClick }) {
  return (
    <footer className="border-t py-10" style={{ backgroundColor: DARK_BG, borderColor: 'rgba(255,255,255,0.09)', color: '#aaa3b1' }}>
      <div className="px-[6%]">
        <div className="flex flex-col items-center justify-between gap-6 text-center sm:flex-row sm:items-start sm:text-left">
          <div>
            <div className="flex items-center justify-center gap-3 sm:justify-start">
              {brandingLogoUrl ? (
                <img src={brandingLogoUrl} alt={tenantName} className="h-10 w-12 rounded-[7px] bg-[#f7f7f7] object-contain" />
              ) : null}
              <span className="text-lg font-black" style={{ letterSpacing: '-0.8px', color: DARK_TEXT }}>{tenantName || 'Showroom'}</span>
            </div>
            <p className="mt-3 max-w-xs text-sm">
              {branding?.address || 'Quality service, straightforward pricing — browse what we offer or get in touch.'}
            </p>
            {branding?.phone ? (
              <a href={`tel:${branding.phone}`} className={`mt-1 inline-block text-sm ${FOOTER_LINK}`}>
                {branding.phone}
              </a>
            ) : null}
          </div>
          <div className="flex flex-wrap justify-center gap-x-8 gap-y-2 text-sm sm:justify-end">
            <button type="button" onClick={onHomeClick} className={FOOTER_LINK}>Home</button>
            {showInventory ? (
              <Link to="/portfolio/inventory" className={FOOTER_LINK}>Buy Cars</Link>
            ) : null}
            {showServices ? (
              <Link to="/portfolio/services" className={FOOTER_LINK}>Service</Link>
            ) : null}
            <Link to="/portfolio/contact" className={FOOTER_LINK}>Contact</Link>
          </div>
        </div>
        <div className="mt-8 border-t pt-6 text-center text-xs" style={{ borderColor: 'rgba(255,255,255,0.09)' }}>
          © {new Date().getFullYear()} {tenantName || 'Showroom'}. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
