import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { colors, FONT_FAMILIES, palettes } from '@tides/styleguide'

vi.mock('react-native', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: mockPrimitive('View'),
    Text: mockPrimitive('Text'),
    Pressable: mockPrimitive('Pressable'),
    Platform: { OS: 'ios' },
    useWindowDimensions: () => ({ fontScale: 1 }),
    StyleSheet: { create: (styles: unknown) => styles },
  }
})

vi.mock('react-native-reanimated', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    default: { View: mockPrimitive('AnimatedView') },
    Easing: { bezier: () => (t: number) => t },
    useAnimatedStyle: (fn: () => unknown) => fn(),
    useSharedValue: (initial: number) => ({ value: initial }),
    withTiming: (toValue: number) => toValue,
    interpolate: (value: number, input: number[], output: number[]) =>
      value >= (input[1] ?? 1) ? output[1] : output[0],
  }
})

vi.mock('expo-haptics', () => ({
  impactAsync: () => Promise.resolve(),
  ImpactFeedbackStyle: { Light: 'light' },
}))

vi.mock('@tides/ui', () => ({ useControlScale: () => 1 }))

import { ChoiceList } from './detail-choice-list'
import { SettingsDot } from '../settings-dot'
import { ThemeProvider } from '@tides/ui/theme'

const options = [
  { id: 'gestalt', label: 'What is here now', note: 'A felt note' },
  { id: 'cbt', label: 'The thought underneath' },
]

describe('[ChoiceList]', () => {
  it('Given the current value, should mark that option selected with the sage anchor dot', () => {
    let tree: TestRenderer.ReactTestRenderer
    act(() => {
      tree = TestRenderer.create(
        createElement(ChoiceList, { options, value: 'gestalt', onChange: vi.fn() }),
      )
    })
    const dots = tree!.root.findAllByType(SettingsDot)
    expect(dots[0]!.props.color).toBe(colors.sage.ink)
    expect(dots[0]!.props.glow).toBe(true)
    expect(dots[1]!.props.glow).toBeFalsy()
  })

  it('Given a press on an option, should call onChange with that option id', () => {
    const onChange = vi.fn()
    let tree: TestRenderer.ReactTestRenderer
    act(() => {
      tree = TestRenderer.create(createElement(ChoiceList, { options, value: 'gestalt', onChange }))
    })
    const pressables = tree!.root.findAllByType('Pressable' as never)
    act(() => {
      ;(pressables[1]!.props as { onPress: () => void }).onPress()
    })
    expect(onChange).toHaveBeenCalledWith('cbt')
  })

  it('Given Light, should carry selection by shape and weight: a filled disc and Medium against an equal ring', () => {
    let tree: TestRenderer.ReactTestRenderer
    act(() => {
      tree = TestRenderer.create(
        createElement(ThemeProvider, {
          scheme: 'light',
          children: createElement(ChoiceList, { options, value: 'gestalt', onChange: vi.fn() }),
        }),
      )
    })
    const dots = tree!.root.findAllByType(SettingsDot)
    expect(dots[0]!.props).toMatchObject({ color: palettes.light.sage.ink, glow: false, size: 8 })
    expect(dots[0]!.props.ring).toBeFalsy()
    expect(dots[1]!.props).toMatchObject({ color: palettes.light.text.tertiary, ring: true, size: 8 })
    const labels = tree!.root.findAllByType('Text' as never).filter((text) =>
      options.some((option) => option.label === text.props.children),
    )
    const fontOf = (style: unknown) =>
      Object.assign({}, ...(Array.isArray(style) ? style : [style]).filter(Boolean)).fontFamily
    expect(fontOf(labels[0]!.props.style)).toBe(FONT_FAMILIES.secondaryMedium)
    expect(fontOf(labels[1]!.props.style)).toBe(FONT_FAMILIES.secondary)
  })
})
