import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { palettes, typography, type ThemeScheme } from '@tides/styleguide'

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return { View: primitive('View'), Text: primitive('Text'), StyleSheet: { create: (styles: unknown) => styles } }
})

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))

import { ThemeProvider } from '../../theme'
import { SectionHeader } from './index'

const render = (scheme: ThemeScheme, props: Parameters<typeof SectionHeader>[0]) => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(ThemeProvider, { scheme, children: createElement(SectionHeader, props) }),
    )
  })
  return renderer!.root.findAllByType('Text' as never)
}

const flatten = (style: unknown): Record<string, unknown> =>
  Array.isArray(style)
    ? Object.assign({}, ...style.map(flatten))
    : ((style ?? {}) as Record<string, unknown>)

describe('[SectionHeader]', () => {
  it.each(['dark', 'light'] as const)('Given eyebrow, title and sub in %s, should render them in order in their inks', (scheme) => {
    const texts = render(scheme, { eyebrow: 'Tema', title: 'El trabajo', sub: 'Los días que lo mencionan.' })

    expect(texts.map((text) => text.props.children)).toEqual(['Tema', 'El trabajo', 'Los días que lo mencionan.'])
    expect(flatten(texts[0]!.props.style).color).toBe(palettes[scheme].text.tertiary)
    expect(flatten(texts[1]!.props.style).color).toBe(palettes[scheme].text.primary)
    expect(flatten(texts[2]!.props.style).color).toBe(palettes[scheme].text.secondary)
    expect(flatten(texts[2]!.props.style).fontSize).toBe(typography.body.fontSize)
  })

  it('Given only a title, should render no eyebrow and no sub', () => {
    expect(render('dark', { title: 'Diario' })).toHaveLength(1)
  })

  it('Given a title, should announce it as a header', () => {
    const texts = render('dark', { eyebrow: 'Tema', title: 'El trabajo' })

    expect(texts[1]!.props.accessibilityRole).toBe('header')
    expect(texts[0]!.props.accessibilityRole).toBeUndefined()
  })

  it('Given the page level, should render the title in the screen-title medium at the display ceiling on one line', () => {
    const [title] = render('dark', { title: 'Diario', level: 'page' })

    expect(flatten(title!.props.style)).toMatchObject({
      fontFamily: typography.title1.fontFamily,
      fontSize: typography.title1.fontSize,
    })
    expect(title!.props.maxFontSizeMultiplier).toBe(1.3)
    expect(title!.props.numberOfLines).toBe(1)
  })

  it('Given no level, should render the section title at its token size with the title ceiling', () => {
    const [title] = render('dark', { title: 'El trabajo' })

    expect(flatten(title!.props.style).fontSize).toBe(typography.title3.fontSize)
    expect(title!.props.maxFontSizeMultiplier).toBe(1.6)
    expect(title!.props.numberOfLines).toBeUndefined()
  })
})
