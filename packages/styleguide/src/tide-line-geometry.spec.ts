import { describe, expect, it } from 'vitest'
import {
  TIDE_LINE_EXTENTS,
  TIDE_LINE_SAMPLES,
  TIDE_LINE_SAMPLE_COUNT,
  TIDE_LINES,
  TIDE_LINE_DOTS,
  TIDE_LINE_VIEWBOX,
  tideLineDotRadius,
  tideLinePenWidth,
} from './tide-line-geometry'

const natalWheel = { strokeWidth: 1, dotRadius: { miniBody: 1.9 } } as const

const inPoints = (viewBoxUnits: number, size: number): number =>
  (viewBoxUnits * size) / TIDE_LINE_VIEWBOX

describe('[tide-line geometry]', () => {
  it.each([64, 40, 294])('Given a mark of %i points, should keep the pen at one point', (size) => {
    const pen = tideLinePenWidth(size, natalWheel.strokeWidth)

    expect(inPoints(pen, size)).toBeCloseTo(natalWheel.strokeWidth, 10)
  })

  it('Given the door size, should draw the dots at the wheel body dot', () => {
    const radius = tideLineDotRadius(64, natalWheel.dotRadius.miniBody)

    expect(inPoints(radius, 64)).toBeCloseTo(natalWheel.dotRadius.miniBody, 10)
  })

  it('Given the popup emblem, should scale the dots down with the mark', () => {
    const radius = tideLineDotRadius(40, natalWheel.dotRadius.miniBody)

    expect(inPoints(radius, 40)).toBeCloseTo(1.1875, 10)
  })

  it('Given the hero size, should hold the dots at the wheel pen rather than scaling them up', () => {
    const radius = tideLineDotRadius(294, natalWheel.dotRadius.miniBody)

    expect(inPoints(radius, 294)).toBeCloseTo(natalWheel.dotRadius.miniBody, 10)
  })

  it('Given the drawn geometry, should hold four tide lines and four gathered dots on the second', () => {
    expect(TIDE_LINES.map((line) => line.ink)).toEqual([
      'ringCoreMini',
      'axisMini',
      'ringInnerMini',
      'ringCoreMini',
    ])
    expect(TIDE_LINE_DOTS).toHaveLength(4)
  })

  it('Given the dots sit away from the centre, should keep each at least six points from it', () => {
    for (const dot of TIDE_LINE_DOTS) {
      expect(Math.hypot(dot.x - 32, dot.y - 32)).toBeGreaterThanOrEqual(6)
    }
  })
})

describe('[tide line samples]', () => {
  const cubicAt = (p: readonly (readonly [number, number])[], t: number): [number, number] => {
    const u = 1 - t
    const [p0, p1, p2, p3] = p as [[number, number], [number, number], [number, number], [number, number]]
    return [
      u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
      u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
    ]
  }

  const distanceToPolyline = (point: [number, number], samples: readonly (readonly [number, number])[]): number => {
    let best = Infinity
    for (let index = 0; index < samples.length - 1; index += 1) {
      const a = samples[index] as readonly [number, number]
      const b = samples[index + 1] as readonly [number, number]
      const dx = b[0] - a[0]
      const dy = b[1] - a[1]
      const lengthSquared = dx * dx + dy * dy
      const t = lengthSquared === 0 ? 0 : Math.max(0, Math.min(1, ((point[0] - a[0]) * dx + (point[1] - a[1]) * dy) / lengthSquared))
      best = Math.min(best, Math.hypot(point[0] - (a[0] + t * dx), point[1] - (a[1] + t * dy)))
    }
    return best
  }

  it('Given every line, should hold 29 points', () => {
    expect(TIDE_LINE_SAMPLES).toHaveLength(TIDE_LINES.length)
    for (const samples of TIDE_LINE_SAMPLES) expect(samples).toHaveLength(TIDE_LINE_SAMPLE_COUNT)
  })

  it('Given every line, should stay within 0.05 units of its Bezier', () => {
    TIDE_LINES.forEach((line, index) => {
      const n = (line.d.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number)
      const pt = (i: number): [number, number] => [n[i] as number, n[i + 1] as number]
      const polyline = TIDE_LINE_SAMPLES[index] as readonly (readonly [number, number])[]
      for (let k = 0; k <= 100; k += 1) {
        const t = k / 100
        const curve = t < 0.5 ? cubicAt([pt(0), pt(2), pt(4), pt(6)], t * 2) : cubicAt([pt(6), pt(8), pt(10), pt(12)], (t - 0.5) * 2)
        expect(distanceToPolyline(curve, polyline)).toBeLessThan(0.05)
      }
    })
  })

  it('Given every line, should report its own x extent from the first and last sample', () => {
    TIDE_LINE_EXTENTS.forEach(([x0, x1], index) => {
      const samples = TIDE_LINE_SAMPLES[index] as readonly (readonly [number, number])[]
      expect(x0).toBe(samples[0]?.[0])
      expect(x1).toBe(samples[samples.length - 1]?.[0])
      expect(x1).toBeGreaterThan(x0)
    })
  })
})
