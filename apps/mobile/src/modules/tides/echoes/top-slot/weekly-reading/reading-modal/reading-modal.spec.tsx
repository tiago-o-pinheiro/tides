import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { sizes } from '@tides/styleguide'
import { stylesFor as scaffoldStylesFor } from '../../../../../../common/components/popup-scaffold/styles'
import { stylesFor as sheetStylesFor } from '../../../../../../common/components/popup-scaffold/popup-sheet/styles'
import { ReadingModal } from './reading-modal'
import { stylesFor } from './styles'

const styles = stylesFor('dark')

const scaffoldStyles = scaffoldStylesFor('dark')
const sheetStyles = sheetStylesFor('dark')

const WINDOW_HEIGHT = 852
const LINE_HEIGHT = 30

const mocks = vi.hoisted(() => ({
  insets: { top: 59, bottom: 34, left: 0, right: 0 },
  impactAsync: vi.fn(() => Promise.resolve()),
  fadingLineProps: [] as Record<string, unknown>[],
  carried: true,
  artAvailable: true,
  fontScale: 1,
  height: 852,
}))

vi.mock('react-native', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: mockPrimitive('View'),
    Text: mockPrimitive('Text'),
    Pressable: mockPrimitive('Pressable'),
    Modal: mockPrimitive('Modal'),
    StyleSheet: {
      create: (value: unknown) => value,
      absoluteFill: {},
      absoluteFillObject: {},
      hairlineWidth: 0.5,
    },
    Platform: { OS: 'ios', Version: 18 },
    useWindowDimensions: () => ({
      width: 393,
      height: mocks.height,
      scale: 3,
      fontScale: mocks.fontScale,
    }),
  }
})

vi.mock('react-native-reanimated', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  const entering: Record<string, unknown> = {}
  entering.duration = () => entering
  entering.easing = () => entering
  entering.delay = () => entering
  entering.withInitialValues = () => entering

  return {
    default: {
      View: mockPrimitive('AnimatedView'),
      Text: mockPrimitive('AnimatedText'),
      ScrollView: mockPrimitive('AnimatedScrollView'),
      createAnimatedComponent: (Component: unknown) => Component,
    },
    FadeIn: entering,
    FadeInDown: entering,
    Easing: {
      bezier: () => (progress: number) => progress,
      out: (fn: unknown) => fn,
      inOut: (fn: unknown) => fn,
      linear: (progress: number) => progress,
      cubic: (progress: number) => progress,
      sin: (progress: number) => progress,
    },
    Extrapolation: { CLAMP: 'clamp' },
    runOnJS: (fn: (...args: never[]) => unknown) => (...args: never[]) => fn(...args),
    interpolate: () => 0,
    useSharedValue: (initial: unknown) => ({ value: initial }),
    useDerivedValue: (fn: () => unknown) => ({ value: fn() }),
    useAnimatedStyle: (fn: () => unknown) => fn(),
    useAnimatedScrollHandler: (handler: (event: unknown) => void) => handler,
    useAnimatedReaction: () => {},
    useReducedMotion: () => false,
    withDelay: (_delay: unknown, value: unknown) => value,
    withTiming: (toValue: unknown) => toValue,
  }
})

vi.mock('react-native-gesture-handler', () => {
  const chainable = (): Record<string, unknown> => {
    const gesture: Record<string, unknown> = {}
    gesture.activeOffsetY = () => gesture
    gesture.onBegin = () => gesture
    gesture.onUpdate = () => gesture
    gesture.onEnd = () => gesture
    gesture.simultaneousWithExternalGesture = () => gesture
    return gesture
  }
  return {
    Gesture: {
      Pan: () => chainable(),
      Native: () => ({}),
      Simultaneous: (...gestures: unknown[]) => gestures,
    },
    GestureDetector: (props: { children: unknown }) => props.children,
    GestureHandlerRootView: (props: Record<string, unknown>) =>
      createElement(
        'GestureHandlerRootView',
        props,
        (props as { children?: unknown }).children as never,
      ),
  }
})

vi.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => mocks.insets,
}))

vi.mock('react-native-svg', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    default: mockPrimitive('Svg'),
    Circle: mockPrimitive('Circle'),
    Defs: mockPrimitive('Defs'),
    RadialGradient: mockPrimitive('RadialGradient'),
    Stop: mockPrimitive('Stop'),
  }
})

vi.mock('expo-blur', () => ({
  BlurView: (props: Record<string, unknown>) => createElement('BlurView', props),
}))

vi.mock('expo-haptics', () => ({
  impactAsync: mocks.impactAsync,
  ImpactFeedbackStyle: { Light: 'light' },
}))

