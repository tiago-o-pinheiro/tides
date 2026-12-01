import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { colors } from '@tides/styleguide'
import { alpha } from '@tides/utils'

vi.mock('react-native', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: mockPrimitive('View'),
    Platform: { OS: 'ios' },
  }
})

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
}))

import { SettingsDot } from './settings-dot'

const flatStyle = (style: unknown): Record<string, unknown> =>
  Object.assign({}, ...(Array.isArray(style) ? style : [style]).filter(Boolean)) as Record<
    string,
    unknown
  >

describe('[SettingsDot]', () => {
  it('Given a size and color, should render a fully-rounded view of that size', () => {
    let tree: TestRenderer.ReactTestRenderer | null = null
    act(() => {
      tree = TestRenderer.create(createElement(SettingsDot, { size: 7, color: colors.sage.ink }))
    })
    const view = (tree as unknown as TestRenderer.ReactTestRenderer).root.findByType(
      'View' as unknown as React.ComponentType,
    )
    const style = flatStyle(view.props.style)
    expect(style.width).toBe(7)
    expect(style.height).toBe(7)
    expect(style.backgroundColor).toBe(colors.sage.ink)
  })

  it('Given glow is false, should not attach a shadow', () => {
    let tree: TestRenderer.ReactTestRenderer | null = null
    act(() => {
      tree = TestRenderer.create(
        createElement(SettingsDot, { size: 4, color: alpha(colors.text.primary, 0.22) }),
      )
    })
    const view = (tree as unknown as TestRenderer.ReactTestRenderer).root.findByType(
      'View' as unknown as React.ComponentType,
    )
    const style = flatStyle(view.props.style)
    expect(style.shadowColor).toBeUndefined()
  })

  it('Given ring, should draw a transparent disc inside a one-point border of the colour', () => {
    let tree: TestRenderer.ReactTestRenderer | null = null
    act(() => {
      tree = TestRenderer.create(createElement(SettingsDot, { size: 8, color: colors.text.tertiary, ring: true }))
    })
    const view = (tree as unknown as TestRenderer.ReactTestRenderer).root.findByType(
      'View' as unknown as React.ComponentType,
    )
    const style = flatStyle(view.props.style)
    expect(style.backgroundColor).toBe(colors.transparent)
    expect(style.borderWidth).toBe(1)
    expect(style.borderColor).toBe(colors.text.tertiary)
  })
})
