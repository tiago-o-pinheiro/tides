import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { type Models } from '@tides/models'
import { palettes, sizes, spacing, typography } from '@tides/styleguide'

const mocks = vi.hoisted(() => ({
  page: {
    current: {
      label: null as Models.LabelPage['label'] | null,
      rows: [] as Models.LabelPageRow[],
      status: 'ready' as 'loading' | 'ready' | 'error',
    },
  },
  load: vi.fn(),
  scheme: { current: 'dark' as 'dark' | 'light' },
  cappedLineHeight: vi.fn((height: number) => height),
}))

vi.mock('react-native', () => {
  const primitive =
    (name: string) => (props: Record<string, unknown>) =>
      createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
    Pressable: primitive('Pressable'),
    StyleSheet: { create: <T,>(styles: T) => styles, absoluteFillObject: {} },
    FlatList: (props: {
      data: unknown[]
      renderItem: (info: { item: unknown; index: number }) => unknown
      ListHeaderComponent?: unknown
      ListFooterComponent?: unknown
    }) =>
      createElement(
        'FlatList',
        props,
        props.ListHeaderComponent as never,
        ...props.data.map((item, index) => props.renderItem({ item, index }) as never),
        props.ListFooterComponent as never,
      ),
  }
})
vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
  default: { View: (props: Record<string, unknown>) => createElement('AnimatedView', props) },
}))
vi.mock('expo-haptics', () => ({ impactAsync: vi.fn(() => Promise.resolve()), ImpactFeedbackStyle: { Light: 'light' } }))
vi.mock('@tides/ui', () => ({
  Plate: (props: Record<string, unknown>) =>
    createElement('Plate', props, (props as { children?: unknown }).children as never),
  QuietAction: (props: Record<string, unknown>) => createElement('QuietAction', props),
  usePressWash: () => ({ washStyle: {}, handlePressIn: vi.fn(), handlePressOut: vi.fn() }),
}))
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
vi.mock('../../../language', async () => {
  const { translate } = await vi.importActual<typeof import('@tides/translations')>('@tides/translations')
  return {
    useTranslate: () => (id: string, replace?: Record<string, string>) =>
      translate({ id: id as never, replace: replace ?? {} }, 'en'),
    useLanguage: () => ({ language: 'en' }),
  }
})
vi.mock('./hooks/use-label-page', () => ({
  useLabelPage: () => ({ ...mocks.page.current, load: mocks.load }),
}))
vi.mock('../../../../common/hooks/use-capped-line-height', () => ({
  useCappedLineHeight: mocks.cappedLineHeight,
}))
vi.mock('../diary/month-header', () => ({
  MonthHeader: (props: Record<string, unknown>) => createElement('MonthHeader', props),
}))

import { LabelPage } from './label-page'

const row = (moodEntryId: string, localDayKey: string, extras: Partial<Models.LabelPageRow> = {}): Models.LabelPageRow => ({
  moodEntryId,
  capturedAt: `${localDayKey}T12:00:00.000Z`,
  localDayKey,
  moodSlot: 1,
  descriptor: '',
  intensity: 3,
  span: `Quote ${moodEntryId}`,
  ...extras,
})

const NOW_YEAR = new Date().getFullYear()
const THEME_WORK = { labelId: 'l1', kind: 'theme', key: 'work', display: null }
const PERSON_MARTA = { labelId: 'l2', kind: 'person', key: 'marta', display: 'Marta' }

let renderer!: TestRenderer.ReactTestRenderer

const render = (props: Partial<React.ComponentProps<typeof LabelPage>> = {}) => {
  const handlers = { onBack: vi.fn(), onOpenDay: vi.fn() }
  act(() => {
    renderer = TestRenderer.create(createElement(LabelPage, { labelId: 'l1', ...handlers, ...props }))
  })
  return handlers
}

const setPage = (page: Partial<typeof mocks.page.current>) => {
  mocks.page.current = { label: THEME_WORK, rows: [], status: 'ready', ...page }
}

