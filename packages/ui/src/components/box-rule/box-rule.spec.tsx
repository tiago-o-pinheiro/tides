import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { palettes, spacing, type ThemeScheme } from '@tides/styleguide'

vi.mock('react-native', () => ({
  View: (props: Record<string, unknown>) => createElement('View', props),
  StyleSheet: { create: (styles: unknown) => styles },
}))
vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (progress: number) => progress } }))

import { ThemeProvider } from '../../theme'
import { BoxRule } from './index'

describe('[BoxRule]', () => {
  it.each(['dark', 'light'] as const)('Given %s, should be a one-pixel divider in the surface divider ink with breathing room either side', (scheme: ThemeScheme) => {
    let tree!: TestRenderer.ReactTestRenderer
    act(() => { tree = TestRenderer.create(createElement(ThemeProvider, { scheme, children: createElement(BoxRule) })) })

    expect(tree.root.findByType('View' as never).props.style).toEqual({
      height: 1,
      marginVertical: spacing[3],
      backgroundColor: palettes[scheme].surface.divider,
    })
  })
})
