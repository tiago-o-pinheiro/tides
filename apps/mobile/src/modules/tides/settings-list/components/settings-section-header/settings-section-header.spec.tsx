import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { sizes } from '@tides/styleguide'

vi.mock('react-native', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    Text: mockPrimitive('Text'),
    StyleSheet: { create: (s: unknown) => s },
  }
})

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
}))

import { SettingsSectionHeader } from './settings-section-header'

const Text = 'Text' as unknown as React.ComponentType

const flatStyle = (style: unknown): Record<string, unknown> =>
  Object.assign({}, ...(Array.isArray(style) ? style : [style]).filter(Boolean)) as Record<
    string,
    unknown
  >

describe('[SettingsSectionHeader]', () => {
  it('Given the header role, should be announced to assistive tech as a header', () => {
    let tree: TestRenderer.ReactTestRenderer | null = null
    act(() => {
      tree = TestRenderer.create(createElement(SettingsSectionHeader, { children: 'Account' }))
    })
    const text = (tree as unknown as TestRenderer.ReactTestRenderer).root.findByType(Text)
    expect(text.props.accessibilityRole).toBe('header')
  })

  it('Given first, should use the tighter top gap', () => {
    let tree: TestRenderer.ReactTestRenderer | null = null
    act(() => {
      tree = TestRenderer.create(
        createElement(SettingsSectionHeader, { first: true, children: 'Tides+' }),
      )
    })
    const text = (tree as unknown as TestRenderer.ReactTestRenderer).root.findByType(Text)
    expect(flatStyle(text.props.style).paddingTop).toBe(sizes.settings.sectionGapFirst)
  })

  it('Given no first prop, should use the full section gap', () => {
    let tree: TestRenderer.ReactTestRenderer | null = null
    act(() => {
      tree = TestRenderer.create(createElement(SettingsSectionHeader, { children: 'Account' }))
    })
    const text = (tree as unknown as TestRenderer.ReactTestRenderer).root.findByType(Text)
    expect(flatStyle(text.props.style).paddingTop).toBe(sizes.settings.sectionGapTop)
  })
})
