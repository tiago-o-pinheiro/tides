import { describe, expect, it, vi } from 'vitest'
import { sizes } from '@tides/styleguide'
import { sheetClamp, sheetHardMax } from './sheet-clamp'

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
const NO_INSET = 0

const topClearanceOf = (windowHeight: number, insetTop: number): number =>
  windowHeight - sheetHardMax(windowHeight, insetTop)

describe('[sheetHardMax]', () => {
  it('Given a notched viewport, should leave the inset plus the top clearance above the sheet', () => {
    expect(sheetHardMax(TALL_VIEWPORT, NOTCH_INSET)).toBe(
      TALL_VIEWPORT - (NOTCH_INSET + sizes.sheet.topClearance),
    )
  })

  it('Given a device reporting no inset, should still hold the fraction belt back from the edge', () => {
    expect(sheetHardMax(TALL_VIEWPORT, NO_INSET)).toBe(
      TALL_VIEWPORT * sizes.sheet.hardMaxViewportFraction,
    )
  })

  it('Given any of the shipped viewports and insets, should never reach the top edge', () => {
    for (const windowHeight of [SHORT_VIEWPORT, TALL_VIEWPORT]) {
      for (const insetTop of [NO_INSET, 44, NOTCH_INSET]) {
        expect(topClearanceOf(windowHeight, insetTop)).toBeGreaterThan(0)
        expect(sheetHardMax(windowHeight, insetTop)).toBeLessThanOrEqual(
          windowHeight - insetTop,
        )
      }
    }
  })
})

describe('[sheetClamp]', () => {
  it('Given a viewport, should let the sheet rise to the ceiling and stop nowhere earlier', () => {
    const clamp = sheetClamp({
      windowHeight: TALL_VIEWPORT,
      insetTop: NOTCH_INSET,
    })

    expect(clamp.maxHeight).toBe(sheetHardMax(TALL_VIEWPORT, NOTCH_INSET))
    expect(clamp.minHeight).toBe(
      TALL_VIEWPORT * sizes.sheet.minViewportFraction,
    )
  })

  it('Given any of the shipped viewports and insets, should hold the floor under the ceiling', () => {
    for (const windowHeight of [SHORT_VIEWPORT, TALL_VIEWPORT]) {
      for (const insetTop of [NO_INSET, 44, NOTCH_INSET]) {
        const clamp = sheetClamp({ windowHeight, insetTop })

        expect(clamp.maxHeight).toBe(sheetHardMax(windowHeight, insetTop))
        expect(clamp.minHeight).toBeLessThan(clamp.maxHeight)
      }
    }
  })
})
