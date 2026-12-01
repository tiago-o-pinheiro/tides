const FLOOR_MIN_DB = -70
const FLOOR_MAX_DB = -35
const FLOOR_FALL = 0.5
const FLOOR_RISE_DB_PER_S = 2
const MARGIN_DB = 6
const SPAN_DB = 30
const CEILING_MAX_DB = -6
const VALID_MIN_DB = -100
const DROPOUT_HOLD = 3

export type MeteringLevel = { next: (decibels: number | null | undefined, dtMs: number) => number }

const clamp = (value: number, low: number, high: number): number => Math.min(Math.max(value, low), high)

export const createMeteringLevel = (): MeteringLevel => {
  let floor: number | null = null
  let misses = 0
  let lastLevel = 0

  const next = (decibels: number | null | undefined, dtMs: number): number => {
    if (typeof decibels !== 'number' || !Number.isFinite(decibels) || decibels <= VALID_MIN_DB) {
      misses += 1
      if (misses > DROPOUT_HOLD) lastLevel = 0
      return lastLevel
    }
    misses = 0
    if (floor === null) floor = clamp(decibels, FLOOR_MIN_DB, FLOOR_MAX_DB)
    else if (decibels < floor) floor += (decibels - floor) * FLOOR_FALL
    else floor += Math.min(decibels - floor, (FLOOR_RISE_DB_PER_S * dtMs) / 1000)
    floor = clamp(floor, FLOOR_MIN_DB, FLOOR_MAX_DB)
    const low = floor + MARGIN_DB
    const high = Math.min(low + SPAN_DB, CEILING_MAX_DB)
    lastLevel = clamp((decibels - low) / (high - low), 0, 1)
    return lastLevel
  }

  return { next }
}
