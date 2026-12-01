import { describe, expect, it, vi } from 'vitest'

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))

const { opacity, sizes } = await import('@tides/styleguide')

describe('cell image tokens', () => {
  it('Given the cellImage sizes, should pin every contract value', () => {
    expect(sizes.cellImage).toEqual({
      coverAspect: 2 / 3,
      bannerHeight: 220,
      thumb: 64,
      thumbRadius: 14,
      thumbGap: 14,
      agoCropHeight: 132,
      frameAspect: 16 / 9,
      frameRadius: 16,
      letterBandAspect: 3,
      fadeShare: { dark: 0.5, light: 0.38 },
    })
  })

  it('Given the cover opacity, should draw dimmer in dark and full in light', () => {
    expect(opacity.cellCover).toEqual({ dark: 0.85, light: 1 })
  })
})
