import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { describe, expect, it, vi } from 'vitest'
import { shareCard } from '@tides/styleguide'
import { ThemeProvider } from '@tides/ui/theme'
import {
  MOON_MIN_LIT_BAND_PT,
  MoonPhase,
  opticalIlluminationFor,
  buildLitGlowGeometry,
  buildLitPath,
  type MoonLitPathGeometry,
} from './moon-phase'

vi.mock('react-native-svg', () => ({
  default: 'Svg',
  Svg: 'Svg',
  Circle: 'Circle',
  Defs: 'Defs',
  LinearGradient: 'LinearGradient',
  Mask: 'Mask',
  Path: 'Path',
  RadialGradient: 'RadialGradient',
  Rect: 'Rect',
  Stop: 'Stop',
  G: 'G',
}))

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
}))

type Point = { x: number; y: number }

const numberAt = (numbers: number[], index: number): number => {
  const value = numbers[index]
  if (value === undefined) throw new Error(`Expected a numeric token at index ${index}`)
  return value
}

const pointAt = (points: Point[], index: number): Point => {
  const value = points[index]
  if (value === undefined) throw new Error(`Expected a polygon point at index ${index}`)
  return value
}

const parseArcNumbers = (command: string): number[] =>
  command
    .replace(/^[A-Z]\s*/, '')
    .trim()
    .split(/[\s,]+/)
    .map(Number)

const vectorAngle = (ux: number, uy: number, vx: number, vy: number): number => {
  const dot = ux * vx + uy * vy
  const length = Math.sqrt(ux * ux + uy * uy) * Math.sqrt(vx * vx + vy * vy)
  const angle = Math.acos(Math.min(1, Math.max(-1, dot / length)))
  return ux * vy - uy * vx < 0 ? -angle : angle
}

const DEGENERATE_RADIUS_EPSILON = 1e-6
const STEPS_PER_ARC = 200

const endpointArcToCenter = (start: Point, end: Point, rx: number, ry: number, largeArcFlag: boolean, sweepFlag: boolean) => {
  const x1p = (start.x - end.x) / 2
  const y1p = (start.y - end.y) / 2
  const rxSq = rx * rx
  const rySq = ry * ry
  const sign = largeArcFlag !== sweepFlag ? 1 : -1
  const numerator = rxSq * rySq - rxSq * y1p * y1p - rySq * x1p * x1p
  const denominator = rxSq * y1p * y1p + rySq * x1p * x1p
  const co = sign * Math.sqrt(Math.max(numerator / denominator, 0))
  const cxp = co * ((rx * y1p) / ry)
  const cyp = co * ((-ry * x1p) / rx)
  const cx = cxp + (start.x + end.x) / 2
  const cy = cyp + (start.y + end.y) / 2

  const theta1 = vectorAngle(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry)
  let deltaTheta = vectorAngle((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry)
  deltaTheta %= 2 * Math.PI
  if (!sweepFlag && deltaTheta > 0) deltaTheta -= 2 * Math.PI
  if (sweepFlag && deltaTheta < 0) deltaTheta += 2 * Math.PI

  return { cx, cy, theta1, deltaTheta }
}

const sampleArcPoints = (
  start: Point,
  end: Point,
  rx: number,
  ry: number,
  largeArcFlag: boolean,
  sweepFlag: boolean,
): Point[] => {
  if (Math.abs(rx) < DEGENERATE_RADIUS_EPSILON || Math.abs(ry) < DEGENERATE_RADIUS_EPSILON) {
    return [start, end]
  }
  const { cx, cy, theta1, deltaTheta } = endpointArcToCenter(start, end, rx, ry, largeArcFlag, sweepFlag)
  return Array.from({ length: STEPS_PER_ARC + 1 }, (_, step) => {
    const theta = theta1 + (deltaTheta * step) / STEPS_PER_ARC
    return { x: cx + rx * Math.cos(theta), y: cy + ry * Math.sin(theta) }
  })
}

const flattenLitMaskPolygon = (path: string): Point[] => {
  const commands = path.match(/[MAZ][^MAZ]*/g) ?? []
  let cursor: Point = { x: 0, y: 0 }
  const polygon: Point[] = []

  for (const command of commands) {
    if (command.startsWith('M')) {
      const numbers = parseArcNumbers(command)
      cursor = { x: numberAt(numbers, 0), y: numberAt(numbers, 1) }
      polygon.push(cursor)
    } else if (command.startsWith('A')) {
      const numbers = parseArcNumbers(command)
      const end = { x: numberAt(numbers, 5), y: numberAt(numbers, 6) }
      const points = sampleArcPoints(
        cursor,
        end,
        numberAt(numbers, 0),
        numberAt(numbers, 1),
        numberAt(numbers, 3) === 1,
        numberAt(numbers, 4) === 1,
      )
      polygon.push(...points.slice(1))
      cursor = end
    }
  }

  return polygon
}

const isInsidePolygon = (point: Point, polygon: Point[]): boolean => {
  let inside = false
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = pointAt(polygon, i)
    const b = pointAt(polygon, j)
    const crossesRay = a.y > point.y !== b.y > point.y
    const xAtRay = ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x
    if (crossesRay && point.x < xAtRay) inside = !inside
  }
  return inside
}

