/**
 * Today never scrolls (CLAUDE.md golden rule), so its composed height is a budget.
 * This spec computes that height from the same tokens the components render from and
 * compares it to the viewport, so a drift fails here instead of waiting to be measured
 * off a screenshot. See `.claude/design/today-held-place-line.md` §4.10.
 *
 * What the model is, exactly — read before trusting a number:
 * - Pure token arithmetic. It does NOT model Android `includeFontPadding`, which
 *   §4.10.3 measured at roughly 8dp per text node (~40dp across this composition).
 *   Every figure below is therefore optimistic on Android by that much.
 * - `GREETING_LINES = 1`. The greeting is `numberOfLines={2}`; a wrapped greeting adds
 *   a further `greetingMedium.lineHeight × min(scale, 1.3)` to the header.
 * - Safe-area insets are per-device assumptions, not measurements, except the
 *   393 × 873 reference device whose insets were back-derived from a real capture
 *   (§4.10.2). They are named per viewport below.
 * - The normal case: AI card with a title and a clamped body, no SupportOffer.
 *
 * The arithmetic reads tokens, not JSX, so a new element on Today would not move it on
 * its own. The caption-shape test is that link: it renders the held view and fails when
 * the caption stops being the two lines this model prices.
 *
 * BASELINE_OVERFLOW_DP records overflow that already ships. It is a ratchet, not a
 * tolerance: an entry means "this case is known-broken by exactly this much". Fix the
 * underlying cause and the stale-baseline test will fail until the row is tightened or
 * deleted.
 */
