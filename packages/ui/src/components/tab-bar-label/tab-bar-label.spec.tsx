import { describe, expect, it, vi } from 'vitest'
import { createElement, useRef } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { palettes, TAB_LABEL_FONT_SCALE_CEILING, typography, type ThemeScheme } from '@tides/styleguide'

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: primitive('View'),
    StyleSheet: { create: (styles: unknown) => styles },
    AccessibilityInfo: {
      isReduceMotionEnabled: () => Promise.resolve(false),
      addEventListener: () => ({ remove: () => {} }),
    },
  }
})

vi.mock('react-native-reanimated', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    default: { Text: primitive('AnimatedText') },
    ReduceMotion: { Never: 'never' },
    useAnimatedStyle: (worklet: () => unknown) => worklet(),
    useSharedValue: (value: number) => useRef({ value }).current,
    withTiming: (value: number) => value,
    Easing: { bezier: () => (progress: number) => progress },
  }
})

import { ThemeProvider } from '../theme-provider'
import { TabBarLabel } from './tab-bar-label'

const flatten = (style: unknown): Record<string, unknown> =>
  Object.assign({}, ...(Array.isArray(style) ? style : [style]).filter(Boolean)) as Record<string, unknown>

const layersOf = (scheme: ThemeScheme, active: boolean) => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(ThemeProvider, {
        scheme,
        children: createElement(TabBarLabel, { label: 'Hoy', active, lineHeight: 20 }),
      }),
    )
  })
  return renderer!.root.findAllByType('AnimatedText' as never).map((node) => ({
    props: node.props as Record<string, unknown>,
    style: flatten(node.props.style),
  }))
}

describe('[TabBarLabel]', () => {
  it.each(['dark', 'light'] as const)('Given %s, should stack a SemiBold primary layer and a Medium secondary layer', (scheme) => {
    const [active, resting] = layersOf(scheme, true)

    expect(active?.style.fontFamily).toBe(typography.tabLabelActive.fontFamily)
    expect(active?.style.color).toBe(palettes[scheme].text.primary)
    expect(resting?.style.fontFamily).toBe(typography.tabLabel.fontFamily)
    expect(resting?.style.color).toBe(palettes[scheme].text.secondary)
  })

  it('Given the label is active, should show the width-setting layer and hide the resting one', () => {
    const [active, resting] = layersOf('dark', true)

    expect(active?.style.opacity).toBe(1)
    expect(resting?.style.opacity).toBe(0)
  })

  it('Given the label is inactive, should show the resting layer and hide the width-setting one', () => {
    const [active, resting] = layersOf('dark', false)

    expect(active?.style.opacity).toBe(0)
    expect(resting?.style.opacity).toBe(1)
  })

  it('Given the 1.3 ceiling, should cap both layers and pass the capped line height', () => {
    for (const layer of layersOf('dark', true)) {
      expect(layer.props.maxFontSizeMultiplier).toBe(TAB_LABEL_FONT_SCALE_CEILING)
      expect(layer.props.numberOfLines).toBe(1)
      expect(layer.style.lineHeight).toBe(20)
    }
  })
})
