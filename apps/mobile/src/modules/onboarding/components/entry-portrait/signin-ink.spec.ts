import { describe, expect, it, vi } from 'vitest'
import { palettes } from '@tides/styleguide'
vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
}))

import { signinInkForBand } from './signin-ink'

describe('[signinInkForBand]', () => {
  it.each(['dia', 'tarde'] as const)(
    'Given the %s sky is bright, should ink brand, promise and sub in the dark warm ink',
    (band) => {
      expect(signinInkForBand(band)).toEqual({
        primary: palettes.light.text.primary,
        secondary: palettes.light.text.primary,
      })
    },
  )

  it('Given the night sky, should ink in the dark theme cream and its 0.74 secondary', () => {
    expect(signinInkForBand('noche')).toEqual({
      primary: palettes.dark.text.primary,
      secondary: palettes.dark.text.secondary,
    })
  })
})
