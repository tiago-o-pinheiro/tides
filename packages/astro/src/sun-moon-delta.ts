import { moonEclipticLongitudeDeg, sunEclipticLongitudeDeg } from './sun-moon-longitude'

/**
 * Folds an arbitrary angle onto [-180, 180). The pre-shift idiom this
 * replaces (`((x + 540) % 360) - 180`) only guaranteed a non-negative operand
 * for offsets up to 180, so at the last-quarter offset of 270 it returned a
 * negative modulus and a sign-flipped result for 3% of sun/moon geometries.
 */
export const reduceToSignedHalfCircle = (degrees: number): number => {
  const wrapped = ((degrees % 360) + 360) % 360
  return wrapped >= 180 ? wrapped - 360 : wrapped
}

export const sunMoonDelta = (at: Date, offsetDeg: number): number | null => {
  if (Number.isNaN(at.getTime())) return null
  const sunLongitude = sunEclipticLongitudeDeg(at)
  const moonLongitude = moonEclipticLongitudeDeg(at)
  return reduceToSignedHalfCircle(moonLongitude - sunLongitude - offsetDeg)
}
