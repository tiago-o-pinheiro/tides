import { describe, expect, it, vi } from 'vitest'
import { sizes } from '@tides/styleguide'
import { popupOrbSize } from '../../lib/popup-orb-size'
import { sheetHardMax } from './sheet-clamp'
import { sheetOrbSize } from './sheet-orb-size'

vi.mock('react-native-reanimated', () => ({
  Easing: {
    bezier: () => (progress: number) => progress,
    out: (fn: unknown) => fn,
    inOut: (fn: unknown) => fn,
    linear: (progress: number) => progress,
    cubic: (progress: number) => progress,
  },
}))

const TALL_VIEWPORT = 852
const SHORT_VIEWPORT = 568
const NOTCH_INSET = 59
const THREE_LINE_IDENTITY = 96
const LARGE_TYPE_IDENTITY = THREE_LINE_IDENTITY * 1.4

describe('[sheetOrbSize]', () => {
  it('Given the sheet ceiling, should size the orb smaller than the whole window would', () => {
    const ceiling = sheetHardMax(TALL_VIEWPORT, NOTCH_INSET)

    expect(sheetOrbSize(ceiling, THREE_LINE_IDENTITY, true)).toBeLessThan(
      popupOrbSize(TALL_VIEWPORT, THREE_LINE_IDENTITY),
    )
  })

  it('Given large type on a short viewport, should shrink no further than the modal floor', () => {
    expect(
      sheetOrbSize(
        sheetHardMax(SHORT_VIEWPORT, NOTCH_INSET),
        LARGE_TYPE_IDENTITY,
        true,
      ),
    ).toBe(sizes.orb.modalMin)
  })

  it('Given a title, should reserve its block and size the orb no larger than without one', () => {
    const ceiling = sheetHardMax(TALL_VIEWPORT, NOTCH_INSET)

    expect(
      sheetOrbSize(ceiling, THREE_LINE_IDENTITY, true),
    ).toBeLessThanOrEqual(sheetOrbSize(ceiling, THREE_LINE_IDENTITY, false))
  })

  it('Given any shipped viewport, should stay inside the modal orb bounds', () => {
    for (const windowHeight of [SHORT_VIEWPORT, TALL_VIEWPORT]) {
      const orb = sheetOrbSize(
        sheetHardMax(windowHeight, NOTCH_INSET),
        THREE_LINE_IDENTITY,
        true,
      )
      expect(orb).toBeGreaterThanOrEqual(sizes.orb.modalMin)
      expect(orb).toBeLessThanOrEqual(sizes.orb.modalMax)
    }
  })
})
