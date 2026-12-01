import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
}))

vi.mock('react-native-svg', () => ({
  default: (props: Record<string, unknown>) =>
    createElement('Svg', props, (props as { children?: unknown }).children as never),
  Path: (props: Record<string, unknown>) => createElement('Path', props),
}))

import { AppleMark } from './apple-mark'

const renderMark = (props: Record<string, unknown> = {}) => {
  let tree: TestRenderer.ReactTestRenderer | null = null
  act(() => {
    tree = TestRenderer.create(createElement(AppleMark, props))
  })
  return (tree as unknown as TestRenderer.ReactTestRenderer).root
}

describe('[AppleMark]', () => {
  it('Given the default size, should render the glyph 15pt tall and narrower than it is tall', () => {
    const svg = renderMark().findByType('Svg' as unknown as React.ComponentType)

    expect(svg.props.height).toBe(15)
    expect(svg.props.width).toBe(15 * 0.814)
  })

  it('Given an explicit size, should keep the unrounded aspect so the mark never stretches', () => {
    const svg = renderMark({ size: 20 }).findByType(
      'Svg' as unknown as React.ComponentType,
    )

    expect(svg.props.width).toBe(20 * 0.814)
    expect(Number.isInteger(svg.props.width)).toBe(false)
  })

  it("Given Apple's logo may not be redrawn, should fill the path and never stroke it", () => {
    const path = renderMark({ color: '#abcdef' }).findByType(
      'Path' as unknown as React.ComponentType,
    )

    expect(path.props.fill).toBe('#abcdef')
    expect(path.props.stroke).toBeUndefined()
  })
})
