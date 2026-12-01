import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { describe, expect, it, vi } from 'vitest'
import { darkColors, layout, radius, sizes, typography } from '@tides/styleguide'

const mocks = vi.hoisted(() => ({
  haptic: vi.fn(() => Promise.resolve()),
  setFocus: vi.fn(),
}))

vi.mock('react-native', () => ({
  Text: 'Text', View: 'View',
  AccessibilityInfo: { setAccessibilityFocus: mocks.setFocus },
  findNodeHandle: () => 7,
  StyleSheet: { create: (value: unknown) => value },
}))
vi.mock('expo-haptics', () => ({ impactAsync: mocks.haptic, ImpactFeedbackStyle: { Light: 'light' } }))
vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (t: number) => t } }))
vi.mock('@tides/ui', () => ({
  ChromeGlyph: (props: Record<string, unknown>) => createElement('ChromeGlyph', props),
  Pressable: (props: { children?: ReactNode; onPress?: () => void }) => createElement('Pressable', props, props.children),
}))
vi.mock('@tides/ui/theme', () => ({
  useTheme: () => ({ scheme: 'dark', colors: darkColors }),
  byScheme: (build: (colors: typeof darkColors, scheme: 'dark') => unknown) => () => build(darkColors, 'dark'),
}))
vi.mock('../../../../language', () => ({ useTranslate: () => (key: string) => key }))
vi.mock('../../../../../common/hooks/use-capped-line-height', () => ({
  useCappedLineHeight: (lineHeight: number) => lineHeight,
}))

import type { DiaryNight } from '../../../hooks/diary-night-view'
import { NightBand } from './night-band'

const dreamNight: DiaryNight = {
  dayKey: '2026-10-14', weekBucket: 'thisWeek', kind: 'dream', dreamId: 'dream-1', pending: false, eyebrow: 'The night of Tue',
  word: 'Heavy', text: 'A field of water', a11yLabel: 'open',
}
const doorNight: DiaryNight = {
  dayKey: '2026-10-15', weekBucket: 'thisWeek', kind: 'door', dreamId: null, pending: false, eyebrow: 'Last night', word: '', text: '', a11yLabel: 'door',
}

const mount = (night: DiaryNight, focused = false) => {
  const onOpenDream = vi.fn()
  const onComposeDream = vi.fn()
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(
      createElement(NightBand, { night, focused, onOpenDream, onComposeDream }),
      { createNodeMock: () => ({}) },
    )
  })
  return { tree, onOpenDream, onComposeDream }
}
const texts = (tree: TestRenderer.ReactTestRenderer) =>
  tree.root.findAllByType('Text' as never).map((node) => node.children.join(''))

describe('[NightBand]', () => {
  it('Given the door, should offer to note a dream and compose for that night', () => {
    const { tree, onComposeDream } = mount(doorNight)

    act(() => tree.root.findByType('Pressable' as never).props.onPress())

    expect(texts(tree)).toEqual(['Last night', 'journey.night.door'])
    expect(onComposeDream).toHaveBeenCalledWith('2026-10-15')
  })

  it('Given the door, should draw a radius-16 plate on the night band with the write glyph and no moon', () => {
    const { tree } = mount(doorNight)
    const band = tree.root.findAllByType('View' as never).find((node) => node.props.accessibilityRole === 'button')
    const glyph = tree.root.findByType('ChromeGlyph' as never)

    expect(band!.props.style).toMatchObject({
      backgroundColor: darkColors.band.night,
      borderRadius: radius.xl,
      marginHorizontal: layout.screenGutter,
    })
    expect(glyph.props).toMatchObject({ name: 'write', size: sizes.dayPage.unfoldGlyph })
    expect(tree.root.findAllByType('MoonCrescentGlyph' as never)).toHaveLength(0)
  })

  it('Given the door, should set «Anotar un sueño» as a text action', () => {
    const { tree } = mount(doorNight)
    const label = tree.root.findAllByType('Text' as never).find((node) => node.children.join('') === 'journey.night.door')

    expect(label!.props.style).toMatchObject({
      fontFamily: typography.action.fontFamily,
      fontSize: typography.action.fontSize,
    })
  })

  it('Given a dream, should set the word as the Diario mood word and the text as the person words', () => {
    const { tree } = mount(dreamNight)
    const find = (value: string) => tree.root.findAllByType('Text' as never).find((node) => node.children.join('') === value)

    expect(find('Heavy')!.props.style).toMatchObject({ fontFamily: typography.journeyMoodWord.fontFamily })
    expect(Object.assign({}, ...find('A field of water')!.props.style)).toMatchObject({
      fontFamily: typography.readingSmall.fontFamily,
      fontSize: typography.readingSmall.fontSize,
    })
  })

  it('Given a dream, should show its night, word and two lines of text, with no labels or support chips', () => {
    const { tree, onOpenDream } = mount(dreamNight)
    const preview = tree.root.findAllByType('Text' as never).find((node) => node.children.join('') === 'A field of water')

    act(() => tree.root.findByType('Pressable' as never).props.onPress())

    expect(texts(tree)).toEqual(['The night of Tue', 'Heavy', 'A field of water'])
    expect(preview!.props.numberOfLines).toBe(2)
    expect(onOpenDream).toHaveBeenCalledWith('dream-1')
  })

  it('Given a dream still waiting in the outbox, should not open a page that does not exist yet', () => {
    const { tree, onOpenDream } = mount({ ...dreamNight, pending: true, dreamId: 'pending:1' })

    act(() => tree.root.findByType('Pressable' as never).props.onPress())

    expect(onOpenDream).not.toHaveBeenCalled()
  })

  it('Given a band that was just arrived at, should take screen reader focus', () => {
    mount(dreamNight, true)

    expect(mocks.setFocus).toHaveBeenCalledWith(7)
  })
})
