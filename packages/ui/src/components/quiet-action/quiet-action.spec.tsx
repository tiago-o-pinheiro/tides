import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { colors, sizes, typography } from '@tides/styleguide'
import { alpha } from '@tides/utils'

vi.mock('react-native', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: mockPrimitive('View'),
    Text: mockPrimitive('Text'),
    Pressable: mockPrimitive('Pressable'),
    StyleSheet: { create: (styles: unknown) => styles },
  }
})

vi.mock('react-native-reanimated', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    default: { View: mockPrimitive('AnimatedView') },
    Easing: { bezier: () => (t: number) => t },
  }
})

vi.mock('expo-haptics', () => ({
  impactAsync: vi.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light' },
}))

vi.mock('./hooks/use-underline-fade', () => ({
  useUnderlineFade: () => ({
    animatedStyle: { opacity: 0 },
    handlePressIn: vi.fn(),
    handlePressOut: vi.fn(),
  }),
}))

import { QuietAction } from './quiet-action'

type Props = Parameters<typeof QuietAction>[0]

const Text = 'Text' as unknown as React.ComponentType
const Pressable = 'Pressable' as unknown as React.ComponentType
const AnimatedView = 'AnimatedView' as unknown as React.ComponentType

const flatStyle = (style: unknown): Record<string, unknown> =>
  Object.assign({}, ...(Array.isArray(style) ? style : [style]).filter(Boolean)) as Record<
    string,
    unknown
  >

const render = (props: Partial<Props> = {}) => {
  let tree: TestRenderer.ReactTestRenderer | null = null
  act(() => {
    tree = TestRenderer.create(createElement(QuietAction, { label: 'close', ...props }))
  })
  return (tree as unknown as TestRenderer.ReactTestRenderer).root
}

describe('[QuietAction]', () => {
  it('Given the chrome scale, should speak in the one quiet register every quiet action shares', () => {
    const root = render({ scale: 'chrome', tone: 'tertiary' })
    const style = flatStyle(root.findByType(Text).props.style)

    expect(style.fontFamily).toBe(typography.action.fontFamily)
    expect(style.fontSize).toBe(typography.action.fontSize)
    expect(style.lineHeight).toBe(typography.action.lineHeight)
    expect(style.color).toBe(colors.text.tertiary)
  })

  it('Given the chrome scale, should hold one line under the chrome ceiling', () => {
    const root = render({ scale: 'chrome' })
    const text = root.findByType(Text).props

    expect(text.numberOfLines).toBe(1)
    expect(text.ellipsizeMode).toBe('tail')
    expect(text.maxFontSizeMultiplier).toBe(sizes.fontScaleCeiling.chrome)
  })

  it('Given a ceiling of its own, should use it instead of the one the scale picks', () => {
    const root = render({ scale: 'chrome', maxFontSizeMultiplier: sizes.fontScaleCeiling.fixed })
    const text = root.findByType('Text' as never).props

    expect(text.maxFontSizeMultiplier).toBe(sizes.fontScaleCeiling.fixed)
    expect(text.numberOfLines).toBe(1)
  })

  it('Given the chrome scale, should reach exactly the minimum touch target through hit slop', () => {
    const root = render({ scale: 'chrome' })
    const { hitSlop } = root.findByType(Pressable).props

    expect(hitSlop.top).toBe(12)
    expect(hitSlop.bottom).toBe(12)
    expect(typography.action.lineHeight + hitSlop.top + hitSlop.bottom).toBe(
      sizes.touchTarget.min,
    )
  })

  it('Given the whisper scale, should speak in the held-place register', () => {
    const style = flatStyle(render({ scale: 'whisper' }).findByType(Text).props.style)

    expect(style.fontFamily).toBe(typography.bodySmall.fontFamily)
    expect(style.fontSize).toBe(typography.bodySmall.fontSize)
  })

  it('Given a trailing node, should draw it after the label inside the same target', () => {
    const root = render({ trailing: createElement('Glyph') })
    const pressable = root.findByType(Pressable)

    expect(pressable.findAllByType('Glyph' as unknown as React.ComponentType)).toHaveLength(1)
    expect(pressable.findAllByType(Text)).toHaveLength(1)
  })

  it('Given no tone, should default to the secondary ink', () => {
    const style = flatStyle(render().findByType(Text).props.style)

    expect(style.color).toBe(colors.text.secondary)
  })

  it('Given any scale, should sit the press underline four points below the word', () => {
    const root = render({ scale: 'chrome' })
    const style = flatStyle(root.findByType(AnimatedView).props.style)

    expect(style.bottom).toBe(-4)
  })

  it('Given the default scale, should speak in the DM Sans action register', () => {
    const root = render()
    const style = flatStyle(root.findByType(Text).props.style)

    expect(style.fontFamily).toBe(typography.action.fontFamily)
  })

  it('Given any tone at rest, should leave the rule invisible until a finger lands', () => {
    const root = render({ scale: 'chrome', tone: 'secondary' })
    const style = flatStyle(root.findByType(AnimatedView).props.style)

    expect(style.opacity).toBe(0)
    expect(style.backgroundColor).toBe(alpha(colors.text.primary, 0.34))
    expect(style.height).toBe(1)
  })

  it('Given selected, should change the ink only, keep the face, and say so to assistive tech', () => {
    const root = render({ scale: 'chrome', tone: 'secondary', selected: true })
    const style = flatStyle(root.findByType(Text).props.style)

    expect(style.color).toBe(colors.text.primary)
    expect(style.fontFamily).toBe(typography.action.fontFamily)
    expect(root.findByType(Pressable).props.accessibilityState).toEqual({
      disabled: false,
      selected: true,
    })
  })

  it('Given no selected prop, should keep the tone ink and the same face', () => {
    const root = render({ scale: 'chrome', tone: 'secondary' })
    const style = flatStyle(root.findByType(Text).props.style)

    expect(style.color).toBe(colors.text.secondary)
    expect(style.fontFamily).toBe(typography.action.fontFamily)
    expect(root.findByType(Pressable).props.accessibilityState).toEqual({
      disabled: false,
      selected: false,
    })
  })

  it('Given the tertiary tone inside a plate, should take the tertiary ink made for the card', () => {
    const root = render({ tone: 'tertiary', surface: 'plate' })

    expect(flatStyle(root.findByType(Text).props.style).color).toBe(colors.text.tertiaryOnSurface)
  })

  it('Given the tertiary tone on the canvas, should keep the canvas tertiary ink', () => {
    const root = render({ tone: 'tertiary' })

    expect(flatStyle(root.findByType(Text).props.style).color).toBe(colors.text.tertiary)
  })

  it.each(['secondary', 'sage'] as const)('Given the %s tone inside a plate, should keep its own ink', (tone) => {
    const plate = flatStyle(render({ tone, surface: 'plate' }).findByType(Text).props.style).color
    const canvas = flatStyle(render({ tone }).findByType(Text).props.style).color

    expect(plate).toBe(canvas)
  })
})
