import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return { View: primitive('View'), StyleSheet: { create: (styles: unknown) => styles } }
})
vi.mock('react-native-reanimated', () => ({
  default: { View: (props: Record<string, unknown>) => createElement('AnimatedView', props, props.children as ReactNode) },
  Easing: { bezier: () => (progress: number) => progress },
}))
vi.mock('@tides/ui', () => ({
  BoxHeader: (props: Record<string, unknown>) => createElement('BoxHeader', props),
  PlateGroup: (props: { children?: ReactNode; header?: ReactNode; footer?: ReactNode }) =>
    createElement('PlateGroup', props, props.header, props.children, props.footer),
}))
vi.mock('../../../language', () => ({
  useTranslate: () => (key: string) => key,
  useLanguage: () => ({ language: 'es' }),
}))
vi.mock('../../hooks/journey-date', () => ({
  formatCapturedDateLabel: (date: Date) => `date:${date.getDate()}`,
}))
vi.mock('./theme-row', () => ({ ThemeRow: (props: Record<string, unknown>) => createElement('ThemeRow', props) }))
vi.mock('./theme-chips', () => ({ ThemeChips: (props: Record<string, unknown>) => createElement('ThemeChips', props) }))
vi.mock('./themes-first-day', () => ({ ThemesFirstDay: () => createElement('ThemesFirstDay') }))

import { ThemesBox } from './themes-box'

const label = (labelId: string, kind: string, key: string, display: string | null = null): Models.LabelSummary => ({ labelId, kind, key, display })
const theme = (labelId: string, key: string, day: string) => ({
  label: label(labelId, 'theme', key),
  span: 'quoted words never shown',
  capturedAt: `${day}T20:00:00.000Z`,
  source: { kind: 'day' as const, id: `e-${labelId}`, localDayKey: day },
})

const overview = (overrides: Partial<Models.EchoesOverview> = {}): Models.EchoesOverview => ({
  themes: [theme('t1', 'work', '2026-11-06'), theme('t2', 'sleep', '2026-11-09')],
  people: [label('p1', 'person', 'marta', 'Marta')],
  places: [label('c1', 'place', 'gracia', 'Gràcia')],
  firstDayKey: null,
  ...overrides,
})

const mount = (props: Partial<Parameters<typeof ThemesBox>[0]> = {}) => {
  const onOpenLabel = vi.fn()
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(createElement(ThemesBox, { overview: overview(), onOpenLabel, ...props }))
  })
  return { root: tree.root, onOpenLabel }
}

describe('[ThemesBox]', () => {
  it('Given themes, people and places, should put the title in the group header, one door row per theme and the chip groups in the footer', () => {
    const { root, onOpenLabel } = mount()
    const group = root.findByType('PlateGroup' as never)

    expect(group.props.header.props.title).toBe('echoes.talked.title')
    expect(root.findAllByType('ThemeRow' as never).map((row) => row.props.dateLabel)).toEqual(['date:6', 'date:9'])
    expect(root.findAllByType('ThemeRow' as never).every((row) => row.props.quote === undefined)).toBe(true)
    expect(group.props.footer.props.groups.map((entry: { kind: string }) => entry.kind)).toEqual(['person', 'place'])
    expect(group.props.footer.props.onOpenLabel).toBe(onOpenLabel)
  })

  it('Given themes only, should draw no footer', () => {
    const { root } = mount({ overview: overview({ people: [], places: [] }) })

    expect(root.findByType('PlateGroup' as never).props.footer).toBeUndefined()
  })

  it('Given people only, should keep the header and chips with no rows', () => {
    const { root } = mount({ overview: overview({ themes: [], places: [] }) })

    expect(root.findAllByType('ThemeRow' as never)).toHaveLength(0)
    expect(root.findByType('ThemeChips' as never).props.groups).toHaveLength(1)
  })

  it('Given nothing yet on the first day, should show the boxed first-day hint', () => {
    const { root } = mount({ overview: overview({ themes: [], people: [], places: [] }), firstDay: true })

    expect(root.findAllByType('ThemesFirstDay' as never)).toHaveLength(1)
    expect(root.findAllByType('PlateGroup' as never)).toHaveLength(0)
  })

  it('Given nothing yet on a later day, should draw no box', () => {
    const { root } = mount({ overview: overview({ themes: [], people: [], places: [] }) })

    expect(root.findAllByType('AnimatedView' as never)).toHaveLength(0)
  })
})
