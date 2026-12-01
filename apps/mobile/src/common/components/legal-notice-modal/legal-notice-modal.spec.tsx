import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { legalNoticeBlocksFor } from './legal-notice-blocks'
import { navHeight, spacing } from '@tides/styleguide'

const ANDROID_NOTICE_BLOCKS = legalNoticeBlocksFor({ astrologyCarried: true, holdsBirthData: false })

const mocks = vi.hoisted(() => ({
  impactAsync: vi.fn(() => Promise.resolve()),
  openDocument: vi.fn(),
  astrologyCarried: { current: true },
  dragArgs: { current: null as { onDismiss: () => void } | null },
  screenReaderOn: { current: false },
  announceForAccessibility: vi.fn(),
}))

vi.mock('@tides/ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@tides/ui')>()),
  Button: (props: Record<string, unknown>) => createElement('Button', props),
}))

vi.mock('@react-native-masked-view/masked-view', () => ({
  default: ({ children }: { children?: unknown }) => children ?? null,
}))

vi.mock('expo-linear-gradient', () => ({
  LinearGradient: (props: Record<string, unknown>) => createElement('LinearGradient', props),
}))

vi.mock('react-native-svg', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props)
  return {
    default: primitive('Svg'),
    Circle: primitive('Circle'),
    Defs: primitive('Defs'),
    Line: primitive('Line'),
    Mask: primitive('Mask'),
    Path: primitive('Path'),
    Polygon: primitive('Polygon'),
    Rect: primitive('Rect'),
  }
})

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
    Platform: { OS: 'android', Version: 33 },
    AccessibilityInfo: {
      isScreenReaderEnabled: () => Promise.resolve(mocks.screenReaderOn.current),
      announceForAccessibility: mocks.announceForAccessibility,
    },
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
    Easing: { bezier: () => (t: number) => t, inOut: (fn: unknown) => fn },
    runOnJS: (fn: (...args: never[]) => unknown) => (...args: never[]) => fn(...args),
    interpolate: () => 0,
    useSharedValue: (initial: unknown) => ({ value: initial }),
    useDerivedValue: (fn: () => unknown) => ({ value: fn() }),
    useAnimatedStyle: (fn: () => unknown) => fn(),
    useAnimatedScrollHandler: () => () => {},
    useAnimatedReaction: () => {},
    useReducedMotion: () => false,
    withTiming: (toValue: unknown) => toValue,
  }
})

vi.mock('react-native-gesture-handler', () => ({
  Gesture: { Native: () => ({}) },
  GestureDetector: (props: { children: unknown }) => props.children,
  GestureHandlerRootView: (props: Record<string, unknown>) =>
    createElement(
      'GestureHandlerRootView',
      props,
      (props as { children?: unknown }).children as never,
    ),
}))

vi.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 40, bottom: 20, left: 0, right: 0 }),
}))

vi.mock('expo-blur', () => ({
  BlurView: (props: Record<string, unknown>) => createElement('BlurView', props),
}))

vi.mock('expo-haptics', () => ({
  impactAsync: mocks.impactAsync,
  ImpactFeedbackStyle: { Light: 'light' },
}))

vi.mock('@tides/ui/hooks/use-platform-feature', () => ({
  usePlatformFeature: () => mocks.astrologyCarried.current,
}))

vi.mock('../../hooks/use-reduce-motion', () => ({ useReduceMotion: () => false }))

vi.mock('../../hooks/use-modal-drag-dismiss', () => ({
  useModalDragDismiss: (args: { onDismiss: () => void }) => {
    mocks.dragArgs.current = args
    return {}
  },
}))

vi.mock('../../../modules/language', () => ({
  useTranslate: () => (id: string) => id,
  useLanguage: () => ({ language: 'en' }),
}))

vi.mock('../../hooks/use-open-document', () => ({
  useOpenDocument: () => ({
    failedToOpen: false,
    openDocument: mocks.openDocument,
  }),
}))

import { LegalNoticeModal } from './legal-notice-modal'

type Handlers = {
  onDismiss: () => void
  onAccept: () => Promise<boolean>
  onNotNow: () => Promise<boolean>
  accepting: boolean
  decisionFailed: boolean
  showsDeclineHaze: boolean
}

