import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const { stub } = vi.hoisted(() => ({
  stub:
    (name: string) =>
    (props: Record<string, unknown>) =>
      createElement(name, props, (props as { children?: ReactNode }).children),
}))

vi.mock('react-native', () => ({
  Text: stub('Text'),
  Pressable: stub('Pressable'),
  StyleSheet: { create: (styles: unknown) => styles },
}))

vi.mock('react-native-reanimated', () => ({
  default: { Text: stub('Animated.Text') },
  useSharedValue: (value: number) => ({ value }),
  useAnimatedStyle: () => ({}),
  withTiming: (value: number) => value,
  Easing: { bezier: () => (progress: number) => progress },
}))

vi.mock('expo-haptics', () => ({
  impactAsync: vi.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light' },
}))

vi.mock('../../../../modules/onboarding/components/onboarding.theme', () => ({
  useOnbTheme: () => ({ ink: '#111111', inkSecondary: '#555555' }),
}))

import { ThemeProvider } from '@tides/ui/theme'
import { RevealWord } from './reveal-word'

type SlotStyle = (state: { pressed: boolean }) => ReadonlyArray<{ opacity?: number }>

const renderWord = (scheme: 'dark' | 'light') => {
  let tree: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(
      createElement(ThemeProvider, {
        scheme,
        children: createElement(RevealWord, {
          mode: 'light',
          revealed: false,
          showLabel: 'show',
          hideLabel: 'hide',
          accessibilityLabel: 'show password',
          onToggle: vi.fn(),
        }),
      }),
    )
  })
  const slot = tree!.root.findByType('Pressable' as never)
  const opacityWhen = (pressed: boolean) =>
    (slot.props.style as SlotStyle)({ pressed }).find((style) => style.opacity !== undefined)!.opacity
  const wordColor = (tree!.root.findByType('Text' as never).props.style as ReadonlyArray<unknown>)
    .flat()
    .find((style): style is { color: string } => typeof style === 'object' && style !== null && 'color' in style)!.color
  return { opacityWhen, wordColor }
}

describe('[RevealWord] Light contrast', () => {
  it('Given Light, should rest in full ink at 0.72 and rise to 1 under the finger', () => {
    const { opacityWhen, wordColor } = renderWord('light')
    expect(wordColor).toBe('#111111')
    expect(opacityWhen(false)).toBe(0.72)
    expect(opacityWhen(true)).toBe(1)
  })

  it('Given Dark, should keep the secondary ink at 0.86', () => {
    const { opacityWhen, wordColor } = renderWord('dark')
    expect(wordColor).toBe('#555555')
    expect(opacityWhen(false)).toBe(0.86)
    expect(opacityWhen(true)).toBe(1)
  })
})
