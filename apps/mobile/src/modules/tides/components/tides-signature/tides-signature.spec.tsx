import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { palettes, sizes, typography } from '@tides/styleguide'

vi.mock('react-native', () => {
  const primitive =
    (name: string) => (props: Record<string, unknown>) =>
      createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
    StyleSheet: { create: <T,>(styles: T) => styles },
  }
})
vi.mock('react-native-reanimated', () => {
  const primitive =
    (name: string) => (props: Record<string, unknown>) =>
      createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    default: { View: primitive('AnimatedView') },
    Easing: { bezier: () => (progress: number) => progress },
  }
})
const breathCalls = vi.hoisted(() => [] as boolean[])
vi.mock('@tides/ui/hooks/use-breath', () => ({
  useBreath: (active: boolean) => {
    breathCalls.push(active)
    return { opacity: 1 }
  },
}))
vi.mock('../tide-line-mark', () => ({
  TideLineMark: (props: Record<string, unknown>) => createElement('TideLineMark', props),
}))
vi.mock('@tides/ui/theme', async () => {
  const { palettes: actual } = await vi.importActual<typeof import('@tides/styleguide')>('@tides/styleguide')
  return {
    useTheme: () => ({ colors: actual.dark, scheme: 'dark' }),
    byScheme: <T,>(build: (colors: unknown) => T) => () => build(actual.dark),
  }
})

import { TidesSignature } from './tides-signature'

const render = (props: Partial<Parameters<typeof TidesSignature>[0]> = {}) => {
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(TidesSignature, { label: 'La lectura de Tides', ...props }))
  })
  return renderer.root
}

describe('[TidesSignature]', () => {
  it('Given a label, should announce it once as a header and hide the visible text from the reader', () => {
    const root = render()
    const header = root.findAll((node) => node.props.accessibilityRole === 'header')[0]

    expect(header?.props.accessibilityLabel).toBe('La lectura de Tides')
    expect(root.findByType('Text' as never).props.importantForAccessibility).toBe('no')
  })

  it('Given the signature, should draw the 22 by 10 mark in the secondary ink', () => {
    const mark = render().findByType('TideLineMark' as never)

    expect(mark.props.size).toBe(sizes.signature.markWidth)
    expect(mark.props.height).toBe(sizes.signature.markHeight)
    expect(mark.props.color).toBe(palettes.dark.text.secondary)
  })

  it('Given the label, should set it in the eyebrow on the card tertiary ink', () => {
    const text = render().findByType('Text' as never)

    expect(text.props.style.color).toBe(palettes.dark.text.tertiaryOnSurface)
    expect(text.props.style.textTransform).toBeUndefined()
    expect(text.props.style.fontFamily).toBe(typography.eyebrow.fontFamily)
  })

  it('Given a long label, should let it shrink and wrap beside a mark that never shrinks', () => {
    const root = render()
    const text = root.findByType('Text' as never)
    const markWrap = root.findByType('AnimatedView' as never)

    expect(text.props.style.flexShrink).toBe(1)
    expect(text.props.style.minWidth).toBe(0)
    expect(markWrap.props.style[0].flexShrink).toBe(0)
  })

  it('Given the reading waits, should breathe the mark, and rest otherwise', () => {
    breathCalls.length = 0
    render({ breathing: true })
    render()

    expect(breathCalls).toEqual([true, false])
  })
})
