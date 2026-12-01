import type { ColorPalette } from '@tides/styleguide'
import { MOOD_ORB_KEYS, type MoodOrbKey } from '../../../../../../common/lib/mood-orb-keys'
import { MOOD_WORD_COLOR_IDX } from '../../../../tides.layout'
import { type BySlot, type MoodSlot } from './affect-map.types'

type OrbPaletteIndex = 0 | 1 | 2 | 3 | 4

export const MOOD_SLOTS: BySlot<MoodSlot> = [0, 1, 2, 3, 4]

export const ANCHOR_THETA_BY_SLOT: BySlot<number> = [324, 252, 180, 36, 108]

const PALETTE_INDEX_BY_SLOT = MOOD_WORD_COLOR_IDX as BySlot<OrbPaletteIndex>

const orbKeyAt = (slot: MoodSlot): MoodOrbKey => MOOD_ORB_KEYS[PALETTE_INDEX_BY_SLOT[slot]]

export const ORB_KEY_BY_SLOT: BySlot<MoodOrbKey> = [
  orbKeyAt(0),
  orbKeyAt(1),
  orbKeyAt(2),
  orbKeyAt(3),
  orbKeyAt(4),
]

export const isMoodSlot = (value: number | null | undefined): value is MoodSlot =>
  value === 0 || value === 1 || value === 2 || value === 3 || value === 4

export const orbCoreForSlot = (slot: MoodSlot, colors: ColorPalette): string =>
  colors.orb[ORB_KEY_BY_SLOT[slot]].mapCore

export const anchorThetaForSlot = (slot: MoodSlot): number => ANCHOR_THETA_BY_SLOT[slot]