vi.mock('../../../../../../common/hooks/use-reduce-motion', () => ({
  useReduceMotion: () => false,
}))

vi.mock('../../../../../language', () => ({
  useTranslate: () => (id: string) => id,
}))

vi.mock('@tides/ui', () => ({
  Glyph: (props: Record<string, unknown>) => createElement('Glyph', props),
  SheetGrabber: () => createElement('SheetGrabber'),
  QuietAction: (props: Record<string, unknown>) => createElement('QuietAction', props),
  PlatformFeature: (props: { name: string; children?: ReactNode }) =>
    props.name === 'astrology' && !mocks.carried ? null : (props.children ?? null),
}))

vi.mock('../../../../../../common/components/popup-scaffold/fading-line', () => ({
  FadingLine: (props: Record<string, unknown>) => {
    mocks.fadingLineProps.push(props)
    return createElement('FadingLine', props)
  },
}))

vi.mock('../../../../../../common/components/weekly-sky-art', () => ({
  WeeklySkyArt: (props: Record<string, unknown>) => createElement('WeeklySkyArt', props),
}))

vi.mock('../../../../../../common/lib/astro-art', async () => {
  const actual = await vi.importActual<typeof import('../../../../../../common/lib/astro-art')>(
    '../../../../../../common/lib/astro-art',
  )
  return {
    ...actual,
    ASTRO_ART: {
      get available() {
        return mocks.artAvailable
      },
      sources: actual.ASTRO_ART.sources,
    },
  }
})

vi.mock('../../../../components/horoscope-share-card', () => ({
  HoroscopeShareTrigger: (props: Record<string, unknown>) =>
    createElement('HoroscopeShareTrigger', props),
  resolveShareLabelMotion: () => ({}),
  useSharePhase: () => ({ phase: 'idle', setPhase: () => {} }),
}))

const EYEBROW = 'the week ahead'
const TITLE = 'A week that widens before it narrows'
const BODY = 'The Sun crosses into the part of your chart that keeps its own counsel.'
const DATE_LINE = '15 — 21 sep'

const renderModal = (
  extra: Record<string, unknown> = {},
): TestRenderer.ReactTestRenderer => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(ReadingModal, {
        visible: true,
        onClose: () => {},
        eyebrow: EYEBROW,
        title: TITLE,
        body: BODY,
        weekRange: '15 — 21 September',
        weekStartIso: '2026-09-15',
        weekEndIso: '2026-09-21',
        constellationSign: 'virgo',
        dateLine: DATE_LINE,
        a11yLabel: 'the week ahead, a week that widens',
        a11yHintOpen: 'open the reading',
        reduceMotion: false,
        ...extra,
      }),
    )
  })
  return renderer!
}

const hostName = (node: TestRenderer.ReactTestInstance): string =>
  typeof node.type === 'string' ? node.type : ''

const sheetOf = (
  renderer: TestRenderer.ReactTestRenderer,
): TestRenderer.ReactTestInstance =>
  renderer.root.find(
    (node) =>
      hostName(node) === 'AnimatedView' &&
      Array.isArray(node.props.style) &&
      node.props.style[0] === sheetStyles.sheet,
  )

const scrollOf = (
  renderer: TestRenderer.ReactTestRenderer,
): TestRenderer.ReactTestInstance =>
  renderer.root.find((node) => hostName(node) === 'AnimatedScrollView')

const bodyGhostOf = (
  renderer: TestRenderer.ReactTestRenderer,
): TestRenderer.ReactTestInstance =>
  renderer.root.find(
    (node) => hostName(node) === 'Text' && node.props.onTextLayout !== undefined,
  )

const triggersOf = (
  renderer: TestRenderer.ReactTestRenderer,
): TestRenderer.ReactTestInstance[] =>
  renderer.root.findAll((node) => hostName(node) === 'HoroscopeShareTrigger')

const shareRowsOf = (
  renderer: TestRenderer.ReactTestRenderer,
): TestRenderer.ReactTestInstance[] =>
  renderer.root.findAll(
    (node) => hostName(node) === 'View' && node.props.style === styles.shareRow,
  )

const measureReading = (
  renderer: TestRenderer.ReactTestRenderer,
  { viewport, lineTexts }: { viewport: number; lineTexts: readonly string[] },
): void => {
  const scroll = scrollOf(renderer)
  const lines = lineTexts.map((text, index) => ({
    text,
    x: 0,
    y: index * LINE_HEIGHT,
    width: 280,
    height: LINE_HEIGHT,
  }))
  act(() => {
    scroll.props.onLayout({ nativeEvent: { layout: { height: viewport, y: 0 } } })
    scroll.props.onContentSizeChange(320, lineTexts.length * LINE_HEIGHT)
    bodyGhostOf(renderer).props.onTextLayout({ nativeEvent: { lines } })
  })
}

