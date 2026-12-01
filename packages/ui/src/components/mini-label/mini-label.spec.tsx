import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { palettes, sizes, typography, type ThemeScheme } from '@tides/styleguide'

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return { View: primitive('View'), Text: primitive('Text'), StyleSheet: { create: (styles: unknown) => styles } }
})

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))

vi.mock('../chrome-glyph', () => ({
  ChromeGlyph: (props: Record<string, unknown>) => createElement('Glyph', props),
}))

import { ThemeProvider } from '../../theme'
import { MiniLabel } from './index'

const render = (scheme: ThemeScheme) => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(ThemeProvider, {
        scheme,
        children: createElement(MiniLabel, { kind: 'person', label: 'Marta' }),
      }),
    )
  })
  return renderer!.root
}

const flatten = (style: unknown): Record<string, unknown> =>
  Array.isArray(style)
    ? Object.assign({}, ...style.map(flatten))
    : ((style ?? {}) as Record<string, unknown>)

describe('[MiniLabel]', () => {
  it.each(['dark', 'light'] as const)('Given %s, should draw a 12 kind glyph and the label in secondary ink', (scheme) => {
    const root = render(scheme)
    const glyph = root.findByType('Glyph' as never)
    const text = root.findByType('Text' as never)

    expect(glyph.props).toMatchObject({ name: 'person', size: sizes.miniLabel.glyph, color: palettes[scheme].text.secondary })
    expect(text.props.children).toBe('Marta')
    expect(flatten(text.props.style)).toMatchObject({
      fontFamily: typography.label.fontFamily,
      fontSize: 13,
      lineHeight: 18,
      color: palettes[scheme].text.secondary,
    })
  })

  it('Given a long label, should stay on one line with an ellipsis', () => {
    const text = render('dark').findByType('Text' as never)

    expect(text.props.numberOfLines).toBe(1)
    expect(text.props.ellipsizeMode).toBe('tail')
  })

  it('Given the label, should not be pressable', () => {
    const root = render('dark')

    expect(root.findAll((node) => typeof node.props.onPress === 'function')).toHaveLength(0)
  })
})
