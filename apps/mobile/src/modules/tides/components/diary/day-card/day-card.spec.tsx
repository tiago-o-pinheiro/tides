import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { describe, expect, it, vi } from 'vitest'
import { darkColors, sizes } from '@tides/styleguide'

const haptic = vi.hoisted(() => vi.fn(() => Promise.resolve()))

vi.mock('react-native', () => ({
  Text: 'Text', View: 'View',
  StyleSheet: { create: (value: unknown) => value },
}))
vi.mock('expo-haptics', () => ({ impactAsync: haptic, ImpactFeedbackStyle: { Light: 'light' } }))
vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (t: number) => t } }))
vi.mock('../../../../../common/hooks/use-capped-line-height', () => ({ useCappedLineHeight: (lineHeight: number) => lineHeight }))
vi.mock('../../../../../common/components/cell-image', () => ({
  CellThumb: 'CellThumb',
  CellFrame: 'CellFrame',
}))
vi.mock('@tides/ui', () => ({
  Plate: (props: { children?: ReactNode; variant?: string }) => createElement('Plate', props, props.children),
  Pressable: (props: { children?: ReactNode; onPress?: () => void }) => createElement('Pressable', props, props.children),
  MiniLabel: 'MiniLabel',
  OpenMark: 'OpenMark',
}))
vi.mock('@tides/ui/theme', () => ({
  useTheme: () => ({ scheme: 'dark', colors: darkColors }),
  byScheme: (build: (colors: typeof darkColors, scheme: 'dark') => unknown) => () => build(darkColors, 'dark'),
}))
vi.mock('../../../../language', () => ({
  useTranslate: () => (key: string, args?: Record<string, string>) => `${key}${args ? ` ${JSON.stringify(args)}` : ''}`,
}))

import type { DiaryDay } from '../../../hooks/diary-day-view'
import { DayCard } from './day-card'

const day: DiaryDay = {
  id: 'entry-1', capturedAt: '2026-10-15T09:00:00.000Z', captureLocalHour: null, dayKey: '2026-10-15', weekBucket: 'thisWeek',
  eyebrow: 'Today · Thu 15 Oct', a11yDate: 'Thu 15 Oct', isToday: true, mood: 'Even', moodIdx: 2,
  excerpt: 'Llego sin ganas de nada', title: 'A door left open', labels: [
    { labelId: 'l1', word: 'Work', kind: 'theme' }, { labelId: 'l2', word: 'Ana', kind: 'person' }, { labelId: 'l3', word: 'Home', kind: 'place' },
  ],
}

const mount = (props: Partial<Parameters<typeof DayCard>[0]> = {}) => {
  const onOpen = vi.fn()
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(createElement(DayCard, { day, onOpen, ...props }))
  })
  return { tree, onOpen }
}
const texts = (tree: TestRenderer.ReactTestRenderer) =>
  tree.root.findAllByType('Text' as never).map((node) => node.children.join(''))

const sticks = (tree: TestRenderer.ReactTestRenderer) =>
  tree.root.findAllByType('MiniLabel' as never).map((node) => `${node.props.kind}:${node.props.label}`)

