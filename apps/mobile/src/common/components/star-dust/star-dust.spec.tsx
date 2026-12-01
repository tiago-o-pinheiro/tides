import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.mock('react-native', () => ({
  View: (props: Record<string, unknown>) => createElement('View', props, (props as { children?: ReactNode }).children),
}))

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))

vi.mock('./components/star-dust-star/star-dust-star', () => ({
  StarDustStar: () => createElement('StarDustStar'),
}))

import { ThemeProvider } from '@tides/ui/theme'
import { StarDust } from './star-dust'

const starsIn = (scheme: 'dark' | 'light') => {
  let tree: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(createElement(ThemeProvider, { scheme, children: createElement(StarDust) }))
  })
  return tree!.root.findAllByType('StarDustStar' as never).length
}

describe('[StarDust]', () => {
  it('Given Light, should draw no stars, since on paper a star can only read as dust', () => {
    expect(starsIn('light')).toBe(0)
  })

  it('Given Dark, should keep the field', () => {
    expect(starsIn('dark')).toBeGreaterThan(0)
  })
})
