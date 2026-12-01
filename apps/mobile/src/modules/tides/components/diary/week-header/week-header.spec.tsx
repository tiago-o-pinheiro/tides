import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { describe, expect, it, vi } from 'vitest'
import { darkColors, layout, typography } from '@tides/styleguide'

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
vi.mock('../../../../language', () => ({ useTranslate: () => (key: string) => key }))
vi.mock('../../journey-light-reflection', () => ({ JourneyLightReflection: 'JourneyLightReflection' }))

import { WeekHeader } from './week-header'

const mount = (props: Parameters<typeof WeekHeader>[0]) => {
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(createElement(WeekHeader, props))
  })
  return tree
}
const flatten = (style: unknown): Record<string, unknown> =>
  Array.isArray(style) ? Object.assign({}, ...style.map(flatten)) : ((style ?? {}) as Record<string, unknown>)

describe('[WeekHeader]', () => {
  it('Given a week, should label it in the eyebrow register on one line at the card edge', () => {
    const tree = mount({ bucket: 'thisWeek', showRecap: false })
    const label = tree.root.findByType('Text' as never)

    expect(label.children.join('')).toBe('journey.section.thisWeek')
    expect(flatten(label.props.style)).toMatchObject({ fontFamily: 'DMSans-Medium', fontSize: typography.eyebrowDate.fontSize, textTransform: 'uppercase' })
    expect(label.props.numberOfLines).toBe(1)
    expect(flatten(tree.root.findByType('View' as never).props.style).paddingLeft).toBe(layout.screenGutter)
  })

  it('Given the first week, should put the recap under the label', () => {
    expect(mount({ bucket: 'thisWeek', showRecap: true }).root.findAllByType('JourneyLightReflection' as never)).toHaveLength(1)
    expect(mount({ bucket: 'lastWeek', showRecap: false }).root.findAllByType('JourneyLightReflection' as never)).toHaveLength(0)
  })

  it('Given a week after a card or not, should pad the top by 20 or 0', () => {
    const after = flatten(mount({ bucket: 'lastWeek', showRecap: false, afterCard: true }).root.findByType('View' as never).props.style)
    const first = flatten(mount({ bucket: 'thisWeek', showRecap: false }).root.findByType('View' as never).props.style)

    expect(after.paddingTop).toBe(20)
    expect(first.paddingTop).toBe(0)
  })
})
