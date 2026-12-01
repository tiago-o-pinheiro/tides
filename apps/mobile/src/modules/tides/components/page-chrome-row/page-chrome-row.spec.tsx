import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { layout, sizes } from '@tides/styleguide'

vi.mock('react-native', () => ({
  View: (props: Record<string, unknown>) =>
    createElement('View', props, (props as { children?: never }).children),
  StyleSheet: { create: (styles: unknown) => styles },
}))
vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (progress: number) => progress } }))
vi.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 59, bottom: 34 }) }))

import { PageChromeRow } from './page-chrome-row'

const render = () => {
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(createElement(PageChromeRow, { children: createElement('Disc') }))
  })
  return tree.root.findAllByType('View' as never) as [TestRenderer.ReactTestInstance, TestRenderer.ReactTestInstance]
}

describe('[PageChromeRow]', () => {
  it('Given a page, should float over the content at the top inset without taking space', () => {
    const [outer] = render()

    expect(Object.assign({}, ...[outer.props.style].flat().filter(Boolean))).toMatchObject({
      position: 'absolute',
      top: 0,
      paddingTop: 59,
    })
    expect(outer.props.pointerEvents).toBe('box-none')
  })

  it('Given a page, should hold a 44 row at the screen gutter that passes touches through', () => {
    const [, row] = render()

    expect(row.props.style).toMatchObject({ height: sizes.composer.topBar, paddingHorizontal: layout.screenGutter })
    expect(row.props.pointerEvents).toBe('box-none')
  })
})
