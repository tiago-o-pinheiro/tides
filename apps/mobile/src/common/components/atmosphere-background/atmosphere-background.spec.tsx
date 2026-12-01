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
  View: stub('View'),
  StyleSheet: { create: (s: unknown) => s, absoluteFill: {}, absoluteFillObject: {} },
}))

vi.mock('expo-linear-gradient', () => ({ LinearGradient: stub('LinearGradient') }))

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
}))

import { ThemeProvider } from '@tides/ui/theme'
import { AtmosphereBackground } from './atmosphere-background'

const moodStopsFor = (scheme: 'dark' | 'light') => {
  let tree: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(
      createElement(ThemeProvider, { scheme, children: createElement(AtmosphereBackground, { moodIdx: 3 }) }),
    )
  })
  return tree!.root.findAllByType('LinearGradient' as never)[1]!.props.colors as ReadonlyArray<string>
}

describe('[AtmosphereBackground] mood tint start stop', () => {
  it('Given Light, should start from the mood hue at zero alpha so no grey interpolates in', () => {
    expect(moodStopsFor('light')[0]).toBe('rgba(90,150,130,0)')
  })

  it('Given Dark, should keep the transparent start', () => {
    expect(moodStopsFor('dark')[0]).toBe('transparent')
  })
})