const renderNotice = (handlers: Handlers, holdsBirthData = false): TestRenderer.ReactTestRenderer => {
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(LegalNoticeModal, { visible: true, holdsBirthData, ...handlers }),
    )
  })
  return renderer
}

const hostName = (node: TestRenderer.ReactTestInstance): string =>
  typeof node.type === 'string' ? node.type : ''

const pressableWithLabel = (
  renderer: TestRenderer.ReactTestRenderer,
  label: string,
): TestRenderer.ReactTestInstance =>
  renderer.root.find(
    (node) =>
      hostName(node) === 'Pressable' && node.props.accessibilityLabel === label,
  )

const backdropOf = (
  renderer: TestRenderer.ReactTestRenderer,
): TestRenderer.ReactTestInstance =>
  renderer.root.find(
    (node) => hostName(node) === 'Pressable' && node.props.accessible === false,
  )

const press = (node: TestRenderer.ReactTestInstance): void => {
  act(() => {
    node.props.onPress()
  })
}

const blockTextsOf = (
  renderer: TestRenderer.ReactTestRenderer,
): TestRenderer.ReactTestInstance[] =>
  renderer.root.findAll(
    (node) => hostName(node) === 'Text' && node.props.onTextLayout !== undefined,
  )

const makeHandlers = (overrides: Partial<Handlers> = {}): Handlers => ({
  onDismiss: vi.fn(),
  onAccept: vi.fn(async () => true),
  onNotNow: vi.fn(async () => true),
  accepting: false,
  decisionFailed: false,
  showsDeclineHaze: true,
  ...overrides,
})

const commitButtonsOf = (renderer: TestRenderer.ReactTestRenderer) =>
  renderer.root.findAll((node) => hostName(node) === 'Button')

const acceptButtonOf = (renderer: TestRenderer.ReactTestRenderer) =>
  renderer.root.find(
    (node) => hostName(node) === 'Button' && node.props.label === 'legal.notice.accept',
  )

const notNowOf = (renderer: TestRenderer.ReactTestRenderer) =>
  renderer.root.find(
    (node) => hostName(node) === 'Button' && node.props.label === 'legal.notice.decline',
  )

const flatStyle = (style: unknown): Record<string, unknown> =>
  Object.assign({}, ...[style].flat(Infinity).filter(Boolean))

const pressAsync = async (onPress: () => unknown): Promise<void> => {
  await act(async () => {
    await onPress()
  })
}

describe('[LegalNoticeModal] the undecided exits', () => {
  beforeEach(() => {
    mocks.impactAsync.mockClear()
    mocks.openDocument.mockClear()
    mocks.dragArgs.current = null
  })

  it('Given the sheet, should no longer carry a close word', () => {
    const renderer = renderNotice(makeHandlers())

    expect(
      renderer.root.findAll(
        (node) => hostName(node) === 'Pressable' && node.props.accessibilityLabel === 'popup.action.close',
      ),
    ).toHaveLength(0)
  })

  it('Given a press outside the column, should dismiss without recording a decision', () => {
    const handlers = makeHandlers()
    press(backdropOf(renderNotice(handlers)))

    expect(handlers.onDismiss).toHaveBeenCalledTimes(1)
    expect(handlers.onAccept).not.toHaveBeenCalled()
    expect(handlers.onNotNow).not.toHaveBeenCalled()
  })

  it('Given the VoiceOver escape gesture, should dismiss without recording a decision', () => {
    const handlers = makeHandlers()
    const renderer = renderNotice(handlers)
    const root = renderer.root.find((node) => hostName(node) === 'GestureHandlerRootView')

    act(() => {
      root.props.onAccessibilityEscape()
    })

    expect(handlers.onDismiss).toHaveBeenCalledTimes(1)
    expect(handlers.onAccept).not.toHaveBeenCalled()
  })

  it('Given the Android back gesture, should dismiss without recording a decision', () => {
    const handlers = makeHandlers()
    const renderer = renderNotice(handlers)
    const modal = renderer.root.find((node) => hostName(node) === 'Modal')

    act(() => {
      modal.props.onRequestClose()
    })

    expect(handlers.onDismiss).toHaveBeenCalledTimes(1)
    expect(handlers.onAccept).not.toHaveBeenCalled()
    expect(handlers.onNotNow).not.toHaveBeenCalled()
  })

  it('Given a drag past the release distance, should dismiss without recording a decision', () => {
    const handlers = makeHandlers()
    renderNotice(handlers)

    act(() => {
      mocks.dragArgs.current!.onDismiss()
    })

    expect(handlers.onDismiss).toHaveBeenCalledTimes(1)
    expect(handlers.onAccept).not.toHaveBeenCalled()
    expect(handlers.onNotNow).not.toHaveBeenCalled()
  })
})

