import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { blur, colors, sizes, spacing, typography } from '@tides/styleguide'
import { POPUP_READING_MIN } from '../lib/popup-orb-size'
import { sheetClamp, sheetHardMax } from './lib/sheet-clamp'
import { sheetOrbSize, SHEET_TITLE_BIND } from './lib/sheet-orb-size'
import { PopupSheet } from './popup-sheet'
import { stylesFor } from './styles'
import { stylesFor as scaffoldStylesFor } from '../styles'

const styles = stylesFor('dark')
const scaffoldStyles = scaffoldStylesFor('dark')

const WINDOW_HEIGHT = 852

const mocks = vi.hoisted(() => ({
  insets: { top: 40, bottom: 20, left: 0, right: 0 },
  impactAsync: vi.fn(() => Promise.resolve()),
  platform: { OS: 'ios' as 'ios' | 'android', Version: 18 as number | string },
  panHandlers: { onEnd: undefined as ((event: unknown) => void) | undefined },
  fadingLineProps: [] as Record<string, unknown>[],
  fontScale: 1,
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
    Platform: mocks.platform,
    useWindowDimensions: () => ({
      width: 393,
      height: WINDOW_HEIGHT,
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
      inOut: (fn: unknown) => fn,
      sin: (progress: number) => progress,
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
    gesture.onBegin = (fn: () => void) => {
      fn()
      return gesture
    }
    gesture.onUpdate = () => gesture
    gesture.onEnd = (fn: (event: unknown) => void) => {
      mocks.panHandlers.onEnd = fn
      return gesture
    }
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

vi.mock('expo-blur', () => ({
  BlurView: (props: Record<string, unknown>) => createElement('BlurView', props),
}))

vi.mock('expo-haptics', () => ({
  impactAsync: mocks.impactAsync,
  ImpactFeedbackStyle: { Light: 'light' },
}))

vi.mock('../../../hooks/use-reduce-motion', () => ({
  useReduceMotion: () => false,
}))

vi.mock('../../../../modules/language', () => ({
  useTranslate: () => (id: string) => id,
}))

vi.mock('../../mood-orb', () => ({
  MoodOrb: (props: Record<string, unknown>) => createElement('MoodOrb', props),
  GLOW_SIZE_MUL: 2,
}))

vi.mock('@tides/ui', () => ({
  SheetGrabber: () => createElement('SheetGrabber'),
  QuietAction: (props: Record<string, unknown>) => createElement('QuietAction', props),
}))

vi.mock('../fading-line', () => ({
  FadingLine: (props: Record<string, unknown>) => {
    mocks.fadingLineProps.push(props)
    return createElement('FadingLine', props)
  },
}))

const A11Y_LABEL = 'venus-in-scorpio'
const CLOSE_LABEL = 'close-the-reading'
const TITLE = 'What you want, you want slowly'
const BODY = 'Venus moves through the long attention of Scorpio.'
const LINE_HEIGHT = 30

const renderSheet = (
  extra: Record<string, unknown> = {},
): TestRenderer.ReactTestRenderer => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(PopupSheet, {
        visible: true,
        onClose: () => {},
        emblem: createElement('Sigil'),
        identity: createElement('Identity'),
        title: TITLE,
        body: BODY,
        a11yLabel: A11Y_LABEL,
        closeA11yLabel: CLOSE_LABEL,
        ...extra,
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

const sheetOf = (
  renderer: TestRenderer.ReactTestRenderer,
): TestRenderer.ReactTestInstance =>
  renderer.root.find(
    (node) =>
      hostName(node) === 'AnimatedView' &&
      Array.isArray(node.props.style) &&
      node.props.style[0] === styles.sheet,
  )

const clampOf = (
  renderer: TestRenderer.ReactTestRenderer,
): { minHeight: number; maxHeight: number } =>
  sheetOf(renderer).props.style[1] as { minHeight: number; maxHeight: number }

const readingOf = (
  renderer: TestRenderer.ReactTestRenderer,
): TestRenderer.ReactTestInstance =>
  renderer.root.find(
    (node) =>
      hostName(node) === 'View' &&
      node.props.style === scaffoldStyles.readingShrink,
  )

const columnOf = (
  renderer: TestRenderer.ReactTestRenderer,
): TestRenderer.ReactTestInstance =>
  renderer.root.find(
    (node) => hostName(node) === 'View' && node.props.style === styles.column,
  )

const limbOrderIn = (
  parent: TestRenderer.ReactTestInstance,
  node: TestRenderer.ReactTestInstance,
): number => parent.findAll(() => true).indexOf(node)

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

const measureReading = (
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

describe('[PopupSheet]', () => {
  beforeEach(() => {
    mocks.impactAsync.mockClear()
    mocks.fadingLineProps.length = 0
    mocks.fontScale = 1
    mocks.platform.OS = 'ios'
    mocks.platform.Version = 18
  })

  it('Given the VoiceOver escape gesture, should close the sheet like the Android back path', () => {
    const onClose = vi.fn()
    const root = renderSheet({ onClose }).root.find((node) => hostName(node) === 'GestureHandlerRootView')

    expect(root.props.onAccessibilityEscape).toBe(onClose)
  })

  it('Given a press on the backdrop, should close the sheet', () => {
    const onClose = vi.fn()
    press(backdropOf(renderSheet({ onClose })))

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(mocks.impactAsync).toHaveBeenCalledWith('light')
  })

  it('Given the close word, should be the chrome QuietAction in tertiary ink and close the sheet', () => {
    const onClose = vi.fn()
    const close = closeWordOf(renderSheet({ onClose }))

    expect(close.props).toMatchObject({
      scale: 'chrome',
      tone: 'tertiary',
      label: 'popup.action.close',
    })

    press(close)
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(mocks.impactAsync).not.toHaveBeenCalled()
  })

  it('Given the sheet chrome, should keep the title and the close word outside the scrolling body', () => {
    const renderer = renderSheet({ foot: createElement('ShareRow') })
    const scroll = renderer.root.find(
      (node) => hostName(node) === 'AnimatedScrollView',
    )

    const title = renderer.root.find(
      (node) => hostName(node) === 'Text' && node.props.accessibilityRole === 'header',
    )
    const close = closeWordOf(renderer)

    expect(title.props.children).toBe(TITLE)
    expect(scroll.findAll((node) => node === title)).toHaveLength(0)
    expect(scroll.findAll((node) => node === close)).toHaveLength(0)
    expect(readingOf(renderer).findAll((node) => node === close)).toHaveLength(0)
    expect(sheetOf(renderer).findAll((node) => node === close)).toHaveLength(1)

    const column = columnOf(renderer)
    const shareRow = renderer.root.find(
      (node) => hostName(node) === 'ShareRow',
    )
    expect(limbOrderIn(column, close)).toBeGreaterThan(
      limbOrderIn(column, scroll),
    )
    expect(limbOrderIn(column, close)).toBeGreaterThan(
      limbOrderIn(column, shareRow),
    )
  })

  it('Given the reading zone, should floor the prose rather than the box that holds it', () => {
    const renderer = renderSheet()
    const scroll = renderer.root.find(
      (node) => hostName(node) === 'AnimatedScrollView',
    )

    expect(readingOf(renderer).props.style).toBe(scaffoldStyles.readingShrink)
    expect(scaffoldStyles.readingShrink).not.toHaveProperty('flex')
    expect(scaffoldStyles.readingShrink).not.toHaveProperty('minHeight')
    expect(scaffoldStyles.readingShrink.flexShrink).toBe(1)
    expect(scaffoldStyles.readingShrink.flexBasis).toBe('auto')
    expect(scroll.props.contentContainerStyle).toEqual([
      scaffoldStyles.readingContent,
      { paddingTop: SHEET_TITLE_BIND, minHeight: POPUP_READING_MIN },
    ])
  })

  it('Given the sheet, should carry a floor and the ceiling and nothing between them', () => {
    const clamp = clampOf(renderSheet())
    const ceiling = sheetHardMax(WINDOW_HEIGHT, mocks.insets.top)

    expect(clamp).toEqual(
      sheetClamp({ windowHeight: WINDOW_HEIGHT, insetTop: mocks.insets.top }),
    )
    expect(clamp.maxHeight).toBe(ceiling)
    expect(clamp.minHeight).toBe(WINDOW_HEIGHT * sizes.sheet.minViewportFraction)
    expect(WINDOW_HEIGHT - ceiling).toBeGreaterThanOrEqual(
      mocks.insets.top + sizes.sheet.topClearance,
    )
  })

  it('Given prose taller than the reading zone, should fade its lines with the sheet band', () => {
    const renderer = renderSheet()
    measureReading(renderer, {
      viewport: LINE_HEIGHT * 2,
      lineTexts: ['venus moves through ', 'the long attention ', 'of scorpio'],
    })

    expect(mocks.fadingLineProps).not.toHaveLength(0)
    expect(mocks.fadingLineProps.at(-1)!.band).toBe(sizes.readingFade.sheet)
  })

  it('Given a drag released past the sheet threshold, should dismiss', () => {
    const onClose = vi.fn()
    renderSheet({ onClose })

    act(() => {
      mocks.panHandlers.onEnd?.({
        translationY: spacing[10] + 1,
        velocityY: 0,
      })
    })

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('Given a drag released under the sheet threshold, should stay open', () => {
    const onClose = vi.fn()
    renderSheet({ onClose })

    act(() => {
      mocks.panHandlers.onEnd?.({
        translationY: spacing[10] - 1,
        velocityY: 0,
      })
    })

    expect(onClose).not.toHaveBeenCalled()
  })

  it('Given iOS, should blur the sheet more softly than the veil it sits on', () => {
    const renderer = renderSheet()
    const intensities = renderer.root
      .findAll((node) => hostName(node) === 'BlurView')
      .map((node) => node.props.intensity)

    expect(intensities).toEqual([blur.modal.ios, blur.sheet.ios])
  })

  it('Given Android below the blur floor, should mount no BlurView at all', async () => {
    mocks.platform.OS = 'android'
    mocks.platform.Version = 30
    vi.resetModules()
    const { PopupSheet: AndroidSheet } = await import('./popup-sheet')

    let renderer: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(
        createElement(AndroidSheet, {
          visible: true,
          onClose: () => {},
          emblem: createElement('Sigil'),
          identity: createElement('Identity'),
          title: TITLE,
          body: BODY,
          a11yLabel: A11Y_LABEL,
          closeA11yLabel: CLOSE_LABEL,
        }),
      )
    })

    expect(
      renderer!.root.findAll((node) => hostName(node) === 'BlurView'),
    ).toHaveLength(0)
  })

  it('Given the sheet, should announce the drag with a grabber above the crown, hidden from AT', () => {
    const renderer = renderSheet()
    const grabbers = columnOf(renderer).findAll(
      (node) => hostName(node) === 'SheetGrabber',
    )
    const scroll = renderer.root.find(
      (node) => hostName(node) === 'AnimatedScrollView',
    )

    expect(grabbers).toHaveLength(1)
    expect(scroll.findAll((node) => hostName(node) === 'SheetGrabber')).toHaveLength(0)
  })

  it('Given no emblem, should crown the sheet with the mood orb sized against the ceiling', () => {
    const renderer = renderSheet({ emblem: undefined, moodIdx: 4, orbLit: true })
    const orb = renderer.root.find((node) => hostName(node) === 'MoodOrb')

    expect(orb.props.moodIdx).toBe(4)
    expect(orb.props.size).toBe(
      sheetOrbSize(sheetHardMax(WINDOW_HEIGHT, mocks.insets.top), 0, true),
    )
  })

  it('Given an orb crown, should pull the identity up to the orb rather than its glow box', () => {
    const renderer = renderSheet({ emblem: undefined })
    const orbSize = renderer.root.find((node) => hostName(node) === 'MoodOrb').props
      .size as number
    const identityGap = renderer.root.find(
      (node) =>
        hostName(node) === 'AnimatedView' &&
        Array.isArray(node.props.style) &&
        node.props.style[0] === scaffoldStyles.identity,
    ).props.style[1] as { marginTop: number }

    expect(identityGap.marginTop).toBe(-orbSize / 2 + spacing[3])
  })

  it('Given prose that fits under the ceiling, should stand at its content height and neither scroll nor fade', () => {
    const renderer = renderSheet()
    measureReading(renderer, {
      viewport: LINE_HEIGHT * 4,
      lineTexts: ['venus moves through ', 'the long attention'],
    })
    const scroll = renderer.root.find(
      (node) => hostName(node) === 'AnimatedScrollView',
    )

    expect(styles.sheet).not.toHaveProperty('height')
    expect(styles.sheet).not.toHaveProperty('flexGrow')
    expect(clampOf(renderer).maxHeight).toBe(
      sheetHardMax(WINDOW_HEIGHT, mocks.insets.top),
    )
    expect(scroll.props.scrollEnabled).toBe(false)
    expect(mocks.fadingLineProps).toHaveLength(0)
  })

  it('Given prose past the ceiling, should hold at the ceiling and scroll the body alone', () => {
    const renderer = renderSheet()
    measureReading(renderer, {
      viewport: LINE_HEIGHT * 2,
      lineTexts: ['venus moves through ', 'the long attention ', 'of scorpio'],
    })
    const scroll = renderer.root.find(
      (node) => hostName(node) === 'AnimatedScrollView',
    )

    expect(clampOf(renderer).maxHeight).toBe(
      sheetHardMax(WINDOW_HEIGHT, mocks.insets.top),
    )
    expect(scroll.props.scrollEnabled).toBe(true)
    expect(scroll.props.bounces).toBe(false)
    expect(scroll.props.overScrollMode).toBe('never')
    expect(mocks.fadingLineProps).not.toHaveLength(0)
    expect(
      renderer.root.findAll((node) => hostName(node) === 'AnimatedScrollView'),
    ).toHaveLength(1)
  })

  it('Given the backdrop, should carry no star field', () => {
    const renderer = renderSheet()

    expect(
      renderer.root.findAll((node) => hostName(node) === 'StarField'),
    ).toHaveLength(0)
  })

  describe('bodyRegister', () => {
    const flatten = (style: unknown): Record<string, unknown> => {
      if (Array.isArray(style)) {
        return style.reduce<Record<string, unknown>>(
          (merged, entry) => ({ ...merged, ...flatten(entry) }),
          {},
        )
      }
      return style !== null && typeof style === 'object' ? (style as Record<string, unknown>) : {}
    }

    const scrollingEssay = (): TestRenderer.ReactTestRenderer => {
      const renderer = renderSheet({ bodyRegister: 'essay' })
      measureReading(renderer, {
        viewport: LINE_HEIGHT * 2,
        lineTexts: ['venus moves through ', 'the long attention ', 'of scorpio'],
      })
      return renderer
    }

    it('Given no register, should keep the centred oracle voice every shipped caller reads in', () => {
      const body = flatten(bodyGhostOf(renderSheet()).props.style)

      expect(body.textAlign).toBe('center')
      expect(body.fontFamily).toBe(typography.voice.fontFamily)
    })

    it('Given the ink register, should read centred in upright Cormorant in the primary ink', () => {
      const body = flatten(bodyGhostOf(renderSheet({ bodyRegister: 'ink' })).props.style)

      expect(body.textAlign).toBe('center')
      expect(body.fontFamily).toBe(typography.reading.fontFamily)
      expect(body.fontSize).toBe(typography.reading.fontSize)
      expect(body.lineHeight).toBe(typography.reading.lineHeight)
      expect(body.color).toBe(colors.text.primary)
      expect(body.maxWidth).toBe(sizes.text.contentMeasure)
    })

    it('Given the ink register, should keep exactly the pencil register\'s size so nothing reflows when the sentence inks', () => {
      const pencil = flatten(bodyGhostOf(renderSheet()).props.style)
      const ink = flatten(bodyGhostOf(renderSheet({ bodyRegister: 'ink' })).props.style)

      expect(ink.fontSize).toBe(pencil.fontSize)
      expect(ink.lineHeight).toBe(pencil.lineHeight)
    })

    it('Given the essay register, should read left-aligned in the long-form face, stretched to the measure', () => {
      const body = flatten(bodyGhostOf(renderSheet({ bodyRegister: 'essay' })).props.style)

      expect(body.textAlign).toBe('left')
      expect(body.fontFamily).toBe(typography.reading.fontFamily)
      expect(body.fontSize).toBe(typography.reading.fontSize)
      expect(body.alignSelf).toBe('stretch')
      expect(body.maxWidth).toBe(sizes.text.contentMeasure)
    })

    it('Given the essay register scrolls, should draw each falling line in the same voice as the text', () => {
      const renderer = scrollingEssay()

      expect(mocks.fadingLineProps).not.toHaveLength(0)
      for (const line of mocks.fadingLineProps) {
        expect(flatten(line.textStyle).textAlign).toBe('left')
        expect(flatten(line.textStyle).fontFamily).toBe(typography.reading.fontFamily)
        expect(line.band).toBe(sizes.readingFade.sheet)
      }
      expect(renderer).toBeDefined()
    })

    it('Given short essay text, should neither scroll nor fade a single line', () => {
      const renderer = renderSheet({ bodyRegister: 'essay' })
      measureReading(renderer, { viewport: LINE_HEIGHT * 5, lineTexts: ['one short line'] })
      const scroll = renderer.root.find((node) => hostName(node) === 'AnimatedScrollView')

      expect(scroll.props.scrollEnabled).toBe(false)
      expect(mocks.fadingLineProps).toHaveLength(0)
    })

    it('Given Android at twice the type, should cap the essay leading with the type instead of letting it double', () => {
      mocks.platform.OS = 'android'
      mocks.fontScale = 2
      const body = flatten(bodyGhostOf(renderSheet({ bodyRegister: 'essay' })).props.style)

      expect(body.lineHeight).toBe((typography.reading.lineHeight * 1.4) / 2)
    })

    it('Given iOS at twice the type, should leave the leading to the platform, which caps it itself', () => {
      mocks.fontScale = 2
      const body = flatten(bodyGhostOf(renderSheet({ bodyRegister: 'essay' })).props.style)

      expect(body.lineHeight).toBe(typography.reading.lineHeight)
    })

    it('Given the essay register at default type, should not change the leading', () => {
      mocks.platform.OS = 'android'
      const body = flatten(bodyGhostOf(renderSheet({ bodyRegister: 'essay' })).props.style)

      expect(body.lineHeight).toBe(typography.reading.lineHeight)
    })
  })
})

describe('[PopupSheet] closeAction', () => {
  it('Given a close action, should render it in place of the built-in close word', () => {
    const renderer = renderSheet({ closeAction: createElement('SkipWord') })

    expect(renderer.root.findAllByType('SkipWord' as never)).toHaveLength(1)
    expect(() => closeWordOf(renderer)).toThrow()
  })

  it('Given a close action, should still close from the anchor tap', () => {
    const onClose = vi.fn()
    const renderer = renderSheet({ closeAction: createElement('SkipWord'), onClose })

    press(pressableWithLabel(renderer, A11Y_LABEL))

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('Given no close action, should render the built-in close word', () => {
    const renderer = renderSheet()

    expect(closeWordOf(renderer)).toBeDefined()
  })
})


describe('[PopupSheet] fit', () => {
  const readingContentOf = (renderer: TestRenderer.ReactTestRenderer) =>
    renderer.root.find((node) => hostName(node) === 'AnimatedScrollView').props
      .contentContainerStyle as [unknown, { paddingTop: number; minHeight: number }]

  it('Given no fit, should keep the viewport floor on the sheet and the five-line floor on the reading', () => {
    const renderer = renderSheet()

    expect(clampOf(renderer).minHeight).toBe(WINDOW_HEIGHT * sizes.sheet.minViewportFraction)
    expect(readingContentOf(renderer)[1].minHeight).toBe(POPUP_READING_MIN)
  })

  it('Given fit="content", should drop both floors and keep the ceiling', () => {
    const renderer = renderSheet({ fit: 'content' })

    expect(clampOf(renderer)).toEqual({
      minHeight: 0,
      maxHeight: sheetHardMax(WINDOW_HEIGHT, mocks.insets.top),
    })
    expect(readingContentOf(renderer)[1]).toEqual({ paddingTop: SHEET_TITLE_BIND, minHeight: 0 })
  })

  it('Given fit="content" and prose past the ceiling, should still scroll the body alone with its falloff', () => {
    const renderer = renderSheet({ fit: 'content' })
    measureReading(renderer, {
      viewport: LINE_HEIGHT * 2,
      lineTexts: ['venus moves through ', 'the long attention ', 'of scorpio'],
    })
    const scroll = renderer.root.find((node) => hostName(node) === 'AnimatedScrollView')

    expect(scroll.props.scrollEnabled).toBe(true)
    expect(mocks.fadingLineProps).not.toHaveLength(0)
    expect(scroll.findAll((node) => node === closeWordOf(renderer))).toHaveLength(0)
  })

  it('Given every sheet in the app, should let only the impression popup fit its content', () => {
    const srcRoot = new URL('../../../../', import.meta.url).pathname
    const consumers = readdirSync(srcRoot, { recursive: true, encoding: 'utf-8' })
      .filter((file) => /\.tsx$/.test(file) && !/\.spec\.tsx$/.test(file))
      .map((file) => ({ file, source: readFileSync(join(srcRoot, file), 'utf-8') }))
      .filter(({ source }) => source.includes('<PopupSheet'))

    expect(consumers.length).toBeGreaterThan(1)
    expect(
      consumers.filter(({ source }) => /\bfit="content"/.test(source)).map(({ file }) => file),
    ).toEqual([
      join('modules', 'tides', 'awareness', 'components', 'impression-popup', 'impression-popup.tsx'),
    ])
  })
})
