import { describe, expect, it } from 'vitest'
import { LOCALES } from '@/core/locale'
import { PLAY_BADGE_BY_LOCALE, canvasScaleFor } from './play-badge.assets'

describe('[PLAY_BADGE_BY_LOCALE]', () => {
  it('Given every shipped locale, should carry a badge whose alt matches the artwork language', () => {
    expect(LOCALES.map((locale) => PLAY_BADGE_BY_LOCALE[locale].alt)).toEqual([
      'Get it on Google Play',
      'Disponible en Google Play',
      'Disponível no Google Play',
    ])
  })

  it('Given every shipped locale, should point at its own official asset', () => {
    for (const locale of LOCALES) {
      expect(PLAY_BADGE_BY_LOCALE[locale].source).toBe(`/badges/google-play-${locale}.png`)
    }
  })
})

describe('[canvasScaleFor]', () => {
  it("Given an asset with built-in clear space, should scale so the visible pill hits the requested height", () => {
    const english = PLAY_BADGE_BY_LOCALE.en

    expect(48 * canvasScaleFor(english)).toBeCloseTo(
      (48 * english.canvasHeight) / english.pillHeight,
    )
    expect(canvasScaleFor(english)).toBeGreaterThan(1)
  })
})