const SHARE_CARD_GEOMETRY: MoonLitPathGeometry = {
  cx: shareCard.moon.cx,
  cy: shareCard.moon.cy,
  r: shareCard.moon.radius,
}

const MID_RANGE_ILLUMINATIONS = [0.15, 0.35, 0.5, 0.68, 0.85]

describe('[buildLitPath] golden output at default geometry', () => {
  it.each([
    [0.02, true, 'M 32,10 A 22,22 0 0 1 32,54 A 21.119999999999997,22 0 0 0 32,10 Z'],
    [0.02, false, 'M 32,10 A 22,22 0 0 0 32,54 A 21.119999999999997,22 0 0 1 32,10 Z'],
    [0.5, true, 'M 32,10 A 22,22 0 0 1 32,54 A 0,22 0 0 1 32,10 Z'],
    [0.5, false, 'M 32,10 A 22,22 0 0 0 32,54 A 0,22 0 0 0 32,10 Z'],
    [0.98, true, 'M 32,10 A 22,22 0 0 1 32,54 A 21.119999999999997,22 0 0 1 32,10 Z'],
    [0.98, false, 'M 32,10 A 22,22 0 0 0 32,54 A 21.119999999999997,22 0 0 0 32,10 Z'],
  ] as const)(
    'Given illumination %s and waxing=%s, should produce the exact locked path string — near-new, the crescent/gibbous boundary, and near-full, both windings',
    (illumination, waxing, expectedPath) => {
      expect(buildLitPath(illumination, waxing)).toBe(expectedPath)
    },
  )
})

describe('[buildLitGlowGeometry]', () => {
  describe.each([true, false])('waxing=%s', (waxing) => {
    it.each(MID_RANGE_ILLUMINATIONS)(
      'Given illumination %s over the share card geometry, should anchor the gradient inside the region buildLitPath actually paints',
      (illumination) => {
        const glow = buildLitGlowGeometry(illumination, waxing, SHARE_CARD_GEOMETRY)
        const litPath = buildLitPath(illumination, waxing, SHARE_CARD_GEOMETRY)
        const polygon = flattenLitMaskPolygon(litPath)

        expect(isInsidePolygon({ x: glow.anchorX, y: glow.anchorY }, polygon)).toBe(true)
      },
    )
  })

  it('Given zero illumination, should still floor the gradient radius above the dark-edge minimum', () => {
    const glow = buildLitGlowGeometry(0, true, SHARE_CARD_GEOMETRY)
    expect(glow.gradR).toBe(4)
  })

  it.each([true, false])(
    'Given full illumination with waxing=%s, should converge the anchor to the disc centre and the radius to the disc radius',
    (waxing) => {
      const glow = buildLitGlowGeometry(1, waxing, SHARE_CARD_GEOMETRY)
      expect(glow.anchorX).toBeCloseTo(SHARE_CARD_GEOMETRY.cx, 9)
      expect(glow.anchorY).toBe(SHARE_CARD_GEOMETRY.cy)
      expect(glow.gradR).toBeCloseTo(SHARE_CARD_GEOMETRY.r, 9)
    },
  )

  it('Given out-of-range illumination, should clamp rather than anchor off the disc', () => {
    const over = buildLitGlowGeometry(1.4, true, SHARE_CARD_GEOMETRY)
    const under = buildLitGlowGeometry(-0.4, true, SHARE_CARD_GEOMETRY)
    expect(over.anchorX).toBeCloseTo(SHARE_CARD_GEOMETRY.cx, 9)
    expect(under.gradR).toBe(4)
  })
})

