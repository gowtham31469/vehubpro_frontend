import { Link } from 'react-router-dom'
import { ShieldCheck } from 'lucide-react'
import { DARK_MINT, DARK_MUTED, DARK_TEXT } from './theme'
import { DARK_PANEL_STYLE, GRADIENT_BTN_STYLE, PILL } from './darkUi.jsx'

/** Closing call-to-action banner, shared across all homepage variants. */
export default function CTASection({ heading, subtext, buttonLabel = 'Contact Us', buttonTo = '/portfolio/contact' }) {
  return (
    <section className="px-[5%] py-11 sm:px-[6%] sm:py-16">
      <div
        className="relative mx-auto max-w-[1500px] overflow-hidden rounded-[22px] px-6 py-14 text-center sm:px-8"
        style={{ ...DARK_PANEL_STYLE, boxShadow: '0 0 34px rgba(100, 33, 110, 0.21)' }}
      >
        <ShieldCheck size={140} className="pointer-events-none absolute -right-6 -top-6 opacity-10" style={{ color: DARK_MINT }} />
        <div className="text-xs font-semibold uppercase" style={{ letterSpacing: '4px', color: DARK_MINT }}>
          Get in touch
        </div>
        <h2
          className="my-2.5 font-bold"
          style={{ fontSize: 'clamp(30px, 4vw, 48px)', letterSpacing: '-0.04em', lineHeight: 1.15, color: DARK_TEXT }}
        >
          {heading}
        </h2>
        <p className="mx-auto mt-3 max-w-xl" style={{ color: DARK_MUTED }}>{subtext}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to={buttonTo} className={PILL} style={GRADIENT_BTN_STYLE}>
            {buttonLabel} →
          </Link>
        </div>
      </div>
    </section>
  )
}
