import { affectMap } from '@tides/styleguide'
import { type FieldPoint } from './affect-map.types'

const { box, fieldRadius, viewRadius } = affectMap
const { radiusFloorRatio, radiusStepRatio } = affectMap.intensity

export const FIELD_CENTRE: FieldPoint = { x: box / 2, y: box / 2 }

export const FIELD_VIEW_BOX = [
  box / 2 - viewRadius,
  box / 2 - viewRadius,
  viewRadius * 2,
  viewRadius * 2,
].join(' ')

export const INTENSITY_MIN = 1
export const INTENSITY_MAX = 5

export const clamp = (value: number, min: number, max: number): number =>
  value < min ? min : value > max ? max : value

export const clamp01 = (value: number): number => clamp(value, 0, 1)

export const radiusForIntensity = (intensity: number): number => {
  const felt = clamp(Math.round(intensity), INTENSITY_MIN, INTENSITY_MAX)
  return fieldRadius * (radiusFloorRatio + radiusStepRatio * (felt - INTENSITY_MIN))
}

/** Derived by calling the same function `placeDot` calls: a literal array is one refactor from a grid that lies about the dots beneath it. */
export const INTENSITY_RING_RADII: readonly number[] = Array.from(
  { length: INTENSITY_MAX - INTENSITY_MIN + 1 },
  (_, step) => radiusForIntensity(INTENSITY_MIN + step),
)

export const pointOnField = (radius: number, thetaDeg: number): FieldPoint => {
  const theta = (thetaDeg * Math.PI) / 180
  return {
    x: FIELD_CENTRE.x - radius * Math.sin(theta),
    y: FIELD_CENTRE.y - radius * Math.cos(theta),
  }
}
