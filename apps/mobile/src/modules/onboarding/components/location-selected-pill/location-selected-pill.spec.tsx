import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { palettes } from '@tides/styleguide'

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
    useAnimatedStyle: (fn: () => unknown) => fn(),
    useSharedValue: (initial: number) => ({ value: initial }),
    withTiming: (toValue: number) => toValue,
    interpolateColor: (value: number, _input: number[], output: string[]) =>
      value >= 1 ? output[1] : output[0],
  }
})

vi.mock('expo-haptics', () => ({
  impactAsync: () => Promise.resolve(),
  ImpactFeedbackStyle: { Light: 'light' },
}))

import { ThemeProvider } from '@tides/ui/theme'
import { LocationSelectedPill } from './location-selected-pill'

const flatStyle = (style: unknown): Record<string, unknown> =>
  Object.assign({}, ...(Array.isArray(style) ? style.flat() : [style]).filter(Boolean)) as Record<string, unknown>

const render = (scheme: 'dark' | 'light') => {
  let tree: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(
      createElement(ThemeProvider, {
        scheme,
        children: createElement(LocationSelectedPill, { city: 'Girona', country: 'Spain', onPress: vi.fn() }),
      }),
    )
  })
  return tree!
}

describe('[LocationSelectedPill]', () => {
  it('Given Light, should rest unfilled with a leading sage dot, reading as a value rather than a command', () => {
    const tree = render('light')
    const shell = tree.root.findAllByType('AnimatedView' as never)[1]!
    expect(flatStyle(shell.props.style).backgroundColor).toBe(palettes.light.transparent)
    const dots = tree.root
      .findAllByType('View' as never)
      .filter((view) => flatStyle(view.props.style).backgroundColor === palettes.light.sage.ink)
    expect(dots).toHaveLength(1)
  })

  it('Given Dark, should keep the whisper wash and no dot', () => {
    const tree = render('dark')
    const shell = tree.root.findAllByType('AnimatedView' as never)[1]!
    expect(flatStyle(shell.props.style).backgroundColor).toBe(palettes.dark.material.hazeWashWhisper)
    const dots = tree.root
      .findAllByType('View' as never)
      .filter((view) => flatStyle(view.props.style).backgroundColor === palettes.dark.sage.ink)
    expect(dots).toHaveLength(0)
  })

  it('Given Light, should start the row on the text column with no horizontal inset', () => {
    const shell = render('light').root.findAllByType('AnimatedView' as never)[1]!
    expect(flatStyle(shell.props.style).paddingHorizontal).toBe(0)
  })

  it('Given Dark, should keep the pill inset', () => {
    const shell = render('dark').root.findAllByType('AnimatedView' as never)[1]!
    expect(flatStyle(shell.props.style).paddingHorizontal).toBeGreaterThan(0)
  })

  it('Given either theme, should announce the place as selected', () => {
    const pressable = render('dark').root.findByType('Pressable' as never)
    expect(pressable.props.accessibilityState).toEqual({ selected: true })
  })
})
