import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'
import { palettes, sizes, typography } from '@tides/styleguide'

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return { View: primitive('View'), Text: primitive('Text'), StyleSheet: { create: (styles: unknown) => styles } }
})
vi.mock('react-native-reanimated', () => ({
  default: { View: (props: Record<string, unknown>) => createElement('AnimatedView', props, props.children as ReactNode) },
  Easing: { bezier: () => (progress: number) => progress },
}))
vi.mock('@tides/ui', () => ({
  Button: (props: Record<string, unknown>) => createElement('Button', props),
  Plate: (props: Record<string, unknown>) => createElement('Plate', props, props.children as ReactNode),
  ChromeGlyph: (props: Record<string, unknown>) => createElement('ChromeGlyph', props),
}))
vi.mock('@tides/ui/theme', () => ({
  useTheme: () => ({ colors: palettes.dark, scheme: 'dark' }),
  byScheme: <T,>(build: (colors: unknown) => T) => () => build(palettes.dark),
}))
vi.mock('../../../../common/hooks/use-capped-line-height', () => ({ useCappedLineHeight: (lineHeight: number) => lineHeight }))
vi.mock('../../../language', () => ({
  useTranslate: () => (key: string, vars?: Record<string, string>) => (vars ? `${key}(${Object.values(vars).join('|')})` : key),
}))
vi.mock('../lib/weekly-range', () => ({ weeklyRangeLabel: (weekly: { contextJson?: { weekStart?: string } }) => (weekly.contextJson?.weekStart ? '3-9 NOV' : null) }))

import { LetterBox } from './letter-box'

const weekly = (overrides: Partial<Models.InsightItem> = {}) =>
  ({ id: 'w1', title: 'A week of small returns', body: 'First paragraph.\n\nSecond.', contextJson: { weekStart: '2026-11-03' }, ...overrides }) as Models.InsightItem

const mount = (item: Models.InsightItem | null, onOpen = vi.fn()) => {
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(createElement(LetterBox, { weekly: item, onOpen }))
  })
  return { root: tree.root, onOpen }
}

describe('[LetterBox]', () => {
  it('Given a letter, should show the dated eyebrow with the letter glyph, the title and one Read the letter button', () => {
    const { root } = mount(weekly())
    const texts = root.findAllByType('Text' as never)

    expect(root.findByType('ChromeGlyph' as never).props).toMatchObject({ name: 'letter', size: sizes.boxHeader.glyph })
    expect(texts.map((node) => node.props.children)).toEqual(['echoes.letter.eyebrow(3-9 NOV)', 'A week of small returns'])
    expect(texts[1]!.props.numberOfLines).toBe(2)
    expect(texts[1]!.props.maxFontSizeMultiplier).toBe(sizes.fontScaleCeiling.title)
    expect((texts[1]!.props.style as Record<string, unknown>[]).some((style) => style.fontFamily === typography.title3.fontFamily)).toBe(true)
    expect(root.findByType('Button' as never).props).toMatchObject({
      size: 'compact',
      variant: 'secondary',
      label: 'echoes.letter.read',
      accessibilityHint: 'A week of small returns',
    })
  })

  it('Given no range, should fall back to the plain letter title as the eyebrow', () => {
    const { root } = mount(weekly({ contextJson: {} as never }))

    expect(root.findAllByType('Text' as never)[0]!.props.children).toBe('echoes.letter.title')
  })

  it('Given the door, should open that letter and be the only target, with no opening paragraph shown', () => {
    const item = weekly()
    const { root, onOpen } = mount(item)

    act(() => root.findByType('Button' as never).props.onPress())

    expect(onOpen).toHaveBeenCalledWith(item)
    expect(root.findAllByType('Button' as never)).toHaveLength(1)
    expect(root.findAllByType('Text' as never).some((node) => String(node.props.children).includes('First paragraph'))).toBe(false)
  })

  it.each([null, weekly({ body: '   ' })])('Given no letter or a blank one, should draw no empty box', (item) => {
    expect(mount(item).root.findAllByType('Plate' as never)).toHaveLength(0)
  })
})
