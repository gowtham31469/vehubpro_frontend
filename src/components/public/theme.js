// Fixed portfolio/services theme shared by every public-facing page —
// deliberately NOT the tenant's dynamic brand color (theme.accent/accentSoft
// from useTenantBranding). A fixed light theme + purple/teal palette applies
// regardless of tenant branding, keeping every public page visually consistent.
export const ACCENT = '#4B116B'
export const ACCENT_SOFT = '#F0E4F5'
export const TEAL = '#0F766E'
export const TEAL_SOFT = '#CCFBF1'
export const BTN_SHADOW = '0 10px 25px -8px rgba(75, 17, 107, 0.5)'

// Dark purple/green palette used specifically for the homepage hero and the
// featured-vehicle cards (per the approved dark hero/cards redesign) — kept
// separate from the fixed light ACCENT/TEAL palette above, which still
// governs every other section/page so the rest of the site is untouched.
export const DARK_BG = '#100e15'
export const DARK_PURPLE = '#64216e'
export const DARK_GREEN = '#00636b'
export const DARK_LIGHT = '#d49bdf'
export const DARK_MINT = '#62d8ce'
export const DARK_GRADIENT = `linear-gradient(110deg, ${DARK_PURPLE}, ${DARK_GREEN})`
export const DARK_HERO_BG = `radial-gradient(ellipse at 15% 60%, #35113e, transparent 48%), radial-gradient(ellipse at 85% 60%, #063b40, transparent 46%), ${DARK_BG}`
export const DARK_TEXT = '#faf8fc'
export const DARK_MUTED = '#bfb9c7'
export const DARK_HEADING_GRADIENT = `linear-gradient(90deg, #d591e6, ${DARK_MINT})`
export const DARK_CARD_BG = 'linear-gradient(150deg, #24232b, #17171e)'
export const DARK_CARD_BORDER = '#43414c'
export const DARK_CARD_HOVER_BORDER = DARK_MINT
export const DARK_STAT_BG = '#1c1823'
export const DARK_BTN_SHADOW = '0 10px 25px -8px rgba(100, 33, 110, 0.55)'
