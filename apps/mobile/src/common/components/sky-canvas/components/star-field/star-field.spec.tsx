import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.mock('react-native', () => ({
  StyleSheet: { absoluteFill: {} },
}))

vi.mock('react-native-reanimated', () => ({
  default: {
    View: (props: Record<string, unknown>) =>
      createElement('AnimatedView', props, (props as { children?: ReactNode }).children),
  },
  Easing: { bezier: () => (progress: number) => progress },
  useAnimatedStyle: (worklet: () => unknown) => worklet(),
}))

vi.mock('./components/sky-star', () => ({
  SkyStar: () => createElement('SkyStar'),
}))

import { ThemeProvider } from '@tides/ui/theme'
import { StarField } from './star-field'

const starsIn = (scheme: 'dark' | 'light') => {
  let tree: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(
      createElement(ThemeProvider, {
        scheme,
        children: createElement(StarField, { scrollY: { value: 0 } as never, reduceMotion: true }),
      }),
    )
  })
  return tree!.root.findAllByType('SkyStar' as never).length
}

describe('[SkyCanvas StarField]', () => {
  it('Given Light, should leave the sky to the moon, the horizon and the atmosphere', () => {
    expect(starsIn('light')).toBe(0)
  })

  it('Given Dark, should keep the field', () => {
    expect(starsIn('dark')).toBeGreaterThan(0)
  })
})
