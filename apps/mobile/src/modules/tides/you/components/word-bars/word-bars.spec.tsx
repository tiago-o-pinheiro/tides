import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { dictionaries } from '@tides/translations'
import { darkColors, sizes } from '@tides/styleguide'

const screen = vi.hoisted(() => ({ fontScale: 1 }))

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
    StyleSheet: { create: (styles: unknown) => styles },
    Platform: { OS: 'ios', select: (spec: Record<string, unknown>) => spec.ios },
    useWindowDimensions: () => ({ fontScale: screen.fontScale, width: 390, height: 844, scale: 3 }),
  }
})

vi.mock('react-native-reanimated', () => ({ default: {}, Easing: { bezier: () => (progress: number) => progress } }))

vi.mock('@tides/ui', () => ({
  Plate: (props: { children?: ReactNode }) => createElement('Plate', props, props.children),
}))

vi.mock('../../../../language', () => ({
  useTranslate: () => (id: keyof typeof dictionaries.en, replace?: Record<string, string>) => {
    const template = dictionaries.en[id]
    return Object.entries(replace ?? {}).reduce(
      (text, [key, value]) => text.replace('${' + key + '}', value),
      typeof template === 'string' ? template : id,
    )
  },
}))

import { WordBars } from './word-bars'

type Rows = Parameters<typeof WordBars>[0]['rows']

const flatten = (style: unknown): Record<string, unknown> => {
  if (Array.isArray(style)) {
    return style.reduce<Record<string, unknown>>((merged, entry) => ({ ...merged, ...flatten(entry) }), {})
  }
  if (style === null || typeof style !== 'object') return {}
  return style as Record<string, unknown>
}

const render = (rows: Rows, state: 'ready' | 'unavailable' = 'ready', totalDays = 13) => {
  let tree: TestRenderer.ReactTestRenderer | null = null
  act(() => {
    tree = TestRenderer.create(createElement(WordBars, { rows, state, totalDays }))
  })
  if (!tree) throw new Error('WordBars did not render')
  return tree as TestRenderer.ReactTestRenderer
}

const textOf = (tree: TestRenderer.ReactTestRenderer): string =>
  JSON.stringify(tree.toJSON())

const labelled = (tree: TestRenderer.ReactTestRenderer) =>
  tree.root.findAll((node) => typeof node.type === 'string' && typeof node.props.accessibilityLabel === 'string')

const ROWS: Rows = [
  { slot: 3, days: 9, latest: 3 },
  { slot: 2, days: 3, latest: 2 },
  { slot: 0, days: 1, latest: 1 },
]

describe('[WordBars]', () => {
  it('Given three or more days, should lead with the most chosen word', () => {
    const tree = render(ROWS)

    expect(textOf(tree)).toContain(dictionaries.en['today.mood.3'])
    expect(textOf(tree)).toContain('The word you chose most: ')
  })

  it('Given rows, should size each bar by days over the largest count with no track behind it', () => {
    const tree = render(ROWS)
    const bars = tree.root.findAll(
      (node) => typeof node.type === 'string' && flatten(node.props.style).height === sizes.you.barHeight,
    )

    expect(bars.map((bar) => flatten(bar.props.style).width)).toEqual(['100%', '33%', '11%'])
    expect(bars.map((bar) => flatten(bar.props.style).backgroundColor)).toEqual([
      darkColors.orb.tide.mapCore,
      darkColors.orb.neutral.mapCore,
      darkColors.orb.great.mapCore,
    ])
  })

  it('Given a single day, should read the singular count', () => {
    const tree = render(ROWS)

    expect(textOf(tree)).toContain('1 day')
    expect(textOf(tree)).toContain('9 days')
  })

  it('Given fewer than three days with a word, should show only the empty line', () => {
    const tree = render([{ slot: 3, days: 2, latest: 2 }], 'ready', 2)

    expect(textOf(tree)).toContain(dictionaries.en['you.words.empty'])
    expect(textOf(tree)).not.toContain('The word you chose most')
    expect(textOf(tree)).not.toContain(dictionaries.en['you.words.foot'])
  })

  it('Given two words on each of two days, should count distinct days and show only the empty line', () => {
    const tree = render([{ slot: 3, days: 2, latest: 2 }, { slot: 1, days: 2, latest: 1 }], 'ready', 2)

    expect(textOf(tree)).toContain(dictionaries.en['you.words.empty'])
    expect(textOf(tree)).not.toContain('The word you chose most')
  })

  it('Given no rows, should show the empty line', () => {
    expect(textOf(render([]))).toContain(dictionaries.en['you.words.empty'])
  })

  it('Given an error with nothing cached, should say so in a polite live region', () => {
    const tree = render([], 'unavailable')
    const note = tree.root.findAll((node) => node.props.accessibilityLiveRegion === 'polite')

    expect(note.length).toBeGreaterThan(0)
    expect(textOf(tree)).toContain(dictionaries.en['you.words.unavailable'])
  })

  it('Given a screen reader, should announce each row as one label and hide the bar', () => {
    const tree = render(ROWS)
    const labels = labelled(tree).map((node) => node.props.accessibilityLabel)

    expect(labels).toEqual([
      `${dictionaries.en['today.mood.3']}, 9 days`,
      `${dictionaries.en['today.mood.2']}, 3 days`,
      `${dictionaries.en['today.mood.0']}, 1 day`,
    ])
    const hidden = tree.root.findAll((node) => typeof node.type === 'string' && node.props.accessibilityElementsHidden === true)
    expect(hidden).toHaveLength(3)
  })

  it('Given a font scale above the stack threshold, should stack the word over the bar', () => {
    screen.fontScale = 1
    const rowDirection = (tree: TestRenderer.ReactTestRenderer) =>
      flatten(labelled(tree)[0]?.props.style).flexDirection

    expect(rowDirection(render(ROWS))).toBe('row')
    screen.fontScale = sizes.you.stackFontScale + 0.1
    expect(rowDirection(render(ROWS))).toBe('column')
    screen.fontScale = 1
  })
})
