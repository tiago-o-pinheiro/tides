import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return { View: primitive('View'), StyleSheet: { create: (styles: unknown) => styles } }
})

vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (progress: number) => progress } }))

import { TitleRow } from './title-row'

const render = (trailing?: ReactNode) => {
  let tree: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(
      createElement(TitleRow, { trailing, children: createElement('Title') }),
    )
  })
  return tree!
}

describe('[TitleRow]', () => {
  it('Given a trailing node, should lay lead and trailing in one top-aligned row with the lead taking the space', () => {
    const views = render(createElement('Trailing')).root.findAllByType('View' as never)

    expect(views[0]?.props.style).toMatchObject({ flexDirection: 'row', alignItems: 'flex-start' })
    expect(views[1]?.props.style).toMatchObject({ flex: 1, minWidth: 0 })
    expect(views).toHaveLength(3)
  })

  it('Given no trailing node, should render the lead alone', () => {
    expect(render().root.findAllByType('View' as never)).toHaveLength(2)
  })
})
