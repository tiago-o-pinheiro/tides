import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { type Models } from '@tides/models'
import { palettes, sizes, typography } from '@tides/styleguide'

const mocks = vi.hoisted(() => ({
  fontScale: 1,
  haptic: vi.fn(() => Promise.resolve()),
  pressIn: vi.fn(),
  pressOut: vi.fn(),
  washStyle: { opacity: 0.5 },
  cappedLineHeight: vi.fn((lineHeight: number, ceiling: number) => lineHeight * Math.min(mocks.fontScale, ceiling)),
}))

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
    Pressable: primitive('Pressable'),
    StyleSheet: { create: <T,>(styles: T) => styles, absoluteFillObject: { position: 'absolute' } },
  }
})
vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
  default: { View: (props: Record<string, unknown>) => createElement('AnimatedView', props) },
}))
vi.mock('expo-haptics', () => ({ impactAsync: mocks.haptic, ImpactFeedbackStyle: { Light: 'light' } }))
vi.mock('@tides/ui', () => ({
  usePressWash: () => ({ washStyle: mocks.washStyle, handlePressIn: mocks.pressIn, handlePressOut: mocks.pressOut }),
}))
vi.mock('@tides/ui/theme', async () => {
  const { palettes } = await vi.importActual<typeof import('@tides/styleguide')>('@tides/styleguide')
  return {
    useTheme: () => ({ colors: palettes.dark, scheme: 'dark' }),
    byScheme: <T,>(build: (colors: unknown, scheme: string) => T) => (scheme: 'dark' | 'light') => build(palettes[scheme], scheme),
  }
})
vi.mock('../../../../../common/hooks/use-capped-line-height', () => ({ useCappedLineHeight: mocks.cappedLineHeight }))
vi.mock('../../../../language', () => ({ useTranslate: () => (key: string) => key }))

import { LabelPageRow } from './label-page-row'

const row: Models.LabelPageRow = {
  moodEntryId: 'e1', capturedAt: '2026-10-15T12:00:00.000Z', localDayKey: '2026-10-15',
  moodSlot: 1, descriptor: '', intensity: 3, span: 'Llego sin ganas de nada.',
}

const mount = (onOpenDay?: (id: string) => void, first = false) => {
  let tree!: TestRenderer.ReactTestRenderer
  act(() => { tree = TestRenderer.create(createElement(LabelPageRow, { row, first, onOpenDay })) })
  return tree
}
const flat = (style: unknown): Record<string, unknown> => Object.assign({}, ...[style].flat(Infinity).filter(Boolean) as object[])

beforeEach(() => { mocks.fontScale = 1; mocks.haptic.mockClear(); mocks.pressIn.mockClear(); mocks.pressOut.mockClear() })

describe('[LabelPageRow] press', () => {
  it('Given a press, should wire the wash handlers from usePressWash onto the row', () => {
    const tree = mount(vi.fn())
    const pressable = tree.root.findByType('Pressable' as never)
    expect(pressable.props.onPressIn).toBe(mocks.pressIn)
    expect(pressable.props.onPressOut).toBe(mocks.pressOut)
  })

  it('Given the row, should render the wash as the first child, under the divider, in the press-wash ink', () => {
    const tree = mount(vi.fn(), false)
    const pressable = tree.root.findByType('Pressable' as never)
    const everyNode = pressable.findAll(() => true)
    const wash = pressable.findByType('AnimatedView' as never)
    const divider = everyNode.find((node) => node.props.style !== undefined && flat(node.props.style).height === 1)!
    expect(everyNode.indexOf(wash)).toBeLessThan(everyNode.indexOf(divider))
    expect(flat(wash.props.style)).toMatchObject({ backgroundColor: palettes.dark.material.cardWashPress, opacity: 0.5 })
    expect(wash.props.pointerEvents).toBe('none')
    expect(divider.props.pointerEvents).toBe('none')
  })

  it('Given a press, should fire the Light haptic and then open the day', () => {
    const onOpenDay = vi.fn()
    const tree = mount(onOpenDay)
    act(() => tree.root.findByType('Pressable' as never).props.onPress())
    expect(mocks.haptic).toHaveBeenCalledWith('light')
    expect(mocks.haptic.mock.invocationCallOrder[0]!).toBeLessThan(onOpenDay.mock.invocationCallOrder[0]!)
    expect(onOpenDay).toHaveBeenCalledWith('e1')
  })

  it('Given the row, should never scale: no transform on the pressable', () => {
    const tree = mount(vi.fn())
    const style = tree.root.findByType('Pressable' as never).props.style
    expect(typeof style).not.toBe('function')
    expect(flat(style).transform).toBeUndefined()
  })
})

describe('[LabelPageRow] type', () => {
  it('Given a font scale of 2, should give the quote and the mood word the capped line height, not the raw one', () => {
    mocks.fontScale = 2
    const tree = mount(vi.fn())
    const texts = tree.root.findAllByType('Text' as never)
    const quote = texts.find((node) => node.children.join('') === row.span)!
    const mood = texts.find((node) => node.children.join('') === 'journey.mood.word.1' || node.props.style && flat(node.props.style).fontFamily === typography.journeyMoodWord.fontFamily)!
    expect(flat(quote.props.style).lineHeight).toBe(typography.reading.lineHeight * sizes.fontScaleCeiling.body)
    expect(flat(mood.props.style).lineHeight).toBe(typography.journeyMoodWord.lineHeight * sizes.fontScaleCeiling.body)
    expect(mocks.cappedLineHeight).toHaveBeenCalledWith(typography.reading.lineHeight, sizes.fontScaleCeiling.body)
  })

  it('Given any text, should carry a font-scale ceiling', () => {
    const tree = mount(vi.fn())
    expect(tree.root.findAllByType('Text' as never).every((node) => typeof node.props.maxFontSizeMultiplier === 'number')).toBe(true)
  })
})