describe('[LegalNoticeModal] Accept and Not now', () => {
  beforeEach(() => {
    mocks.screenReaderOn.current = false
    mocks.announceForAccessibility.mockClear()
  })

  it('Given the actions, should set Accept and Not now side by side as the active and ghost pair, Accept first', () => {
    const renderer = renderNotice(makeHandlers())
    const pair = commitButtonsOf(renderer)
    const row = renderer.root.find(
      (node) =>
        hostName(node) === 'AnimatedView' &&
        flatStyle(node.props.style).flexDirection === 'row' &&
        node.findAll((child) => hostName(child) === 'Button').length > 0,
    )
    const choices = row.findAll(
      (node) => hostName(node) === 'View' && flatStyle(node.props.style).flex === 1,
    )

    expect(pair.map((node) => [node.props.label, node.props.variant, node.props.size])).toEqual([
      ['legal.notice.accept', undefined, 'compact'],
      ['legal.notice.decline', 'secondary', 'compact'],
    ])
    expect(flatStyle(row.props.style)).toMatchObject({ alignSelf: 'stretch' })
    expect(
      choices.map((choice) => choice.findAll((node) => hostName(node) === 'Button')),
    ).toEqual([[pair[0]], [pair[1]]])
  })

  it('Given the pair, should keep Accept’s spoken label and Not now’s spoken hint', () => {
    const renderer = renderNotice(makeHandlers())

    expect(acceptButtonOf(renderer).props.accessibilityLabel).toBe('legal.notice.accept.a11y')
    expect(notNowOf(renderer).props.accessibilityHint).toBe('legal.notice.decline.a11y')
  })

  it('Given Accept, should record the acceptance and never the decline', async () => {
    const handlers = makeHandlers()
    await pressAsync(acceptButtonOf(renderNotice(handlers)).props.onPress)

    expect(handlers.onAccept).toHaveBeenCalledTimes(1)
    expect(handlers.onNotNow).not.toHaveBeenCalled()
  })

  it('Given Not now, should record the decline and never the acceptance', async () => {
    const handlers = makeHandlers()
    await pressAsync(notNowOf(renderNotice(handlers)).props.onPress)

    expect(handlers.onNotNow).toHaveBeenCalledTimes(1)
    expect(handlers.onAccept).not.toHaveBeenCalled()
  })

  it('Given an accept that lands, should close the sheet', async () => {
    const handlers = makeHandlers()
    await pressAsync(acceptButtonOf(renderNotice(handlers)).props.onPress)

    expect(handlers.onAccept).toHaveBeenCalledTimes(1)
    expect(handlers.onDismiss).toHaveBeenCalledTimes(1)
  })

  it('Given an accept that fails, should keep the sheet open', async () => {
    const handlers = makeHandlers({ onAccept: vi.fn(async () => false) })
    await pressAsync(acceptButtonOf(renderNotice(handlers)).props.onPress)

    expect(handlers.onDismiss).not.toHaveBeenCalled()
  })

  it('Given an accept in flight, should show the pill as loading', () => {
    const renderer = renderNotice(makeHandlers({ accepting: true }))

    expect(acceptButtonOf(renderer).props.loading).toBe(true)
  })

  it('Given a failed decision, should show the existing could-not-save line', () => {
    const renderer = renderNotice(makeHandlers({ decisionFailed: true }))
    const texts = renderer.root
      .findAll((node) => hostName(node) === 'Text')
      .map((node) => node.props.children)

    expect(texts).toContain('entry.error.save')
  })

  it('Given no failure, should not show the could-not-save line', () => {
    const renderer = renderNotice(makeHandlers())
    const texts = renderer.root
      .findAll((node) => hostName(node) === 'Text')
      .map((node) => node.props.children)

    expect(texts).not.toContain('entry.error.save')
  })

  it('Given a Not now on an account that never declined, should run the haze rather than close', async () => {
    const handlers = makeHandlers({ showsDeclineHaze: true })
    const renderer = renderNotice(handlers)

    await pressAsync(notNowOf(renderer).props.onPress)

    expect(handlers.onNotNow).toHaveBeenCalledTimes(1)
    expect(handlers.onDismiss).not.toHaveBeenCalled()
    const texts = renderer.root
      .findAll((node) => hostName(node) === 'Text')
      .map((node) => node.props.children)
    expect(texts).toContain('legal.notice.declined.haze')
  })

  it('Given the decline haze, should rest 12 above the tab row rather than the home indicator', async () => {
    const renderer = renderNotice(makeHandlers({ showsDeclineHaze: true }))

    await pressAsync(notNowOf(renderer).props.onPress)

    let line = renderer.root.findAll(
      (node) => hostName(node) === 'Text' && node.props.children === 'legal.notice.declined.haze',
    )[0]!.parent!
    while (hostName(line) !== 'AnimatedView') line = line.parent!
    const bottom = (line.props.style as { bottom?: number }[]).find((entry) => entry?.bottom !== undefined)!.bottom
    expect(bottom).toBe(navHeight(20) + spacing[3])
  })

  it('Given a Not now on an account that already declined, should close plainly', async () => {
    const handlers = makeHandlers({ showsDeclineHaze: false })
    const renderer = renderNotice(handlers)

    await pressAsync(notNowOf(renderer).props.onPress)

    expect(handlers.onDismiss).toHaveBeenCalledTimes(1)
    const texts = renderer.root
      .findAll((node) => hostName(node) === 'Text')
      .map((node) => node.props.children)
    expect(texts).not.toContain('legal.notice.declined.haze')
  })

  it('Given a Not now that fails, should neither close nor run the haze', async () => {
    const handlers = makeHandlers({ onNotNow: vi.fn(async () => false) })
    const renderer = renderNotice(handlers)

    await pressAsync(notNowOf(renderer).props.onPress)

    expect(handlers.onDismiss).not.toHaveBeenCalled()
    const texts = renderer.root
      .findAll((node) => hostName(node) === 'Text')
      .map((node) => node.props.children)
    expect(texts).not.toContain('legal.notice.declined.haze')
  })
})

