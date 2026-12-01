import type { PlanetKey } from './types'
import { getTransitSnapshot } from './get-transit-snapshot'

type SignWindow = {
  windowStart: string | null
  windowEnd: string | null
}

const MEAN_DEG_PER_DAY: Partial<Record<PlanetKey, number>> = {
  sun: 1.0,
  moon: 13.2,
  mercury: 1.4,
  venus: 1.2,
  mars: 0.5,
  jupiter: 0.08,
  saturn: 0.03,
  uranus: 0.0117,
  neptune: 0.006,
  pluto: 0.004,
}

const SAFETY_DAYS = 200

const MS_PER_DAY = 24 * 60 * 60 * 1000
const ONE_HOUR_MS = 60 * 60 * 1000

const signAt = (planet: PlanetKey, at: Date): string | null => {
  const snap = getTransitSnapshot(at)
  if (!snap) return null
  const pos = snap.positions[planet]
  if (!pos) return null
  return pos.sign
}

const walkUntilSignChange = (
  planet: PlanetKey,
  anchor: Date,
  stepMs: number,
  currentSign: string,
): { inSign: Date; outOfSign: Date } | null => {
  const safetyMs = SAFETY_DAYS * MS_PER_DAY
  let inSign = anchor
  let cursor = new Date(anchor.getTime() + stepMs)
  const stopAt = anchor.getTime() + Math.sign(stepMs) * safetyMs
  const passedStop = (t: number): boolean =>
    stepMs > 0 ? t > stopAt : t < stopAt

  while (!passedStop(cursor.getTime())) {
    const sign = signAt(planet, cursor)
    if (sign === null) return null
    if (sign !== currentSign) {
      return { inSign, outOfSign: cursor }
    }
    inSign = cursor
    cursor = new Date(cursor.getTime() + stepMs)
  }
  return null
}

const binaryRefine = (
  planet: PlanetKey,
  inSign: Date,
  outOfSign: Date,
  currentSign: string,
  refineToleranceMs: number,
): Date => {
  let lo = inSign.getTime()
  let hi = outOfSign.getTime()
  const inSignIsLower = lo < hi
  if (!inSignIsLower) {
    const tmp = lo
    lo = hi
    hi = tmp
  }
  while (hi - lo > refineToleranceMs) {
    const mid = lo + Math.floor((hi - lo) / 2)
    const sign = signAt(planet, new Date(mid))
    if (sign === null) {
      return new Date(mid)
    }
    const midInSign = sign === currentSign
    if (inSignIsLower) {
      if (midInSign) lo = mid
      else hi = mid
    } else {
      if (midInSign) hi = mid
      else lo = mid
    }
  }
  return new Date(lo + Math.floor((hi - lo) / 2))
}

export type GetSignWindowOptions = {
  refineToleranceMs?: number
}

export const getSignWindow = (
  planet: PlanetKey,
  anchor: Date,
  options: GetSignWindowOptions = {},
): SignWindow => {
  const refineToleranceMs = options.refineToleranceMs ?? ONE_HOUR_MS
  const meanSpeed = MEAN_DEG_PER_DAY[planet]
  if (meanSpeed === undefined) return { windowStart: null, windowEnd: null }

  const currentSign = signAt(planet, anchor)
  if (currentSign === null) return { windowStart: null, windowEnd: null }

  const stepDays = Math.max(30 / meanSpeed / 2, 1 / 24)
  const stepMs = stepDays * MS_PER_DAY

  const backward = walkUntilSignChange(planet, anchor, -stepMs, currentSign)
  const forward = walkUntilSignChange(planet, anchor, stepMs, currentSign)

  let windowStart: string | null = null
  let windowEnd: string | null = null

  if (backward !== null) {
    const refined = binaryRefine(
      planet,
      backward.inSign,
      backward.outOfSign,
      currentSign,
      refineToleranceMs,
    )
    windowStart = refined.toISOString()
  }

  if (forward !== null) {
    const refined = binaryRefine(
      planet,
      forward.inSign,
      forward.outOfSign,
      currentSign,
      refineToleranceMs,
    )
    windowEnd = refined.toISOString()
  }

  return { windowStart, windowEnd }
}
