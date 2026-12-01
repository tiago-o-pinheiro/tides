import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { palettes, sizes, spacing, typography, type ThemeScheme } from '@tides/styleguide'

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
    StyleSheet: { create: (styles: unknown) => styles },
  }
})

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))

import { ThemeProvider } from '../../theme'
import { BoxHeader } from './index'

const flatten = (style: unknown): Record<string, unknown> =>
  Array.isArray(style)
    ? Object.assign({}, ...style.map(flatten))
    : ((style ?? {}) as Record<string, unknown>)

const render = (scheme: ThemeScheme, props: Partial<Parameters<typeof BoxHeader>[0]> = {}) => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(ThemeProvider, {
        scheme,
        children: createElement(BoxHeader, { title: 'Still open', ...props }),
      }),
    )
  })
  return renderer!.root
}

describe('[BoxHeader]', () => {
  it.each(['dark', 'light'] as const)('Given %s, should set the title as a heading in the section face', (scheme) => {
    const title = render(scheme).findByType('Text' as never)

    expect(title.props.accessibilityRole).toBe('header')
    expect(title.props.maxFontSizeMultiplier).toBe(sizes.fontScaleCeiling.title)
    expect(flatten(title.props.style)).toMatchObject({
      fontFamily: typography.title3.fontFamily,
      fontSize: typography.title3.fontSize,
      color: palettes[scheme].text.primary,
      flexShrink: 1,
      minWidth: 0,
    })
  })

  it('Given no glyph, should render the title alone', () => {
    const root = render('dark')

    expect(root.findAllByType('View' as never)).toHaveLength(2)
    expect(root.findAllByType('Text' as never)).toHaveLength(1)
  })

  it('Given a glyph, should seat it top-aligned and unshrinking beside the title', () => {
    const root = render('dark', { glyph: createElement('Glyph') })
    const [, row, slot] = root.findAllByType('View' as never)

    expect(flatten(row!.props.style)).toMatchObject({
      flexDirection: 'row',
      alignItems: 'flex-start',
      columnGap: spacing[3],
    })
    expect(flatten(slot!.props.style)).toEqual({ flexShrink: 0 })
    expect(slot!.findAllByType('Glyph' as never)).toHaveLength(1)
  })

  it('Given a sub, should set it full width under the title row in body secondary', () => {
    const root = render('dark', { sub: 'Themes from your entries.' })
    const [, sub] = root.findAllByType('Text' as never)

    expect(sub!.props.maxFontSizeMultiplier).toBe(sizes.fontScaleCeiling.body)
    expect(sub!.props.numberOfLines).toBeUndefined()
    expect(flatten(sub!.props.style)).toMatchObject({
      fontFamily: typography.body.fontFamily,
      fontSize: typography.body.fontSize,
      color: palettes.dark.text.secondary,
      marginTop: spacing[1],
    })
  })
})