describe('[LegalNoticeModal] the exit haze', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    mocks.screenReaderOn.current = false
    mocks.announceForAccessibility.mockClear()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  const openHaze = async (handlers: Handlers) => {
    const renderer = renderNotice(handlers)
    await pressAsync(notNowOf(renderer).props.onPress)
    return renderer
  }

  it('Given the haze is showing, should close after the reading pause', async () => {
    const handlers = makeHandlers()
    await openHaze(handlers)

    await act(async () => {
      vi.advanceTimersByTime(1000)
    })
    expect(handlers.onDismiss).not.toHaveBeenCalled()

    await act(async () => {
      vi.advanceTimersByTime(6000)
    })
    expect(handlers.onDismiss).toHaveBeenCalledTimes(1)
  })

  it('Given the haze is showing, should end at once on a tap anywhere', async () => {
    const handlers = makeHandlers()
    const renderer = await openHaze(handlers)
    const overlays = renderer.root.findAll(
      (node) => hostName(node) === 'Pressable' && node.props.accessible === false,
    )

    press(overlays[overlays.length - 1]!)

    expect(handlers.onDismiss).toHaveBeenCalledTimes(1)
  })

  it('Given the haze is showing, should end at once on Back', async () => {
    const handlers = makeHandlers()
    const renderer = await openHaze(handlers)

    act(() => {
      renderer.root.find((node) => hostName(node) === 'Modal').props.onRequestClose()
    })

    expect(handlers.onDismiss).toHaveBeenCalledTimes(1)
  })

  it('Given the haze is showing, should hide the reading column from assistive tech and touches', async () => {
    const renderer = await openHaze(makeHandlers())
    const column = renderer.root.find(
      (node) => hostName(node) === 'AnimatedView' && node.props.importantForAccessibility === 'no-hide-descendants',
    )

    expect(column.props.pointerEvents).toBe('none')
    expect(column.props.accessibilityElementsHidden).toBe(true)
  })

  it('Given a screen reader, should announce the line and hold it until dismissed', async () => {
    mocks.screenReaderOn.current = true
    const handlers = makeHandlers()
    const renderer = await openHaze(handlers)

    expect(mocks.announceForAccessibility).toHaveBeenCalledWith('legal.notice.declined.haze')

    await act(async () => {
      vi.advanceTimersByTime(60_000)
    })
    expect(handlers.onDismiss).not.toHaveBeenCalled()

    const line = renderer.root.find(
      (node) =>
        hostName(node) === 'Pressable' &&
        node.props.accessibilityLabel === 'legal.notice.declined.haze',
    )
    press(line)
    expect(handlers.onDismiss).toHaveBeenCalledTimes(1)
  })
})

