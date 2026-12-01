import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
    StyleSheet: { create: (styles: unknown) => styles },
    Platform: { OS: 'ios', select: (spec: Record<string, unknown>) => spec.ios },
    useWindowDimensions: () => ({ fontScale: 1 }),
  }
})

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))

vi.mock('../../../../language', () => ({ useTranslate: () => (id: string) => id }))

vi.mock('@tides/ui', () => ({
  Glyph: (props: Record<string, unknown>) => createElement('Glyph', props),
}))

import { ThemeProvider } from '@tides/ui/theme'
import { NatalSignChips } from './natal-sign-chips'
import type { NatalMovement } from '../../lib/compose-natal'

const MOVEMENTS: readonly NatalMovement[] = [
  { factor: 'sun', planetGlyph: 'sun', signGlyph: 'cancer', rubric: 'r1', body: 'b1' },
  { factor: 'moon', planetGlyph: 'moon', signGlyph: 'capricorn', rubric: 'r2', body: 'b2' },
  { factor: 'asc', planetGlyph: null, signGlyph: 'sagittarius', rubric: 'r3', body: 'b3' },
]

const render = () => {
  let tree: TestRenderer.ReactTestRenderer | null = null
  act(() => {
    tree = TestRenderer.create(
      createElement(ThemeProvider, {
        scheme: 'dark',
        children: createElement(NatalSignChips, { movements: MOVEMENTS }),
      }),
    )
  })
  if (!tree) throw new Error('NatalSignChips did not render')
  return tree as TestRenderer.ReactTestRenderer
}

describe('[NatalSignChips]', () => {
  it('Given a whole chart, should render one chip per factor with its factor and sign name', () => {
    const texts = render().root.findAllByType('Text' as never)

    expect(texts.map((text) => text.props.children)).toEqual([
      'astro.planet.sun · astro.sign.cancer',
      'astro.planet.moon · astro.sign.capricorn',
      'notice.sky.angle.asc · astro.sign.sagittarius',
    ])
  })

  it('Given the moon factor, should draw only sign glyphs and never a planet glyph', () => {
    const glyphs = render().root.findAllByType('Glyph' as never)

    expect(glyphs.map((glyph) => glyph.props.name)).toEqual([
      'cancer',
      'capricorn',
      'sagittarius',
    ])
  })
})