describe('[shareCard moon crop tokens]', () => {
  it('Given the 2026-08-07 composition fix, should keep the disc pole endpoints (x = cx) inside the 1080px canvas', () => {
    expect(shareCard.moon.cx).toBeLessThan(shareCard.size.width)
  })

  it('Given the locked designer values, should match the exact crop', () => {
    expect(shareCard.moon.radius).toBe(650)
    expect(shareCard.moon.cx).toBe(880)
    expect(shareCard.moon.cy).toBe(1180)
  })
})

const flipSweepFlags = (path: string): string =>
  path.replace(/A ([^ ]+),([^ ]+) 0 0 ([01]) /g, (_, rx, ry, sweep) => `A ${rx},${ry} 0 0 ${sweep === '1' ? '0' : '1'} `)

const DISC_EDGE_MARGIN = 1.5

const isSafelyInsideDefaultDisc = (point: Point, illumination: number): boolean => {
  const dx = point.x - 32
  const dy = point.y - 32
  const termRx = Math.abs(1 - 2 * illumination) * 22
  const limbDistance = 22 - Math.sqrt(dx * dx + dy * dy)
  const terminatorHalfWidth = termRx * Math.sqrt(Math.max(1 - (dy * dy) / (22 * 22), 0))
  return (
    limbDistance > DISC_EDGE_MARGIN &&
    Math.abs(Math.abs(dx) - terminatorHalfWidth) > DISC_EDGE_MARGIN
  )
}

const PROBE_OFFSETS_X = [-19, -14, -9, -4, 4, 9, 14, 19]
const PROBE_OFFSETS_Y = [-14, -6, 0, 6, 14]

const probePoints = (illumination: number): Point[] =>
  PROBE_OFFSETS_X.flatMap((dx) =>
    PROBE_OFFSETS_Y.map((dy) => ({ x: 32 + dx, y: 32 + dy })),
  ).filter((point) => isSafelyInsideDefaultDisc(point, illumination))

const MIRRORED_LIMB_CASES = [
  ['waxing crescent', 0.22, true],
  ['waning crescent', 0.22, false],
  ['first quarter', 0.5, true],
  ['last quarter', 0.5, false],
  ['waxing gibbous', 0.78, true],
  ['waning gibbous', 0.78, false],
] as const

describe('[buildLitPath] southern-hemisphere limb', () => {
  it.each(MIRRORED_LIMB_CASES)(
    'Given %s, should flip both sweep flags and leave every other token untouched',
    (_name, illumination, waxing) => {
      const northern = buildLitPath(illumination, waxing)
      const southern = buildLitPath(illumination, waxing, undefined, true)

      expect(southern).toBe(flipSweepFlags(northern))
      expect(southern).not.toBe(northern)
    },
  )

  it.each(MIRRORED_LIMB_CASES)(
    'Given %s, should paint exactly the horizontal mirror of the northern region',
    (_name, illumination, waxing) => {
      const northern = flattenLitMaskPolygon(buildLitPath(illumination, waxing))
      const southern = flattenLitMaskPolygon(buildLitPath(illumination, waxing, undefined, true))
      const probes = probePoints(illumination)

      expect(probes.length).toBeGreaterThan(0)
      for (const probe of probes) {
        const mirroredProbe = { x: 64 - probe.x, y: probe.y }
        expect({
          probe,
          lit: isInsidePolygon(mirroredProbe, southern),
        }).toEqual({ probe, lit: isInsidePolygon(probe, northern) })
      }
    },
  )

  it.each(MIRRORED_LIMB_CASES)(
    'Given %s, should equal the un-mirrored path of the opposite winding',
    (_name, illumination, waxing) => {
      expect(buildLitPath(illumination, waxing, undefined, true)).toBe(
        buildLitPath(illumination, !waxing),
      )
    },
  )

  it('Given the default, should be northern — no shipped surface changes', () => {
    expect(buildLitPath(0.22, true, undefined, false)).toBe(buildLitPath(0.22, true))
  })
})

