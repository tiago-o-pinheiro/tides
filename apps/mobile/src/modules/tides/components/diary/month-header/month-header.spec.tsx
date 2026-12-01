import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { describe, expect, it, vi } from 'vitest'
import { darkColors, typography } from '@tides/styleguide'

const language = vi.hoisted(() => ({ current: 'en' }))

vi.mock('react-native', () => ({
  Text: 'Text', View: 'View',
  StyleSheet: { create: (value: unknown) => value },
  Platform: { OS: 'ios', select: (spec: Record<string, unknown>) => spec.ios },
}))
vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (t: number) => t } }))
vi.mock('@tides/ui/theme', () => ({
  useTheme: () => ({ scheme: 'dark', colors: darkColors }),
  byScheme: (build: (colors: typeof darkColors, scheme: 'dark') => unknown) => () => build(darkColors, 'dark'),
}))
vi.mock('../../../../language', () => ({
  useTranslate: () => (key: string) => (language.current === 'es' ? 'septiembre' : key === 'month.9' ? 'October' : 'September'),
  useLanguage: () => ({ language: language.current }),
}))
vi.mock('../../../lib/month-key', () => ({ bareMonthKey: (index: number) => `month.${index}` }))

import { MonthHeader } from './month-header'

const mount = (props: Parameters<typeof MonthHeader>[0]) => {
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(createElement(MonthHeader, props))
  })
  return tree
}
const flatten = (style: unknown): Record<string, unknown> =>
  Array.isArray(style) ? Object.assign({}, ...style.map(flatten)) : ((style ?? {}) as Record<string, unknown>)

describe('[MonthHeader]', () => {
  it("Given the current year, should keep the month's proper-noun case, upright 500 title3, with no year", () => {
    const tree = mount({ monthIndex: 9, year: null })
    const text = tree.root.findByType('Text' as never)

    expect(text.children.join('')).toBe('October')
    expect(flatten(text.props.style)).toMatchObject({ fontFamily: 'CormorantGaramond-Medium', fontSize: typography.title3.fontSize })
    expect(text.props.accessibilityRole).toBe('header')
    expect(text.props.maxFontSizeMultiplier).toBeGreaterThan(0)
  })

  it('Given another year in Spanish, should capitalise a lowercase month with the locale and append the year', () => {
    language.current = 'es'
    const tree = mount({ monthIndex: 8, year: 2025 })
    language.current = 'en'

    expect(tree.root.findByType('Text' as never).children.join('')).toBe('Septiembre 2025')
  })

  it('Given any month, should render no style with a background colour', () => {
    const tree = mount({ monthIndex: 9, year: null })

    for (const node of tree.root.findAll(() => true)) {
      expect(flatten(node.props.style)).not.toHaveProperty('backgroundColor')
    }
  })

  it('Given a month after a card or not, should pad the top by 36 or 24', () => {
    const after = flatten(mount({ monthIndex: 9, year: null, afterCard: true }).root.findByType('View' as never).props.style)
    const first = flatten(mount({ monthIndex: 9, year: null }).root.findByType('View' as never).props.style)

    expect(after.paddingTop).toBe(36)
    expect(first.paddingTop).toBe(24)
  })
})

describe('[MonthHeader] gutter', () => {
  it('Given gutter false, should drop the horizontal padding so it sits flush in a padded list', () => {
    const tree = mount({ monthIndex: 9, year: null, gutter: false })
    const band = tree.root.findByType('View' as never)

    expect(flatten(band.props.style)).toMatchObject({ paddingHorizontal: 0 })
  })
})
