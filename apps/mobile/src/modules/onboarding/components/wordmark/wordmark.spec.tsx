import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { describe, expect, it, vi } from 'vitest'
import { sizes, typography } from '@tides/styleguide'

vi.mock('react-native', () => {
  const stub = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    View: stub('View'),
    Text: stub('Text'),
    StyleSheet: { create: (styles: unknown) => styles },
  }
})

vi.mock('react-native-reanimated', () => ({
  default: {},
  Easing: { bezier: () => (t: number) => t },
}))

vi.mock('@tides/ui', () => ({
  MoonCrescentGlyph: (props: Record<string, unknown>) => createElement('MoonCrescentGlyph', props),
}))

import { Wordmark } from './wordmark'

const render = (size?: 'default' | 'hero') => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(Wordmark, size ? { size } : {}))
  })
  return renderer!.root
}

describe('[Wordmark]', () => {
  it('Given the hero on A.1, should draw the crescent at the board proportion above the 40/46 word', () => {
    const root = render('hero')
    const word = Object.assign({}, ...(root.findByType('Text' as never).props.style as object[]))

    expect(root.findByType('MoonCrescentGlyph' as never).props.size).toBe(sizes.wordmark.glyphHero)
    expect(word.fontSize).toBe(typography.onbWordmarkHero.fontSize)
    expect(word.lineHeight).toBe(typography.onbWordmarkHero.lineHeight)
  })

  it('Given the default wordmark, should keep its glyph size', () => {
    expect(render().findByType('MoonCrescentGlyph' as never).props.size).toBe(sizes.wordmark.glyph)
  })
})