describe('[buildLitGlowGeometry] southern-hemisphere limb', () => {
  it.each(MIRRORED_LIMB_CASES)(
    'Given %s, should reflect the gradient anchor across the disc centre',
    (_name, illumination, waxing) => {
      const northern = buildLitGlowGeometry(illumination, waxing, SHARE_CARD_GEOMETRY)
      const southern = buildLitGlowGeometry(illumination, waxing, SHARE_CARD_GEOMETRY, true)

      expect(southern.anchorX).toBeCloseTo(2 * SHARE_CARD_GEOMETRY.cx - northern.anchorX, 9)
      expect(southern.anchorY).toBe(northern.anchorY)
      expect(southern.gradR).toBe(northern.gradR)
    },
  )
})

describe('[opticalIlluminationFor]', () => {
  it('Given the optical floor, should be 1.6pt', () => {
    expect(MOON_MIN_LIT_BAND_PT).toBe(1.6)
  })

  it('Given a 22pt waning crescent at 5%, should widen the drawn band to 0.106', () => {
    expect(opticalIlluminationFor(0.05, 22, 'waningCrescent')).toBeCloseTo(0.106, 3)
  })

  it('Given a 56pt crescent at 5%, should draw the true illumination', () => {
    expect(opticalIlluminationFor(0.05, 56, 'waxingCrescent')).toBe(0.05)
  })

  it('Given a gibbous at 97%, should leave the illumination unchanged', () => {
    expect(opticalIlluminationFor(0.97, 14, 'waningGibbous')).toBe(0.97)
  })

  it('Given a new moon, should leave the illumination unchanged', () => {
    expect(opticalIlluminationFor(0.005, 14, 'new')).toBe(0.005)
  })
})

describe('[MoonPhase] Light has no outline', () => {
  type Phase = 'new' | 'waningCrescent' | 'waningGibbous' | 'full'
  const render = (scheme: 'light' | 'dark', phase: Phase, illumination: number, size = 22) => {
    let renderer: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(
        createElement(ThemeProvider, {
          scheme,
          children: createElement(MoonPhase, { size, phase, illumination }),
        }),
      )
    })
    return renderer!
  }
  const strokedShapes = (renderer: TestRenderer.ReactTestRenderer) =>
    renderer.root
      .findAll((node) => (node.type === ('Circle' as never) || node.type === ('Path' as never)))
      .filter((node) => node.props.stroke !== undefined && node.props.stroke !== 'none' && node.props.strokeWidth !== 0)

  it.each([
    ['new', 0.005],
    ['waningCrescent', 0.05],
    ['waningGibbous', 0.8],
    ['full', 1],
  ] as const)('Given a Light %s moon, should draw no stroke and no halo', (phase, illumination) => {
    for (const size of [18, 22, 40, 64]) {
      const renderer = render('light', phase, illumination, size)
      expect(strokedShapes(renderer)).toHaveLength(0)
      expect(renderer.root.findAllByType('Circle' as never).filter((circle) => circle.props.r === 32)).toHaveLength(0)
    }
  })

  it('Given a Light new moon, should be a filled pale-stone disc', () => {
    const disc = render('light', 'new', 0.005).root.findAllByType('Circle' as never)[0]!
    expect(disc.props.fill).toBe('#DDD7CD')
  })

  it('Given a Light 22pt crescent at 5%, should draw the optical floor', () => {
    const litPath = render('light', 'waningCrescent', 0.05).root
      .findAllByType('Path' as never)
      .find((path) => path.props.fill === 'white')!
    expect(litPath.props.d).toBe(buildLitPath(opticalIlluminationFor(0.05, 22, 'waningCrescent'), false))
  })

  it('Given Dark, should keep the rim, the halo and the true illumination', () => {
    const renderer = render('dark', 'waningCrescent', 0.05)
    expect(strokedShapes(renderer)).toHaveLength(1)
    expect(renderer.root.findAllByType('Circle' as never).filter((circle) => circle.props.r === 32)).toHaveLength(1)
    const litPath = renderer.root.findAllByType('Path' as never).find((path) => path.props.fill === 'white')!
    expect(litPath.props.d).toBe(buildLitPath(0.05, false))
  })
})
