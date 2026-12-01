import { createElement, type ComponentProps, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { describe, expect, it, vi } from 'vitest'
import { colors, layout, spacing, typography } from '@tides/styleguide'
import { OnbHeading } from './onb-heading'

vi.mock('react-native', () => ({
  Text: (props: Record<string, unknown>) =>
    createElement('Text', props, (props as { children?: ReactNode }).children),
  StyleSheet: { create: (styles: unknown) => styles },
  Platform: { OS: 'ios', select: (spec: Record<string, unknown>) => spec.ios },
}))

vi.mock('react-native-reanimated', () => ({
  default: {},
  Easing: { bezier: () => (t: number) => t },
}))

const renderHeading = (props: ComponentProps<typeof OnbHeading>) => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(OnbHeading, props))
  })
  const text = renderer!.root.findByType('Text' as never)
  return Object.assign({}, ...(text.props.style as object[])) as Record<string, unknown>
}

describe('[OnbHeading]', () => {
  it('Given no alignment, should start the heading at the screen gutter and run it left', () => {
    const style = renderHeading({ children: 'title' })

    expect(style.textAlign).toBe('left')
    expect(style.paddingHorizontal).toBe(layout.screenGutter)
    expect(style.fontFamily).toBe(typography.title2.fontFamily)
    expect(style.fontSize).toBe(typography.title2.fontSize)
    expect(style.color).toBe(colors.text.primary)
  })

  it('Given the centred alignment A.1 asks for, should keep the centred heading inside its wider inset', () => {
    const style = renderHeading({ children: 'promise', align: 'center' })

    expect(style.textAlign).toBe('center')
    expect(style.paddingHorizontal).toBe(spacing[8])
    expect(style.fontFamily).toBe(typography.title2.fontFamily)
  })
})
