import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { spacing } from '@tides/styleguide'

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
    Platform: { OS: 'ios' },
    StyleSheet: { create: (styles: unknown) => styles },
  }
})

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))

vi.mock('../mini-label', () => ({
  MiniLabel: (props: Record<string, unknown>) => createElement('MiniLabel', props),
}))

import { ChipGroup } from './index'

const render = () => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(ChipGroup, {
        kind: 'person',
        label: 'People',
        children: [createElement('Chip', { key: 'a' }), createElement('Chip', { key: 'b' })],
      }),
    )
  })
  return renderer!.root
}

describe('[ChipGroup]', () => {
  it('Given a kind and chips, should put the mini label over a wrapping row of the chips', () => {
    const root = render()
    const [, row] = root.findAllByType('View' as never)

    expect(root.findByType('MiniLabel' as never).props).toMatchObject({ kind: 'person', label: 'People' })
    expect(row!.props.style).toEqual({
      flexDirection: 'row',
      flexWrap: 'wrap',
      columnGap: spacing[3],
      rowGap: spacing[3],
      marginTop: spacing[2],
    })
    expect(row!.findAllByType('Chip' as never)).toHaveLength(2)
  })
})
