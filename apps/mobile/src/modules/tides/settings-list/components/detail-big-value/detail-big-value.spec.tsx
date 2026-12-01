import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.mock('react-native', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: mockPrimitive('View'),
    Text: mockPrimitive('Text'),
    Platform: { OS: 'ios' },
    StyleSheet: { create: (styles: unknown) => styles },
  }
})

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
}))

import { BigValue } from './detail-big-value'
import { SettingsDot } from '../settings-dot'

describe('[BigValue]', () => {
  it('Given an eyebrow and a value, should render both', () => {
    let tree: TestRenderer.ReactTestRenderer
    act(() => {
      tree = TestRenderer.create(createElement(BigValue, { eyebrow: 'Date', value: '14 Mar 1992' }))
    })
    const texts = tree!.root.findAllByType('Text' as never)
    expect(texts[0]!.props.children).toBe('Date')
    expect(texts[1]!.props.children).toBe('14 Mar 1992')
  })

  it('Given dot is false, should not render the SettingsDot', () => {
    let tree: TestRenderer.ReactTestRenderer
    act(() => {
      tree = TestRenderer.create(createElement(BigValue, { eyebrow: 'Email', value: 'a@b.com' }))
    })
    expect(tree!.root.findAllByType(SettingsDot)).toHaveLength(0)
  })

  it('Given dot is true, should render the SettingsDot', () => {
    let tree: TestRenderer.ReactTestRenderer
    act(() => {
      tree = TestRenderer.create(
        createElement(BigValue, { eyebrow: 'Date', value: '14 Mar 1992', dot: true }),
      )
    })
    expect(tree!.root.findAllByType(SettingsDot)).toHaveLength(1)
  })
})