describe('[ReadingModal]', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    mocks.impactAsync.mockClear()
    mocks.fadingLineProps.length = 0
    mocks.carried = true
    mocks.artAvailable = true
    mocks.fontScale = 1
    mocks.height = WINDOW_HEIGHT
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given the weekly reading, should read inside the bottom-anchored glass sheet', () => {
    const renderer = renderModal()
    const host = renderer.root.find(
      (node) => hostName(node) === 'View' && node.props.style === sheetStyles.host,
    )

    expect(host.props.style.justifyContent).toBe('flex-end')
    expect(
      renderer.root.findAll((node) => hostName(node) === 'SheetGrabber'),
    ).toHaveLength(1)
    expect(sheetOf(renderer).findAll((node) => node === scrollOf(renderer))).toHaveLength(1)
  })

  it('Given the sheet, should render the close word itself outside the scroll', () => {
    const renderer = renderModal()
    const close = renderer.root.find(
      (node) =>
        hostName(node) === 'QuietAction' &&
        node.props.accessibilityLabel === 'today.reflection-modal.close',
    )

    expect(close.props).toMatchObject({
      scale: 'chrome',
      tone: 'tertiary',
      label: 'popup.action.close',
    })
    expect(scrollOf(renderer).findAll((node) => node === close)).toHaveLength(0)
  })

  it('Given the composition, should keep the sign emblem, the date line, the title and the close word out of the scroll', () => {
    const renderer = renderModal()
    const scroll = scrollOf(renderer)

    const dateLine = renderer.root.find(
      (node) => hostName(node) === 'Text' && node.props.children === DATE_LINE,
    )
    const title = renderer.root.find(
      (node) => hostName(node) === 'Text' && node.props.accessibilityRole === 'header',
    )
    const close = renderer.root.find(
      (node) =>
        hostName(node) === 'QuietAction' &&
        node.props.accessibilityLabel === 'today.reflection-modal.close',
    )

    expect(title.props.children).toBe(TITLE)
    expect(scroll.findAll((node) => hostName(node) === 'Glyph')).toHaveLength(0)
    expect(scroll.findAll((node) => node === dateLine)).toHaveLength(0)
    expect(scroll.findAll((node) => node === title)).toHaveLength(0)
    expect(scroll.findAll((node) => node === close)).toHaveLength(0)
    expect(sheetOf(renderer).findAll((node) => node === close)).toHaveLength(1)
  })

  it('Given the sheet opens, should mount the share with no timer', () => {
    const renderer = renderModal()

    expect(triggersOf(renderer)).toHaveLength(1)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('Given a platform that does not carry astrology, should never mount the horoscope share trigger', () => {
    mocks.carried = false
    const renderer = renderModal()


    expect(triggersOf(renderer)).toHaveLength(0)
  })

  it('Given the share row, should reserve the affordance its touch target', () => {
    const renderer = renderModal()

    expect(shareRowsOf(renderer)).toHaveLength(1)
    expect(styles.shareRow.minHeight).toBe(sizes.touchTarget.min)
  })

  it('Given the share row, should sit in the fixed slot beneath the scroll, never inside it', () => {
    const renderer = renderModal()

    expect(scrollOf(renderer).findAll((node) => hostName(node) === 'HoroscopeShareTrigger')).toHaveLength(0)
    expect(sheetOf(renderer).findAll((node) => hostName(node) === 'HoroscopeShareTrigger')).toHaveLength(1)
    expect(triggersOf(renderer)[0]?.props.firstParagraph).toBe(BODY)
  })

  it('Given the foot, should hold the disclaimer fixed outside the scroll', () => {
    const renderer = renderModal()
    const scroll = scrollOf(renderer)
    const disclaimer = renderer.root.find(
      (node) =>
        hostName(node) === 'Text' && node.props.children === 'notice.horoscope.card.disclaimer',
    )

    expect(scroll.findAll((node) => node === disclaimer)).toHaveLength(0)
    expect(sheetOf(renderer).findAll((node) => node === disclaimer)).toHaveLength(1)
  })

  it('Given a reading shorter than the reading zone, should neither scroll nor fade', () => {
    const renderer = renderModal()
    measureReading(renderer, {
      viewport: LINE_HEIGHT * 4,
      lineTexts: ['the sun crosses into ', 'its own counsel'],
    })

    expect(scrollOf(renderer).props.scrollEnabled).toBe(false)
    expect(mocks.fadingLineProps).toHaveLength(0)
  })

  it('Given the longest reading in the app, should scroll the body alone with the sheet band', () => {
    const renderer = renderModal()
    measureReading(renderer, {
      viewport: LINE_HEIGHT * 2,
      lineTexts: [
        'the sun crosses into ',
        'the part of your chart ',
        'that keeps its own ',
        'counsel',
      ],
    })

    expect(scrollOf(renderer).props.scrollEnabled).toBe(true)
    expect(mocks.fadingLineProps).toHaveLength(4)
    expect(mocks.fadingLineProps.at(-1)!.band).toBe(sizes.readingFade.sheet)
    expect(
      renderer.root.findAll((node) => hostName(node) === 'AnimatedScrollView'),
    ).toHaveLength(1)
  })

  it('Given no constellation for the sign and no art carried, should render an empty emblem slot rather than the orb', () => {
    mocks.artAvailable = false
    const renderer = renderModal({ constellationSign: 'default' })
    const emblemSlot = renderer.root.find(
      (node) =>
        hostName(node) === 'View' && node.props.style === scaffoldStyles.emblem,
    )

    expect(renderer.root.findAll((node) => hostName(node) === 'Glyph')).toHaveLength(0)
    expect(emblemSlot.props.children).toBeNull()
  })

  it('Given the week and the art carried, should frame the weekly sky art in the emblem at the clamped height', () => {
    const renderer = renderModal({ constellationSign: 'pisces' })
    const art = renderer.root.find((node) => hostName(node) === 'WeeklySkyArt')
    const clamped = Math.floor(
      Math.min(sizes.astro.elementFrame, sizes.astro.frameMaxViewport * WINDOW_HEIGHT),
    )

    expect(art.props.weekKey).toBe('2026-09-15')
    expect(art.props.height).toBe(clamped)
    expect(clamped).toBe(221)
    expect(renderer.root.findAll((node) => hostName(node) === 'Glyph')).toHaveLength(0)
  })

  it('Given the element art frame, should sit outside the scroll so only the body scrolls', () => {
    const renderer = renderModal({ constellationSign: 'leo' })

    expect(scrollOf(renderer).findAll((node) => hostName(node) === 'WeeklySkyArt')).toHaveLength(0)
  })

  it.each([
    [852, 1.3, 170],
    [852, 1.6, 138],
    [640, 1, 166],
    [640, 1.3, 128],
  ])('Given a %i high window at font scale %s, should shrink the art frame to %i', (height, fontScale, expected) => {
    mocks.height = height
    mocks.fontScale = fontScale
    const art = renderModal().root.find((node) => hostName(node) === 'WeeklySkyArt')

    expect(art.props.height).toBe(expected)
  })

  it.each([
    [852, 2],
    [640, 1.6],
    [640, 2],
  ])('Given a %i high window at font scale %s, should fall back to the sign ring', (height, fontScale) => {
    mocks.height = height
    mocks.fontScale = fontScale
    const renderer = renderModal()

    expect(renderer.root.findAll((node) => hostName(node) === 'WeeklySkyArt')).toHaveLength(0)
    expect(renderer.root.findAll((node) => hostName(node) === 'Glyph')).toHaveLength(1)
  })

  it('Given the default sign, should still frame the weekly art and no glyph', () => {
    const renderer = renderModal({ constellationSign: 'default' })

    expect(renderer.root.findAll((node) => hostName(node) === 'WeeklySkyArt')).toHaveLength(1)
    expect(renderer.root.findAll((node) => hostName(node) === 'Glyph')).toHaveLength(0)
  })

  it('Given the art is not carried, should keep the shipped sign glyph', () => {
    mocks.artAvailable = false
    const renderer = renderModal()

    expect(renderer.root.findAll((node) => hostName(node) === 'WeeklySkyArt')).toHaveLength(0)
    expect(renderer.root.findAll((node) => hostName(node) === 'Glyph')).toHaveLength(1)
  })

  it('Given the week, should hand the share trigger the same weekly art as the emblem', () => {
    const renderer = renderModal({ constellationSign: 'virgo' })

    expect(triggersOf(renderer)[0]!.props.artKey).toBe('cielo-semana-3')
    expect(renderer.root.find((node) => hostName(node) === 'WeeklySkyArt').props.weekKey).toBe('2026-09-15')
  })

  it.each(['virgo', 'default'])('Given the %s sign, should key the share art by the week alone', (sign) => {
    const renderer = renderModal({ constellationSign: sign as never })

    expect(triggersOf(renderer)[0]!.props.artKey).toBe('cielo-semana-3')
  })
})
