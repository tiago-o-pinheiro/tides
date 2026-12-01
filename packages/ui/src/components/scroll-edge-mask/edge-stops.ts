import { sizes } from '@tides/styleguide'

export type EdgeStops = {
  bandHeight: number
  locations: [number, number, ...number[]]
  alphas: [number, number, ...number[]]
}

export const buildEdgeStops = (fadeStart: number, fadeEnd: number): EdgeStops => {
  const start = Math.max(0, fadeStart)
  const end = Math.max(start + 1, fadeEnd)
  const span = end - start
  const { lowerThird, upperThird } = sizes.scrollEdgeMask.rampAlpha
  return {
    bandHeight: end,
    locations: [0, start / end, (start + span / 3) / end, (start + (2 * span) / 3) / end, 1],
    alphas: [0, 0, lowerThird, upperThird, 1],
  }
}
