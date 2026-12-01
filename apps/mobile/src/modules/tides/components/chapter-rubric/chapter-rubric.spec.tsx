import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
    StyleSheet: { create: (styles: unknown) => styles },
  }
})
vi.mock('expo-linear-gradient', () => ({
  LinearGradient: (props: Record<string, unknown>) => createElement('LinearGradient', props),
}))
vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (t: number) => t } }))

import { spacing } from '@tides/styleguide'
import { ChapterRubric } from './chapter-rubric'

type Props = Omit<Parameters<typeof ChapterRubric>[0], 'children'>

const rowStyleOf = (props: Props): Record<string, unknown> => {
  let tree: TestRenderer.ReactTestRenderer | null = null
  act(() => {
    tree = TestRenderer.create(createElement(ChapterRubric, { ...props, children: 'Mirrors' }))
  })
  const row = (tree as unknown as TestRenderer.ReactTestRenderer).root.findAll(
    (node) => String(node.type) === 'View',
  )[0]
  return Object.assign({}, ...[row?.props.style].flat(Infinity).filter(Boolean))
}

describe('[ChapterRubric]', () => {
  it('Given no gutter prop, should pad itself on both sides as every full-bleed host expects', () => {
    const style = rowStyleOf({})

    expect(style.paddingLeft).toBe(spacing[6])
    expect(style.paddingRight).toBe(spacing[6])
  })

  it('Given an indent with the gutter, should add the indent to the left only', () => {
    const style = rowStyleOf({ indent: spacing[3] })

    expect(style.paddingLeft).toBe(spacing[6] + spacing[3])
    expect(style.paddingRight).toBe(spacing[6])
  })

  it('Given gutter={false}, should drop both side paddings and keep the indent', () => {
    expect(rowStyleOf({ gutter: false })).toMatchObject({ paddingLeft: 0, paddingRight: 0 })
    expect(rowStyleOf({ gutter: false, indent: spacing[3] })).toMatchObject({
      paddingLeft: spacing[3],
      paddingRight: 0,
    })
  })

  it('Given gutter={false} as the first rubric, should keep the top and bottom paddings that bind it to what follows', () => {
    expect(rowStyleOf({ gutter: false, first: true })).toMatchObject({
      paddingTop: spacing[6],
      paddingBottom: spacing[3],
    })
  })
})
