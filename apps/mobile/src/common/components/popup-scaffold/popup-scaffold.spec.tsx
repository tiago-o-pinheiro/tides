import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { spacing } from '@tides/styleguide'
import { PopupScaffold } from './popup-scaffold'
import { stylesFor } from './styles'

const styles = stylesFor('dark')

const mocks = vi.hoisted(() => ({
  impactAsync: vi.fn(() => Promise.resolve()),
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
      create: (styles: unknown) => styles,
      absoluteFill: {},
      absoluteFillObject: {},
    },
    Platform: { OS: 'ios', Version: 18 },
    useWindowDimensions: () => ({
      width: 390,
      height: 844,
      scale: 3,
      fontScale: 1,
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
      bezier: () => (t: number) => t,
      inOut: (fn: unknown) => fn,
      sin: (t: number) => t,
    },
    Extrapolation: { CLAMP: 'clamp' },
    runOnJS: (fn: (...args: never[]) => unknown) => (...args: never[]) => fn(...args),
    interpolate: () => 0,
    useSharedValue: (initial: unknown) => ({ value: initial }),
    useDerivedValue: (fn: () => unknown) => ({ value: fn() }),
    useAnimatedStyle: (fn: () => unknown) => fn(),
    useAnimatedScrollHandler: () => () => {},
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
  useSafeAreaInsets: () => ({ top: 40, bottom: 20, left: 0, right: 0 }),
}))

vi.mock('expo-blur', () => ({
  BlurView: (props: Record<string, unknown>) => createElement('BlurView', props),
}))

vi.mock('expo-linear-gradient', () => ({
  LinearGradient: (props: Record<string, unknown>) =>
    createElement('LinearGradient', props),
}))

vi.mock('expo-haptics', () => ({
  impactAsync: mocks.impactAsync,
  ImpactFeedbackStyle: { Light: 'light' },
}))

vi.mock('../../hooks/use-reduce-motion', () => ({
  useReduceMotion: () => false,
}))

vi.mock('../../../modules/language', () => ({
  useTranslate: () => (id: string) => id,
}))

vi.mock('../mood-orb', () => ({
  MoodOrb: (props: Record<string, unknown>) => createElement('MoodOrb', props),
  GLOW_SIZE_MUL: 2,
}))

vi.mock('./star-field', () => ({
  StarField: () => null,
}))

vi.mock('@tides/ui', () => ({
  QuietAction: (props: Record<string, unknown>) => createElement('QuietAction', props),
}))

const A11Y_LABEL = 'a-tuesday-in-june'
const CLOSE_LABEL = 'close-the-popup'
const TITLE = 'A Monday back at work'
const SHORT_BODY = 'The tide came in slowly, and you noticed.'
const LINE_HEIGHT = 30

const renderPopup = (
  onClose: () => void,
  body = SHORT_BODY,
  title = TITLE,
): TestRenderer.ReactTestRenderer => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(PopupScaffold, {
        visible: true,
        onClose,
        moodIdx: 2,
        identity: createElement('Identity'),
        identityEstimate: 120,
        title,
        body,
        a11yLabel: A11Y_LABEL,
        closeA11yLabel: CLOSE_LABEL,
      }),
    )
  })
  return renderer!
}

const hostName = (node: TestRenderer.ReactTestInstance): string =>
  typeof node.type === 'string' ? node.type : ''

const pressableWithLabel = (
  renderer: TestRenderer.ReactTestRenderer,
  label: string,
): TestRenderer.ReactTestInstance =>
  renderer.root.find(
    (node) => hostName(node) === 'Pressable' && node.props.accessibilityLabel === label,
  )

const closeWordOf = (
  renderer: TestRenderer.ReactTestRenderer,
): TestRenderer.ReactTestInstance =>
  renderer.root.find(
    (node) => hostName(node) === 'QuietAction' && node.props.accessibilityLabel === CLOSE_LABEL,
  )

const backdropOf = (
  renderer: TestRenderer.ReactTestRenderer,
): TestRenderer.ReactTestInstance =>
  renderer.root.find(
    (node) =>
      hostName(node) === 'Pressable' &&
      node.props.accessible === false &&
      node.props.accessibilityLabel === undefined,
  )

const press = (node: TestRenderer.ReactTestInstance): void => {
  act(() => {
    node.props.onPress()
  })
}

const bodyGhostOf = (
  renderer: TestRenderer.ReactTestRenderer,
): TestRenderer.ReactTestInstance =>
  renderer.root.find(
    (node) => hostName(node) === 'Text' && node.props.onTextLayout !== undefined,
  )

const lineNodesOf = (
  renderer: TestRenderer.ReactTestRenderer,
): TestRenderer.ReactTestInstance[] =>
  renderer.root
    .find((node) => hostName(node) === 'AnimatedScrollView')
    .findAll((node) => hostName(node) === 'AnimatedText')

