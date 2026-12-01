import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { palettes } from '@tides/styleguide'

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
    StyleSheet: { create: (styles: unknown) => styles },
  }
})

vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (progress: number) => progress } }))

import { ThemeProvider } from '../theme-provider'
import { AvatarMonogram } from './avatar-monogram'

const render = (scheme: 'dark' | 'light', initial: string) => {
  let tree: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(
      createElement(ThemeProvider, {
        scheme,
        children: createElement(AvatarMonogram, { initial, size: 44, monogramFontSize: 18 }),
      }),
    )
  })
  return tree!
}

const monogramText = (tree: TestRenderer.ReactTestRenderer) => tree.root.findByType('Text' as never)

describe('[AvatarMonogram]', () => {
  it('Given Light, should set the initial in the primary ink so the hairline italic holds its weight', () => {
    const style = Object.assign({}, ...(monogramText(render('light', 'M')).props.style as object[]))

    expect(style.color).toBe(palettes.light.text.primary)
  })

  it('Given Dark, should keep the secondary ink', () => {
    const style = Object.assign({}, ...(monogramText(render('dark', 'M')).props.style as object[]))

    expect(style.color).toBe(palettes.dark.text.secondary)
  })

  it('Given system text grows, should never let the initial outgrow its 44 circle', () => {
    expect(monogramText(render('dark', 'M')).props.maxFontSizeMultiplier).toBe(1)
  })

  it('Given no initial, should draw the sage dot instead of text', () => {
    const tree = render('dark', '')

    expect(tree.root.findAllByType('Text' as never)).toHaveLength(0)
  })
})
