import { DARK_GRADIENT, DARK_MINT, DARK_MUTED, DARK_TEXT } from './theme'

// Shared building blocks for the dark homepage sections, matching the look of
// Cheziyan-Cars-Updated.html (hero, header and featured cards).
export const DARK_SECTION_BORDER = 'rgba(255,255,255,0.07)'
export const DARK_CARD_STYLE = {
  background: 'linear-gradient(150deg, #24232b, #17171e)',
  border: '1px solid #43414c',
}
export const DARK_PANEL_STYLE = {
  background: 'linear-gradient(145deg, #24172e, #12282c)',
  border: '1px solid #493950',
}
// Hover: lift slightly, brighten a touch and add a soft mint shadow — visible
// on the dark background without overpowering the button. Use this on every
// public button so hover feels the same on every page.
export const BTN_HOVER =
  'cursor-pointer transition duration-200 hover:-translate-y-0.5 hover:brightness-110 hover:shadow-[0_6px_16px_-8px_rgba(98,216,206,0.35)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:shadow-none disabled:hover:brightness-100'
export const PILL = `inline-flex items-center justify-center gap-2 rounded-[28px] px-[23px] py-3 text-sm font-semibold text-white ${BTN_HOVER}`
export const PILL_SM = `inline-flex items-center justify-center gap-2 rounded-[28px] px-4 py-[9px] text-[13px] font-semibold text-white ${BTN_HOVER}`
export const GRADIENT_BTN_STYLE = { background: DARK_GRADIENT, border: '1px solid rgba(255,255,255,0.15)' }
export const OUTLINE_BTN_STYLE = { backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid #847185' }
export const CARD_HOVER = 'transition duration-200 hover:-translate-y-2 hover:!border-[#62d8ce]'

export function DarkSectionHeading({ eyebrow, title, subtitle }) {
  return (
    <div className="mb-[30px] text-center">
      {eyebrow ? (
        <div className="text-xs font-semibold uppercase" style={{ letterSpacing: '4px', color: DARK_MINT }}>
          {eyebrow}
        </div>
      ) : null}
      <h2
        className="my-2.5 font-bold"
        style={{ fontSize: 'clamp(30px, 4vw, 48px)', letterSpacing: '-0.04em', lineHeight: 1.15, color: DARK_TEXT }}
      >
        {title}
      </h2>
      {subtitle ? <p style={{ color: DARK_MUTED }}>{subtitle}</p> : null}
    </div>
  )
}

// Badges and buttons that sit on top of a car photo. Photos can be bright or
// busy, so these use a near-solid dark background, a light outline and a drop
// shadow, plus a dark fade across the top of the photo behind them.
export const PHOTO_TOP_FADE =
  'pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/75 via-black/30 to-transparent'
export const PHOTO_BADGE_CLS =
  'inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize leading-none text-white shadow-[0_2px_8px_rgba(0,0,0,0.55)] backdrop-blur-md'
export const PHOTO_BADGE_STYLE = { backgroundColor: 'rgba(12,10,18,0.85)', border: '1px solid rgba(255,255,255,0.22)' }
export const BOOKED_BADGE_CLS =
  'inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-1 text-[10px] font-extrabold uppercase leading-none tracking-wide text-[#1a1206] shadow-[0_2px_8px_rgba(0,0,0,0.55)]'
export const NEW_BADGE_CLS =
  'inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase leading-none tracking-wide text-white shadow-[0_2px_8px_rgba(0,0,0,0.55)]'
export const PHOTO_HEART_BTN_CLS =
  'absolute right-2.5 top-2.5 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full shadow-[0_2px_10px_rgba(0,0,0,0.6)] backdrop-blur-md transition duration-200 hover:scale-110'
export const PHOTO_HEART_BTN_STYLE = { backgroundColor: 'rgba(12,10,18,0.85)', border: '1px solid rgba(255,255,255,0.25)' }
export const HEART_SAVED_COLOR = '#ff8fc7'
