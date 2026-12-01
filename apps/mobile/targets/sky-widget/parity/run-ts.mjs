import { flattenLitPath, shoelaceArea } from './ts-geometry.mjs'

const GEOMETRY = { cx: 32, cy: 32, r: 22 }

const CASES = [0.05, 0.15, 0.25, 0.35, 0.5, 0.65, 0.75, 0.85, 0.95].flatMap((illumination) => [
  { illumination, waxing: true },
  { illumination, waxing: false },
])

const centroidX = (points) => points.reduce((sum, p) => sum + p.x, 0) / points.length

const results = CASES.map(({ illumination, waxing }) => {
  const points = flattenLitPath(illumination, waxing, GEOMETRY)
  const area = shoelaceArea(points)
  const groundTruth = illumination * Math.PI * GEOMETRY.r * GEOMETRY.r
  return { illumination, waxing, area, groundTruth, centroidXOffset: centroidX(points) - GEOMETRY.cx }
})

process.stdout.write(JSON.stringify(results, null, 2))
