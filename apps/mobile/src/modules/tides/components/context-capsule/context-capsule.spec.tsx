import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

type Wash = { handlePressIn: () => void; handlePressOut: () => void }

const mocks = vi.hoisted(() => ({
  impactAsync: vi.fn(() => Promise.resolve()),
  washes: [] as Wash[],
}))

vi.mock('react-native', () => {
  const primitive =
    (name: string) => (props: Record<string, unknown>) =>
      createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
    Pressable: primitive('Pressable'),
    StyleSheet: {
      create: <T,>(styles: T) => styles,
      absoluteFillObject: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
    },
  }
})

vi.mock('react-native-reanimated', () => ({
  default: {
    View: (props: Record<string, unknown>) => createElement('AnimatedView', props),
  },
  Easing: { bezier: () => (progress: number) => progress },
}))

vi.mock('expo-haptics', () => ({
  impactAsync: mocks.impactAsync,
  ImpactFeedbackStyle: { Light: 'light' },
}))

vi.mock('@tides/ui', () => ({
  ChromeGlyph: (props: Record<string, unknown>) => createElement('ChromeGlyph', props),
  usePressWash: () => {
    const wash = { handlePressIn: vi.fn(), handlePressOut: vi.fn() }
    mocks.washes.push(wash)
    return { washStyle: { opacity: 0 }, ...wash }
  },
}))

vi.mock('@tides/ui/theme', async () => {
  const { palettes } = await vi.importActual<typeof import('@tides/styleguide')>('@tides/styleguide')
  return {
    useTheme: () => ({ colors: palettes.dark, scheme: 'dark', isLight: false }),
    byScheme: <T,>(build: (colors: unknown, scheme: string) => T) => () => build(palettes.dark, 'dark'),
  }
})

vi.mock('../../../language', () => ({
  useTranslate: () => (key: string, vars?: Record<string, string>) =>
    vars ? `${key}(${Object.values(vars).join('|')})` : key,
}))

vi.mock('./mood-mark', () => ({
  MoodMark: (props: Record<string, unknown>) => createElement('MoodMark', props),
}))

import { palettes, radius, sizes, spacing } from '@tides/styleguide'
import { ContextCapsule } from './context-capsule'

type CapsuleProps = Parameters<typeof ContextCapsule>[0]

const GRACIA = { label: 'Gràcia, Barcelona', source: 'live' } as CapsuleProps['place']
const SAVED_BARCELONA = { label: 'Barcelona', source: 'saved' } as CapsuleProps['place']

const render = (props: Partial<CapsuleProps> = {}) => {
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(ContextCapsule, {
        moodColorIdx: 2,
        moodWord: 'inquieto',
        intensityWord: 'bastante',
        place: GRACIA,
        ...props,
      }),
    )
  })
  return renderer.root
}

const texts = (root: TestRenderer.ReactTestInstance): string[] =>
  root.findAllByType('Text' as never).map((node) => String(node.props.children))

const flatten = (style: unknown): Record<string, unknown> =>
  Array.isArray(style) ? Object.assign({}, ...style.filter(Boolean)) : (style as Record<string, unknown>)

const halves = (root: TestRenderer.ReactTestInstance) => root.findAllByType('Pressable' as never)

