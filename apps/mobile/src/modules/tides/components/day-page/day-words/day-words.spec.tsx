import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { sizes, typography } from '@tides/styleguide'

vi.mock('react-native', () => {
  const primitive =
    (name: string) => (props: Record<string, unknown>) =>
      createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
    StyleSheet: { create: <T,>(styles: T) => styles },
  }
})
const motion = vi.hoisted(() => ({
  reduceMotion: false,
  timings: [] as Array<{ toValue: number; config: { duration: number; easing: unknown } }>,
  finish: null as null | ((finished: boolean) => void),
}))

vi.mock('react-native-reanimated', async () => {
  const { useRef } = await vi.importActual<typeof import('react')>('react')
  const primitive =
    (name: string) => (props: Record<string, unknown>) =>
      createElement(name, props, (props as { children?: unknown }).children as never)
  const transition = { duration: () => transition, easing: () => transition, kind: 'LinearTransition' }
  return {
    default: { View: primitive('AnimatedView') },
    LinearTransition: transition,
    Easing: { bezier: () => (progress: number) => progress },
    runOnJS:
      <Args extends unknown[]>(fn: (...args: Args) => void) =>
      (...args: Args) =>
        fn(...args),
    useAnimatedStyle: (factory: () => Record<string, unknown>) => factory(),
    useSharedValue: (initial: number) => {
      const ref = useRef<{ value: number } | null>(null)
      if (!ref.current) ref.current = { value: initial }
      return ref.current
    },
    withTiming: (toValue: number, config: { duration: number; easing: unknown }, finish?: (finished: boolean) => void) => {
      motion.timings.push({ toValue, config })
      motion.finish = finish ?? null
      return toValue
    },
  }
})
vi.mock('../../../../../common/hooks/use-reduce-motion', () => ({
  useReduceMotion: () => motion.reduceMotion,
}))
vi.mock('@tides/ui', () => ({
  QuietAction: (props: Record<string, unknown>) => createElement('QuietAction', props),
  ChromeGlyph: (props: Record<string, unknown>) => createElement('ChromeGlyph', props),
}))
vi.mock('@tides/ui/theme', async () => {
  const { palettes } = await vi.importActual<typeof import('@tides/styleguide')>('@tides/styleguide')
  return {
    useTheme: () => ({ colors: palettes.dark, scheme: 'dark' }),
    byScheme: <T,>(build: (colors: unknown) => T) => () => build(palettes.dark),
  }
})
vi.mock('./hooks/use-grid-line-height', () => ({
  useGridLineHeight: (lineHeight: number) => ({ lineHeight, rowHeight: null }),
}))

import { DayWords } from './day-words'
import { UnfoldingLine } from './unfolding-line'

const TEXT = 'Otra vez la reunión de los jueves.'

const render = (
  wholeUpTo: number,
  clampTo: number,
  selectable?: boolean,
  extra: Record<string, unknown> = {},
) => {
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(DayWords, {
        text: TEXT,
        wholeUpTo,
        clampTo,
        readMoreLabel: 'day.reading.more',
        ...(selectable === undefined ? {} : { selectable }),
        ...extra,
      }),
    )
  })
  const root = renderer.root
  const measure = (count: number) => {
    const ghost = root.findAllByType('Text' as never)[0]!
    act(() => {
      ;(ghost.props.onTextLayout as (event: unknown) => void)({
        nativeEvent: { lines: Array.from({ length: count }, (_, index) => ({ text: `line ${index + 1} ` })) },
      })
    })
  }
  return { root, measure }
}

const visibleTexts = (root: TestRenderer.ReactTestInstance) =>
  root.findAllByType('Text' as never).filter((node) => node.props.accessibilityElementsHidden !== true)

const flatten = (style: unknown): Record<string, unknown> =>
  Array.isArray(style)
    ? Object.assign({}, ...style.filter(Boolean).map(flatten))
    : ((style ?? {}) as Record<string, unknown>)

const lineOpacities = (root: TestRenderer.ReactTestInstance) =>
  root
    .findAllByType(UnfoldingLine)
    .map((line) => flatten(line.findAllByType('AnimatedView' as never)[0]!.props.style).opacity as number)

