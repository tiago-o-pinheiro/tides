import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { elevationBy, palettes, radius, spacing, type ThemeScheme } from '@tides/styleguide'

vi.mock('react-native', () => {
  const primitive =
    (name: string) => (props: Record<string, unknown>) =>
      createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: primitive('View'),
    StyleSheet: { create: (value: unknown) => value },
  }
})

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))

import { ThemeProvider } from '../../theme'
import { Plate, type PlateVariant } from './index'

const render = (scheme: ThemeScheme, variant?: PlateVariant, inset?: 'default' | 'none') => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(ThemeProvider, {
        scheme,
        children: createElement(Plate, {
          ...(variant ? { variant } : {}),
          ...(inset ? { inset } : {}),
          children: createElement('Content'),
        }),
      }),
    )
  })
  return renderer!.root.findByType('View' as never)
}

const flatten = (style: unknown): Record<string, unknown> =>
  Array.isArray(style)
    ? Object.assign({}, ...style.map(flatten))
    : ((style ?? {}) as Record<string, unknown>)

describe('[Plate]', () => {
  it('Given no variant, should be a resting card on the card surface with the lit top edge', () => {
    const plate = render('dark')

    expect(plate.props.style).toMatchObject({
      backgroundColor: palettes.dark.surface.card,
      borderTopWidth: 1,
      borderTopColor: palettes.dark.surface.edge,
      borderRadius: radius['2xl'],
      padding: spacing[5],
    })
  })

  it('Given the raised variant, should lift onto the raised surface with the wider padding', () => {
    const plate = render('dark', 'raised')

    expect(plate.props.style).toMatchObject({
      backgroundColor: palettes.dark.surface.raised,
      padding: spacing[6],
    })
  })

  it('Given Dark, should separate by fill and lintel alone and cast no shadow', () => {
    expect(render('dark', 'raised').props.style.boxShadow).toBeUndefined()
  })

  it('Given Light, should separate by the leaf shadow of its level', () => {
    expect(render('light').props.style.boxShadow).toBe(elevationBy.light.card.boxShadow)
    expect(render('light', 'raised').props.style.boxShadow).toBe(elevationBy.light.raised.boxShadow)
  })

  it('Given no inset, should keep the default padding of its level', () => {
    expect(flatten(render('dark', undefined, 'default').props.style).padding).toBe(spacing[5])
  })

  it('Given the flush inset a group of rows asks for, should drop the padding and keep the surface', () => {
    const card = flatten(render('dark', undefined, 'none').props.style)
    const raised = flatten(render('light', 'raised', 'none').props.style)

    expect(card).toMatchObject({
      padding: 0,
      backgroundColor: palettes.dark.surface.card,
      borderRadius: radius['2xl'],
    })
    expect(raised).toMatchObject({
      padding: 0,
      backgroundColor: palettes.light.surface.raised,
      boxShadow: elevationBy.light.raised.boxShadow,
    })
  })

  it('Given children, should hold them inside the plate', () => {
    expect(render('dark').findAllByType('Content' as never)).toHaveLength(1)
  })
})
