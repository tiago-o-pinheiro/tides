import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    View: primitive('View'),
    StyleSheet: { create: (styles: unknown) => styles },
    Platform: { OS: 'ios', select: (spec: Record<string, unknown>) => spec.ios },
  }
})

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))

vi.mock('../../../../language', () => ({ useTranslate: () => (id: string) => id }))

vi.mock('../natal-wheel', () => ({
  NatalWheel: (props: Record<string, unknown>) => createElement('NatalWheel', props),
}))

vi.mock('@tides/ui', () => ({
  SectionHeader: (props: Record<string, unknown>) => createElement('SectionHeader', props),
  PlateGroup: (props: Record<string, unknown>) =>
    createElement('PlateGroup', props, (props as { children?: ReactNode }).children),
  PlateRow: (props: Record<string, unknown>) =>
    createElement('PlateRow', {
      ...props,
      leading: undefined,
      trailing: undefined,
    }, props.leading as ReactNode, props.trailing as ReactNode),
  RowChevron: () => createElement('RowChevron'),
}))

import { sizes } from '@tides/styleguide'
import { ThemeProvider } from '@tides/ui/theme'
import { NatalRow } from './natal-row'

const MODEL = { ascendant: 255.75, midheaven: 169.3, bodies: [] } as const

const render = (onPress: () => void = () => {}) => {
  let tree: TestRenderer.ReactTestRenderer | null = null
  act(() => {
    tree = TestRenderer.create(
      createElement(ThemeProvider, {
        scheme: 'dark',
        children: createElement(NatalRow, { model: MODEL as never, onPress }),
      }),
    )
  })
  if (!tree) throw new Error('NatalRow did not render')
  return (tree as TestRenderer.ReactTestRenderer).root
}

describe('[NatalRow]', () => {
  it('Given astrology in effect, should head one row group with the natal eyebrow', () => {
    const root = render()

    expect(root.findByType('SectionHeader' as never).props.title).toBe('tu.natal.eyebrow')
    expect(root.findAllByType('PlateRow' as never)).toHaveLength(1)
    expect(root.findByType('PlateRow' as never).props.label).toBe('you.natal.row')
    expect(root.findByType('PlateRow' as never).props.accessibilityHint).toBe('you.natal.door.a11y')
  })

  it('Given the row, should lead with the mini wheel in the 40 tile and end with the open mark', () => {
    const root = render()
    const wheel = root.findByType('NatalWheel' as never)

    expect(wheel.props.variant).toBe('mini')
    expect(wheel.props.size).toBe(sizes.you.essayTile)
    expect(wheel.props.model).toBe(MODEL)
    expect(root.findAllByType('RowChevron' as never)).toHaveLength(1)
  })

  it('Given a press on the row, should call onPress once', () => {
    const onPress = vi.fn()
    const root = render(onPress)

    act(() => {
      root.findByType('PlateRow' as never).props.onPress()
    })

    expect(onPress).toHaveBeenCalledTimes(1)
  })
})
