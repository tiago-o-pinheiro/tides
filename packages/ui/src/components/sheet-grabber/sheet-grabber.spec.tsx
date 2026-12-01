import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
}))

vi.mock('react-native', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: mockPrimitive('View'),
    StyleSheet: { create: (styles: unknown) => styles },
  }
})

import { sizes } from '@tides/styleguide'
import { SheetGrabber } from './sheet-grabber'

const View = 'View' as unknown as React.ComponentType

const render = () => {
  let tree: TestRenderer.ReactTestRenderer | null = null
  act(() => {
    tree = TestRenderer.create(createElement(SheetGrabber))
  })
  return (tree as unknown as TestRenderer.ReactTestRenderer).root.findAllByType(View)
}

describe('[SheetGrabber]', () => {
  it('Given the one grabber, should draw dot · bar · dot at the token geometry', () => {
    const [, ...marks] = render()
    const widths = marks.map((mark) => mark.props.style.width)

    expect(widths).toEqual([
      sizes.settings.grabber.dot,
      sizes.settings.grabber.barWidth,
      sizes.settings.grabber.dot,
    ])
  })

  it('Given no meaning to announce, should stay hidden from assistive tech', () => {
    const [row] = render()

    expect(row?.props.accessibilityElementsHidden).toBe(true)
    expect(row?.props.importantForAccessibility).toBe('no-hide-descendants')
  })
})
