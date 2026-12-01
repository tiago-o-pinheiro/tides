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
import { ExplainRow } from './index'

const render = (scheme: ThemeScheme) => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(ThemeProvider, {
        scheme,
        children: createElement(ExplainRow, { glyph: 'thread', title: 'Los hilos', line: 'Lo que dejaste a medias.' }),
      }),
    )
  })
  return renderer!.root
}

const flatten = (style: unknown): Record<string, unknown> =>
  Array.isArray(style)
    ? Object.assign({}, ...style.map(flatten))
    : ((style ?? {}) as Record<string, unknown>)

describe('[ExplainRow]', () => {
  it.each(['dark', 'light'] as const)('Given %s, should draw a 40 chip box with a 20 glyph', (scheme) => {
    const root = render(scheme)
    const [, box] = root.findAllByType('View' as never)
    const glyph = root.findByType('Glyph' as never)

    expect(box!.props.style).toMatchObject({
      width: sizes.explainRow.box,
      height: sizes.explainRow.box,
      borderRadius: sizes.explainRow.radius,
      backgroundColor: palettes[scheme].surface.chip,
    })
    expect(glyph.props).toMatchObject({ name: 'thread', size: sizes.explainRow.glyph })
  })

  it('Given a title and a line, should set them in the row title and the section sub', () => {
    const [title, line] = render('dark').findAllByType('Text' as never)

    expect(flatten(title!.props.style).fontFamily).toBe(typography.title4.fontFamily)
    expect(flatten(title!.props.style).fontSize).toBe(typography.title4.fontSize)
    expect(flatten(line!.props.style).fontSize).toBe(typography.body.fontSize)
    expect(flatten(line!.props.style).color).toBe(palettes.dark.text.secondary)
  })

  it('Given a screen reader, should read one element «title, line»', () => {
    const [root] = render('dark').findAllByType('View' as never)

    expect(root!.props.accessible).toBe(true)
    expect(root!.props.accessibilityLabel).toBe('Los hilos, Lo que dejaste a medias.')
  })
})
