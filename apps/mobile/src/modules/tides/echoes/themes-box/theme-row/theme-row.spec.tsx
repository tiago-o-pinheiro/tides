import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'
import { palettes, sizes } from '@tides/styleguide'

vi.mock('react-native', () => ({
  View: 'View',
  Text: 'Text',
  StyleSheet: { create: (styles: unknown) => styles },
}))
vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (progress: number) => progress } }))
vi.mock('@tides/ui', () => ({
  PlateRow: (props: Record<string, unknown>) => createElement('PlateRow', props),
  ChromeGlyph: 'ChromeGlyph',
  RowChevron: 'RowChevron',
}))
vi.mock('@tides/ui/theme', () => ({
  useTheme: () => ({ colors: palettes.dark, scheme: 'dark' }),
  byScheme: <T,>(build: (colors: unknown) => T) => () => build(palettes.dark),
}))
vi.mock('../../../../language', () => ({
  useTranslate: () => (key: string, vars?: Record<string, string>) => (vars ? `${key}(${Object.values(vars).join('|')})` : key),
}))

import { ThemeRow } from './theme-row'

const LABEL: Models.LabelSummary = { labelId: 'l1', kind: 'theme', key: 'work', display: null }

const mount = (onOpenLabel = vi.fn()) => {
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(createElement(ThemeRow, { label: LABEL, word: 'trabajo', dateLabel: 'Jue 6 nov', onOpenLabel }))
  })
  return { row: tree.root.findByType('PlateRow' as never), onOpenLabel }
}

describe('[ThemeRow]', () => {
  it('Given a theme, should be one whole-row door that names the word and its last day', () => {
    const { row } = mount()

    expect(row.props).toMatchObject({
      label: 'trabajo',
      accessibilityLabel: 'trabajo, Jue 6 nov',
      accessibilityHint: 'day.label.see(trabajo)',
    })
    expect(row.props.leading.props).toMatchObject({ name: 'theme', size: sizes.themeRow.glyph })
  })

  it('Given the row is pressed, should open that label page', () => {
    const { row, onOpenLabel } = mount()

    act(() => row.props.onPress())

    expect(onOpenLabel).toHaveBeenCalledWith(LABEL)
  })

  it('Given the date, should sit under the label as a date sub and end in one row chevron', () => {
    const { row } = mount()

    expect(row.props).toMatchObject({ sub: 'Jue 6 nov', subRole: 'date' })
    expect(row.props.labelRole).toBeUndefined()
    expect(row.props.trailing.type).toBe('RowChevron')
  })
})
