import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { describe, expect, it, vi } from 'vitest'

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    View: primitive('View'),
    StyleSheet: { absoluteFill: {}, create: (styles: unknown) => styles },
  }
})

vi.mock('react-native-reanimated', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    default: { View: primitive('AnimatedView') },
    useAnimatedStyle: (worklet: () => unknown) => worklet(),
    useDerivedValue: (worklet: () => number) => ({ value: worklet() }),
    useSharedValue: (value: number) => ({ value }),
    withTiming: (value: number) => value,
    Easing: { bezier: () => (progress: number) => progress },
  }
})

vi.mock('react-native-svg', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    default: primitive('Svg'),
    Defs: primitive('Defs'),
    RadialGradient: primitive('RadialGradient'),
    Rect: primitive('Rect'),
    Stop: primitive('Stop'),
  }
})

vi.mock('./hooks/use-orb-hold-progress', () => ({
  useOrbHoldProgress: () => ({
    reducedMotion: true,
    resolvedGlowProgress: { value: 0 },
    resolvedCommitPulse: { value: 0 },
  }),
}))

vi.mock('./hooks/use-orb-breath', () => ({
  useOrbBreath: () => ({ discStyle: {}, glowStyle: {} }),
}))

import { darkColors, lightColors } from '@tides/styleguide'
import { ThemeProvider } from '@tides/ui/theme'
import { MoodOrb, GLOW_SIZE_MUL } from './mood-orb'

type MoodIdx = 0 | 1 | 2 | 3 | 4 | null

const render = (props: Record<string, unknown>, scheme?: 'light') => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    const orb = createElement(MoodOrb, props)
    renderer = TestRenderer.create(
      scheme ? createElement(ThemeProvider, { scheme, children: orb }) : orb,
    )
  })
  return renderer!
}

const gradientIds = (renderer: TestRenderer.ReactTestRenderer) =>
  renderer.root.findAllByType('RadialGradient' as never).map((gradient) => String(gradient.props.id))

const stopsOf = (renderer: TestRenderer.ReactTestRenderer, suffix: string) => {
  const gradient = renderer.root
    .findAllByType('RadialGradient' as never)
    .find((candidate) => String(candidate.props.id).endsWith(suffix))!
  return gradient.props.children as ReadonlyArray<{
    props: { offset: string; stopOpacity: number; stopColor: string }
  }>
}

describe('[MoodOrb] Android radius guard', () => {
  it('Given a zero-sized first frame, should construct every radial gradient with a positive radius', () => {
    const gradients = render({ size: 0 }).root.findAllByType('RadialGradient' as never)
    expect(gradients).toHaveLength(3)
    for (const gradient of gradients) {
      expect(gradient.props.gradientUnits).toBe('userSpaceOnUse')
      expect(gradient.props.r ?? gradient.props.rx).toBeGreaterThanOrEqual(0.01)
      if (gradient.props.ry !== undefined) {
        expect(gradient.props.ry).toBeGreaterThanOrEqual(0.01)
      }
    }
  })
})

describe('[MoodOrb] Flat layer stack', () => {
  it('Given an awake orb, should render one glow, one disc and one highlight gradient', () => {
    const ids = gradientIds(render({ size: 200 }))
    expect(ids).toHaveLength(3)
    expect(ids.filter((id) => id.endsWith('-glow'))).toHaveLength(1)
    expect(ids.filter((id) => id.endsWith('-disc'))).toHaveLength(1)
    expect(ids.filter((id) => id.endsWith('-hl'))).toHaveLength(1)
  })

  it('Given any mood, should not render halo, mist or wisp layers', () => {
    const ids = gradientIds(render({ size: 200 }))
    expect(ids.some((id) => /halo|mist|wisp/i.test(id))).toBe(false)
  })

  it('Given moodIdx null, should drop the highlight', () => {
    const ids = gradientIds(render({ size: 200, moodIdx: null }))
    expect(ids).toHaveLength(2)
    expect(ids.some((id) => id.endsWith('-hl'))).toBe(false)
  })

  it.each([88, 200, 280])('Given size %i, should size the box by GLOW_SIZE_MUL and the disc at 0.72', (size) => {
    const renderer = render({ size })
    const outer = renderer.root.findAllByType('AnimatedView' as never)[0]!
    const flatten = (style: unknown): Record<string, number> =>
      (Array.isArray(style) ? style : [style]).reduce<Record<string, number>>(
        (merged, part) => ({ ...merged, ...((part as Record<string, number>) ?? {}) }),
        {},
      )
    expect(flatten(outer.props.style).width).toBeCloseTo(size * GLOW_SIZE_MUL)
    const disc = renderer.root.findAllByType('AnimatedView' as never)[2]!
    expect(flatten(disc.props.style).width).toBeCloseTo(size * 0.72)
  })
})

