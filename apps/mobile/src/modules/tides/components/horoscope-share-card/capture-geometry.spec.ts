import { describe, expect, it, vi } from 'vitest'
import { shareCard } from '@tides/styleguide'
import { resolveCaptureHostGeometry } from './capture-geometry'

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
}))

describe('[resolveCaptureHostGeometry]', () => {
  it.each([1, 1.5, 2, 3, 3.5])(
    'Given a device pixel ratio of %s, should size the host so width × ratio reconstructs the exact share-card pixel width',
    (ratio) => {
      const geometry = resolveCaptureHostGeometry(ratio)
      expect(geometry.width * ratio).toBeCloseTo(shareCard.size.width, 6)
    },
  )

  it.each([1, 1.5, 2, 3, 3.5])(
    'Given a device pixel ratio of %s, should size the host so height × ratio reconstructs the exact share-card pixel height',
    (ratio) => {
      const geometry = resolveCaptureHostGeometry(ratio)
      expect(geometry.height * ratio).toBeCloseTo(shareCard.size.height, 6)
    },
  )

  it.each([1, 1.5, 2, 3, 3.5])(
    'Given a device pixel ratio of %s, should produce a scale that is the exact inverse of the ratio',
    (ratio) => {
      const geometry = resolveCaptureHostGeometry(ratio)
      expect(geometry.scale * ratio).toBeCloseTo(1, 10)
    },
  )

  it('Given a non-finite or non-positive pixel ratio, should fall back to a ratio of 1 rather than dividing by zero or producing Infinity', () => {
    expect(resolveCaptureHostGeometry(0)).toEqual({
      width: shareCard.size.width,
      height: shareCard.size.height,
      scale: 1,
    })
    expect(resolveCaptureHostGeometry(Number.NaN)).toEqual({
      width: shareCard.size.width,
      height: shareCard.size.height,
      scale: 1,
    })
    expect(resolveCaptureHostGeometry(-2)).toEqual({
      width: shareCard.size.width,
      height: shareCard.size.height,
      scale: 1,
    })
  })
})
