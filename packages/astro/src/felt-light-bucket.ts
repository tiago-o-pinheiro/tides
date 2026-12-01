import type { PhaseName } from './types'

export type FeltLightBucket = 'dark' | 'thin' | 'half' | 'full'

const PHASE_TO_FELT_LIGHT: Readonly<Record<PhaseName, FeltLightBucket>> = {
  new: 'dark',
  waxingCrescent: 'thin',
  waningCrescent: 'thin',
  firstQuarter: 'half',
  thirdQuarter: 'half',
  waxingGibbous: 'full',
  full: 'full',
  waningGibbous: 'full',
}

export const feltLightBucket = (phase: PhaseName): FeltLightBucket =>
  PHASE_TO_FELT_LIGHT[phase]

export const isPhaseName = (value: string): value is PhaseName =>
  value in PHASE_TO_FELT_LIGHT
