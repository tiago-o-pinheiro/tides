import { createElement, type ComponentProps } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { duration } from '@tides/styleguide'

const mocks = vi.hoisted(() => ({
  stage: 1 as 0 | 1 | 2 | 3,
  stageAskedFor: [] as Array<{ id: string; capturedAt?: string | undefined } | null>,
  waitLines: [] as Array<Record<string, unknown>>,
}))

vi.mock('react-native', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: mockPrimitive('View'),
    Text: mockPrimitive('Text'),
    Pressable: mockPrimitive('Pressable'),
    StyleSheet: { create: (style: unknown) => style, absoluteFill: {}, absoluteFillObject: {} },
    Platform: { OS: 'ios', Version: 18 },
    PixelRatio: { getFontScale: () => 1 },
    useWindowDimensions: () => ({ width: 393, height: 873, scale: 3, fontScale: 1 }),
  }
})

vi.mock('react-native-reanimated', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  const keyframe: Record<string, unknown> = {}
  for (const method of ['duration', 'easing', 'delay', 'withInitialValues']) {
    keyframe[method] = () => keyframe
  }
  return {
    default: {
      View: mockPrimitive('AnimatedView'),
      Text: mockPrimitive('AnimatedText'),
      createAnimatedComponent: (component: unknown) => component,
    },
    FadeIn: keyframe,
    FadeOut: keyframe,
    Easing: {
      bezier: () => (t: number) => t,
      inOut: (fn: unknown) => fn,
      out: (fn: unknown) => fn,
      sin: (t: number) => t,
      cubic: (t: number) => t,
      linear: (t: number) => t,
    },
    useAnimatedStyle: () => ({}),
    useDerivedValue: () => ({ value: 0 }),
    useSharedValue: (initial: unknown) => ({ value: initial }),
    withTiming: (value: unknown) => value,
    withSequence: (...values: unknown[]) => values[values.length - 1],
  }
})

vi.mock('react-native-gesture-handler', () => ({ GestureDetector: 'GestureDetector', Gesture: {} }))
vi.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}))
vi.mock('react-native-svg', () => ({
  default: 'Svg',
  Svg: 'Svg',
  Circle: 'Circle',
  Defs: 'Defs',
  Mask: 'Mask',
  Path: 'Path',
  RadialGradient: 'RadialGradient',
  Rect: 'Rect',
  Stop: 'Stop',
  G: 'G',
}))
vi.mock('expo-haptics', () => ({
  impactAsync: () => Promise.resolve(),
  ImpactFeedbackStyle: { Light: 'Light' },
}))

vi.mock('../../../../common/components', async () => {
  const orb = await import('../../../../common/components/mood-orb/mood-orb')
  const dial = await import('../../../../common/components/moon-dial/moon-dial')
  return {
    GLOW_SIZE_MUL: orb.GLOW_SIZE_MUL,
    HEADER_TOP_BUDGET: dial.HEADER_TOP_BUDGET,
    BREATHING_MIN: dial.BREATHING_MIN,
    ORB_MIN: dial.ORB_MIN,
    MoodOrb: (props: Record<string, unknown>) => createElement('MoodOrb', props),
    ArrivalBlock: () => createElement('ArrivalBlock'),
    WaitLine: (props: Record<string, unknown>) => {
      mocks.waitLines.push(props)
      return createElement('WaitLine')
    },
  }
})

vi.mock('../../hooks/use-reading-wait-stage', () => ({
  useReadingWaitStage: (entry: { id: string; capturedAt?: string | undefined } | null) => {
    mocks.stageAskedFor.push(entry)
    return mocks.stage
  },
}))
vi.mock('../support-offer', () => ({ SupportOffer: () => createElement('SupportOffer') }))
vi.mock('../../../language', () => ({}))
vi.mock('../../../../common/hooks/use-reduce-motion', () => ({ useReduceMotion: () => true }))
vi.mock('../../hooks/use-today-held', () => ({
  LONG_PRESS_DELAY_MS: 400,
  useTodayHeld: () => ({ handleLongPress: () => {} }),
}))
vi.mock('../../hooks/use-held-orb-glow', () => ({
  useHeldOrbGlow: () => ({ glowProgress: 0, handlePressIn: () => {}, handlePressOut: () => {} }),
}))
vi.mock('../../hooks/use-held-commit-beat', () => ({
  useHeldCommitBeat: () => ({ commitPulse: 0 }),
}))

const { TodayHeldView } = await import('./today-held-view')

type HeldProps = ComponentProps<typeof TodayHeldView>

const HELD_PROPS: HeldProps = {
  t: ((key: string) => key) as HeldProps['t'],
  moodWord: 'sereno',
  moodColorIdx: 2,
  restingOrbLabel: 'today.dial.prompt.night',
  safetyConcern: false,
  reflectionsEnabled: true,
  insight: null,
  entryId: 'e1',
  bottomReserve: 107.4,
  insetTop: 33,
}

const renderHeld = (props: Partial<HeldProps> = {}): TestRenderer.ReactTestRenderer => {
  let rendered!: TestRenderer.ReactTestRenderer
  act(() => {
    rendered = TestRenderer.create(createElement(TodayHeldView, { ...HELD_PROPS, ...props }))
  })
  act(() => {
    vi.advanceTimersByTime(duration.holdingDelay)
  })
  return rendered
}

describe('[TodayHeldView] while the reading is written', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    mocks.stage = 1
    mocks.stageAskedFor.length = 0
    mocks.waitLines.length = 0
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given a reading on its way, should hand the wait line the stage the clock reached', () => {
    renderHeld()
    expect(mocks.waitLines.at(-1)).toMatchObject({ reflectionsEnabled: true, stage: 1 })
    expect(mocks.stageAskedFor.at(-1)).toEqual({ id: 'e1', capturedAt: undefined })
  })

  it('Given the entry capture time, should hand it to the wait clock as the fallback start', () => {
    renderHeld({ entryCapturedAt: '2026-11-13T21:40:00.000Z' })
    expect(mocks.stageAskedFor.at(-1)).toEqual({ id: 'e1', capturedAt: '2026-11-13T21:40:00.000Z' })
  })

  it('Given a safety concern, should show no wait line and run no wait clock', () => {
    renderHeld({ safetyConcern: true })
    expect(mocks.waitLines).toHaveLength(0)
    expect(mocks.stageAskedFor.every((id) => id === null)).toBe(true)
  })

  it('Given AI reflections off, should run no wait clock', () => {
    renderHeld({ reflectionsEnabled: false })
    expect(mocks.stageAskedFor.every((id) => id === null)).toBe(true)
  })

  it('Given the reading arrived, should run no wait clock', () => {
    renderHeld({ insight: { title: 't', body: 'b' }, insightId: 'i1' })
    expect(mocks.waitLines).toHaveLength(0)
    expect(mocks.stageAskedFor.every((id) => id === null)).toBe(true)
  })
})
