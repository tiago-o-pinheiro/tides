import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { type Models } from '@tides/models'
import { duration, spacing, typography } from '@tides/styleguide'

const mocks = vi.hoisted(() => ({
  announce: vi.fn(),
  withTiming: vi.fn((value: number) => value),
  reduceMotion: { current: false },
  scheme: { current: 'dark' as 'dark' | 'light' },
}))

vi.mock('react-native', () => {
  const primitive =
    (name: string) => (props: Record<string, unknown>) =>
      createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
    StyleSheet: { create: <T,>(styles: T) => styles },
    AccessibilityInfo: { announceForAccessibility: mocks.announce },
  }
})
vi.mock('react-native-reanimated', () => {
  const builder = { duration: () => builder, easing: () => builder }
  return {
    default: {
      View: (props: Record<string, unknown>) =>
        createElement('AnimatedView', props, (props as { children?: unknown }).children as never),
    },
    FadeOut: builder,
    LinearTransition: builder,
    Easing: { bezier: () => (progress: number) => progress },
    useSharedValue: (value: number) => ({ value }),
    withTiming: mocks.withTiming,
    useAnimatedStyle: (build: () => unknown) => build(),
  }
})
vi.mock('@tides/ui', () => ({
  LabelChip: (props: Record<string, unknown>) => createElement('LabelChip', props),
  QuietAction: (props: Record<string, unknown>) => createElement('QuietAction', props),
}))
vi.mock('@tides/ui/hooks/use-reduce-motion', () => ({ useReduceMotion: () => mocks.reduceMotion.current }))
vi.mock('@tides/ui/theme', async () => {
  const { palettes } = await vi.importActual<typeof import('@tides/styleguide')>('@tides/styleguide')
  return {
    useTheme: () => ({ colors: palettes[mocks.scheme.current], scheme: mocks.scheme.current }),
    byScheme:
      <T,>(build: (colors: unknown, scheme: string) => T) =>
      (scheme: 'dark' | 'light') =>
        build(palettes[scheme], scheme),
  }
})
vi.mock('../../../../language', () => ({
  useTranslate: () => (key: string, replace?: { word?: string }) =>
    replace?.word ? `${key}|${replace.word}` : key,
  useLanguage: () => ({ language: 'en' }),
}))

import { DayLabels } from './day-labels'

const label = (overrides: Partial<Models.EntryLabel>): Models.EntryLabel => ({
  labelId: 'l1',
  kind: 'theme',
  key: 'work',
  display: null,
  span: 'trabajo',
  ...overrides,
})

const WORK = label({})
const MARTA = label({ labelId: 'l2', kind: 'person', key: 'marta', display: 'Marta' })
const GIRONA = label({ labelId: 'l3', kind: 'place', key: 'girona', display: 'Girona' })

let renderer!: TestRenderer.ReactTestRenderer

const render = (
  labels: Models.EntryLabel[],
  handlers: Partial<React.ComponentProps<typeof DayLabels>> = {},
) => {
  const props = {
    labels,
    onRemove: vi.fn().mockResolvedValue(true),
    onRestore: vi.fn().mockResolvedValue(true),
    onSeeDays: vi.fn(),
    ...handlers,
  }
  act(() => {
    renderer = TestRenderer.create(createElement(DayLabels, props))
  })
  return props
}

const chips = () => renderer.root.findAllByType('LabelChip' as never)
const chip = (word: string) => chips().find((node) => node.props.label === word)
const actions = () => renderer.root.findAllByType('QuietAction' as never)
const action = (label: string) => actions().find((node) => node.props.label === label)
const texts = () => renderer.root.findAllByType('Text' as never).map((node) => node.props.children as string)

const press = async (node: TestRenderer.ReactTestInstance | undefined) => {
  await act(async () => {
    ;(node?.props.onPress as () => void)()
  })
}

