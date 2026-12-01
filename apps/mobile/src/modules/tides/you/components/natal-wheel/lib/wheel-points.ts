export type WheelPoint = { x: number; y: number }

type WheelFrame = {
  size: number
  /** The longitude seated at screen-left; degrees then run counterclockwise. */
  orientation: number
}

export const wheelPoint = (
  { size, orientation }: WheelFrame,
  longitude: number,
  fraction: number,
): WheelPoint => {
  const radius = size / 2
  const theta = ((180 - (longitude - orientation)) * Math.PI) / 180
  return {
    x: radius + Math.cos(theta) * radius * fraction,
    y: radius + Math.sin(theta) * radius * fraction,
  }
}

export const SIGN_BOUNDARY_LONGITUDES: readonly number[] = Array.from(
  { length: 12 },
  (_, index) => index * 30,
)

export const SIGN_MIDPOINT_LONGITUDES: readonly number[] = Array.from(
  { length: 12 },
  (_, index) => index * 30 + 15,
)