describe('[MoodOrb] Disc fills and shade ramp', () => {
  const moods: ReadonlyArray<Exclude<MoodIdx, null>> = [0, 1, 2, 3, 4]
  const keys = ['tide', 'low', 'neutral', 'good', 'great'] as const

  it.each([
    ['dark', undefined, darkColors],
    ['light', 'light' as const, lightColors],
  ])('Given %s, should fill the five moods with five distinct core colours', (_name, scheme, palette) => {
    const fills = moods.map((moodIdx) => {
      const renderer = render({ size: 200, moodIdx }, scheme)
      return renderer.root
        .findAllByType('Rect' as never)
        .map((rect) => rect.props.fill as string)
        .find((fill) => !fill.startsWith('url('))
    })
    expect(fills).toEqual(keys.map((key) => palette.orb[key].core))
    expect(new Set(fills).size).toBe(5)
  })

  it.each([undefined, 'light' as const])('Given %s theme, should use the single tuned shade ramp', (scheme) => {
    const stops = stopsOf(render({ size: 200 }, scheme), '-disc')
    expect(stops.map((stop) => stop.props.offset)).toEqual(['0%', '35%', '65%', '100%'])
    expect(stops.map((stop) => stop.props.stopOpacity)).toEqual([0, 0.05, 0.22, 0.55])
    expect(new Set(stops.map((stop) => stop.props.stopColor)).size).toBe(1)
  })

  it.each([
    ['dark', undefined],
    ['light', 'light' as const],
  ])('Given %s and a fractional size, should paint the disc canvas past the disc view', (_name, scheme) => {
    const renderer = render({ size: 201 }, scheme)
    const flatten = (style: unknown): Record<string, number> =>
      (Array.isArray(style) ? style : [style]).reduce<Record<string, number>>(
        (merged, part) => ({ ...merged, ...((part as Record<string, number>) ?? {}) }),
        {},
      )
    const discView = renderer.root.findAllByType('AnimatedView' as never)[2]!
    const discWidth = flatten(discView.props.style).width!
    expect(discWidth).not.toBe(Math.ceil(discWidth))
    const svg = discView.findAllByType('Svg' as never)[0]!
    expect(svg.props.width).toBe(Math.ceil(discWidth) + 1)
    expect(svg.props.height).toBe(Math.ceil(discWidth) + 1)
    for (const rect of svg.findAllByType('Rect' as never)) {
      expect(rect.props.width).toBe(Math.ceil(discWidth) + 1)
      expect(rect.props.height).toBe(Math.ceil(discWidth) + 1)
    }
  })

  it('Given the glow, should fall off to nothing at its edge', () => {
    const stops = stopsOf(render({ size: 200 }), '-glow')
    expect(stops.map((stop) => stop.props.stopOpacity)).toEqual([0.55, 0.4, 0.12, 0])
  })

  it('Given Light, should cap the glow centre at 0.40', () => {
    const stops = stopsOf(render({ size: 200 }, 'light'), '-glow')
    expect(stops[0]!.props.stopOpacity).toBe(0.4)
  })

  it('Given the highlight, should peak at 0.26 and fade to nothing', () => {
    const stops = stopsOf(render({ size: 200 }), '-hl')
    expect(stops.map((stop) => stop.props.stopOpacity)).toEqual([0.26, 0])
  })
})
