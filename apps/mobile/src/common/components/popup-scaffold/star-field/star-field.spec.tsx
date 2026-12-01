import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.mock('react-native', () => ({
  StyleSheet: { absoluteFill: {} },
}))

vi.mock('react-native-reanimated', () => {
  const fadeIn = { duration: () => fadeIn, easing: () => fadeIn, delay: () => fadeIn }
  return {
    default: {
      View: (props: Record<string, unknown>) =>
        createElement('AnimatedView', props, (props as { children?: ReactNode }).children),
    },
    FadeIn: fadeIn,
    Easing: { bezier: () => (progress: number) => progress },
  }
})

vi.mock('../../star-dust', () => ({
  StarDustStar: () => createElement('StarDustStar'),
}))

vi.mock('../../../hooks/use-reduce-motion', () => ({
  useReduceMotion: () => false,
}))

import { ThemeProvider } from '@tides/ui/theme'
import { StarField } from './star-field'

const starsIn = (scheme: 'dark' | 'light') => {
  let tree: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(
      createElement(ThemeProvider, { scheme, children: createElement(StarField, { moodIdx: 2 }) }),
    )
  })
  return tree!.root.findAllByType('StarDustStar' as never).length
}

describe('[popup StarField]', () => {
  it('Given Light, should draw no stars behind the popup', () => {
    expect(starsIn('light')).toBe(0)
  })

  it('Given Dark, should keep the field', () => {
    expect(starsIn('dark')).toBeGreaterThan(0)
  })
})