describe('[LegalNoticeModal] the document links', () => {
  beforeEach(() => {
    mocks.impactAsync.mockClear()
    mocks.openDocument.mockClear()
  })

  it('Given a press on the privacy link, should open the document, record nothing, and stay open', () => {
    const handlers = makeHandlers()
    press(pressableWithLabel(renderNotice(handlers), 'auth.terms.privacy-link'))

    expect(handlers.onDismiss).not.toHaveBeenCalled()
    expect(handlers.onAccept).not.toHaveBeenCalled()
    expect(handlers.onNotNow).not.toHaveBeenCalled()
    expect(mocks.openDocument).toHaveBeenCalledWith(
      'https://tidesjournal.app/en/privacy',
    )
  })

  it('Given a press on the terms link, should open the document, record nothing, and stay open', () => {
    const handlers = makeHandlers()
    press(pressableWithLabel(renderNotice(handlers), 'auth.terms.terms-link'))

    expect(handlers.onDismiss).not.toHaveBeenCalled()
    expect(handlers.onAccept).not.toHaveBeenCalled()
    expect(handlers.onNotNow).not.toHaveBeenCalled()
    expect(mocks.openDocument).toHaveBeenCalledWith(
      'https://tidesjournal.app/en/terms',
    )
  })

  it('Given both links, should carry the same open hint the rest of the app uses', () => {
    const renderer = renderNotice(makeHandlers())

    for (const label of ['auth.terms.privacy-link', 'auth.terms.terms-link']) {
      expect(
        pressableWithLabel(renderer, label).props.accessibilityHint,
      ).toBe('you.legal.open-hint')
    }
  })

  it('Given the two document links, should use the shared chrome word action off sage, leaving the sheet’s one sage to Accept', () => {
    const renderer = renderNotice(makeHandlers())
    const links = renderer.root.findAll(
      (node) => typeof node.type === 'function' && node.type.name === 'QuietAction',
    )

    expect(links.map((node) => [node.props.label, node.props.scale, node.props.tone])).toEqual([
      ['auth.terms.privacy-link', 'chrome', 'secondary'],
      ['auth.terms.terms-link', 'chrome', 'secondary'],
    ])
  })
})