const all = (type: string) => renderer.root.findAllByType(type as never)
const textOf = () => all('Text').map((node) => node.props.children as string)
const flatList = () => all('FlatList')[0]

describe('[LabelPage]', () => {
  beforeEach(() => {
    mocks.load.mockClear()
    mocks.scheme.current = 'dark'
    setPage({})
  })

  it('leaves the back action to its surface while retaining the label header and forwarding scrolling', () => {
    const onScroll = vi.fn()
    render({ withBackAction: false, onScroll })
    expect(all('QuietAction')).toHaveLength(0)
    expect(all('Text').filter((node) => node.props.accessibilityRole === 'header')).toHaveLength(1)
    expect(flatList()?.props.onScroll).toBe(onScroll)
  })

  it('Given a theme, should head the page with its eyebrow, the theme name and the generic sub', () => {
    setPage({ rows: [row('a', `${NOW_YEAR}-10-03`)] })
    render()

    expect(textOf().slice(0, 3)).toEqual(['Theme', 'work', 'Days about this, in your words.'])
    const [eyebrow, title, sub] = all('Text')
    expect(eyebrow?.props).toMatchObject({
      style: { ...typography.eyebrow, color: palettes.dark.text.tertiary },
      maxFontSizeMultiplier: sizes.fontScaleCeiling.eyebrow,
    })
    expect(title?.props).toMatchObject({ accessibilityRole: 'header', maxFontSizeMultiplier: sizes.fontScaleCeiling.title })
    expect(Object.assign({}, ...title?.props.style)).toEqual({ ...typography.title1, color: palettes.dark.text.primary })
    expect(mocks.cappedLineHeight).toHaveBeenCalledWith(typography.title1.lineHeight, sizes.fontScaleCeiling.title)
    expect(sub?.props).toMatchObject({
      style: { ...typography.body, color: palettes.dark.text.secondary },
      maxFontSizeMultiplier: sizes.fontScaleCeiling.body,
    })
    expect(all('View').some((node) => node.props.style?.gap === spacing[1])).toBe(true)
  })

  it('Given a person, should head the page with the display form as stored', () => {
    setPage({ label: PERSON_MARTA, rows: [row('a', `${NOW_YEAR}-10-03`)] })
    render()

    expect(textOf().slice(0, 2)).toEqual(['Person', 'Marta'])
  })

  it('Given a theme key with no string, should name the page by its kind and show no eyebrow', () => {
    setPage({ label: { ...THEME_WORK, key: 'unknown-theme' } })
    render()

    expect(textOf()).toEqual(['Theme', 'Days about this, in your words.', 'No days have this label now.'])
    expect(all('Text')[0]?.props.accessibilityRole).toBe('header')
  })

  it('Given the label not loaded yet, should show the way back and no heading', () => {
    setPage({ label: null, status: 'loading' })
    render()

    expect(all('Text')).toHaveLength(0)
    expect(all('QuietAction').map((node) => node.props.label)).toEqual(['Back'])
  })

  it('Given «Volver», should call onBack', () => {
    const { onBack } = render()

    act(() => (all('QuietAction')[0]?.props.onPress as () => void)())

    expect(onBack).toHaveBeenCalledTimes(1)
  })

  it('Given rows across months, should head each month and hold its days in one plate', () => {
    setPage({
      rows: [row('a', `${NOW_YEAR}-10-20`), row('b', `${NOW_YEAR}-10-03`), row('c', `${NOW_YEAR - 1}-09-30`)],
    })
    render()

    expect(all('ChapterRubric')).toHaveLength(0)
    const headers = all('MonthHeader')
    expect(headers.map((node) => [node.props.monthIndex, node.props.year])).toEqual([[9, null], [8, NOW_YEAR - 1]])
    expect(headers.map((node) => node.props.afterCard)).toEqual([false, true])
    expect(headers.every((node) => node.props.gutter === false)).toBe(true)
    expect(all('Plate')).toHaveLength(2)
    expect(all('Pressable')).toHaveLength(3)
  })

  it('Given a day with a mood, should read date, mood word and the quote, and say all three to a screen reader', () => {
    setPage({ rows: [row('a', '2026-10-01', { moodSlot: 1, span: 'Otra vez la misma reunión.' })] })
    render()

    const pressable = all('Pressable')[0]
    const words = pressable!.findAllByType('Text' as never).map((node) => node.props.children)
    expect(words[0]).toBe('Thu 1 Oct')
    expect(words).toHaveLength(3)
    expect(words[2]).toBe('Otra vez la misma reunión.')
    expect(pressable?.props.accessibilityRole).toBe('button')
    expect(pressable?.props.accessibilityLabel).toBe(`Thu 1 Oct, ${words[1]}: Otra vez la misma reunión.`)
    const [date, mood] = pressable!.findAllByType('Text' as never)
    expect(date?.props.style).toMatchObject({ ...typography.eyebrowDate, color: palettes.dark.text.tertiaryOnSurface, fontVariant: ['tabular-nums'] })
    expect(mood?.props.style).toEqual([expect.objectContaining({ color: palettes.dark.text.primary }), { lineHeight: typography.journeyMoodWord.lineHeight }])
    expect(pressable!.findAllByType('View' as never).some((node) => node.props.style?.justifyContent === 'space-between')).toBe(true)
  })

  it('Given a day with no mood, should show no mood word and use the no-mood label', () => {
    setPage({ rows: [row('a', '2026-10-01', { moodSlot: null, descriptor: '', span: 'Solo palabras.' })] })
    render()

    expect(textOf().slice(-2)).toEqual(['Thu 1 Oct', 'Solo palabras.'])
    expect(all('Pressable')[0]?.props.accessibilityLabel).toBe('Thu 1 Oct: Solo palabras.')
  })

  it('Given a day pressed, should hand its id to onOpenDay', () => {
    setPage({ rows: [row('entry-9', '2026-10-01')] })
    const { onOpenDay } = render()

    act(() => (all('Pressable')[0]?.props.onPress as () => void)())

    expect(onOpenDay).toHaveBeenCalledWith('entry-9')
  })

  it('Given no onOpenDay, should leave the days inert', () => {
    setPage({ rows: [row('a', '2026-10-01')] })
    render({ onOpenDay: undefined })

    expect(all('Pressable')[0]?.props.disabled).toBe(true)
  })

  it('Given the list, should never show a count', () => {
    setPage({ rows: [row('a', '2026-10-01'), row('b', '2026-10-02')] })
    render()

    expect(textOf().some((text) => /\d+ (days|entries)/.test(String(text)))).toBe(false)
  })

  it('Given the end reached while ready, should load the next page', () => {
    setPage({ rows: [row('a', '2026-10-01')] })
    render()

    act(() => (flatList()?.props.onEndReached as () => void)())

    expect(mocks.load).toHaveBeenCalledTimes(1)
  })

  it('Given the end reached while in error, should not retry on its own', () => {
    setPage({ rows: [row('a', '2026-10-01')], status: 'error' })
    render()

    act(() => (flatList()?.props.onEndReached as () => void)())

    expect(mocks.load).not.toHaveBeenCalled()
  })

  it('Given a label with no days, should say so in one line', () => {
    render()

    expect(textOf()).toContain('No days have this label now.')
  })

  it('Given the first page still loading, should show neither the empty line nor the error', () => {
    setPage({ label: null, status: 'loading' })
    render()

    expect(textOf()).toEqual([])
  })

  it('Given an error, should show one line that retries when pressed', () => {
    setPage({ status: 'error' })
    render()

    const retry = all('QuietAction').find((node) => node.props.label === "Couldn’t show these days. Try again?")
    act(() => (retry?.props.onPress as () => void)())

    expect(mocks.load).toHaveBeenCalledTimes(1)
    expect(textOf()).not.toContain('No days have this label now.')
  })

  it('Given light and dark, should render the same days in both', () => {
    setPage({ rows: [row('a', '2026-10-01')] })
    mocks.scheme.current = 'light'
    render()
    const light = textOf()
    act(() => renderer.unmount())
    mocks.scheme.current = 'dark'
    render()

    expect(textOf()).toEqual(light)
  })
})
