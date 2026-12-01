import { createElement, type ComponentProps } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { describe, expect, it, vi } from 'vitest'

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
    WaitLine: () => createElement('WaitLine'),
  }
})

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
const heldStyles = (await import('./styles')).stylesFor('dark')

type HeldProps = ComponentProps<typeof TodayHeldView>

const RESTING_ORB_LABEL = 'today.dial.prompt.night'

const HELD_PROPS: HeldProps = {
  t: ((key: string) => key) as HeldProps['t'],
  moodWord: 'sereno',
  moodColorIdx: 2,
  restingOrbLabel: RESTING_ORB_LABEL,
  onEditEntry: () => {},
  safetyConcern: false,
  reflectionsEnabled: true,
  insight: { title: 'title', body: 'body' },
  insightId: 'insight',
  bottomReserve: 107.4,
  insetTop: 33,
}

const renderHeld = (props: Partial<HeldProps> = {}): TestRenderer.ReactTestInstance => {
  let rendered!: TestRenderer.ReactTestRenderer
  act(() => {
    rendered = TestRenderer.create(createElement(TodayHeldView, { ...HELD_PROPS, ...props }))
  })
  return rendered.root
}

const isHost = (node: TestRenderer.ReactTestInstance): boolean => typeof node.type === 'string'

const TEXT_CONTENT_AND_SPEECH = new Set([
  'children',
  'accessible',
  'accessibilityLabel',
  'accessibilityElementsHidden',
  'importantForAccessibility',
])

const layoutOf = (root: TestRenderer.ReactTestInstance) =>
  root.findAll(isHost).map((node) => ({
    type: node.type,
    props: Object.fromEntries(
      Object.entries(node.props).filter(
        ([name, value]) => !TEXT_CONTENT_AND_SPEECH.has(name) && typeof value !== 'function',
      ),
    ),
  }))

const captionOf = (root: TestRenderer.ReactTestInstance): TestRenderer.ReactTestInstance =>
  root.find(
    (node) =>
      String(node.type) === 'View' &&
      Array.isArray(node.props.style) &&
      node.props.style[0] === heldStyles.caption,
  )

const linesOf = (node: TestRenderer.ReactTestInstance): unknown[] =>
  node.findAll((child) => String(child.type) === 'Text').map((child) => child.props.children)

const orbButtonOf = (root: TestRenderer.ReactTestInstance): TestRenderer.ReactTestInstance =>
  root.find((node) => String(node.type) === 'Pressable')

const orbOf = (root: TestRenderer.ReactTestInstance): Record<string, unknown> =>
  root.find((node) => String(node.type) === 'MoodOrb').props

describe('[TodayHeldView] a day kept with no mood', () => {
  it('Given no mood word, should lay out every view exactly as a day with a mood, so the orb and the reading sit where they always do', () => {
    expect(layoutOf(renderHeld({ moodWord: '' }))).toEqual(layoutOf(renderHeld()))
  })

  it('Given no mood word, should keep the caption slot with its two lines, each one line high, and no words in them', () => {
    const lines = linesOf(captionOf(renderHeld({ moodWord: '' })))

    expect(lines).toHaveLength(2)
    for (const line of lines) {
      expect(typeof line).toBe('string')
      expect((line as string).trim()).toBe('')
      expect(line).not.toBe('')
      expect(line as string).not.toContain('\n')
    }
  })

  it('Given no mood word, should hide the empty slot from screen readers', () => {
    expect(captionOf(renderHeld({ moodWord: '' })).props).toMatchObject({
      accessible: false,
      accessibilityElementsHidden: true,
      importantForAccessibility: 'no-hide-descendants',
    })
  })

  it("Given no mood word, should give the orb the label it has on a day with no check-in", () => {
    expect(orbButtonOf(renderHeld({ moodWord: '' })).props.accessibilityLabel).toBe(RESTING_ORB_LABEL)
  })

  it('Given no mood word, should leave the orb as it is: same size, same colour, same behaviour', () => {
    const moodful = renderHeld()
    const moodLess = renderHeld({ moodWord: '' })

    expect(orbOf(moodLess)).toEqual(orbOf(moodful))
    expect(orbButtonOf(moodLess).props.accessibilityHint).toBe(orbButtonOf(moodful).props.accessibilityHint)
    expect(orbButtonOf(moodLess).props.disabled).toBe(false)
  })

  it('Given a mood word, should still show the caption, read it, and read it on the orb', () => {
    const root = renderHeld()

    expect(linesOf(captionOf(root))).toEqual(['today.held-eyebrow', 'sereno'])
    expect(captionOf(root).props.accessibilityElementsHidden).toBeUndefined()
    expect(orbButtonOf(root).props.accessibilityLabel).toBe('today.held-eyebrow, sereno')
  })
})
