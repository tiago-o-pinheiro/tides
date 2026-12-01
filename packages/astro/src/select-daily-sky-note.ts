import type { PhaseName, PlanetKey } from './types'
import { epochDayFromDayKey, shiftDayKey } from './local-civil-day'
import {
  selectAnticipationEvent,
  selectDailySkyEvent,
  type SkyEvent,
} from './select-daily-sky-event'

export type SkyNoteFamily =
  | 'lunation'
  | 'mercury-station'
  | 'sun-ingress'
  | 'quarter-moon'
  | 'inner-planet-ingress'
  | 'moon-ingress'
  | 'sky-aspect'
  | 'moon-passage'

export type SkyNoteGlyphs = {
  planet?: PlanetKey
  sign?: string
  phase?: PhaseName
}

export type SkyNoteSelection = {
  dayKey: string
  family: SkyNoteFamily
  eventKey: string
  variantIndex: number
  variables: Record<string, string>
  glyphs: SkyNoteGlyphs
}

export type SkyNotePoolSizes = Record<SkyNoteFamily, number>

export const DEFAULT_SKY_NOTE_POOL_SIZES: SkyNotePoolSizes = {
  lunation: 3,
  'mercury-station': 2,
  'sun-ingress': 1,
  'quarter-moon': 3,
  'inner-planet-ingress': 2,
  'moon-ingress': 2,
  'sky-aspect': 3,
  'moon-passage': 2,
}

/**
 * The precedence ladder for sky-note families — lower rank wins when two
 * families compete for the same slot (Ruling 4). Doubles as the per-day
 * variant-index offset below, which needs one deterministic number per
 * family regardless of the ladder's meaning to callers of that offset.
 */
export const SKY_NOTE_FAMILY_RANK: Record<SkyNoteFamily, number> = {
  lunation: 0,
  'mercury-station': 1,
  'sun-ingress': 2,
  'quarter-moon': 3,
  'inner-planet-ingress': 4,
  'moon-ingress': 5,
  'sky-aspect': 6,
  'moon-passage': 7,
}

const SUN_PAIR_MEETING_POOL: readonly number[] = [0, 2]

const modPositive = (value: number, size: number): number =>
  ((value % size) + size) % size

type Decomposed = {
  family: SkyNoteFamily
  eventToken: string
  variables: Record<string, string>
  glyphs: SkyNoteGlyphs
}

const LUNATION_PHASE: Record<'new' | 'full', PhaseName> = {
  new: 'new',
  full: 'full',
}

const QUARTER_PHASE: Record<'first' | 'last', PhaseName> = {
  first: 'firstQuarter',
  last: 'thirdQuarter',
}

const decompose = (event: SkyEvent): Decomposed => {
  switch (event.family) {
    case 'lunation':
      return {
        family: 'lunation',
        eventToken: event.event,
        variables: {
          event: event.event,
          moonSign: event.moonSign,
          isEclipse: event.isEclipse ? 'true' : 'false',
        },
        glyphs: { planet: 'moon', sign: event.moonSign, phase: LUNATION_PHASE[event.event] },
      }
    case 'mercury-station':
      return {
        family: 'mercury-station',
        eventToken: event.direction,
        variables: { direction: event.direction, sign: event.sign },
        glyphs: { planet: 'mercury', sign: event.sign },
      }
    case 'sun-ingress':
      return {
        family: 'sun-ingress',
        eventToken: event.sign,
        variables: { sign: event.sign },
        glyphs: { planet: 'sun', sign: event.sign },
      }
    case 'quarter-moon':
      return {
        family: 'quarter-moon',
        eventToken: event.quarter,
        variables: { quarter: event.quarter, moonSign: event.moonSign },
        glyphs: { planet: 'moon', sign: event.moonSign, phase: QUARTER_PHASE[event.quarter] },
      }
    case 'inner-planet-ingress':
      return {
        family: 'inner-planet-ingress',
        eventToken: `${event.planet}-${event.sign}`,
        variables: { planet: event.planet, sign: event.sign },
        glyphs: { planet: event.planet, sign: event.sign },
      }
    case 'moon-ingress':
      return {
        family: 'moon-ingress',
        eventToken: event.sign,
        variables: { sign: event.sign },
        glyphs: { planet: 'moon', sign: event.sign },
      }
    case 'sky-aspect':
      return {
        family: 'sky-aspect',
        eventToken: `${event.planetA}-${event.planetB}-${event.aspectFamily}`,
        variables: {
          planetA: event.planetA,
          planetB: event.planetB,
          aspectFamily: event.aspectFamily,
        },
        glyphs: { planet: event.planetA },
      }
    case 'moon-passage':
      return {
        family: 'moon-passage',
        eventToken: `${event.sign}-${event.tide}`,
        variables: { sign: event.sign, tide: event.tide },
        glyphs: { planet: 'moon', sign: event.sign, phase: event.phase },
      }
  }
}

const resolveVariantIndex = (
  decomposed: Decomposed,
  event: SkyEvent,
  localDayNumber: number,
  poolSizes: SkyNotePoolSizes,
): number => {
  const offset = SKY_NOTE_FAMILY_RANK[decomposed.family]
  if (
    event.family === 'sky-aspect' &&
    event.aspectFamily === 'meeting' &&
    (event.planetA === 'sun' || event.planetB === 'sun')
  ) {
    const slot = modPositive(localDayNumber + offset, SUN_PAIR_MEETING_POOL.length)
    return SUN_PAIR_MEETING_POOL[slot]!
  }
  const poolSize = Math.max(1, poolSizes[decomposed.family])
  return modPositive(localDayNumber + offset, poolSize)
}

const toSelection = (
  dayKey: string,
  event: SkyEvent,
  poolSizes: SkyNotePoolSizes,
): SkyNoteSelection => {
  const decomposed = decompose(event)
  const localDayNumber = epochDayFromDayKey(dayKey)
  const variantIndex = resolveVariantIndex(decomposed, event, localDayNumber, poolSizes)
  return {
    dayKey,
    family: decomposed.family,
    eventKey: `${decomposed.family}:${decomposed.eventToken}@${dayKey}`,
    variantIndex,
    variables: decomposed.variables,
    glyphs: decomposed.glyphs,
  }
}

export const selectDailySkyNote = (
  dayKey: string,
  timeZone: string,
  poolSizes: SkyNotePoolSizes = DEFAULT_SKY_NOTE_POOL_SIZES,
): SkyNoteSelection | null => {
  const selection = selectDailySkyEvent(dayKey, timeZone)
  if (selection === null) return null
  return toSelection(dayKey, selection.event, poolSizes)
}

export const selectAnticipation = (
  dayKey: string,
  timeZone: string,
  poolSizes: SkyNotePoolSizes = DEFAULT_SKY_NOTE_POOL_SIZES,
): SkyNoteSelection | null => {
  const tomorrow = shiftDayKey(dayKey, 1)
  const selection = selectAnticipationEvent(tomorrow, timeZone)
  if (selection === null) return null
  return toSelection(tomorrow, selection.event, poolSizes)
}