const readerOf = (root: TestRenderer.ReactTestInstance) =>
  root.findAllByType('View' as never).find((node) => node.props.accessible === true)

const pressReadMore = (root: TestRenderer.ReactTestInstance) => {
  act(() => {
    ;(root.findByType('QuietAction' as never).props.onPress as () => void)()
  })
}

const settleUnfold = () => {
  act(() => {
    motion.finish?.(true)
  })
}

beforeEach(() => {
  motion.reduceMotion = false
  motion.timings = []
  motion.finish = null
})

describe('[DayWords]', () => {
  it('Given words that fit, should show them whole with nothing to tap', () => {
    const { root, measure } = render(4, 4)
    measure(3)
    expect(visibleTexts(root).map((node) => node.props.children)).toEqual([TEXT])
    expect(root.findAllByType('QuietAction' as never)).toHaveLength(0)
  })

  it('Given longer words from the composer, should clamp to four lines with the last two falling off', () => {
    const { root, measure } = render(4, 4)
    measure(9)
    const lines = visibleTexts(root)
    expect(lines.map((node) => node.props.children)).toEqual(['line 1', 'line 2', 'line 3', 'line 4'])
    expect(lineOpacities(root)).toEqual([1, 1, 0.55, 0.2])
    for (const line of lines) expect(line.props.style).not.toContainEqual(expect.objectContaining({ opacity: expect.anything() }))
    expect(root.findByType('QuietAction' as never).props.label).toBe('day.reading.more')
  })

  it('Given the plain fold at three lines, should show whole lines at full ink and offer the action in the secondary tone', () => {
    const { root, measure } = render(sizes.dayPage.wordsLines.preview, sizes.dayPage.wordsLines.preview, undefined, { fold: 'plain', surface: 'plate' })
    measure(7)

    expect(visibleTexts(root).map((node) => node.props.children)).toEqual(['line 1', 'line 2', 'line 3'])
    expect(lineOpacities(root)).toEqual([1, 1, 1])
    expect(root.findByType('QuietAction' as never).props).toMatchObject({ tone: 'secondary', surface: 'plate' })
  })

  it('Given the plain fold and words that fit in three lines, should show them whole with nothing to tap', () => {
    const { root, measure } = render(3, 3, undefined, { fold: 'plain' })
    measure(3)

    expect(lineOpacities(root)).toEqual([])
    expect(root.findAllByType('QuietAction' as never)).toHaveLength(0)
  })

  it('Given a reopened day of nine lines, should show it whole rather than hide one line', () => {
    const { root, measure } = render(10, 8)
    measure(9)
    expect(root.findAllByType('QuietAction' as never)).toHaveLength(0)
  })

  it('Given a reopened day past ten lines, should clamp to eight', () => {
    const { root, measure } = render(10, 8)
    measure(14)
    expect(visibleTexts(root)).toHaveLength(8)
  })

  it('Given the read-more action, should open the words in place', () => {
    const { root, measure } = render(4, 4)
    measure(9)
    pressReadMore(root)
    settleUnfold()

    expect(visibleTexts(root).map((node) => node.props.children)).toEqual([TEXT])
    expect(root.findAllByType('QuietAction' as never)).toHaveLength(0)
  })

  it('Given clamped words, should still read the whole text to a screen reader', () => {
    const { root, measure } = render(4, 4)
    measure(9)
    expect(readerOf(root)?.props.accessibilityLabel).toBe(TEXT)
  })

  it('Given selectable words shown whole, should let the OS copy the whole text and never the measuring copy', () => {
    const { root, measure } = render(10, 8, true)
    measure(3)

    expect(visibleTexts(root).map((node) => node.props.selectable)).toEqual([true])
    expect(root.findAllByType('Text' as never)[0]?.props.selectable).toBeUndefined()
  })

  it('Given selectable words still clamped, should let her select every line that shows, and the whole text once opened', () => {
    const { root, measure } = render(4, 4, true)
    measure(12)

    expect(visibleTexts(root).map((node) => node.props.selectable)).toEqual([true, true, true, true])
    expect(root.findAllByType('Text' as never)[0]?.props.selectable).toBeUndefined()
    pressReadMore(root)
    settleUnfold()
    expect(visibleTexts(root).map((node) => node.props.selectable)).toEqual([true])
  })

  it('Given the words on the page, should offer to read on in the canvas tertiary', () => {
    const { root, measure } = render(4, 4)
    measure(9)

    expect(root.findByType('QuietAction' as never).props).toMatchObject({ tone: 'tertiary', surface: 'canvas' })
  })

  it('Given the read-more action, should carry the unfold glyph after the label', () => {
    const { root, measure } = render(4, 4)
    measure(9)

    const { trailing } = root.findByType('QuietAction' as never).props as { trailing: { props: Record<string, unknown> } }
    expect(trailing.props).toMatchObject({ name: 'unfold', size: sizes.dayPage.unfoldGlyph })
  })

  it('Given the words inside a plate, should offer to read on in the tertiary made for the card', () => {
    let renderer!: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(
        createElement(DayWords, { text: TEXT, wholeUpTo: 4, clampTo: 4, readMoreLabel: 'day.read-all', surface: 'plate' }),
      )
    })
    const ghost = renderer.root.findAllByType('Text' as never)[0]!
    act(() => {
      ;(ghost.props.onTextLayout as (event: unknown) => void)({
        nativeEvent: { lines: Array.from({ length: 9 }, (_, index) => ({ text: `line ${index + 1} ` })) },
      })
    })

    expect(renderer.root.findByType('QuietAction' as never).props.surface).toBe('plate')
  })

  it('Given words not asked to be selectable, should stay plain text', () => {
    const { root, measure } = render(10, 8)
    measure(3)

    expect(visibleTexts(root).map((node) => node.props.selectable)).toEqual([false])
  })

  it('Given clamped words not asked to be selectable, should keep every line plain', () => {
    const { root, measure } = render(4, 4)
    measure(12)

    expect(visibleTexts(root).map((node) => node.props.selectable)).toEqual([false, false, false, false])
  })
})

