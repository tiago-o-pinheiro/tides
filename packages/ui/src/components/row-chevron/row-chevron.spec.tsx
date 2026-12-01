import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { palettes, sizes, type ThemeScheme } from '@tides/styleguide'

vi.mock('react-native', () => ({
  View: (props: Record<string, unknown>) =>
    createElement('View', props, (props as { children?: unknown }).children as never),
  StyleSheet: { create: (styles: unknown) => styles },
}))

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))

vi.mock('../../hooks/use-control-scale', () => ({ useControlScale: () => 1 }))

vi.mock('../chrome-glyph', () => ({
  ChromeGlyph: (props: Record<string, unknown>) => createElement('ChromeGlyph', props),
}))

import { ThemeProvider } from '../../theme'
import { RowChevron } from './index'

const render = (scheme: ThemeScheme, tone?: 'default' | 'destructive') => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(ThemeProvider, {
        scheme,
        children: createElement(RowChevron, tone ? { tone } : {}),
      }),
    )
  })
  return renderer!.root
}

describe('[RowChevron]', () => {
  it.each(['dark', 'light'] as const)('Given %s, should draw the 14pt chevron in the tertiary ink', (scheme) => {
    const glyph = render(scheme).findByType('ChromeGlyph' as never)

    expect(glyph.props).toMatchObject({
      name: 'chevron',
      size: sizes.rowChevron,
      color: palettes[scheme].text.tertiary,
    })
  })

  it.each(['dark', 'light'] as const)('Given %s and the destructive tone, should draw the muted destructive ink', (scheme) => {
    const glyph = render(scheme, 'destructive').findByType('ChromeGlyph' as never)

    expect(glyph.props.color).toBe(palettes[scheme].destructive.inkMuted)
  })

  it('Given a screen reader, should hide itself and leave the row to carry the role', () => {
    const root = render('dark').findByType('View' as never)

    expect(root.props.accessibilityElementsHidden).toBe(true)
    expect(root.props.importantForAccessibility).toBe('no')
  })
})