describe('[DayLabels]', () => {
  beforeEach(() => {
    mocks.announce.mockClear()
    mocks.withTiming.mockClear()
    mocks.reduceMotion.current = false
    mocks.scheme.current = 'dark'
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given labels of the three kinds, should render one chip row with no heading and no plate', () => {
    render([GIRONA, MARTA, WORK])

    expect(renderer.root.findAllByType('SectionHeader' as never)).toHaveLength(0)
    expect(renderer.root.findAllByType('Plate' as never)).toHaveLength(0)
    expect(texts()).toEqual([])
    expect(chips().map((node) => node.props.label)).toEqual(['label.theme.work', 'Marta', 'Girona'])
  })

  it('Given the chip row, should wrap with 8 between chips and 12 between rows', () => {
    render([WORK, MARTA])

    const row = renderer.root.findAllByType('AnimatedView' as never).find((node) => node.props.style?.flexWrap === 'wrap')
    expect(row?.props.style).toMatchObject({
      flexDirection: 'row',
      flexWrap: 'wrap',
      columnGap: spacing[2],
      rowGap: spacing[3],
    })
  })

  it('Given each chip, should carry its kind and the spoken kind label', () => {
    render([WORK, MARTA, GIRONA])

    expect(chips().map((node) => [node.props.kind, node.props.kindLabel])).toEqual([
      ['theme', 'theme.page.eyebrow.theme'],
      ['person', 'theme.page.eyebrow.person'],
      ['place', 'theme.page.eyebrow.place'],
    ])
  })

  it('Given a theme key with no string, should not show it', () => {
    render([WORK, label({ labelId: 'l9', key: 'not-a-theme' })])

    expect(chips().map((node) => node.props.label)).toEqual(['label.theme.work'])
  })

  it('Given only a theme with no string, should render nothing', () => {
    render([label({ key: 'not-a-theme' })])

    expect(renderer.toJSON()).toBeNull()
  })

  it('Given no labels, should render nothing', () => {
    render([])

    expect(renderer.toJSON()).toBeNull()
  })

  it('Given a person, should show the display form as stored', () => {
    render([label({ labelId: 'l2', kind: 'person', key: 'marta', display: 'El Prat' })])

    expect(chip('El Prat')).toBeDefined()
  })

  it('Given a chip tapped, should open it with its two actions and recede the siblings', async () => {
    render([WORK, MARTA])

    await press(chip('Marta'))

    expect(chips().map((node) => node.props.state)).toEqual(['receded', 'open'])
    expect(actions().map((node) => node.props.label)).toEqual(['See days about Marta', 'day.label.remove'])
  })

  it('Given the open chip tapped again, should close and settle every chip at rest', async () => {
    render([WORK, MARTA])

    await press(chip('Marta'))
    await press(chip('Marta'))

    expect(chips().map((node) => node.props.state)).toEqual(['rest', 'rest'])
    expect(actions()).toHaveLength(0)
  })

  it('Given the chips, should carry the hint that describes the result', () => {
    render([WORK])

    expect(chip('label.theme.work')?.props.accessibilityHint).toBe('day.label.a11y-hint')
  })

  it('Given «Ver los días», should hand the label to onSeeDays', async () => {
    const { onSeeDays } = render([WORK, MARTA])

    await press(chip('Marta'))
    await press(action('See days about Marta'))

    expect(onSeeDays).toHaveBeenCalledWith(MARTA)
  })

  it('Given no label navigation handler, should keep removal and omit the see-days action', async () => {
    render([MARTA], { onSeeDays: undefined })
    await press(chip('Marta'))
    expect(actions().map((node) => node.props.label)).toEqual(['day.label.remove'])
  })

  it('Given «No va de esto», should call onRemove, close the chip and say it was removed as a status', async () => {
    const { onRemove } = render([WORK, MARTA])

    await press(chip('Marta'))
    await press(action('day.label.remove'))

    expect(onRemove).toHaveBeenCalledWith('l2')
    expect(chips().map((node) => node.props.state)).toEqual(['rest', 'rest'])
    expect(texts()).toContain('day.label.removed')
    expect(mocks.announce).toHaveBeenCalledWith('day.label.removed')
    const status = renderer.root.findAll((node) => node.props.accessibilityLiveRegion === 'polite')
    expect(status.length).toBeGreaterThan(0)
  })

  it('Given the removed notice, should set the status line in the section sub', async () => {
    render([WORK, MARTA])

    await press(chip('Marta'))
    await press(action('day.label.remove'))

    const line = renderer.root.findAllByType('Text' as never).find((node) => node.props.children === 'day.label.removed')
    expect(line?.props.style).toMatchObject({
      fontFamily: typography.bodySmall.fontFamily,
      fontSize: typography.bodySmall.fontSize,
      lineHeight: typography.bodySmall.lineHeight,
    })
  })

  it('Given the undo, should label it with the word, restore it and drop the notice', async () => {
    const { onRestore } = render([WORK, MARTA])

    await press(chip('Marta'))
    await press(action('day.label.remove'))
    const undo = action('day.label.undo')
    expect(undo?.props.accessibilityLabel).toBe('day.label.undo.a11y|Marta')
    await press(undo)

    expect(onRestore).toHaveBeenCalledWith('l2')
    expect(texts()).not.toContain('day.label.removed')
  })

  it('Given the notice, should hold 4 s, then fade over 320 ms, then leave', async () => {
    vi.useFakeTimers()
    render([WORK, MARTA])
    await press(chip('Marta'))
    await press(action('day.label.remove'))
    mocks.withTiming.mockClear()

    await act(async () => {
      vi.advanceTimersByTime(3999)
    })
    expect(texts()).toContain('day.label.removed')
    expect(mocks.withTiming).not.toHaveBeenCalledWith(0, expect.anything())

    await act(async () => {
      vi.advanceTimersByTime(1)
    })
    expect(mocks.withTiming).toHaveBeenCalledWith(0, expect.objectContaining({ duration: 320 }))
    expect(texts()).toContain('day.label.removed')

    await act(async () => {
      vi.advanceTimersByTime(320)
    })
    expect(texts()).not.toContain('day.label.removed')
  })

  it('Given the undo pressed inside the hold, should never fade or fire a second timer', async () => {
    vi.useFakeTimers()
    render([WORK, MARTA])
    await press(chip('Marta'))
    await press(action('day.label.remove'))
    await press(action('day.label.undo'))
    mocks.withTiming.mockClear()

    await act(async () => {
      vi.advanceTimersByTime(5000)
    })

    expect(mocks.withTiming).not.toHaveBeenCalledWith(0, expect.anything())
  })

  it('Given the removal fails, should take the notice back at once', async () => {
    render([WORK, MARTA], { onRemove: vi.fn().mockResolvedValue(false) })

    await press(chip('Marta'))
    await press(action('day.label.remove'))

    expect(texts()).not.toContain('day.label.removed')
  })

  it('Given the only person removed, should drop the kind row and keep the notice', () => {
    render([WORK, MARTA])
    act(() => {
      renderer.update(
        createElement(DayLabels, { labels: [WORK], onRemove: vi.fn(), onRestore: vi.fn(), onSeeDays: vi.fn() }),
      )
    })

    expect(chips().map((node) => node.props.label)).toEqual(['label.theme.work'])
  })

  it('Given the last label removed, should keep the plate for the notice until it leaves', async () => {
    vi.useFakeTimers()
    const props = render([MARTA])
    await press(chip('Marta'))
    await press(action('day.label.remove'))
    act(() => {
      renderer.update(createElement(DayLabels, { ...props, labels: [] }))
    })

    expect(texts()).toEqual(['day.label.removed'])
    expect(chips()).toHaveLength(0)
    await act(async () => { vi.advanceTimersByTime(4000) })
    await act(async () => { vi.advanceTimersByTime(320) })
    expect(renderer.toJSON()).toBeNull()
  })

  it('Given reduced motion, should reflow without a layout animation and reveal actions in place', async () => {
    mocks.reduceMotion.current = true
    render([WORK, MARTA])
    await press(chip('Marta'))

    const animated = renderer.root.findAllByType('AnimatedView' as never)
    expect(animated.some((node) => 'layout' in node.props)).toBe(false)
    expect(animated.every((node) => node.props.exiting === undefined)).toBe(true)
    const reveal = animated.find((node) => Array.isArray(node.props.style) && node.props.style.some((entry: { transform?: unknown }) => entry?.transform))
    expect(reveal?.props.style.flat().find((entry: { transform?: unknown }) => entry?.transform).transform).toEqual([
      { translateY: 0 },
    ])
  })

  it('Given full motion, should reflow the rows with a layout animation', () => {
    render([WORK, MARTA])

    const animated = renderer.root.findAllByType('AnimatedView' as never)
    expect(animated.some((node) => 'layout' in node.props)).toBe(true)
    expect(animated.filter((node) => 'layout' in node.props).every((node) => node.props.exiting !== undefined)).toBe(true)
  })

  it('keeps the undo hold under reduced motion and fades the notice instantly', async () => {
    vi.useFakeTimers()
    mocks.reduceMotion.current = true
    render([MARTA])
    await press(chip('Marta'))
    await press(action('day.label.remove'))
    mocks.withTiming.mockClear()
    await act(async () => { vi.advanceTimersByTime(duration.labelUndoHold - 1) })
    expect(texts()).toContain('day.label.removed')
    expect(mocks.withTiming).not.toHaveBeenCalledWith(0, expect.anything())
    await act(async () => { vi.advanceTimersByTime(1) })
    expect(mocks.withTiming).toHaveBeenCalledWith(0, expect.objectContaining({ duration: 0 }))
  })

  it('Given light and dark, should render the same composition in both', () => {
    mocks.scheme.current = 'light'
    render([WORK, MARTA])
    const light = chips().map((node) => node.props.label)
    act(() => renderer.unmount())
    mocks.scheme.current = 'dark'
    render([WORK, MARTA])

    expect(chips().map((node) => node.props.label)).toEqual(light)
  })
})