describe('[LegalNoticeModal] the reading surface', () => {
  it('Given the notice, should render every clause as its own measured block', () => {
    const renderer = renderNotice(makeHandlers())

    expect(blockTextsOf(renderer).map((node) => node.props.children)).toEqual(
      ANDROID_NOTICE_BLOCKS.map((block) => block.id),
    )
  })

  it('Given any block of the notice, should never truncate it', () => {
    const renderer = renderNotice(makeHandlers())

    for (const block of blockTextsOf(renderer)) {
      expect(block.props.numberOfLines).toBeUndefined()
      expect(block.props.ellipsizeMode).toBeUndefined()
    }
  })

  it('Given the clause text, should carry no font-scale ceiling', () => {
    const renderer = renderNotice(makeHandlers())
    const clauseIds = ANDROID_NOTICE_BLOCKS.filter(
      (block) => block.role === 'clause' || block.role === 'coda',
    ).map((block) => block.id)

    const clauses = blockTextsOf(renderer).filter((node) =>
      clauseIds.includes(node.props.children),
    )

    expect(clauses).toHaveLength(clauseIds.length)
    for (const clause of clauses) {
      expect(clause.props.maxFontSizeMultiplier).toBeUndefined()
    }
  })

  it('Given the two document groups, should expose them as headings in their stored sentence case', () => {
    const renderer = renderNotice(makeHandlers())

    const groupHeadings = renderer.root
      .find((node) => hostName(node) === 'AnimatedScrollView')
      .findAll(
        (node) =>
          hostName(node) === 'Text' && node.props.accessibilityRole === 'header',
      )

    expect(groupHeadings.map((node) => node.props.accessibilityLabel)).toEqual([
      'legal.notice.privacy.label',
      'legal.notice.terms.label',
    ])
  })

  it('Given the notice title, should expose it as the surface heading', () => {
    const renderer = renderNotice(makeHandlers())
    const scroll = renderer.root.find(
      (node) => hostName(node) === 'AnimatedScrollView',
    )

    const title = renderer.root.find(
      (node) =>
        hostName(node) === 'Text' &&
        node.props.accessibilityRole === 'header' &&
        node.props.children === 'legal.notice.title',
    )

    expect(scroll.findAll((node) => node === title)).toHaveLength(0)
  })

  it('Given the notice lives in a native Modal, should mount its own gesture root inside it', () => {
    const renderer = renderNotice(makeHandlers())
    const modal = renderer.root.find((node) => hostName(node) === 'Modal')

    const roots = modal.findAll(
      (node) => hostName(node) === 'GestureHandlerRootView',
    )

    expect(roots).toHaveLength(1)
    expect(
      roots[0]!.findAll((node) => hostName(node) === 'AnimatedScrollView'),
    ).toHaveLength(1)
  })

  it('Given the reading region, should sit outside every press target', () => {
    const renderer = renderNotice(makeHandlers())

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

  it('Given the scroll container, should never rubber-band the text past its falloff band', () => {
    const renderer = renderNotice(makeHandlers())
    const scroll = renderer.root.find(
      (node) => hostName(node) === 'AnimatedScrollView',
    )

    expect(scroll.props.bounces).toBe(false)
    expect(scroll.props.overScrollMode).toBe('never')
    expect(scroll.props.showsVerticalScrollIndicator).toBe(false)
    expect(scroll.props.contentContainerStyle.paddingTop).toBeUndefined()
    expect(scroll.props.contentContainerStyle.paddingBottom).toBeUndefined()
  })
})

const renderedBlockIds = (renderer: TestRenderer.ReactTestRenderer): string[] =>
  blockTextsOf(renderer).map((node) => String(node.props.children))

describe('[LegalNoticeModal] platform wiring', () => {
  beforeEach(() => {
    mocks.astrologyCarried.current = true
  })

  it('Given a platform carrying astrology, should render the full Android list', () => {
    const ids = renderedBlockIds(renderNotice(makeHandlers(), true))

    expect(ids).toEqual(ANDROID_NOTICE_BLOCKS.map((block) => block.id))
  })

  it('Given a platform without astrology, should render the iOS list', () => {
    mocks.astrologyCarried.current = false

    const ids = renderedBlockIds(renderNotice(makeHandlers(), false))

    expect(ids).not.toContain('legal.notice.privacy.astrology-switch')
    expect(ids).toContain('legal.notice.privacy.notifications-ios')
  })

  it('Given a platform without astrology and an account holding birth data, should pass that to the list', () => {
    mocks.astrologyCarried.current = false

    expect(renderedBlockIds(renderNotice(makeHandlers(), true))).toContain(
      'legal.notice.privacy.birth-details-ios',
    )
    expect(renderedBlockIds(renderNotice(makeHandlers(), false))).not.toContain(
      'legal.notice.privacy.birth-details-ios',
    )
  })
})
