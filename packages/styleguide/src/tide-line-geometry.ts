export const TIDE_LINE_VIEWBOX = 64

export const TIDE_LINE_RING = { cx: 32, cy: 32, r: 30.7 } as const

export const TIDE_LINES = [
  {
    key: 'first',
    d: 'M12.4 26.6 C20.7 25.5 28.9 25.5 36 26.6 C42 27.7 49 27.7 56.1 26.6',
    ink: 'ringCoreMini',
  },
  {
    key: 'second',
    d: 'M6.7 34.2 C14.5 35.7 22.3 35.7 29 34.2 C37.4 32.7 47.1 32.7 56.9 34.2',
    ink: 'axisMini',
  },
  {
    key: 'third',
    d: 'M9.3 41.4 C19 40.1 28.7 40.1 37 41.4 C41.3 42.7 46.4 42.7 51.4 41.4',
    ink: 'ringInnerMini',
  },
  {
    key: 'fourth',
    d: 'M14.2 47.6 C19.9 48.6 25.6 48.6 30.5 47.6 C36.5 46.6 43.5 46.6 50.6 47.6',
    ink: 'ringCoreMini',
  },
] as const

export const TIDE_LINE_DOTS = [
  { x: 11.8, y: 35 },
  { x: 17.4, y: 35.3 },
  { x: 24.9, y: 34.9 },
  { x: 45.9, y: 33.1 },
] as const

export const tideLinePenWidth = (size: number, strokeWidth: number): number =>
  (strokeWidth * TIDE_LINE_VIEWBOX) / size

export const tideLineDotRadius = (size: number, ceiling: number): number =>
  (Math.min(ceiling, (ceiling * size) / TIDE_LINE_VIEWBOX) * TIDE_LINE_VIEWBOX) / size

export const TIDE_LINE_SAMPLE_COUNT = 29

type Point = readonly [x: number, y: number]

const SEGMENT_STEPS = 14

const numbersIn = (d: string): number[] => (d.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number)

const cubicAt = (p0: Point, p1: Point, p2: Point, p3: Point, t: number): Point => {
  const u = 1 - t
  const a = u * u * u
  const b = 3 * u * u * t
  const c = 3 * u * t * t
  const e = t * t * t
  return [
    a * p0[0] + b * p1[0] + c * p2[0] + e * p3[0],
    a * p0[1] + b * p1[1] + c * p2[1] + e * p3[1],
  ]
}

const sampleTideLine = (d: string): readonly Point[] => {
  const n = numbersIn(d)
  const point = (index: number): Point => [n[index] ?? 0, n[index + 1] ?? 0]
  const samples: Point[] = []
  const joint = point(6)
  const segments: ReadonlyArray<readonly [Point, Point, Point, Point]> = [
    [point(0), point(2), point(4), joint],
    [joint, point(8), point(10), point(12)],
  ]
  segments.forEach(([p0, p1, p2, p3], segment) => {
    for (let k = segment === 0 ? 0 : 1; k <= SEGMENT_STEPS; k += 1) {
      samples.push(cubicAt(p0, p1, p2, p3, k / SEGMENT_STEPS))
    }
  })
  return samples
}

export const TIDE_LINE_SAMPLES: readonly (readonly Point[])[] = TIDE_LINES.map((line) =>
  sampleTideLine(line.d),
)

export const TIDE_LINE_EXTENTS: readonly Point[] = TIDE_LINE_SAMPLES.map((samples) => [
  samples[0]?.[0] ?? 0,
  samples[samples.length - 1]?.[0] ?? 0,
])
