import { sunMoonDelta } from './sun-moon-delta'

const SUN_MOON_OFFSETS = {
  'new-moon': 0,
  'full-moon': 180,
  'first-quarter': 90,
  'last-quarter': 270,
} as const

export type SyzygyEventType = keyof typeof SUN_MOON_OFFSETS

export type LunationEventType = 'new-moon' | 'full-moon'

const ONE_HOUR_MS = 60 * 60 * 1000
const ONE_MINUTE_MS = 60 * 1000
const COARSE_PRECHECK_MAX_DEG = 26
// The moon's apparent motion relative to the sun never drops below ~0.44
// deg/h (apogee floor minus the sun's own motion), so COARSE_PRECHECK_MAX_DEG
// needs >=59h of half-window to guarantee a bracket at that floor. 72h keeps
// ~5deg of margin over the floor rate.
const BRACKET_HALF_WINDOW_HOURS = 72
const NEAREST_SEARCH_STEP_HOURS = 6
const NEAREST_SEARCH_HORIZON_HOURS = 10 * 24

type Bracket = { loTime: number; loValue: number; hiTime: number; hiValue: number }

const isRealCrossing = (previousValue: number, currentValue: number): boolean =>
  previousValue * currentValue < 0 && Math.abs(previousValue - currentValue) < 180

const refineBracket = (bracket: Bracket, offset: number): string => {
  let refined: Bracket = bracket
  while (refined.hiTime - refined.loTime > ONE_MINUTE_MS) {
    const midTime = refined.loTime + Math.floor((refined.hiTime - refined.loTime) / 2)
    const midValue = sunMoonDelta(new Date(midTime), offset)
    if (midValue === null) {
      return new Date(midTime).toISOString()
    }
    if (midValue * refined.loValue < 0) {
      refined = {
        loTime: refined.loTime,
        loValue: refined.loValue,
        hiTime: midTime,
        hiValue: midValue,
      }
    } else {
      refined = {
        loTime: midTime,
        loValue: midValue,
        hiTime: refined.hiTime,
        hiValue: refined.hiValue,
      }
    }
  }
  return new Date(refined.loTime + Math.floor((refined.hiTime - refined.loTime) / 2)).toISOString()
}

/**
 * Sun-moon elongation advances monotonically across any window this narrow —
 * the moon's apparent motion is always prograde and always well above the
 * sun's, so there is exactly one crossing near the anchor and it is always
 * bracketed by the window endpoints. That lets this go straight to bisection
 * instead of an hourly scan; `isRealCrossing`'s wrap guard still rejects the
 * (never-expected-here) case where the window bracketed a wrap of the
 * reduced angle rather than the syzygy itself.
 */
export const findLunationInstant = (
  anchor: Date,
  event: SyzygyEventType,
): string | null => {
  const offset = SUN_MOON_OFFSETS[event]

  const anchorDelta = sunMoonDelta(anchor, offset)
  if (anchorDelta === null) return null
  if (Math.abs(anchorDelta) > COARSE_PRECHECK_MAX_DEG) return null

  const loTime = anchor.getTime() - BRACKET_HALF_WINDOW_HOURS * ONE_HOUR_MS
  const hiTime = anchor.getTime() + BRACKET_HALF_WINDOW_HOURS * ONE_HOUR_MS
  const loValue = sunMoonDelta(new Date(loTime), offset)
  const hiValue = sunMoonDelta(new Date(hiTime), offset)
  if (loValue === null || hiValue === null) return null
  if (!isRealCrossing(loValue, hiValue)) return null

  return refineBracket({ loTime, loValue, hiTime, hiValue }, offset)
}

/**
 * Unlike findLunationInstant, this makes no assumption about how close the
 * anchor already is to a syzygy — it expands outward from the anchor in both
 * time directions until it brackets the nearest crossing, so it resolves the
 * exact instant even when called many days away from it (the lunar-event-on
 * -natal card's ±7-day eclipse window).
 */
export const findNearestSyzygy = (
  anchor: Date,
  event: LunationEventType,
): string | null => {
  const offset = SUN_MOON_OFFSETS[event]
  const anchorValue = sunMoonDelta(anchor, offset)
  if (anchorValue === null) return null

  const totalSteps = Math.ceil(NEAREST_SEARCH_HORIZON_HOURS / NEAREST_SEARCH_STEP_HOURS)

  let previousForwardTime = anchor.getTime()
  let previousForwardValue: number | null = anchorValue
  let previousBackwardTime = anchor.getTime()
  let previousBackwardValue: number | null = anchorValue

  for (let step = 1; step <= totalSteps; step++) {
    if (previousForwardValue !== null) {
      const forwardTime = anchor.getTime() + step * NEAREST_SEARCH_STEP_HOURS * ONE_HOUR_MS
      const forwardValue = sunMoonDelta(new Date(forwardTime), offset)
      if (forwardValue === null) {
        previousForwardValue = null
      } else {
        if (isRealCrossing(previousForwardValue, forwardValue)) {
          return refineBracket(
            {
              loTime: previousForwardTime,
              loValue: previousForwardValue,
              hiTime: forwardTime,
              hiValue: forwardValue,
            },
            offset,
          )
        }
        previousForwardTime = forwardTime
        previousForwardValue = forwardValue
      }
    }

    if (previousBackwardValue !== null) {
      const backwardTime = anchor.getTime() - step * NEAREST_SEARCH_STEP_HOURS * ONE_HOUR_MS
      const backwardValue = sunMoonDelta(new Date(backwardTime), offset)
      if (backwardValue === null) {
        previousBackwardValue = null
      } else {
        if (isRealCrossing(backwardValue, previousBackwardValue)) {
          return refineBracket(
            {
              loTime: backwardTime,
              loValue: backwardValue,
              hiTime: previousBackwardTime,
              hiValue: previousBackwardValue,
            },
            offset,
          )
        }
        previousBackwardTime = backwardTime
        previousBackwardValue = backwardValue
      }
    }
  }

  return null
}
