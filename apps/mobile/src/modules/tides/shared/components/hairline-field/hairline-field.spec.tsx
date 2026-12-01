import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { colors, FONT_FAMILIES, sizes, spacing, typography } from '@tides/styleguide'

const { stub, theme } = vi.hoisted(() => ({
  stub: (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children),
  theme: {
    ink: '#ffffff',
    inkSecondary: '#cccccc',
    inkTertiary: '#999999',
    hairline: '#333333',
    underlineRest: 'rgba(236,232,223,0.38)',
    placeholder: '#666666',
  },
}))

vi.mock('react-native', () => ({
  View: stub('View'),
  Text: stub('Text'),
  TextInput: stub('TextInput'),
  StyleSheet: { create: (styles: unknown) => styles },
}))

vi.mock('react-native-reanimated', () => ({
  default: { View: stub('Animated.View') },
  useSharedValue: (value: number) => ({ value }),
  useAnimatedStyle: (fn: () => unknown) => fn(),
  withTiming: (value: number) => value,
  Easing: { bezier: () => (progress: number) => progress },
}))

vi.mock('../../../../onboarding/components/onboarding.theme', () => ({
  useOnbTheme: () => theme,
}))

import { ThemeProvider } from '@tides/ui/theme'
import { HairlineField } from './hairline-field'

const flatten = (style: unknown): Record<string, unknown> =>
  Array.isArray(style)
    ? Object.assign({}, ...style.filter(Boolean).map(flatten))
    : ((style ?? {}) as Record<string, unknown>)

const render = (props: Record<string, unknown> = {}) => {
  let tree: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(
      createElement(HairlineField, { value: '', onChangeText: vi.fn(), ...props }),
    )
  })
  const root = () => tree!.root
  const views = () => root().findAllByType('View' as never)
  return {
    root,
    input: () => root().findByType('TextInput' as never),
    inputStyle: () => flatten(root().findByType('TextInput' as never).props.style),
    rootStyle: () => flatten(views()[0]!.props.style),
    restRule: () =>
      views()
        .map((node) => flatten(node.props.style))
        .find((style) => style.height === sizes.field.ruleRest)!,
    focusRule: () => flatten(root().findByType('Animated.View' as never).props.style),
    slot: () =>
      views()
        .map((node) => flatten(node.props.style))
        .find((style) => style.height === sizes.field.ruleSlot)!,
  }
}

describe('[HairlineField]', () => {
  it('Given the gutter lives on the column, should carry none of its own and no reading measure', () => {
    const view = render()

    expect(view.inputStyle().paddingHorizontal).toBe(0)
    expect(view.rootStyle().maxWidth).toBeUndefined()
    expect(view.inputStyle().maxWidth).toBeUndefined()
    expect(view.rootStyle().alignSelf).toBe('stretch')
    expect(view.rootStyle().width).toBe('100%')
  })

  it('Given one input size across the app, should type at the field register and reach the comfortable touch floor', () => {
    const style = render().inputStyle()

    expect(style.fontFamily).toBe(typography.fieldInput.fontFamily)
    expect(style.fontSize).toBe(typography.fieldInput.fontSize)
    expect(style.lineHeight).toBe(typography.fieldInput.lineHeight)
    expect(style.minHeight).toBe(sizes.field.minHeight)
    expect(style.paddingVertical).toBe(spacing[3])
    expect(style.textAlignVertical).toBe('center')
  })

  it('Given a fixed rule slot, should stack both layers inside it so focus never shifts the layout', () => {
    const view = render()

    expect(view.slot()).toMatchObject({
      height: sizes.field.ruleSlot,
      width: '100%',
    })
    expect(view.restRule()).toMatchObject({
      position: 'absolute',
      bottom: 0,
      height: sizes.field.ruleRest,
      backgroundColor: theme.underlineRest,
    })
    expect(view.focusRule()).toMatchObject({
      position: 'absolute',
      bottom: 0,
      height: sizes.field.ruleFocus,
      backgroundColor: colors.sage.emph,
    })
  })

  it('Given an unfocused field, should hold the sage layer at zero so no sustained sage sits on a resting control', () => {
    expect(render().focusRule().opacity).toBe(0)
  })

  it('Given the single-anchor sage register, should carry the caret at sage.ink rather than solid sage', () => {
    const props = render().input().props

    expect(props.selectionColor).toBe(colors.sage.ink)
    expect(props.cursorColor).toBe(colors.sage.ink)
    expect(props.selectionColor).not.toBe(colors.sage.hue)
  })

  describe('Light placeholder weight', () => {
    const renderLight = (value: string) => {
      let tree: TestRenderer.ReactTestRenderer
      act(() => {
        tree = TestRenderer.create(
          createElement(ThemeProvider, {
            scheme: 'light',
            children: createElement(HairlineField, { value, onChangeText: vi.fn() }),
          }),
        )
      })
      return flatten(tree!.root.findByType('TextInput' as never).props.style)
    }

    it('Given Light and an empty value, should set the placeholder in DM Sans Light', () => {
      expect(renderLight('').fontFamily).toBe(FONT_FAMILIES.secondary)
    })

    it('Given Light and a typed value, should return to the Regular field face', () => {
      expect(renderLight('Mara').fontFamily).toBe(typography.fieldInput.fontFamily)
    })

    it('Given Dark and an empty value, should keep the Regular field face', () => {
      expect(render().inputStyle().fontFamily).toBe(typography.fieldInput.fontFamily)
    })
  })
})