const measure = (
  renderer: TestRenderer.ReactTestRenderer,
  { viewport, lineTexts }: { viewport: number; lineTexts: readonly string[] },
): void => {
  const scroll = renderer.root.find(
    (node) => hostName(node) === 'AnimatedScrollView',
  )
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

describe('[PopupScaffold]', () => {
  beforeEach(() => {
    mocks.impactAsync.mockClear()
  })

  it('Given the VoiceOver escape gesture, should close the popup like the Android back path', () => {
    const onClose = vi.fn()
    const root = renderPopup(onClose).root.find((node) => hostName(node) === 'GestureHandlerRootView')

    expect(root.props.onAccessibilityEscape).toBe(onClose)
  })

  it('Given a press on the backdrop, should close the popup', () => {
    const onClose = vi.fn()
    press(backdropOf(renderPopup(onClose)))

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('Given a press on the orb identity anchor, should close the popup', () => {
    const onClose = vi.fn()
    press(pressableWithLabel(renderPopup(onClose), A11Y_LABEL))

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('Given the close word, should be the chrome QuietAction in tertiary ink carrying the close label', () => {
    const close = closeWordOf(renderPopup(vi.fn()))

    expect(close.props).toMatchObject({
      scale: 'chrome',
      tone: 'tertiary',
      label: 'popup.action.close',
      accessibilityLabel: CLOSE_LABEL,
    })
  })

  it('Given a press on the close word, should close the popup and leave the haptic to the QuietAction', () => {
    const onClose = vi.fn()
    press(closeWordOf(renderPopup(onClose)))

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(mocks.impactAsync).not.toHaveBeenCalled()
  })

  it('Given a press on the orb identity anchor, should close with one light haptic', () => {
    press(pressableWithLabel(renderPopup(vi.fn()), A11Y_LABEL))

    expect(mocks.impactAsync).toHaveBeenCalledTimes(1)
    expect(mocks.impactAsync).toHaveBeenCalledWith('light')
  })

  it('Given the close word, should keep the reserved margins on the wrapper around it', () => {
    const renderer = renderPopup(vi.fn())
    const wrapper = renderer.root.find(
      (node) =>
        hostName(node) === 'View' &&
        Array.isArray(node.props.style) &&
        node.props.style[0] === styles.closePressable,
    )

    expect(wrapper.findAll((node) => node === closeWordOf(renderer))).toHaveLength(1)
    expect(wrapper.props.style[1]).toEqual({
      marginTop: expect.any(Number),
      marginBottom: expect.any(Number),
    })
  })

  it('Given the close word, should sit inside the column that carries the drag gesture', () => {
    const renderer = renderPopup(vi.fn())
    const close = closeWordOf(renderer)

    const column = renderer.root.find(
      (node) => hostName(node) === 'View' && node.props.style === styles.column,
    )

    expect(column.findAll((node) => node === close)).toHaveLength(1)
  })

  it('Given a title, should render it inside the anchor and outside the scrolling body', () => {
    const renderer = renderPopup(vi.fn())
    const anchor = pressableWithLabel(renderer, A11Y_LABEL)

    const titleNodes = renderer.root.findAll(
      (node) => hostName(node) === 'Text' && node.props.accessibilityRole === 'header',
    )

    expect(titleNodes).toHaveLength(1)
    expect(titleNodes[0]!.props.children).toBe(TITLE)
    expect(anchor.findAll((node) => node === titleNodes[0])).toHaveLength(1)
    expect(
      renderer.root
        .find((node) => hostName(node) === 'AnimatedScrollView')
        .findAll((node) => node === titleNodes[0]),
    ).toHaveLength(0)
  })

  it('Given a blank title, should reserve no title block', () => {
    const renderer = renderPopup(vi.fn(), SHORT_BODY, '   ')

    expect(
      renderer.root.findAll(
        (node) => hostName(node) === 'Text' && node.props.accessibilityRole === 'header',
      ),
    ).toHaveLength(0)
  })

  it('Given the reading zone, should bind its first line to the title from the top', () => {
    const renderer = renderPopup(vi.fn())
    const scroll = renderer.root.find(
      (node) => hostName(node) === 'AnimatedScrollView',
    )

    expect(scroll.props.contentContainerStyle).toEqual([
      styles.readingContent,
      { paddingTop: spacing[3] },
    ])
    expect(styles.readingContent.justifyContent).toBe('flex-start')
  })

  it('Given the retired pips, should render no dot glyph anywhere', () => {
    const renderer = renderPopup(vi.fn())

    const dotNodes = renderer.root.findAll(
      (node) =>
        typeof node.props.children === 'string' &&
        node.props.children.includes('‧'),
    )

    expect(dotNodes).toHaveLength(0)
  })

  it('Given the reading zone, should sit outside every press target', () => {
    const renderer = renderPopup(vi.fn())

    const pressHandlersAboveTheProse: unknown[] = []
    let node = renderer.root.find(
      (candidate) => hostName(candidate) === 'AnimatedScrollView',
    ).parent
    while (node !== null) {
      if (node.props.onPress !== undefined) {
        pressHandlersAboveTheProse.push(node.props.onPress)
      }
      node = node.parent
    }

    expect(pressHandlersAboveTheProse).toHaveLength(0)
  })

  it('Given the popup lives in a native Modal, should mount its own gesture root around the content', () => {
    const renderer = renderPopup(vi.fn())

    const modal = renderer.root.find((node) => hostName(node) === 'Modal')
    const rootViews = modal.findAll(
      (node) => hostName(node) === 'GestureHandlerRootView',
    )

    expect(rootViews).toHaveLength(1)
    expect(
      rootViews[0]!.findAll((node) => hostName(node) === 'AnimatedScrollView'),
    ).toHaveLength(1)
    expect(
      rootViews[0]!.findAll((node) => hostName(node) === 'Pressable'),
    ).toHaveLength(2)
    expect(
      rootViews[0]!.findAll((node) => hostName(node) === 'QuietAction'),
    ).toHaveLength(1)
  })

  it('Given prose taller than the reading zone, should render one fading node per measured line', () => {
    const renderer = renderPopup(vi.fn())
    const lineTexts = ['the tide came in ', 'slowly, and you ', 'noticed it happen']

    measure(renderer, { viewport: LINE_HEIGHT * 2, lineTexts })

    const lineNodes = lineNodesOf(renderer)
    expect(lineNodes).toHaveLength(lineTexts.length)
    expect(lineNodes.map((node) => node.props.children)).toEqual([
      'the tide came in',
      'slowly, and you',
      'noticed it happen',
    ])
    expect(lineNodes.every((node) => node.props.accessibilityElementsHidden)).toBe(
      true,
    )
    expect(bodyGhostOf(renderer).props.style).toEqual([styles.body, styles.bodyGhost])
  })

  it('Given prose that fits the reading zone, should keep the single-text path', () => {
    const renderer = renderPopup(vi.fn())

    measure(renderer, {
      viewport: LINE_HEIGHT * 4,
      lineTexts: ['the tide came in ', 'slowly'],
    })

    expect(lineNodesOf(renderer)).toHaveLength(0)
    const bodyGhost = bodyGhostOf(renderer)
    expect(bodyGhost.props.children).toBe(SHORT_BODY)
    expect(bodyGhost.props.style).toBe(styles.body)
  })

  it('Given any reading state, should render no gradient overlay', () => {
    const renderer = renderPopup(vi.fn())

    measure(renderer, {
      viewport: LINE_HEIGHT,
      lineTexts: ['the tide came in ', 'slowly, and you ', 'noticed it happen'],
    })

    expect(
      renderer.root.findAll((node) => hostName(node) === 'LinearGradient'),
    ).toHaveLength(0)
  })
})


const renderWith = (
  extra: Record<string, unknown>,
): TestRenderer.ReactTestRenderer => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(PopupScaffold, {
        visible: true,
        onClose: () => {},
        identity: createElement('Identity'),
        identityEstimate: 120,
        title: TITLE,
        body: SHORT_BODY,
        a11yLabel: A11Y_LABEL,
        closeA11yLabel: CLOSE_LABEL,
        ...extra,
      }),
    )
  })
  return renderer!
}

describe('[PopupScaffold] the emblem', () => {
  it('Given no emblem, should draw the orb, as every popup does today', () => {
    const renderer = renderWith({ moodIdx: 2 })

    expect(renderer.root.findAllByType('MoodOrb' as never)).toHaveLength(1)
  })

  it('Given an emblem, should draw it in the orb s place rather than beside it', () => {
    const renderer = renderWith({ emblem: createElement('Sigil') })

    expect(renderer.root.findAllByType('MoodOrb' as never)).toHaveLength(0)
    expect(renderer.root.findAllByType('Sigil' as never)).toHaveLength(1)
  })

  it('Given an emblem of null, should draw neither — an empty slot is a choice, not a fallback', () => {
    const renderer = renderWith({ emblem: null })

    expect(renderer.root.findAllByType('MoodOrb' as never)).toHaveLength(0)
  })
})

describe('[PopupScaffold] the foot', () => {
  it('Given no foot, should reserve nothing under the body', () => {
    const renderer = renderWith({ moodIdx: 2 })

    expect(renderer.root.findAllByType('Foot' as never)).toHaveLength(0)
  })

  it('Given a foot, should mount it between the body and the close word', () => {
    const renderer = renderWith({ moodIdx: 2, foot: createElement('Foot') })

    expect(renderer.root.findAllByType('Foot' as never)).toHaveLength(1)
  })
})
