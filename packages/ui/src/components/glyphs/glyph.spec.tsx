import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
}))

vi.mock('react-native-svg', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    default: mockPrimitive('Svg'),
    Circle: mockPrimitive('Circle'),
    Line: mockPrimitive('Line'),
    Path: mockPrimitive('Path'),
    Polygon: mockPrimitive('Polygon'),
  }
})

import { Glyph } from './glyph'

const hostName = (node: TestRenderer.ReactTestInstance): string =>
  typeof node.type === 'string' ? node.type : ''

const render = (props: Parameters<typeof Glyph>[0]): TestRenderer.ReactTestRenderer => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(Glyph, props))
  })
  return renderer!
}

describe('[Glyph] retrograde', () => {
  it('Given the retrograde name, should draw a vector mark rather than nothing', () => {
    const root = render({ name: 'retrograde' }).root
    const paths = root.findAll((node) => hostName(node) === 'Path')
    const lines = root.findAll((node) => hostName(node) === 'Line')
    expect(paths.length).toBeGreaterThan(0)
    expect(lines.length).toBeGreaterThan(0)
  })

  it('Given no explicit stroke, should draw with the same stroke discipline as every other glyph', () => {
    const root = render({ name: 'retrograde' }).root
    const path = root.findAll((node) => hostName(node) === 'Path')[0]
    expect(path?.props.strokeWidth).toBe(1.25)
    expect(path?.props.fill).toBe('none')
  })
})
