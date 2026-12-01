/**
 * The platform rule asserted here lives in `node_modules`, not in this repo: Fabric
 * Android passes `maxFontSizeMultiplier` when scaling `fontSize`
 * (`TextAttributeProps.java:439`) and not when scaling `lineHeight` (`:381`); iOS caps
 * both (`RCTTextAttributes.mm:139`). These assertions pin it, so an RN upgrade that
 * changes it fails here rather than on a device.
 */
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { describe, expect, it, vi } from 'vitest'
import {
  cappedFontScale,
  cappedLineHeight,
  renderedLineHeight,
  renderedLineHeightScale,
  scalesLineHeightRaw,
  type LineHeightPlatform,
} from '@tides/styleguide'

vi.mock('react-native-reanimated', () => ({
  Easing: {
    bezier: () => (t: number) => t,
    out: (fn: unknown) => fn,
    inOut: (fn: unknown) => fn,
    linear: (t: number) => t,
    cubic: (t: number) => t,
  },
}))

const mocks = vi.hoisted(() => ({ os: 'android' as LineHeightPlatform, fontScale: 1 }))

vi.mock('react-native', () => ({
  Platform: {
    get OS() {
      return mocks.os
    },
  },
  useWindowDimensions: () => ({ width: 393, height: 800, scale: 3, fontScale: mocks.fontScale }),
}))

const { useCappedLineHeight } = await import('./use-capped-line-height')

const CEILING = 1.3
const BASE_LINE_HEIGHT = 24

const renderCappedLineHeight = (
  platform: LineHeightPlatform,
  fontScale: number,
  lineHeight = BASE_LINE_HEIGHT,
): number => {
  mocks.os = platform
  mocks.fontScale = fontScale
  let captured: number | undefined
  const Probe = () => {
    captured = useCappedLineHeight(lineHeight, CEILING)
    return null
  }
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(createElement(Probe))
  })
  act(() => tree.unmount())
  return captured!
}

describe('[renderedLineHeightScale]', () => {
  it('Given Fabric Android past the ceiling, should scale the line box by the raw OS scale', () => {
    expect(renderedLineHeightScale('android', 2, 1.3)).toBe(2)
  })

  it('Given iOS past the ceiling, should scale the line box by the capped scale', () => {
    expect(renderedLineHeightScale('ios', 2, 1.3)).toBe(1.3)
  })

  it('Given a scale under the ceiling, should agree on both platforms', () => {
    expect(renderedLineHeightScale('android', 1.15, 1.3)).toBe(
      renderedLineHeightScale('ios', 1.15, 1.3),
    )
  })

  it('Given only Android ignores the ceiling on a line box, should say so by name', () => {
    expect(scalesLineHeightRaw('android')).toBe(true)
    expect(scalesLineHeightRaw('ios')).toBe(false)
  })
})

describe('[cappedFontScale]', () => {
  it('Given a raw scale past the ceiling, should clamp to the ceiling', () => {
    expect(cappedFontScale(2, 1.3)).toBe(1.3)
    expect(cappedFontScale(1.15, 1.3)).toBe(1.15)
  })
})

describe('[renderedLineHeight]', () => {
  it('Given the compensation is applied, should land both platforms on the capped intent', () => {
    for (const fontScale of [1, 1.15, 1.3, 1.5, 1.6, 1.8, 2]) {
      const intended = BASE_LINE_HEIGHT * cappedFontScale(fontScale, CEILING)
      expect(renderedLineHeight(BASE_LINE_HEIGHT, 'android', fontScale, CEILING)).toBeCloseTo(
        intended,
        10,
      )
      expect(renderedLineHeight(BASE_LINE_HEIGHT, 'ios', fontScale, CEILING)).toBeCloseTo(
        intended,
        10,
      )
    }
  })

  it('Given the compensation were dropped on Android, should have overshot the capped intent', () => {
    const uncompensated =
      cappedLineHeight(BASE_LINE_HEIGHT, 2, CEILING, false) *
      renderedLineHeightScale('android', 2, CEILING)

    expect(uncompensated).toBeGreaterThan(BASE_LINE_HEIGHT * CEILING)
  })
})

describe('[useCappedLineHeight]', () => {
  it('Given Android at or under the ceiling, should pass the style value through untouched', () => {
    expect(renderCappedLineHeight('android', 1)).toBe(BASE_LINE_HEIGHT)
    expect(renderCappedLineHeight('android', 1.3)).toBe(BASE_LINE_HEIGHT)
  })

  it('Given Android past the ceiling, should pre-divide so the raw scale lands on the capped intent', () => {
    expect(renderCappedLineHeight('android', 2) * 2).toBeCloseTo(BASE_LINE_HEIGHT * CEILING, 10)
  })

  it('Given iOS at any scale, should leave the style value untouched', () => {
    for (const fontScale of [1, 1.3, 2]) {
      expect(renderCappedLineHeight('ios', fontScale)).toBe(BASE_LINE_HEIGHT)
    }
  })
})
