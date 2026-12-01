import { sizes } from './sizes'

export const ORB_FAMILY_ORDER = ['tide', 'low', 'neutral', 'good', 'great'] as const

export type OrbFamily = (typeof ORB_FAMILY_ORDER)[number]

export const MOOD_WORD_FAMILY_SLOT = [4, 3, 2, 0, 1] as const

const beadCount = 5
const beadCell = sizes.touchTarget.comfortable

export const dialGeometry = {
  nominalOrbSize: 224,
  beadCount,
  beadCell,
  trackWidth: beadCell * beadCount,
  beadFootprint: sizes.moodBeads.footprint,
  restingBeadSize: 5,
  selectedBeadSize: 7,
  haloSize: 12,
  haloPeakOpacity: 0.7,
  scrubStepPx: 70,
  distanceFalloff: 0.55,
  beadOpacity: {
    dark: { floor: 0.22, coldRest: 0.45 },
    light: { floor: 0.75, coldRest: 0.75 },
  },
} as const

export type DialGeometry = typeof dialGeometry

export const orbFamilyForWordSlot = (slot: number): OrbFamily => {
  const familyIndex = MOOD_WORD_FAMILY_SLOT[slot]
  return ORB_FAMILY_ORDER[familyIndex ?? 2]
}
