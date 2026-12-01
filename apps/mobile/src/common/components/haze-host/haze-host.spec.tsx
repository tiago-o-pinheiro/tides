import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act, type ReactTestRenderer } from 'react-test-renderer'
import { duration, easing, navHeight } from '@tides/styleguide'
import { HazeProvider } from './haze-provider'
import { useHaze } from './use-haze'
import { useHazeClearance } from './hooks/use-haze-clearance'
import type { HazeApi } from './haze-host.types'

const mocks = vi.hoisted(() => ({
  insets: { top: 59, bottom: 34, left: 0, right: 0 },
  width: 390,
  withTiming: vi.fn((value: unknown, _config?: unknown) => value),
}))

vi.mock('react-native', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: mockPrimitive('View'),
    Text: mockPrimitive('Text'),
    Platform: { OS: 'ios', Version: 18, select: (spec: Record<string, unknown>) => spec.ios },
    StyleSheet: { create: (value: unknown) => value, absoluteFillObject: {}, hairlineWidth: 0.5 },
    useWindowDimensions: () => ({ width: mocks.width, height: 844, scale: 3, fontScale: 1 }),
  }
})

vi.mock('react-native-reanimated', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    default: { View: mockPrimitive('AnimatedView') },
    Easing: { bezier: () => (progress: number) => progress },
    cancelAnimation: () => {},
    runOnJS: (fn: () => void) => fn,
    useAnimatedStyle: (build: () => unknown) => build(),
    useSharedValue: (initial: number) => ({ value: initial }),
    withDelay: (_ms: number, value: unknown) => value,
    withSequence: (...values: unknown[]) => values.at(-1),
    withTiming: mocks.withTiming,
  }
})

vi.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => mocks.insets,
}))

vi.mock('expo-blur', () => ({
  BlurView: (props: Record<string, unknown>) => createElement('BlurView', props),
}))

vi.mock('expo-haptics', () => ({
  impactAsync: () => Promise.resolve(),
  ImpactFeedbackStyle: { Light: 'light' },
}))

vi.mock('../../hooks/use-reduce-motion', () => ({ useReduceMotion: () => false }))

type StyleValue = Record<string, unknown> | readonly StyleValue[] | null | undefined | false

const flatten = (style: StyleValue): Record<string, unknown> => {
  if (!style) return {}
  if (Array.isArray(style)) return Object.assign({}, ...style.map(flatten))
  return style as Record<string, unknown>
}

const ChromeSurface = ({ clearance }: { clearance: number | null }) => {
  useHazeClearance(clearance)
  return null
}

let haze: HazeApi | null = null

const Speaker = () => {
  haze = useHaze()
  return null
}

type Surfaces = Readonly<Record<string, number | null>>

const shellWith = (surfaces: Surfaces) =>
  createElement(
    HazeProvider,
    null,
    ...Object.entries(surfaces).map(([name, clearance]) =>
      createElement(ChromeSurface, { key: name, clearance }),
    ),
    createElement(Speaker, { key: 'speaker' }),
  )

const hazeRootStyle = (renderer: ReactTestRenderer) => {
  const roots = renderer.root.findAll(
    (node) => String(node.type) === 'View' && flatten(node.props.style as StyleValue).zIndex === 100,
  )
  expect(roots).toHaveLength(1)
  return flatten(roots[0]!.props.style as StyleValue)
}

const bandStyle = (renderer: ReactTestRenderer) =>
  flatten(renderer.root.findByType('AnimatedView' as never).props.style as StyleValue)

const mount = (surfaces: Surfaces): ReactTestRenderer => {
  let renderer: ReactTestRenderer | null = null
  act(() => {
    renderer = TestRenderer.create(shellWith(surfaces))
  })
  act(() => {
    haze!.show({ message: 'Guardado.' })
  })
  return renderer!
}

describe('[haze-host] bottom placement', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    haze = null
    mocks.insets = { top: 59, bottom: 34, left: 0, right: 0 }
    mocks.width = 390
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given no surface names its chrome, should rest 12 above the home-indicator inset', () => {
    const renderer = mount({})

    expect(hazeRootStyle(renderer).bottom).toBe(46)
  })

  it('Given the tab row is the lowest chrome, should sit 12 above it', () => {
    const renderer = mount({ tabs: navHeight(34) })

    expect(hazeRootStyle(renderer).bottom).toBeCloseTo(114, 6)
  })

  it('Given the composer opens over the tabs, should sit 12 above the composer chrome, then return above the tabs when it closes', () => {
    const renderer = mount({ tabs: navHeight(34), composer: 84 })
    expect(hazeRootStyle(renderer).bottom).toBe(96)

    act(() => {
      renderer.update(shellWith({ tabs: navHeight(34), composer: null }))
    })
    expect(hazeRootStyle(renderer).bottom).toBeCloseTo(114, 6)
  })

  it('Given the tab row re-measures underneath an open composer, should stay above the composer chrome', () => {
    const renderer = mount({ tabs: navHeight(34), composer: 84 })

    act(() => {
      renderer.update(shellWith({ tabs: navHeight(0), composer: 84 }))
    })

    expect(hazeRootStyle(renderer).bottom).toBe(96)
  })

  it('Given the keyboard lifts the composer chrome while a haze shows, should ride up with it', () => {
    const renderer = mount({ composer: 84 })

    act(() => {
      renderer.update(shellWith({ composer: 336 }))
    })

    expect(hazeRootStyle(renderer).bottom).toBe(348)
  })

  it('Given any placement, should never anchor to the top bar again', () => {
    const renderer = mount({ tabs: navHeight(34) })

    expect(hazeRootStyle(renderer)).not.toHaveProperty('top')
  })

  it('Given the 390 board width, should centre a band at most 303 wide', () => {
    const renderer = mount({})

    expect(Math.floor(bandStyle(renderer).maxWidth as number)).toBe(303)
    expect(hazeRootStyle(renderer).alignItems).toBe('center')
  })
})

describe('[haze-host] motion', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    haze = null
    mocks.withTiming.mockClear()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given a haze arrives, should enter in the slow duration and leave in the background duration, both decelerating', () => {
    mount({})

    expect(mocks.withTiming).toHaveBeenCalledTimes(2)
    expect(mocks.withTiming).toHaveBeenNthCalledWith(1, 1, {
      duration: duration.slow,
      easing: easing.gentle,
    })
    expect(mocks.withTiming.mock.calls[1]![0]).toBe(0)
    expect(mocks.withTiming.mock.calls[1]![1]).toEqual({
      duration: duration.background,
      easing: easing.gentle,
    })
    expect([duration.slow, duration.background]).toEqual([260, 320])
  })

  it('Given the haze curve, should never use the ease-in-out the 2026-07-04 exception allowed', () => {
    mount({})

    for (const [, config] of mocks.withTiming.mock.calls) {
      expect((config as { easing: unknown }).easing).not.toBe(easing.easeInOut)
    }
  })
})