describe('[ContextCapsule]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.washes.length = 0
  })
  it('Given a mood and its intensity, should name both in the mood ink of that word', () => {
    const root = render()
    const mood = root.findAllByType('Text' as never)[0]!
    expect(mood.props.children).toBe('entry.capsule.mood(inquieto|bastante)')
    expect(flatten(mood.props.style).color).toBe(palettes.dark.journey.moodInk.neutral)
  })

  it('Given the intensity face, should hold the mood word alone', () => {
    expect(texts(render({ intensityWord: null, place: null }))).toEqual(['inquieto'])
  })

  it('Given a known place, should give it the other half beside a divider', () => {
    const root = render()
    expect(texts(root)).toContain('entry.place.from(Gràcia, Barcelona)')
    expect(flatten(root.findAllByType('View' as never)[0]!.props.style).alignSelf).toBeUndefined()
  })

  it('Given no known place, should hug the mood and hold no place half', () => {
    const root = render({ place: null })
    expect(texts(root)).toEqual(['entry.capsule.mood(inquieto|bastante)'])
    expect(flatten(root.findAllByType('View' as never)[0]!.props.style).alignSelf).toBe('flex-start')
  })

  it('Given a saved place that may be stale, should make the place half ask whether she is still there and re-read on tap', () => {
    const onAskPlace = vi.fn()
    const root = render({ place: SAVED_BARCELONA, canAskPlace: true, onAskPlace })
    const [ask] = halves(root)

    expect(ask!.props).toMatchObject({
      accessibilityRole: 'button',
      accessibilityLabel: 'entry.place.ask.a11y(Barcelona)',
      accessibilityHint: 'entry.place.ask.a11y-hint(Barcelona)',
    })
    expect(texts(ask!)).toEqual(['entry.place.from(Barcelona)'])
    act(() => {
      ;(ask!.props.onPress as () => void)()
    })
    expect(onAskPlace).toHaveBeenCalledTimes(1)
    expect(mocks.impactAsync).toHaveBeenCalledWith('light')
  })

  it('Given no place yet and the question is live, should run full width and ask where she is writing from', () => {
    const onAskPlace = vi.fn()
    const root = render({ place: null, canAskPlace: true, onAskPlace })
    const [capsule, , moodHalf] = root.findAllByType('View' as never)
    const [ask] = halves(root)

    expect(flatten(capsule!.props.style).alignSelf).toBeUndefined()
    expect(flatten(moodHalf!.props.style).flex).toBe(1)
    expect(ask!.props).toMatchObject({
      accessibilityLabel: 'entry.place.ask.none.a11y',
      accessibilityHint: 'entry.place.ask.none.a11y-hint',
    })
    expect(texts(ask!)).toEqual(['entry.place.ask.none'])
    expect(flatten(ask!.findByType('Text' as never).props.style).color).toBe(
      palettes.dark.text.secondary,
    )
    act(() => {
      ;(ask!.props.onPress as () => void)()
    })
    expect(onAskPlace).toHaveBeenCalledTimes(1)
  })

  it('Given the place is still being read, should keep the place half at its width and leave it empty', () => {
    const root = render({ place: null, placePending: true })
    const views = root.findAllByType('View' as never)

    expect(flatten(views[0]!.props.style).alignSelf).toBeUndefined()
    expect(views).toHaveLength(5)
    expect(flatten(views[4]!.props.style).flex).toBe(1)
    expect(views[4]!.props.children).toBeNull()
    expect(texts(root)).toEqual(['entry.capsule.mood(inquieto|bastante)'])
    expect(halves(root)).toHaveLength(0)
  })

  it('Given the question is offered without a handler, should hug the mood as if there were nothing to ask', () => {
    const root = render({ place: null, canAskPlace: true })

    expect(flatten(root.findAllByType('View' as never)[0]!.props.style).alignSelf).toBe('flex-start')
    expect(halves(root)).toHaveLength(0)
  })

  it('Given the mood half is tappable, should be its own button that returns to the intensity with one light haptic', () => {
    const onPressMood = vi.fn()
    const button = render({ onPressMood }).findByType('Pressable' as never)
    expect(button.props.accessibilityRole).toBe('button')
    expect(button.props.accessibilityHint).toBe('entry.capsule.mood.a11y-hint')
    act(() => {
      ;(button.props.onPress as () => void)()
    })
    expect(onPressMood).toHaveBeenCalledTimes(1)
    expect(mocks.impactAsync).toHaveBeenCalledTimes(1)
    expect(mocks.impactAsync).toHaveBeenCalledWith('light')
  })

  it('Given the mood half is tappable, should end it with the write glyph in the quiet ink, hidden from assistive tech', () => {
    const root = render({ onPressMood: vi.fn() })
    const glyph = root.findByType('ChromeGlyph' as never)
    const slot = root.find((node) => node.props.importantForAccessibility === 'no-hide-descendants')

    expect(glyph.props).toMatchObject({ name: 'write', size: sizes.composer.capsule.glyph, color: palettes.dark.text.tertiaryOnSurface })
    expect(slot.props.accessibilityElementsHidden).toBe(true)
    expect(flatten(slot.props.style).flexShrink).toBe(0)
    const children = root.findByType('Pressable' as never).findAll((node) => ['MoodMark', 'Text', 'ChromeGlyph'].includes(String(node.type)))
    expect(children.map((node) => String(node.type))).toEqual(['MoodMark', 'Text', 'ChromeGlyph'])
  })

  it('Given the place half is tappable, should lead it with the pin before the place and keep the old question out', () => {
    const root = render({ place: SAVED_BARCELONA, canAskPlace: true, onAskPlace: vi.fn() })
    const [ask] = halves(root)
    const glyph = ask!.findByType('ChromeGlyph' as never)

    expect(glyph.props).toMatchObject({ name: 'place', size: sizes.composer.capsule.glyph })
    const slot = ask!.find((node) => node.props.importantForAccessibility === 'no-hide-descendants')
    expect(flatten(slot.props.style)).toMatchObject({ flexShrink: 0, marginRight: spacing[2] })
    expect(ask!.findAll((node) => ['ChromeGlyph', 'Text'].includes(String(node.type))).map((node) => String(node.type))).toEqual(['ChromeGlyph', 'Text'])
    expect(texts(ask!)).toEqual(['entry.place.from(Barcelona)'])
  })

  it('Given no place yet and the question is live, should still pin the where-are-you-writing line', () => {
    const [ask] = halves(render({ place: null, canAskPlace: true, onAskPlace: vi.fn() }))

    expect(ask!.findByType('ChromeGlyph' as never).props.name).toBe('place')
    expect(texts(ask!)).toEqual(['entry.place.ask.none'])
  })

  it('Given halves with nothing to tap, should carry no glyph so a glyph always means tap to change', () => {
    expect(render().findAllByType('ChromeGlyph' as never)).toHaveLength(0)
    expect(render({ place: SAVED_BARCELONA, canAskPlace: true }).findAllByType('ChromeGlyph' as never)).toHaveLength(0)
  })

  it('Given both halves are tappable, should wash only the half under the finger and never scale it', () => {
    const root = render({
      place: SAVED_BARCELONA,
      canAskPlace: true,
      onAskPlace: vi.fn(),
      onPressMood: vi.fn(),
    })
    const [moodHalf, placeHalf] = halves(root)
    const [moodWash, placeWash] = mocks.washes

    act(() => {
      ;(placeHalf!.props.onPressIn as () => void)()
      ;(placeHalf!.props.onPressOut as () => void)()
    })

    expect(placeWash!.handlePressIn).toHaveBeenCalledTimes(1)
    expect(placeWash!.handlePressOut).toHaveBeenCalledTimes(1)
    expect(moodWash!.handlePressIn).not.toHaveBeenCalled()
    for (const half of [moodHalf!, placeHalf!]) {
      const wash = half.findByType('AnimatedView' as never)
      expect(flatten(wash.props.style)).toMatchObject({
        position: 'absolute',
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: palettes.dark.material.cardWashPress,
      })
      expect(wash.props.pointerEvents).toBe('none')
      expect(flatten(half.props.style).transform).toBeUndefined()
    }
  })

  it('Given the halves wash to the capsule edge, should clip them by the capsule radius inside the shell', () => {
    const root = render({ onPressMood: vi.fn() })
    const [capsule, clip] = root.findAllByType('View' as never)

    expect(flatten(capsule!.props.style).overflow).toBeUndefined()
    expect(flatten(clip!.props.style)).toMatchObject({
      flexDirection: 'row',
      borderRadius: radius.xl,
      overflow: 'hidden',
    })
  })

  it('Given the inset now lives in the halves, should keep the same spacing around the mood, the divider and the place', () => {
    const root = render()
    const [capsule, , moodHalf, divider, placeHalf] = root.findAllByType('View' as never)

    expect(flatten(capsule!.props.style).paddingHorizontal).toBeUndefined()
    expect(flatten(moodHalf!.props.style).paddingHorizontal).toBe(spacing[4])
    expect(flatten(divider!.props.style).marginLeft).toBeUndefined()
    expect(flatten(placeHalf!.props.style).paddingHorizontal).toBe(spacing[4])
  })

  it('Given the day page, should be one quiet element with nothing to tap', () => {
    const root = render()
    expect(halves(root)).toHaveLength(0)
    expect(root.findAllByType('AnimatedView' as never)).toHaveLength(0)
    const capsule = root.findAllByType('View' as never)[0]!
    expect(capsule.props.accessible).toBe(true)
    expect(capsule.props.accessibilityLabel).toBe(
      'entry.capsule.a11y(entry.capsule.mood(inquieto|bastante)|Gràcia, Barcelona)',
    )
  })

  it('Given the day page with no place, should read the mood alone', () => {
    const capsule = render({ place: null }).findAllByType('View' as never)[0]!
    expect(capsule.props.accessibilityLabel).toBe('entry.capsule.mood(inquieto|bastante)')
  })
})

