import { type NatalWheelModel } from './wheel-model'

export type HouseCuspSpoke = { house: number; longitude: number }

const ANGULAR_CUSP_INDEXES: readonly number[] = [0, 3, 6, 9]

const OVERSTRIKE_DEGREES = 1

const separationFromAxis = (longitude: number, axis: number): number => {
  const gap = (((longitude - axis) % 180) + 180) % 180
  return Math.min(gap, 180 - gap)
}

export const houseCuspSpokes = (
  model: NatalWheelModel,
): readonly HouseCuspSpoke[] => {
  const { houseCusps, ascendant, midheaven } = model
  if (!houseCusps) return []

  return houseCusps.flatMap((longitude, index) => {
    if (ANGULAR_CUSP_INDEXES.includes(index)) return []
    const overstrikesAnAxis = [ascendant, midheaven].some(
      (axis) =>
        axis !== null && separationFromAxis(longitude, axis) <= OVERSTRIKE_DEGREES,
    )
    return overstrikesAnAxis ? [] : [{ house: index + 1, longitude }]
  })
}
