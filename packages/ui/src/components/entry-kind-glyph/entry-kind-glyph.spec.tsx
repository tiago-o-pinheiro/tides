import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { darkColors, lightColors, sizes } from '@tides/styleguide'

const theme = vi.hoisted(() => ({ light: false }))

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))

vi.mock('react-native', () => ({
  View: (props: { children?: ReactNode }) => createElement('View', props, props.children),
}))

vi.mock('react-native-svg', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    default: mockPrimitive('Svg'),
    Circle: mockPrimitive('Circle'),
    Path: mockPrimitive('Path'),
  }
})

vi.mock('../../theme', async () => {
  const styleguide = await vi.importActual<typeof import('@tides/styleguide')>('@tides/styleguide')
  return {
    useTheme: () => ({
      colors: theme.light ? styleguide.lightColors : styleguide.darkColors,
    }),
  }
})

import { ENTRY_KIND_STROKE_WIDTH, EntryKindGlyph } from './entry-kind-glyph'

type Point = { x: number; y: number }

const render = (props: Parameters<typeof EntryKindGlyph>[0]) => {
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(EntryKindGlyph, props))
  })
  return renderer.root
}

const PAINTED_ELEMENTS: readonly unknown[] = ['Circle', 'Path']

const painted = (root: TestRenderer.ReactTestInstance) =>
  root.findAll((node) => PAINTED_ELEMENTS.includes(node.type))

const numbersIn = (d: string): number[] => (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number)

const lidPoint = (t: number): Point => {
  const [x0, y0, cx, cy, x1, y1] = [3.5, 8.2, 12, 15.7, 20.5, 8.2]
  const u = 1 - t
  return { x: u * u * x0 + 2 * u * t * cx + t * t * x1, y: u * u * y0 + 2 * u * t * cy + t * t * y1 }
}

const distanceToLid = (point: Point): number => {
  let nearest = Infinity
  for (let step = 0; step <= 2000; step += 1) {
    const onLid = lidPoint(step / 2000)
    nearest = Math.min(nearest, Math.hypot(onLid.x - point.x, onLid.y - point.y))
  }
  return nearest
}

describe('[EntryKindGlyph]', () => {
  it.each(['moment', 'dream'] as const)(
    'Given the %s glyph, should paint every element as a 1.25 line with no fill',
    (name) => {
      const elements = painted(render({ name }))

      expect(elements.length).toBeGreaterThan(0)
      for (const element of elements) {
        expect(element.props.fill).toBe('none')
        expect(element.props.strokeWidth).toBe(ENTRY_KIND_STROKE_WIDTH)
        expect(element.props.strokeLinecap).toBe('round')
      }
    },
  )

  it('Given the closed eye, should keep each lash clear of the lid so no joint brightens', () => {
    const lashes = painted(render({ name: 'dream' })).slice(1)

    expect(lashes).toHaveLength(3)
    for (const lash of lashes) {
      const [x, y] = numbersIn(lash.props.d as string)
      expect(distanceToLid({ x: x!, y: y! }) - ENTRY_KIND_STROKE_WIDTH).toBeGreaterThan(0)
    }
  })

  it('Given the orb in line, should keep its sheen clear of the circle', () => {
    const [circle, sheen] = painted(render({ name: 'moment' }))
    const [startX, startY] = numbersIn(sheen!.props.d as string)
    const sheenRadius = Math.hypot(startX! - circle!.props.cx, startY! - circle!.props.cy)

    expect(circle!.props.r - sheenRadius - ENTRY_KIND_STROKE_WIDTH).toBeGreaterThan(0)
  })

  it.each([
    [false, darkColors.text.secondary],
    [true, lightColors.text.secondary],
  ])('Given the light scheme is %s, should ink the glyph in text.secondary', (light, ink) => {
    theme.light = light
    for (const element of painted(render({ name: 'dream' }))) {
      expect(element.props.stroke).toBe(ink)
    }
    theme.light = false
  })

  it('Given no label, should be decorative and hidden from assistive tech', () => {
    const wrapper = render({ name: 'moment' }).findByType('View' as never)

    expect(wrapper.props.accessible).toBe(false)
    expect(wrapper.props.accessibilityElementsHidden).toBe(true)
    expect(wrapper.props.importantForAccessibility).toBe('no-hide-descendants')
  })

  it('Given a label for a standalone use, should be read as an image', () => {
    const wrapper = render({ name: 'dream', accessibilityLabel: 'Dream' }).findByType('View' as never)

    expect(wrapper.props.accessible).toBe(true)
    expect(wrapper.props.accessibilityRole).toBe('image')
    expect(wrapper.props.accessibilityLabel).toBe('Dream')
  })

  it('Given no size, should draw at the kind glyph token', () => {
    expect(render({ name: 'moment' }).findByType('Svg' as never).props.width).toBe(sizes.glyph.kind)
  })
})