describe('[DayWords] type ceiling', () => {
  it.each([3, 9])('Given %d lines of her words, should let every line grow to the body ceiling', (count) => {
    const { root, measure } = render(4, 4)
    measure(count)

    for (const line of root.findAllByType('Text' as never)) {
      expect(line.props.maxFontSizeMultiplier).toBe(sizes.fontScaleCeiling.body)
    }
  })
})

describe('[DayWords] reading voice and the rest', () => {
  const MORE = createElement('Text', { key: 'more' }, 'the rest')
  const moreShown = (root: TestRenderer.ReactTestInstance) =>
    root.findAllByType('Text' as never).some((node) => node.props.children === 'the rest')

  it('Given the reading voice, should set the words in the reading lead on its own line height', () => {
    const { root, measure } = render(3, 3, undefined, { voice: 'reading' })
    measure(2)

    const style = flatten(visibleTexts(root)[0]?.props.style)
    expect(style.fontFamily).toBe(typography.voice.fontFamily)
    expect(style.fontSize).toBe(typography.voice.fontSize)
    expect(style.lineHeight).toBe(typography.voice.lineHeight)
  })

  it('Given the rest of a reading and an idea that fits, should offer the action and keep the rest out of sight', () => {
    const { root, measure } = render(3, 3, undefined, { voice: 'reading', more: MORE })
    measure(2)

    expect(root.findAllByType('QuietAction' as never)).toHaveLength(1)
    expect(moreShown(root)).toBe(false)
  })

  it('Given the rest of a reading, should show it once the action is pressed and take the action away', () => {
    const { root, measure } = render(3, 3, undefined, { voice: 'reading', more: MORE })
    measure(2)
    pressReadMore(root)

    expect(moreShown(root)).toBe(true)
    expect(root.findAllByType('QuietAction' as never)).toHaveLength(0)
  })

  it('Given the rest of a reading and a clamped idea, should show the rest only after the unfold starts', () => {
    const { root, measure } = render(3, 3, undefined, { voice: 'reading', more: MORE })
    measure(6)

    expect(moreShown(root)).toBe(false)
    pressReadMore(root)
    expect(moreShown(root)).toBe(true)
  })

  it('Given no rest and an idea that fits, should offer nothing', () => {
    const { root, measure } = render(3, 3, undefined, { voice: 'reading' })
    measure(2)

    expect(root.findAllByType('QuietAction' as never)).toHaveLength(0)
  })
})
