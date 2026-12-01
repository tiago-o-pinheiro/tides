import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'
import { palettes } from '@tides/styleguide'

vi.mock('react-native', () => ({
  View: (props: { children?: ReactNode }) => createElement('View', props, props.children),
  StyleSheet: { create: (styles: unknown) => styles },
}))
vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (progress: number) => progress } }))
vi.mock('@tides/ui', () => ({
  ChipGroup: (props: { children?: ReactNode }) => createElement('ChipGroup', props, props.children),
  LabelChip: (props: Record<string, unknown>) => createElement('LabelChip', props),
}))
vi.mock('@tides/ui/theme', () => ({
  useTheme: () => ({ colors: palettes.dark, scheme: 'dark' }),
  byScheme: <T,>(build: (colors: unknown) => T) => () => build(palettes.dark),
}))
vi.mock('../../../../language', () => ({ useTranslate: () => (key: string) => key }))

import { ThemeChips } from './theme-chips'

const label = (labelId: string, display: string): Models.LabelSummary => ({ labelId, kind: 'person', key: display, display })

describe('[ThemeChips]', () => {
  it('Given people and places, should name each group and carry the type glyph and kind on every chip', () => {
    const onOpenLabel = vi.fn()
    let tree!: TestRenderer.ReactTestRenderer
    act(() => {
      tree = TestRenderer.create(
        createElement(ThemeChips, {
          groups: [
            { kind: 'person', labels: [{ label: label('p1', 'Marta'), word: 'Marta' }] },
            { kind: 'place', labels: [{ label: label('c1', 'Gràcia'), word: 'Gràcia' }] },
          ],
          onOpenLabel,
        }),
      )
    })
    const groups = tree.root.findAllByType('ChipGroup' as never)
    const chips = tree.root.findAllByType('LabelChip' as never)

    expect(groups.map((group) => [group.props.kind, group.props.label])).toEqual([
      ['person', 'day.labels.kind.person'],
      ['place', 'day.labels.kind.place'],
    ])
    expect(chips.map((chip) => [chip.props.kind, chip.props.kindLabel, chip.props.label])).toEqual([
      ['person', 'day.labels.kind.person', 'Marta'],
      ['place', 'day.labels.kind.place', 'Gràcia'],
    ])
    act(() => chips[0]!.props.onPress())
    expect(onOpenLabel).toHaveBeenCalledWith(label('p1', 'Marta'))
  })
})
