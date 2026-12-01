import { alpha } from '@tides/utils'
import { darkColors, elevationBy, lightColors, spacing } from './tokens'

type SitePalette = typeof darkColors | typeof lightColors

export const createWebColorTokens = (palette: SitePalette) => {
  const light = palette === lightColors
  const ink = palette.text.primary
  const elevation = elevationBy[light ? 'light' : 'dark']

  return {
    webInk: {
      reading: alpha(ink, 0.86),
      bullet: alpha(ink, light ? 0.66 : 0.42),
      rule: alpha(ink, light ? 0.56 : 0.34),
      hairlineWordmark: alpha(ink, light ? 0.56 : 0.32),
    },
    webBand: {
      sticky: alpha(palette.background.base, light ? 0.82 : 0.78),
      stickySolid: alpha(palette.background.base, 0.94),
    },
    webGlow: {
      evening: palette.atmosphere.evening.a,
      eveningClear: alpha(palette.atmosphere.evening.a, 0),
    },
    webShadow: {
      shotAmbient: light
        ? '0 40px 120px -40px rgba(51,44,36,0.25)'
        : '0 40px 120px -40px rgba(0,0,0,0.85)',
      card: elevation.card.boxShadow ?? 'none',
      raised: elevation.raised.boxShadow ?? 'none',
    },
  }
}

const darkWebTokens = createWebColorTokens(darkColors)
export const webInk = darkWebTokens.webInk
export const webShadow = darkWebTokens.webShadow

export const webSpacing = {
  ...spacing,
  16: 80,
  18: 96,
  20: 128,
} as const
