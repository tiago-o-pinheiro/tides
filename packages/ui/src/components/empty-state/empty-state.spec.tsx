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

import { ThemeProvider } from '../../theme'
import { EmptyState } from './index'

const render = (scheme: ThemeScheme, props: Partial<Parameters<typeof EmptyState>[0]> = {}) => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(ThemeProvider, {
        scheme,
        children: createElement(EmptyState, { title: 'Tu diario empieza hoy', body: 'Escribe un día.', ...props }),
      }),
    )
  })
  return renderer!.root
}

const flatten = (style: unknown): Record<string, unknown> =>
  Array.isArray(style)
    ? Object.assign({}, ...style.map(flatten))
    : ((style ?? {}) as Record<string, unknown>)

describe('[EmptyState]', () => {
  it.each(['dark', 'light'] as const)('Given %s, should centre the empty title and the body help in their inks', (scheme) => {
    const [title, body] = render(scheme).findAllByType('Text' as never)

    expect(flatten(title!.props.style)).toMatchObject({
      fontFamily: typography.title3.fontFamily,
      textAlign: 'center',
      color: palettes[scheme].text.primary,
    })
    expect(flatten(body!.props.style)).toMatchObject({
      fontSize: typography.body.fontSize,
      textAlign: 'center',
      color: palettes[scheme].text.secondary,
    })
  })

  it('Given the root, should cap its width at 300 and announce the title as a header', () => {
    const root = render('dark')
    const [container] = root.findAllByType('View' as never)

    expect(flatten(container!.props.style).maxWidth).toBe(sizes.emptyState.maxWidth)
    expect(root.findAllByType('Text' as never)[0]!.props.accessibilityRole).toBe('header')
  })

  it('Given no figure and no action, should render neither slot', () => {
    expect(render('dark').findAllByType('View' as never)).toHaveLength(1)
  })

  it('Given a figure and an action, should render both around the text', () => {
    const root = render('dark', {
      figure: createElement('Figure'),
      action: createElement('Action'),
    })

    expect(root.findAllByType('Figure' as never)).toHaveLength(1)
    expect(root.findAllByType('Action' as never)).toHaveLength(1)
  })
})
