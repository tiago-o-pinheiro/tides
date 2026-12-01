import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { palettes, sizes, type ThemeScheme } from '@tides/styleguide'

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return { View: primitive('View'), StyleSheet: { create: (styles: unknown) => styles } }
})

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))

vi.mock('../chrome-glyph', () => ({
  ChromeGlyph: (props: Record<string, unknown>) => createElement('Glyph', props),
}))

import { ThemeProvider } from '../../theme'
import { OpenMark } from './index'

const render = (scheme: ThemeScheme) => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(ThemeProvider, { scheme, children: createElement(OpenMark) }))
  })
  return renderer!.root
}

describe('[OpenMark]', () => {
  it.each(['dark', 'light'] as const)('Given %s, should draw a 32 circle on the chip surface', (scheme) => {
    const circle = render(scheme).findByType('View' as never)

    expect(circle.props.style).toMatchObject({
      width: sizes.openMark.diameter,
      height: sizes.openMark.diameter,
      borderRadius: sizes.openMark.diameter / 2,
      backgroundColor: palettes[scheme].surface.chip,
    })
  })

  it('Given the mark, should hold the open glyph at 16 in secondary ink', () => {
    const glyph = render('dark').findByType('Glyph' as never)

    expect(glyph.props).toMatchObject({
      name: 'open',
      size: sizes.openMark.glyph,
      color: palettes.dark.text.secondary,
    })
  })

  it('Given a screen reader, should hide the mark and never be its own target', () => {
    const circle = render('dark').findByType('View' as never)

    expect(circle.props.accessibilityElementsHidden).toBe(true)
    expect(circle.props.importantForAccessibility).toBe('no-hide-descendants')
    expect(circle.props.pointerEvents).toBe('none')
  })
})