import { createElement, type ComponentProps } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { describe, expect, it, vi } from 'vitest'
import {
  renderedLineHeight,
  renderedLineHeightScale,
  SKY_NOTE_FONT_SCALE_CEILING,
  sizes,
  skyNoteReserve,
  spacing,
  todayBottomReserve,
  typography,
  type LineHeightPlatform,
} from '@tides/styleguide'
import {
  ARRIVAL_FONT_SCALE_CEILING,
  arrivalBodyLines,
  arrivalSlotHeight,
} from '../../../../common/components/arrival-block/lib/arrival-slot-height'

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
  const stub = (name: string) => () => createElement(name)
  return {
    GLOW_SIZE_MUL: orb.GLOW_SIZE_MUL,
    HEADER_TOP_BUDGET: dial.HEADER_TOP_BUDGET,
    BREATHING_MIN: dial.BREATHING_MIN,
    ORB_MIN: dial.ORB_MIN,
    MoodOrb: stub('MoodOrb'),
    ArrivalBlock: stub('ArrivalBlock'),
    WaitLine: stub('WaitLine'),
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

const { GLOW_SIZE_MUL } = await import('../../../../common/components/mood-orb/mood-orb')
const { BREATHING_MIN, HEADER_TOP_BUDGET, ORB_MIN } = await import(
  '../../../../common/components/moon-dial/moon-dial'
)
const { TodayHeldView } = await import('./today-held-view')
const heldStyles = (await import('./styles')).stylesFor('dark')

type Viewport = {
  name: string
  platform: LineHeightPlatform
  widthDp: number
  heightDp: number
  insetTop: number
  insetBottom: number
}

/**
 * iOS insets are Apple's published safe areas. Android insets are assumed 24/24
 * (status bar, gesture pill) except the reference device, whose 33/16 were derived
 * from the shipping capture in §4.10.2.
 */
const VIEWPORTS: readonly Viewport[] = [
  { name: 'iphone-14-pro 393x852', platform: 'ios', widthDp: 393, heightDp: 852, insetTop: 59, insetBottom: 34 },
  { name: 'pixel-reference 393x873', platform: 'android', widthDp: 393, heightDp: 873, insetTop: 33, insetBottom: 16 },
  { name: 'android-test 391x800', platform: 'android', widthDp: 391, heightDp: 800, insetTop: 24, insetBottom: 24 },
  { name: 'iphone-13-14 390x844', platform: 'ios', widthDp: 390, heightDp: 844, insetTop: 47, insetBottom: 34 },
  { name: 'iphone-13-mini 375x812', platform: 'ios', widthDp: 375, heightDp: 812, insetTop: 50, insetBottom: 34 },
  { name: 'android-modal 360x800', platform: 'android', widthDp: 360, heightDp: 800, insetTop: 24, insetBottom: 24 },
  { name: 'iphone-se 375x667', platform: 'ios', widthDp: 375, heightDp: 667, insetTop: 20, insetBottom: 0 },
  { name: 'android-legacy 360x640', platform: 'android', widthDp: 360, heightDp: 640, insetTop: 24, insetBottom: 24 },
  { name: 'android-floor 320x570', platform: 'android', widthDp: 320, heightDp: 570, insetTop: 24, insetBottom: 24 },
] as const

const FONT_SCALES = [1, 1.3, 2] as const

/** Mirrors the `maxFontSizeMultiplier` props at each call site. */
const FONT_SCALE_CEILING = {
  eyebrowCaption: sizes.fontScaleCeiling.fixed,
  moodWord: 1.3,
  arrivalTitle: ARRIVAL_FONT_SCALE_CEILING.title,
  arrivalBody: ARRIVAL_FONT_SCALE_CEILING.body,
  button: ARRIVAL_FONT_SCALE_CEILING.button,
} as const

const GREETING_LINES = 1

/**
 * Fabric Android scales a declared `lineHeight` by the raw OS scale and ignores
 * `maxFontSizeMultiplier` (`TextAttributeProps.java:381`); iOS caps both. Modelling the
 * iOS rule for every term made the `android-*` rows optimistic by ~198dp at 2.0.
 */
const scaled = (
  lineHeight: number,
  fontScale: number,
  ceiling: number,
  platform: LineHeightPlatform,
): number => lineHeight * renderedLineHeightScale(platform, fontScale, ceiling)

const skyNoteReserveFor = (viewport: Viewport, fontScale: number): number =>
  skyNoteReserve(
    viewport.widthDp,
    viewport.heightDp,
    Math.min(fontScale, SKY_NOTE_FONT_SCALE_CEILING),
  )

const bottomReserveFor = (viewport: Viewport): number =>
  todayBottomReserve(viewport.insetBottom)

/**
 * `Today.view.tsx` header, term by term — what the screen actually renders. The
 * greeting caps its own line box on Android, so both platforms render the iOS leading.
 */
const renderedHeaderHeight = (viewport: Viewport, fontScale: number): number =>
  viewport.insetTop +
  spacing[2] +
  spacing[5] +
  GREETING_LINES *
    renderedLineHeight(
      typography.display.lineHeight,
      viewport.platform,
      fontScale,
      sizes.fontScaleCeiling.todayGreeting,
    ) +
  skyNoteReserveFor(viewport, fontScale) +
  spacing[2]

/** What the `orbSize` memo believes the header costs. */
const modelledHeaderHeight = (viewport: Viewport, fontScale: number): number =>
  viewport.insetTop + HEADER_TOP_BUDGET + skyNoteReserveFor(viewport, fontScale)

const captionHeight = (fontScale: number, platform: LineHeightPlatform): number =>
  scaled(
    typography.eyebrow.lineHeight,
    fontScale,
    FONT_SCALE_CEILING.eyebrowCaption,
    platform,
  ) +
  spacing[2] +
  scaled(typography.moodWord.lineHeight, fontScale, FONT_SCALE_CEILING.moodWord, platform)

/**
 * The one reserved slot the wait line and the arrival share, so the orb never
 * resizes when the reflection lands. `arrivalSlotHeight` is the function the block
 * and the `orbSize` memo read too — never a fourth copy of the same sum.
 */
const slotHeight = (fontScale: number, platform: LineHeightPlatform): number =>
  arrivalSlotHeight(fontScale, platform)

const MEMO_FIXED_CHROME =
  spacing[4] + spacing[4] + captionHeight(1, 'ios') + spacing[6] + slotHeight(1, 'ios')

const idealOrbSize = (viewport: Viewport, fontScale: number): number => {
  const available =
    viewport.heightDp - modelledHeaderHeight(viewport, fontScale) - bottomReserveFor(viewport)
  return (available - MEMO_FIXED_CHROME - BREATHING_MIN) / (GLOW_SIZE_MUL - 0.5)
}

const orbSize = (viewport: Viewport, fontScale: number): number =>
  Math.min(sizes.orb.default, Math.max(ORB_MIN, idealOrbSize(viewport, fontScale)))

const heldContentHeight = (viewport: Viewport, fontScale: number): number =>
  spacing[4] +
  orbSize(viewport, fontScale) * (GLOW_SIZE_MUL - 0.5) +
  spacing[4] +
  captionHeight(fontScale, viewport.platform) +
  spacing[6] +
  slotHeight(fontScale, viewport.platform)

const overflowDp = (viewport: Viewport, fontScale: number): number =>
  Math.round(
    (renderedHeaderHeight(viewport, fontScale) +
      heldContentHeight(viewport, fontScale) +
      bottomReserveFor(viewport) -
      viewport.heightDp) *
      100,
  ) / 100

const caseKey = (viewport: Viewport, fontScale: number): string =>
  `${viewport.name} @ ${fontScale.toFixed(1)}`

/**
 * Overflow that ships today, in dp past the viewport. Tighten or delete a row when its
 * cause is fixed — a row that no longer overflows fails the stale-baseline test.
 */
const BASELINE_OVERFLOW_DP: Readonly<Record<string, number>> = {
  'iphone-14-pro 393x852 @ 1.0': 28,
  'iphone-14-pro 393x852 @ 1.3': 98.2,
  'iphone-14-pro 393x852 @ 2.0': 103.4,
  'pixel-reference 393x873 @ 1.3': 37.2,
  'pixel-reference 393x873 @ 2.0': 81.8,
  'android-test 391x800 @ 1.0': 35,
  'android-test 391x800 @ 1.3': 105.2,
  'android-test 391x800 @ 2.0': 149.8,
  'iphone-13-14 390x844 @ 1.0': 24,
  'iphone-13-14 390x844 @ 1.3': 94.2,
  'iphone-13-14 390x844 @ 2.0': 99.4,
  'iphone-13-mini 375x812 @ 1.0': 59,
  'iphone-13-mini 375x812 @ 1.3': 129.2,
  'iphone-13-mini 375x812 @ 2.0': 134.4,
  'android-modal 360x800 @ 1.0': 35,
  'android-modal 360x800 @ 1.3': 105.2,
  'android-modal 360x800 @ 2.0': 149.8,
  'iphone-se 375x667 @ 1.0': 160,
  'iphone-se 375x667 @ 1.3': 230.2,
  'iphone-se 375x667 @ 2.0': 235.4,
  'android-legacy 360x640 @ 1.0': 195,
  'android-legacy 360x640 @ 1.3': 265.2,
  'android-legacy 360x640 @ 2.0': 309.8,
  'android-floor 320x570 @ 1.0': 251,
  'android-floor 320x570 @ 1.3': 317,
  'android-floor 320x570 @ 2.0': 361.6,
}

const HELD_VIEW_PROPS: ComponentProps<typeof TodayHeldView> = {
  t: ((key: string) => key) as ComponentProps<typeof TodayHeldView>['t'],
  moodWord: 'sereno',
  moodColorIdx: 2,
  restingOrbLabel: 'today.dial.prompt.evening',
  safetyConcern: false,
  reflectionsEnabled: true,
  insight: { title: 'title', body: 'body' },
  insightId: 'insight',
  bottomReserve: 104,
  insetTop: 33,
}

const isCaption = (node: TestRenderer.ReactTestInstance): boolean =>
  Array.isArray(node.props.style) && node.props.style[0] === heldStyles.caption

const budgetCases = VIEWPORTS.flatMap((viewport) =>
  FONT_SCALES.map((fontScale) => ({
    key: caseKey(viewport, fontScale),
    viewport,
    fontScale,
    overflow: overflowDp(viewport, fontScale),
  })),
)

const pastBaseline = (): readonly string[] =>
  budgetCases
    .filter(({ key, overflow }) => overflow > (BASELINE_OVERFLOW_DP[key] ?? 0))
    .map(
      ({ key, overflow }) =>
        `${key} :: ${overflow.toFixed(2)}dp over the viewport, baseline ${(BASELINE_OVERFLOW_DP[key] ?? 0).toFixed(2)}dp`,
    )

const staleBaseline = (): readonly string[] =>
  budgetCases
    .filter(({ key, overflow }) => key in BASELINE_OVERFLOW_DP && overflow < BASELINE_OVERFLOW_DP[key]!)
    .map(
      ({ key, overflow }) =>
        `${key} :: now ${overflow.toFixed(2)}dp, baseline still says ${BASELINE_OVERFLOW_DP[key]!.toFixed(2)}dp — tighten or delete the row`,
    )

describe('[today height budget]', () => {
  it('Given every viewport and font scale, should never overflow further than the recorded baseline', () => {
    expect(pastBaseline()).toEqual([])
  })

  it('Given a recorded overflow that has improved, should require the baseline to be tightened', () => {
    expect(staleBaseline()).toEqual([])
  })

  it('Given the baseline table, should describe cases the matrix still runs', () => {
    const keys = new Set(budgetCases.map(({ key }) => key))
    expect(Object.keys(BASELINE_OVERFLOW_DP).filter((key) => !keys.has(key))).toEqual([])
  })

  it('Given the orb is the only shock absorber, should record that ORB_MIN binds everywhere so it has no shrink range', () => {
    const withShrinkRange = budgetCases
      .filter(({ viewport, fontScale }) => idealOrbSize(viewport, fontScale) > ORB_MIN)
      .map(({ key, viewport, fontScale }) => `${key} :: ideal ${idealOrbSize(viewport, fontScale).toFixed(1)}dp`)

    expect(withShrinkRange).toEqual([])
  })

  it('Given the place has left Today, should render the two caption lines the budget models and no place line', () => {
    let rendered!: TestRenderer.ReactTestRenderer
    act(() => {
      rendered = TestRenderer.create(createElement(TodayHeldView, HELD_VIEW_PROPS))
    })
    const lines = rendered.root
      .findAll((node) => String(node.type) === 'Text')
      .map((node) => node.props.children as string)
    act(() => rendered.unmount())

    expect(lines).toEqual(['today.held-eyebrow', 'sereno'])
  })

  it('Given the orb yields while the reflection arrives, should recede alone and leave the receipt lit', () => {
    let rendered!: TestRenderer.ReactTestRenderer
    act(() => {
      rendered = TestRenderer.create(createElement(TodayHeldView, HELD_VIEW_PROPS))
    })
    const holdsOrbWithoutCaption = rendered.root.findAll(
      (node) =>
        String(node.type) === 'AnimatedView' &&
        node.findAll((child) => String(child.type) === 'MoodOrb').length === 1 &&
        node.findAll((child) => isCaption(child)).length === 0,
    )
    act(() => rendered.unmount())

    expect(holdsOrbWithoutCaption.length).toBeGreaterThanOrEqual(1)
  })

  it.each([
    ['android', 2, 1],
    ['android', 1.6, 1],
    ['android', 1.5, 2],
    ['android', 1.3, 2],
    ['ios', 2, 2],
    ['ios', 1.3, 2],
  ] as const)('Given %s at %s, should give the arrival body %s line(s)', (platform, fontScale, lines) => {
    expect(arrivalBodyLines(fontScale, platform)).toBe(lines)
  })

  it('Given the glow takes no layout space, should sit the caption one spacing step below the orb', () => {
    let rendered!: TestRenderer.ReactTestRenderer
    act(() => {
      rendered = TestRenderer.create(createElement(TodayHeldView, HELD_VIEW_PROPS))
    })
    const captionStyle = rendered.root.find(
      (node) => String(node.type) === 'View' && isCaption(node),
    ).props.style[1]
    act(() => rendered.unmount())

    expect(captionStyle).toEqual({ marginTop: spacing[4] })
  })

  it('Given the ORB is locked and the moon row has left the header, should keep the shipped budget and over-reserve the header by exactly 40dp at scale 1', () => {
    const drift = VIEWPORTS.map(
      (viewport) =>
        HEADER_TOP_BUDGET -
        (renderedHeaderHeight(viewport, 1) - viewport.insetTop - skyNoteReserveFor(viewport, 1)),
    )

    expect(HEADER_TOP_BUDGET).toBe(120)
    expect([...new Set(drift)]).toEqual([40])
  })
})
