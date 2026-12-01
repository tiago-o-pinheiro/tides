import type { PhaseName } from './types'

export const SYNODIC_MONTH_DAYS = 29.530589

export type MoonPhase = {
  phase: PhaseName
  illumination: number
  age: number
  waxing: boolean
}

export const isWaxing = (age: number): boolean => age < SYNODIC_MONTH_DAYS / 2

export const CARDINAL_PHASE_HALF_WIDTH_DEG = 12

const FIRST_QUARTER_CENTER_DEG = 90
const FULL_CENTER_DEG = 180
const THIRD_QUARTER_CENTER_DEG = 270

export const phaseFromAngle = (
  angle: number,
  cardinalHalfWidthDeg: number = CARDINAL_PHASE_HALF_WIDTH_DEG,
): PhaseName => {
  const a = ((angle % 360) + 360) % 360
  const firstQuarterLow = FIRST_QUARTER_CENTER_DEG - cardinalHalfWidthDeg
  const firstQuarterHigh = FIRST_QUARTER_CENTER_DEG + cardinalHalfWidthDeg
  const fullLow = FULL_CENTER_DEG - cardinalHalfWidthDeg
  const fullHigh = FULL_CENTER_DEG + cardinalHalfWidthDeg
  const thirdQuarterLow = THIRD_QUARTER_CENTER_DEG - cardinalHalfWidthDeg
  const thirdQuarterHigh = THIRD_QUARTER_CENTER_DEG + cardinalHalfWidthDeg
  if (a < cardinalHalfWidthDeg || a >= 360 - cardinalHalfWidthDeg) return 'new'
  if (a < firstQuarterLow) return 'waxingCrescent'
  if (a < firstQuarterHigh) return 'firstQuarter'
  if (a < fullLow) return 'waxingGibbous'
  if (a < fullHigh) return 'full'
  if (a < thirdQuarterLow) return 'waningGibbous'
  if (a < thirdQuarterHigh) return 'thirdQuarter'
  return 'waningCrescent'
}

export const moonPhaseFromLongitudes = (sunLon: number, moonLon: number): MoonPhase => {
  const phaseAngle = (((moonLon - sunLon) % 360) + 360) % 360
  const phase = phaseFromAngle(phaseAngle)
  const illumination = (1 - Math.cos((phaseAngle * Math.PI) / 180)) / 2
  const age = (phaseAngle / 360) * SYNODIC_MONTH_DAYS
  return { phase, illumination, age, waxing: isWaxing(age) }
}