describe('[ContextCapsule] an entry with no mood', () => {
  it('Given a place, should hold the place half alone, hugging the start, with no mood, no mark and no divider', () => {
    const root = render({ moodWord: '', intensityWord: 'algo' })
    const [capsule, , placeHalf] = root.findAllByType('View' as never)

    expect(texts(root)).toEqual(['entry.place.from(Gràcia, Barcelona)'])
    expect(root.findAllByType('MoodMark' as never)).toHaveLength(0)
    expect(root.findAllByType('View' as never)).toHaveLength(3)
    expect(flatten(capsule!.props.style).alignSelf).toBe('flex-start')
    expect(flatten(placeHalf!.props.style)).toMatchObject({ flex: 0, paddingHorizontal: spacing[4] })
    expect(texts(root).join(' ')).not.toContain('algo')
  })

  it('Given a place, should keep the place line\'s own spoken labels', () => {
    const live = render({ moodWord: '', intensityWord: null }).findByType('Text' as never)
    const saved = render({ moodWord: '', intensityWord: null, place: SAVED_BARCELONA }).findByType('Text' as never)

    expect(live.props.accessibilityLabel).toBe('entry.place.from.a11y.device(Gràcia, Barcelona)')
    expect(saved.props.accessibilityLabel).toBe('entry.place.from.a11y.saved(Barcelona)')
  })

  it('Given the day page, should read the place alone and no mood', () => {
    const capsule = render({ moodWord: '', intensityWord: 'algo' }).findAllByType('View' as never)[0]!

    expect(capsule.props.accessible).toBe(true)
    expect(capsule.props.accessibilityLabel).toBe('Gràcia, Barcelona')
  })

  it('Given no place either, should render nothing at all', () => {
    let renderer!: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(
        createElement(ContextCapsule, { moodColorIdx: 2, moodWord: '', intensityWord: 'algo', place: null }),
      )
    })

    expect(renderer.toJSON()).toBeNull()
  })

  it('Given a word only blank space, should treat it as no mood', () => {
    expect(texts(render({ moodWord: '  ', intensityWord: 'algo' }))).toEqual(['entry.place.from(Gràcia, Barcelona)'])
  })
})
