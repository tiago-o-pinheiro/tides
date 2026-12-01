import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { duration, easing, spacing, wordsUnfold } from '@tides/styleguide'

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
const grid = vi.hoisted(() => ({
  lineHeight: null as number | null,
  rowHeight: null as number | null,
}))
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
  useGridLineHeight: (lineHeight: number) => ({ lineHeight: grid.lineHeight ?? lineHeight, rowHeight: grid.rowHeight }),
}))

import { DayWords } from './day-words'
import { UnfoldingAction } from './unfolding-action'
import { UnfoldingBox } from './unfolding-box'
import { UnfoldingLine } from './unfolding-line'

const TEXT = 'Otra vez la reunión de los jueves.'

const render = (wholeUpTo: number, clampTo: number) => {
  let renderer!: TestRenderer.ReactTestRenderer
  const element = () =>
    createElement(DayWords, { text: TEXT, wholeUpTo, clampTo, readMoreLabel: 'day.reading.more' })
  act(() => {
    renderer = TestRenderer.create(element())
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
  const rerender = () => {
    act(() => {
      renderer.update(element())
    })
  }
  return { root, measure, rerender }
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

const boxOf = (root: TestRenderer.ReactTestInstance) =>
  root.findByType(UnfoldingBox).findAllByType('AnimatedView' as never)[0]!

const actionOf = (root: TestRenderer.ReactTestInstance) =>
  root.findByType(UnfoldingAction).findAllByType('AnimatedView' as never)[0]!

const layoutEvent = (layout: { y?: number; height?: number }) => ({
  nativeEvent: { layout: { x: 0, y: 0, width: 320, height: 0, ...layout } },
})

const FOLDED_BOX = 172
const RESTING_ACTION_TOP = 136
const WHOLE_TEXT = 270

const measureGeometry = (root: TestRenderer.ReactTestInstance) => {
  act(() => {
    ;(root.findAllByType('Text' as never)[0]!.props.onLayout as (event: unknown) => void)(
      layoutEvent({ height: WHOLE_TEXT }),
    )
    ;(boxOf(root).props.onLayout as (event: unknown) => void)(layoutEvent({ height: FOLDED_BOX }))
    ;(actionOf(root).props.onLayout as (event: unknown) => void)(layoutEvent({ y: RESTING_ACTION_TOP, height: 20 }))
  })
}

const setProgress = (root: TestRenderer.ReactTestInstance, value: number, rerender: () => void) => {
  ;(root.findByType(UnfoldingBox).props.progress as { value: number }).value = value
  rerender()
}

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
  grid.lineHeight = null
  grid.rowHeight = null
  motion.reduceMotion = false
  motion.timings = []
  motion.finish = null
})

describe('[DayWords] unfolding', () => {
  it('Given the read-more action, should raise the falloff and fade the hidden lines in over 260 ms on silk from where they rest', () => {
    const { root, measure, rerender } = render(4, 4)
    measure(9)
    pressReadMore(root)

    expect(motion.timings).toEqual([{ toValue: 1, config: { duration: duration.unfold, easing: easing.silk } }])
    expect(visibleTexts(root)).toHaveLength(9)
    expect(lineOpacities(root)).toEqual([1, 1, 0.55, 0.2, 0, 0, 0, 0, 0])

    setProgress(root, 1, rerender)

    expect(lineOpacities(root)).toEqual(Array.from({ length: 9 }, () => 1))
  })

  it('Given the words folded, should leave the box to its own height and unclipped, so the link keeps its whole touch target', () => {
    const { root, measure } = render(4, 4)
    measure(9)
    measureGeometry(root)

    const box = flatten(boxOf(root).props.style)
    expect(box.height).toBeUndefined()
    expect(box.overflow).toBeUndefined()
  })

  it('Given the unfold, should grow one clipped box from its folded height to the whole text\'s on the lines\' own progress, so what sits below follows it frame by frame', () => {
    const { root, measure, rerender } = render(4, 4)
    measure(9)
    measureGeometry(root)
    pressReadMore(root)

    expect(flatten(boxOf(root).props.style)).toMatchObject({ overflow: 'hidden', height: FOLDED_BOX })
    for (const progress of [0.25, 0.5, 0.8, 1]) {
      setProgress(root, progress, rerender)
      expect(flatten(boxOf(root).props.style).height).toBeCloseTo(FOLDED_BOX + (WHOLE_TEXT - FOLDED_BOX) * progress, 6)
    }
    expect(flatten(boxOf(root).props.style).height).toBe(WHOLE_TEXT)
  })

  it('Given the box has started to grow, should keep the folded height it measured rather than read back its own animated frames', () => {
    const { root, measure, rerender } = render(4, 4)
    measure(9)
    measureGeometry(root)
    pressReadMore(root)
    act(() => {
      ;(boxOf(root).props.onLayout as (event: unknown) => void)(layoutEvent({ height: 205 }))
    })
    setProgress(root, 0.5, rerender)

    expect(flatten(boxOf(root).props.style).height).toBeCloseTo(FOLDED_BOX + (WHOLE_TEXT - FOLDED_BOX) * 0.5, 6)
  })

  it('Given the unfold, should hold the link where it rested and fade it out over the first third, out of reach and out of the reader\'s path', () => {
    const { root, measure, rerender } = render(4, 4)
    measure(9)
    measureGeometry(root)
    pressReadMore(root)

    const leaving = () => flatten(actionOf(root).props.style)
    expect(leaving()).toMatchObject({ position: 'absolute', top: RESTING_ACTION_TOP, left: 0, right: 0, marginTop: 0, opacity: 1 })
    expect(actionOf(root).props.pointerEvents).toBe('none')
    expect(actionOf(root).props.accessibilityElementsHidden).toBe(true)
    expect(actionOf(root).props.importantForAccessibility).toBe('no-hide-descendants')

    setProgress(root, 0.165, rerender)
    expect(leaving().opacity).toBeCloseTo(0.5, 6)
    setProgress(root, wordsUnfold.actionFadeEnd, rerender)
    expect(leaving().opacity).toBe(0)
    setProgress(root, 0.7, rerender)
    expect(leaving().opacity).toBe(0)
    expect(wordsUnfold.actionFadeEnd).toBe(0.33)
  })

  it('Given the unfold, should keep the link mounted until the words are open, then let it go', () => {
    const { root, measure, rerender } = render(4, 4)
    measure(9)
    measureGeometry(root)
    pressReadMore(root)
    setProgress(root, 1, rerender)

    expect(root.findAllByType('QuietAction' as never)).toHaveLength(1)

    settleUnfold()

    expect(root.findAllByType('QuietAction' as never)).toHaveLength(0)
  })

  it('Given the words folded, should keep the link in the flow, reachable and fully inked', () => {
    const { root, measure } = render(4, 4)
    measure(9)
    measureGeometry(root)

    const resting = flatten(actionOf(root).props.style)
    expect(resting.position).toBeUndefined()
    expect(resting.opacity).toBeUndefined()
    expect(resting.marginTop).toBe(spacing[4])
    expect(actionOf(root).props.pointerEvents).toBe('auto')
    expect(actionOf(root).props.accessibilityElementsHidden).toBe(false)
  })

  it('Given the box lands, should swap to the whole text with no height of its own, at the very height the box reached', () => {
    const { root, measure, rerender } = render(4, 4)
    measure(9)
    measureGeometry(root)
    pressReadMore(root)
    setProgress(root, 1, rerender)
    const landed = flatten(boxOf(root).props.style).height

    settleUnfold()

    const whole = visibleTexts(root)
    expect(whole.map((node) => node.props.children)).toEqual([TEXT])
    expect(flatten(whole[0]!.props.style).height).toBeUndefined()
    expect(root.findAllByType(UnfoldingBox)).toHaveLength(0)
    expect(landed).toBe(WHOLE_TEXT)
  })

  it('Given the ghost, the lines and the whole text share one words style, should drop Android\'s font padding from it so n lines measure as one n-line text', () => {
    const { root, measure } = render(4, 4)
    measure(9)
    const [ghost, ...lines] = root.findAllByType('Text' as never)

    expect(flatten(ghost!.props.style).includeFontPadding).toBe(false)
    for (const line of lines) expect(flatten(line.props.style).includeFontPadding).toBe(false)
  })

  it('Given any stage of the unfold, should carry no layout transition on any view', () => {
    const { root, measure, rerender } = render(4, 4)
    const noLayoutTransition = () => {
      for (const node of root.findAllByType('AnimatedView' as never)) expect(node.props.layout).toBeUndefined()
    }
    measure(9)
    measureGeometry(root)
    noLayoutTransition()
    pressReadMore(root)
    noLayoutTransition()
    setProgress(root, 0.5, rerender)
    noLayoutTransition()
  })

  it('Given the unfold still running, should keep the lines rather than swap to the whole text', () => {
    const { root, measure } = render(4, 4)
    measure(9)
    pressReadMore(root)

    expect(visibleTexts(root).map((node) => node.props.children)).toEqual(
      Array.from({ length: 9 }, (_, index) => `line ${index + 1}`),
    )
  })

  it('Given reduced motion, should open the words at once with no fade and no box motion', () => {
    motion.reduceMotion = true
    const { root, measure } = render(4, 4)
    measure(9)
    measureGeometry(root)

    pressReadMore(root)

    expect(motion.timings).toEqual([])
    expect(visibleTexts(root).map((node) => node.props.children)).toEqual([TEXT])
    expect(root.findAllByType(UnfoldingBox)).toHaveLength(0)
    expect(root.findAllByType('QuietAction' as never)).toHaveLength(0)
    for (const node of root.findAllByType('AnimatedView' as never)) expect(node.props.layout).toBeUndefined()
  })
})

describe('[DayWords] the unfold on the pixel grid', () => {
  const IOS_FONT_SCALE = 1.118
  const ROW_ON_THE_GRID = 101 / 3
  const IOS_WHOLE_TEXT = 302

  const onTheGrid = () => {
    grid.rowHeight = ROW_ON_THE_GRID
    grid.lineHeight = ROW_ON_THE_GRID / IOS_FONT_SCALE
  }

  const measureIosGeometry = (root: TestRenderer.ReactTestInstance) => {
    act(() => {
      ;(root.findAllByType('Text' as never)[0]!.props.onLayout as (event: unknown) => void)(
        layoutEvent({ height: IOS_WHOLE_TEXT }),
      )
      ;(boxOf(root).props.onLayout as (event: unknown) => void)(layoutEvent({ height: FOLDED_BOX }))
      ;(actionOf(root).props.onLayout as (event: unknown) => void)(layoutEvent({ y: RESTING_ACTION_TOP, height: 20 }))
    })
  }

  it('Given iPhone rows on the pixel grid, should open the box to nine rows exactly rather than to the text it measured', () => {
    onTheGrid()
    const { root, measure, rerender } = render(4, 4)
    measure(9)
    measureIosGeometry(root)
    pressReadMore(root)
    setProgress(root, 1, rerender)

    expect(flatten(boxOf(root).props.style).height).toBeCloseTo(9 * ROW_ON_THE_GRID, 9)
    expect(9 * ROW_ON_THE_GRID).toBeCloseTo(303, 9)
  })

  it('Given iPhone rows on the pixel grid, should give the ghost, every row and the whole text the one rounded line height', () => {
    onTheGrid()
    const { root, measure, rerender } = render(4, 4)
    measure(9)
    measureIosGeometry(root)
    pressReadMore(root)
    const [ghost, ...rows] = root.findAllByType('Text' as never)

    expect(flatten(ghost!.props.style).lineHeight).toBe(grid.lineHeight)
    expect(rows).toHaveLength(9)
    for (const row of rows) expect(flatten(row.props.style).lineHeight).toBe(grid.lineHeight)

    setProgress(root, 1, rerender)
    settleUnfold()
    expect(flatten(visibleTexts(root)[0]!.props.style).lineHeight).toBe(grid.lineHeight)
  })

  it('Given Android, which names no row, should open to the whole text it measured, as before', () => {
    const { root, measure, rerender } = render(4, 4)
    measure(9)
    measureGeometry(root)
    pressReadMore(root)
    setProgress(root, 1, rerender)

    expect(flatten(boxOf(root).props.style).height).toBe(WHOLE_TEXT)
  })
})
