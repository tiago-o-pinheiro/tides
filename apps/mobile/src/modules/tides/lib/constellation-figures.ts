import type { SignGlyph } from '@tides/ui'

export type ConstellationPoint = readonly [number, number]
export type ConstellationLine = readonly [number, number]

export type ConstellationFigure = {
  pts: readonly ConstellationPoint[]
  lines: readonly ConstellationLine[]
}

export type ConstellationKey = SignGlyph | 'default'

export const CONSTELLATION_VIEWBOX = 44

export const constellationDotRadius = (pointIndex: number): number =>
  0.9 + (pointIndex % 3) * 0.2

export const CONSTELLATION_FIGURES: Record<ConstellationKey, ConstellationFigure> = {
  aries: {
    pts: [[8, 26], [19, 19], [30, 15], [37, 23]],
    lines: [[0, 1], [1, 2], [2, 3]],
  },
  taurus: {
    pts: [[7, 12], [14, 20], [22, 16], [30, 20], [37, 12], [22, 31]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5]],
  },
  gemini: {
    pts: [[8, 8], [12, 21], [16, 35], [28, 8], [32, 21], [36, 34]],
    lines: [[0, 1], [1, 2], [3, 4], [4, 5], [0, 3], [1, 4]],
  },
  cancer: {
    pts: [[9, 9], [20, 18], [19, 30], [31, 24], [34, 37]],
    lines: [[0, 1], [1, 2], [1, 3], [3, 4]],
  },
  leo: {
    pts: [[6, 29], [14, 22], [23, 24], [31, 15], [36, 26], [27, 37]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5]],
  },
  virgo: {
    pts: [[6, 8], [14, 16], [22, 14], [27, 24], [24, 34], [34, 30], [38, 20]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [2, 6]],
  },
  libra: {
    pts: [[6, 24], [22, 19], [38, 24], [14, 32], [30, 32]],
    lines: [[0, 1], [1, 2], [0, 3], [2, 4]],
  },
  scorpio: {
    pts: [[6, 10], [11, 20], [17, 28], [25, 32], [33, 29], [38, 36]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]],
  },
  sagittarius: {
    pts: [[8, 36], [20, 24], [34, 10], [26, 9], [35, 18]],
    lines: [[0, 1], [1, 2], [2, 3], [2, 4]],
  },
  capricorn: {
    pts: [[7, 16], [15, 12], [22, 20], [30, 16], [36, 26], [26, 33]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]],
  },
  aquarius: {
    pts: [[6, 14], [13, 10], [20, 14], [27, 10], [34, 14], [13, 25], [27, 25]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [5, 6]],
  },
  pisces: {
    pts: [[8, 12], [12, 22], [8, 32], [36, 12], [32, 22], [36, 32], [22, 22]],
    lines: [[0, 1], [1, 2], [3, 4], [4, 5], [1, 6], [6, 4]],
  },
  default: {
    pts: [[10, 13], [22, 20], [18, 31], [32, 27], [14, 38]],
    lines: [[0, 1], [1, 2], [1, 3], [0, 4]],
  },
}

export const constellationFigure = (
  sign: ConstellationKey | null,
): ConstellationFigure =>
  (sign !== null ? CONSTELLATION_FIGURES[sign] : undefined) ??
  CONSTELLATION_FIGURES.default

export type ConstellationInkBounds = {
  minX: number
  minY: number
  maxX: number
  maxY: number
}

export const constellationInkBounds = (sign: ConstellationKey | null): ConstellationInkBounds => {
  const { pts } = constellationFigure(sign)
  return pts.reduce<ConstellationInkBounds>(
    (bounds, [x, y], index) => {
      const radius = constellationDotRadius(index)
      return {
        minX: Math.min(bounds.minX, x - radius),
        minY: Math.min(bounds.minY, y - radius),
        maxX: Math.max(bounds.maxX, x + radius),
        maxY: Math.max(bounds.maxY, y + radius),
      }
    },
    { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity },
  )
}