describe('[DayCard]', () => {
  it('Given a card, should show eyebrow, mood word and the title, and never the excerpt', () => {
    const { tree } = mount()

    expect(texts(tree)).toEqual(['Today · Thu 15 Oct', 'Even', 'A door left open'])
    expect(texts(tree)).not.toContain('Llego sin ganas de nada')
  })

  it('Given a card, should clamp the title to two lines with capped font scale on every Text', () => {
    const { tree } = mount()
    const title = tree.root.findAllByType('Text' as never).find((node) => node.children.join('') === 'A door left open')

    expect(title!.props.numberOfLines).toBe(2)
    for (const node of tree.root.findAllByType('Text' as never)) {
      expect(node.props.maxFontSizeMultiplier).toBeGreaterThan(0)
    }
  })

  it('Given a card without a title, should show no title line', () => {
    const { tree } = mount({ day: { ...day, title: null } })

    expect(texts(tree)).toEqual(['Today · Thu 15 Oct', 'Even'])
  })

  it('Given labels, should show each as a mini label with its kind and no joined string', () => {
    const { tree } = mount()

    expect(sticks(tree)).toEqual(['theme:Work', 'person:Ana', 'place:Home'])
    expect(texts(tree).some((text) => text.includes(' · Ana'))).toBe(false)
  })

  it('Given three labels, should keep the first two whole and let only the last one shrink', () => {
    const { tree } = mount()
    const wrappers = tree.root.findAllByType('MiniLabel' as never).map((node) => node.parent!.props.style)

    expect(wrappers[0]).toMatchObject({ flexShrink: 0 })
    expect(wrappers[1]).toMatchObject({ flexShrink: 0 })
    expect(wrappers[2]).toMatchObject({ flexShrink: 1, minWidth: 0 })
    expect(tree.root.findByProps({ accessibilityElementsHidden: true }).props.style).toMatchObject({
      columnGap: sizes.miniLabel.gap,
      overflow: 'hidden',
    })
  })

  it('Given a mood, should draw its swatch at the diary mood dot size', () => {
    const { tree } = mount()
    const swatch = tree.root.findAll((node) => node.props.style?.[0]?.borderRadius !== undefined)[0]!.props.style[0]

    expect(swatch).toMatchObject({ width: 10, height: 10 })
  })

  it('Given a card, should read the title and labels aloud and not the excerpt', () => {
    const { tree } = mount()
    const label = tree.root.findAll((node) => typeof node.props.accessibilityLabel === 'string')[0]!.props.accessibilityLabel

    expect(label).toBe('Today · Thu 15 Oct, Even, A door left open, Work, Ana, Home')
  })

  it('Given a day, should sit on a card plate with no rail, node or open mark', () => {
    const { tree } = mount()

    expect(tree.root.findByType('Plate' as never).props.variant).toBe('card')
    expect(tree.root.findAllByType('OpenMark' as never)).toHaveLength(0)
  })

  it('Given an anniversary, should sit on a raised plate with its eyebrow and an open mark', () => {
    const { tree } = mount({ variant: 'anniversary', eyebrow: 'A week ago · Thu 8' })

    expect(tree.root.findByType('Plate' as never).props.variant).toBe('raised')
    expect(tree.root.findAllByType('OpenMark' as never)).toHaveLength(1)
    expect(texts(tree)[0]).toBe('A week ago · Thu 8')
    expect(texts(tree)).toContain('A door left open')
  })

  it('Given the card, should show no time string', () => {
    const { tree } = mount()

    expect(JSON.stringify(tree.toJSON())).not.toMatch(/\d{1,2}:\d{2}/)
  })

  it('Given a press anywhere on the card, should open that day with a light haptic', () => {
    const { tree, onOpen } = mount()

    act(() => tree.root.findByType('Pressable' as never).props.onPress())

    expect(onOpen).toHaveBeenCalledWith('entry-1')
    expect(haptic).toHaveBeenCalledWith('light')
  })

  it('Given a day, should show the 64 thumb at the left of the text for its hour and mood, with padding 12', () => {
    const { tree } = mount({ day: { ...day, captureLocalHour: 22 } })
    const row = tree.root.findByType('CellThumb' as never).parent!

    expect(tree.root.findByType('CellThumb' as never).props.cell).toEqual({ band: 'noche', word: 'bien' })
    expect(row.props.style).toMatchObject({ padding: 12, columnGap: sizes.cellImage.thumbGap })
    expect(row.children[0]).toBe(tree.root.findByType('CellThumb' as never))
    expect(tree.root.findAllByType('CellFrame' as never)).toHaveLength(0)
    expect(tree.root.findByType('Plate' as never).props.inset).toBe('none')
  })

  it('Given a day with no mood, should pick the sinpalabra thumb', () => {
    const { tree } = mount({ day: { ...day, moodIdx: null } })

    expect(tree.root.findByType('CellThumb' as never).props.cell.word).toBe('sinpalabra')
  })

  it('Given an unreadable capture time, should show no thumb', () => {
    const { tree } = mount({ day: { ...day, capturedAt: 'not-a-date' } })

    expect(tree.root.findAllByType('CellThumb' as never)).toHaveLength(0)
  })

  it('Given the image, should add nothing to the spoken label', () => {
    const { tree } = mount()
    const labels = tree.root.findAll((node) => typeof node.props.accessibilityLabel === 'string')

    expect(labels).toHaveLength(1)
    expect(labels[0]!.props.accessibilityLabel).toBe('Today · Thu 15 Oct, Even, A door left open, Work, Ana, Home')
  })

  it('Given an anniversary, should crop the cover 132 high at the top of the plate with only the top corners rounded and no thumb', () => {
    const { tree } = mount({ variant: 'anniversary' })
    const frame = tree.root.findByType('CellFrame' as never)

    expect(frame.props).toMatchObject({ height: 132, radius: 20, topOnly: true })
    expect(frame.parent!.children[0]).toBe(frame)
    expect(tree.root.findByType('Plate' as never).props.inset).toBe('none')
    expect(tree.root.findAllByType('CellThumb' as never)).toHaveLength(0)
  })

  it('Given an anniversary, should open the same day when pressed', () => {
    const { tree, onOpen } = mount({ variant: 'anniversary' })

    act(() => tree.root.findByType('Pressable' as never).props.onPress())

    expect(onOpen).toHaveBeenCalledWith('entry-1')
  })
})
