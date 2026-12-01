// Standalone parity harness for MoonDisc.swift vs. buildLitPath
// (apps/mobile/src/common/components/moon-phase/moon-phase.tsx). Deliberately
// dependency-free: importing the real component file pulls in react-native's
// flow-typed entry point, which no plain script runner (Bun included) can
// parse outside the Metro/RN bundler. `buildLitPath` below is therefore a
// byte-for-byte copy of the source function's logic — if that function ever
// changes, this copy (and MoonDisc.swift) must change with it, and this
// harness re-run. See targets/sky-widget/parity/README.md for how to run it.

const clamp01 = (n) => (Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 1)

// Verbatim port of buildLitPath's SVG path-string construction, kept as an
// SVG arc description (not flattened here) so the flattener below is the
// one shared, independently-checkable piece of logic — not duplicated per
// language.
const buildLitPathArcs = (illumination, waxing, geometry) => {
  const { cx, cy, r } = geometry
  const k = clamp01(illumination)
  const termRx = Math.abs(1 - 2 * k) * r
  const isCrescent = k < 0.5
  const limbSweep = waxing ? 1 : 0
  const termSweep = isCrescent ? (waxing ? 0 : 1) : waxing ? 1 : 0

  return {
    start: { x: cx, y: cy - r },
    arcs: [
      { rx: r, ry: r, sweep: limbSweep, end: { x: cx, y: cy + r } },
      { rx: termRx, ry: r, sweep: termSweep, end: { x: cx, y: cy - r } },
    ],
  }
}

// Standard SVG elliptical-arc-to-polyline flattener (endpoint parameterization,
// large-arc-flag = 0 always in our case — both arcs are always exact half-ellipses
// since termRx/r <= r and the two endpoints are diametrically opposite on the y-axis).
// Ported from the well-known W3C SVG arc implementation-notes formulas.
const flattenArc = (start, arc, segments) => {
  const { rx, ry, sweep, end } = arc
  if (rx === 0) return [start, end]

  const dx = (start.x - end.x) / 2
  const dy = (start.y - end.y) / 2
  const x1p = dx
  const y1p = dy

  const rxSq = rx * rx
  const rySq = ry * ry
  const x1pSq = x1p * x1p
  const y1pSq = y1p * y1p

  let radicand = (rxSq * rySq - rxSq * y1pSq - rySq * x1pSq) / (rxSq * y1pSq + rySq * x1pSq)
  radicand = Math.max(radicand, 0)
  const coef = (1 === sweep ? -1 : 1) * Math.sqrt(radicand)
  const cxp = (coef * (rx * y1p)) / ry
  const cyp = (coef * -(ry * x1p)) / rx

  const cx = cxp + (start.x + end.x) / 2
  const cy = cyp + (start.y + end.y) / 2

  const angle = (ux, uy, vx, vy) => {
    const sign = ux * vy - uy * vx < 0 ? -1 : 1
    const dot = Math.max(-1, Math.min(1, (ux * vx + uy * vy) / (Math.hypot(ux, uy) * Math.hypot(vx, vy))))
    return sign * Math.acos(dot)
  }

  const theta1 = angle(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry)
  let deltaTheta = angle((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry)
  if (sweep === 0 && deltaTheta > 0) deltaTheta -= 2 * Math.PI
  if (sweep === 1 && deltaTheta < 0) deltaTheta += 2 * Math.PI

  const points = []
  for (let i = 0; i <= segments; i += 1) {
    const t = theta1 + (deltaTheta * i) / segments
    points.push({
      x: cx + rx * Math.cos(t),
      y: cy + ry * Math.sin(t),
    })
  }
  return points
}

export const flattenLitPath = (illumination, waxing, geometry, segmentsPerArc = 64) => {
  const { start, arcs } = buildLitPathArcs(illumination, waxing, geometry)
  const points = [start]
  let current = start
  for (const arc of arcs) {
    const flattened = flattenArc(current, arc, segmentsPerArc)
    points.push(...flattened.slice(1))
    current = arc.end
  }
  return points
}

export const shoelaceArea = (points) => {
  let sum = 0
  for (let i = 0; i < points.length; i += 1) {
    const a = points[i]
    const b = points[(i + 1) % points.length]
    sum += a.x * b.y - b.x * a.y
  }
  return Math.abs(sum) / 2
}
