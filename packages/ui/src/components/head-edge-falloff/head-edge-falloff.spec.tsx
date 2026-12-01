import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { sizes } from '@tides/styleguide'
import { alpha } from '@tides/utils'

vi.mock('react-native', () => ({
  Platform: { OS: 'android', select: (choices: Record<string, unknown>) => choices.android },
  StyleSheet: { create: (styles: unknown) => styles },
}))

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))

vi.mock('expo-linear-gradient', () => ({
  LinearGradient: (props: Record<string, unknown>) => createElement('LinearGradient', props),
}))

import { HeadEdgeFalloff } from './head-edge-falloff'

const canvas = '#0f1519'

const renderBand = () => {
  let tree: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(createElement(HeadEdgeFalloff, {
      color: canvas,
      height: sizes.onboardingHeadFalloff,
      solidThrough: sizes.onboardingHeadChrome / sizes.onboardingHeadFalloff,
    }))
  })
  return tree!.root.findByType('LinearGradient' as never).props
}

describe('[HeadEdgeFalloff]', () => {
  it('Given the back glyph sits over the band, should hold full canvas across the whole chrome row', () => {
    const { colors, locations } = renderBand()
    const chromeRowEnds = sizes.onboardingHeadChrome / sizes.onboardingHeadFalloff

    expect(colors[0]).toBe(canvas)
    expect(colors[1]).toBe(canvas)
    expect(locations[1]).toBeCloseTo(chromeRowEnds, 5)
    expect(locations[1]).toBeGreaterThan(0)
  })

  it('Given content dissolves rather than shears, should spend the fade below the chrome row', () => {
    const { colors, locations, style } = renderBand()

    expect(colors[2]).toBe(alpha(canvas, 0))
    expect(locations[2]).toBe(1)
    expect(style[1].height).toBe(sizes.onboardingHeadFalloff)
    expect(sizes.onboardingHeadFalloff).toBeGreaterThan(sizes.onboardingHeadChrome)
  })
})
