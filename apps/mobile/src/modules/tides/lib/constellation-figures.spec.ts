import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import {
  CONSTELLATION_FIGURES,
  CONSTELLATION_VIEWBOX,
  type ConstellationKey,
  constellationDotRadius,
  constellationFigure,
  constellationInkBounds,
} from './constellation-figures'
import { Constellation } from '../components/constellation-field/components/constellation'

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
}))

vi.mock('react-native-svg', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    default: mockPrimitive('Svg'),
    Circle: mockPrimitive('Circle'),
    Line: mockPrimitive('Line'),
  }
})

const SIGN_KEYS: readonly ConstellationKey[] = [
  'aries',
  'taurus',
  'gemini',
  'cancer',
  'leo',
  'virgo',
  'libra',
  'scorpio',
  'sagittarius',
  'capricorn',
  'aquarius',
  'pisces',
  'default',
]

describe('[constellation-figures]', () => {
  it('Given the catalog, should define a figure for all twelve signs plus default', () => {
    for (const key of SIGN_KEYS) {
      expect(CONSTELLATION_FIGURES[key]).toBeDefined()
    }
    expect(Object.keys(CONSTELLATION_FIGURES).sort()).toEqual([...SIGN_KEYS].sort())
  })

  it('Given each figure, should carry 4-7 points inside the 0..44 field', () => {
    for (const key of SIGN_KEYS) {
      const { pts } = CONSTELLATION_FIGURES[key]
      expect(pts.length).toBeGreaterThanOrEqual(4)
      expect(pts.length).toBeLessThanOrEqual(7)
      for (const [x, y] of pts) {
        expect(x).toBeGreaterThanOrEqual(0)
        expect(x).toBeLessThanOrEqual(44)
        expect(y).toBeGreaterThanOrEqual(0)
        expect(y).toBeLessThanOrEqual(44)
      }
    }
  })

  it('Given each figure, should only join lines between existing points', () => {
    for (const key of SIGN_KEYS) {
      const { pts, lines } = CONSTELLATION_FIGURES[key]
      expect(lines.length).toBeGreaterThan(0)
      for (const [a, b] of lines) {
        expect(pts[a]).toBeDefined()
        expect(pts[b]).toBeDefined()
        expect(a).not.toBe(b)
      }
    }
  })

  it('Given a null sign, should fall back to the default figure', () => {
    expect(constellationFigure(null)).toBe(CONSTELLATION_FIGURES.default)
    expect(constellationFigure('virgo')).toBe(CONSTELLATION_FIGURES.virgo)
  })
})

describe('[constellationInkBounds] revision 2 §R2.4', () => {
  it.each(SIGN_KEYS)(
    'Given the "%s" figure, should bound the drawn ink by each dot’s own radius, not by its centre',
    (sign) => {
      const { pts } = constellationFigure(sign)
      const bounds = constellationInkBounds(sign)

      const expected = pts.reduce(
        (widest, [x, y], index) => {
          const radius = constellationDotRadius(index)
          return {
            minX: Math.min(widest.minX, x - radius),
            minY: Math.min(widest.minY, y - radius),
            maxX: Math.max(widest.maxX, x + radius),
            maxY: Math.max(widest.maxY, y + radius),
          }
        },
        { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity },
      )

      expect(bounds).toEqual(expected)
      expect(bounds.minY).toBeLessThan(Math.min(...pts.map(([, y]) => y)))
      expect(bounds.maxY).toBeGreaterThan(Math.max(...pts.map(([, y]) => y)))
    },
  )

  it('Given every figure, no drawn ink should escape the viewBox the field renders into', () => {
    for (const sign of SIGN_KEYS) {
      const { minX, minY, maxX, maxY } = constellationInkBounds(sign)
      expect(minX).toBeGreaterThanOrEqual(0)
      expect(minY).toBeGreaterThanOrEqual(0)
      expect(maxX).toBeLessThanOrEqual(CONSTELLATION_VIEWBOX)
      expect(maxY).toBeLessThanOrEqual(CONSTELLATION_VIEWBOX)
    }
  })
})

const hostName = (node: TestRenderer.ReactTestInstance): string =>
  typeof node.type === 'string' ? node.type : ''

const dotOpacitiesOf = (element: ReturnType<typeof createElement>): number[] => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(element)
  })
  return renderer!.root
    .findAll((node) => hostName(node) === 'Circle')
    .map((node) => Number(node.props.opacity))
}

describe('[Constellation origin] revision 2 §R2.4', () => {
  it('Given no origin, should grade from the top-right corner exactly as every shipped caller already relies on', () => {
    const implicit = dotOpacitiesOf(
      createElement(Constellation, { sign: 'default', dotAlpha: 0.3, lineAlpha: 0.13 }),
    )
    const explicit = dotOpacitiesOf(
      createElement(Constellation, {
        sign: 'default',
        dotAlpha: 0.3,
        lineAlpha: 0.13,
        origin: 'top-right' as const,
      }),
    )

    expect(implicit).toEqual(explicit)
  })

  it('Given the bottom-left origin, should grade the other way so the figure is brightest at the card’s corner', () => {
    const topRight = dotOpacitiesOf(
      createElement(Constellation, { sign: 'default', dotAlpha: 0.3, lineAlpha: 0.13 }),
    )
    const bottomLeft = dotOpacitiesOf(
      createElement(Constellation, {
        sign: 'default',
        dotAlpha: 0.3,
        lineAlpha: 0.13,
        origin: 'bottom-left' as const,
      }),
    )

    expect(bottomLeft).not.toEqual(topRight)
    const lowestPointIndex = CONSTELLATION_FIGURES.default.pts.reduce(
      (lowest, [, y], index) =>
        y > CONSTELLATION_FIGURES.default.pts[lowest]![1] ? index : lowest,
      0,
    )
    expect(bottomLeft[lowestPointIndex]!).toBeGreaterThan(topRight[lowestPointIndex]!)
  })
})
