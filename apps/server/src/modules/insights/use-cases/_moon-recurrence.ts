import { attachToInstants, median, unanimousSide } from '@tides/awareness-engine'
import {
  ECLIPSE_SUPPRESSION_NODE_ORB_DEG,
  LUNAR_STATIONS,
  STATION_ATTACH_MAX_DAYS,
  isEclipseLunation,
  lunarStationAt,
  lunarStationEclipseEvent,
  lunarStationInstantsBack,
  type CurrentLunarStation,
  type LunarStation,
} from '@tides/astro'
import { PATTERN_WINDOW_DAYS } from './assemble-pattern-input.use-case'

export const MOON_RECURRENCE_WINDOW_DAYS = PATTERN_WINDOW_DAYS
export const MOON_RECURRENCE_MIN_PRIOR_INSTANCES = 2

/**
 * Three, not two, because the mood clause's guard is unanimity across the
 * instances and unanimity at n=2 is a coin flip. Tiago's override of both
 * `tides-astrologer` and `designer` (2026-08-26) put mood in the sentence; this
 * is the floor that override costs, and it moves the clause's first possible
 * arrival from ~day 60 to ~day 90.
 */
export const MOON_RECURRENCE_MIN_PRIOR_INSTANCES_WITH_MOOD = 3

/**
 * PROVISIONAL. One step is the smallest difference the 1-5 intensity scale can
 * express, so nothing below it is a difference at all. `tides-astrologer`
 * estimates a ~7% per-station false-positive rate at this threshold, from an
 * assumed personal mood distribution rather than a measured one. What would
 * settle it: the per-user distribution of |intensity - that user's own 180-day
 * median| across the beta cohort. `getIntensityHistogram` in
 * admin-stats.repository.ts is the global marginal, which is a proxy, not the
 * answer. Raise this to 2 only on that evidence, knowing it makes the clause
 * near-silent.
 */
export const MOON_RECURRENCE_MOOD_MIN_STEPS_FROM_MEDIAN = 1

export const MOON_RECURRENCE_CONTEXT_VERSION = 1 as const

const MS_PER_DAY = 24 * 60 * 60 * 1000
const MAX_STATION_INSTANTS = Math.ceil(MOON_RECURRENCE_WINDOW_DAYS / 29) + 1

export type MoonRecurrenceEntry = {
  id: string
  capturedAt: Date
  intensity: number
  hasMood: boolean
  safetyFlag: boolean
}

export type MoonRecurrenceMoodSide = 'above' | 'below'

export type MoonRecurrenceSuppression = {
  eclipse: boolean
  lunarPattern: boolean
  anyPattern: boolean
  resurfacingOff: boolean
  moodClauseRetired: boolean
}

export type MoonRecurrenceContext = {
  schemaKind: 'moon-recurrence'
  version: typeof MOON_RECURRENCE_CONTEXT_VERSION
  templateId: string
  requiredTier: 'core'
  station: LunarStation
  stationInstant: string
  priorInstanceCount: number
  moodInstanceCount?: number
  missedLunations: number
  medianIntensity: number | null
  moodSide: MoonRecurrenceMoodSide | null
  eligible: { recurrence: boolean; mood: boolean }
  suppressed: MoonRecurrenceSuppression
  windowDays: number
  evaluatedAt: string
}

export type DeriveMoonRecurrenceInput = {
  now: Date
  current: CurrentLunarStation
  entries: readonly MoonRecurrenceEntry[]
  lunarPatternActive: boolean
  anyPatternActive: boolean
  resurfacingEnabled: boolean
  moodClauseRetired: boolean
}

export const moonRecurrenceTemplateId = (station: LunarStation): string =>
  `moon-recurrence-${station}`

export const moonRecurrenceWindowKey = ({ station, instant }: CurrentLunarStation): string =>
  `${station}:${instant.slice(0, 10)}`

/**
 * The clause is retired only when the *data* reverses — three or more instances
 * that no longer agree — never when a suppression merely silences it. A
 * suppression can lift; a reversal is what the reader would experience as the
 * app changing its mind, and that is what may not come back.
 */
export const breaksMoodUnanimity = (context: MoonRecurrenceContext): boolean => {
  const moodInstanceCount = context.moodInstanceCount ?? context.priorInstanceCount
  return moodInstanceCount >= MOON_RECURRENCE_MIN_PRIOR_INSTANCES_WITH_MOOD && context.moodSide === null
}

type AttachedInstance = {
  lunationIndex: number
  entry: MoonRecurrenceEntry
  distanceMs: number
}

const attachEntriesToInstants = (
  entries: readonly MoonRecurrenceEntry[],
  station: LunarStation,
  instants: readonly string[],
): AttachedInstance[] =>
  attachToInstants(entries, {
    instants: instants.map((iso) => new Date(iso).getTime()),
    reach: STATION_ATTACH_MAX_DAYS * MS_PER_DAY,
    timeOf: (entry) => entry.capturedAt.getTime(),
    accept: (entry) => lunarStationAt(entry.capturedAt) === station,
  }).map((attachment) => ({
    lunationIndex: attachment.instantIndex,
    entry: attachment.item,
    distanceMs: attachment.distance,
  }))

const seriesHasEclipse = (station: LunarStation, instants: readonly string[]): boolean => {
  const event = lunarStationEclipseEvent(station)
  if (event === null) return false
  return instants.some((iso) =>
    isEclipseLunation(event, new Date(iso), ECLIPSE_SUPPRESSION_NODE_ORB_DEG),
  )
}

const moodSideOf = (
  intensities: readonly number[],
  medianIntensity: number | null,
): MoonRecurrenceMoodSide | null => {
  if (medianIntensity === null || intensities.length === 0) return null
  return unanimousSide(intensities, medianIntensity, MOON_RECURRENCE_MOOD_MIN_STEPS_FROM_MEDIAN)
}

export const deriveMoonRecurrence = ({
  now,
  current,
  entries,
  lunarPatternActive,
  anyPatternActive,
  resurfacingEnabled,
  moodClauseRetired,
}: DeriveMoonRecurrenceInput): MoonRecurrenceContext => {
  const usable = entries.filter((entry) => !entry.safetyFlag)
  const suppressed: MoonRecurrenceSuppression = {
    eclipse: false,
    lunarPattern: lunarPatternActive,
    anyPattern: anyPatternActive,
    resurfacingOff: !resurfacingEnabled,
    moodClauseRetired,
  }

  const base = {
    schemaKind: 'moon-recurrence' as const,
    version: MOON_RECURRENCE_CONTEXT_VERSION,
    templateId: moonRecurrenceTemplateId(current.station),
    requiredTier: 'core' as const,
    station: current.station,
    stationInstant: current.instant,
    windowDays: MOON_RECURRENCE_WINDOW_DAYS,
    evaluatedAt: now.toISOString(),
  }

  if (usable.length < MOON_RECURRENCE_MIN_PRIOR_INSTANCES) {
    return {
      ...base,
      priorInstanceCount: 0,
      missedLunations: 0,
      medianIntensity: null,
      moodSide: null,
      eligible: { recurrence: false, mood: false },
      suppressed,
    }
  }

  const notBefore = new Date(now.getTime() - MOON_RECURRENCE_WINDOW_DAYS * MS_PER_DAY)
  const instants = lunarStationInstantsBack({
    station: current.station,
    fromInstant: current.instant,
    notBefore,
    maxInstants: MAX_STATION_INSTANTS,
  })

  const priors = attachEntriesToInstants(usable, current.station, instants).filter(
    (instance) => instance.lunationIndex > 0,
  )
  const priorInstanceCount = priors.length
  const deepestIndex = priors[priorInstanceCount - 1]?.lunationIndex ?? 0
  const missedLunations = Math.max(0, deepestIndex - priorInstanceCount)

  const seriesInstants = [current.instant]
  for (const prior of priors) {
    const iso = instants[prior.lunationIndex]
    if (iso !== undefined) seriesInstants.push(iso)
  }
  suppressed.eclipse = seriesHasEclipse(current.station, seriesInstants)

  const intensities = usable.filter((entry) => entry.hasMood).map((entry) => entry.intensity)
  const medianIntensity = intensities.length === 0 ? null : median(intensities)
  const moodPriors = priors.filter((instance) => instance.entry.hasMood)
  const moodInstanceCount = moodPriors.length
  const everyInstanceHoldsAMood = moodInstanceCount === priorInstanceCount
  const moodSide = moodSideOf(
    moodPriors.map((instance) => instance.entry.intensity),
    medianIntensity,
  )

  const recurrence =
    !suppressed.eclipse &&
    !suppressed.lunarPattern &&
    priorInstanceCount >= MOON_RECURRENCE_MIN_PRIOR_INSTANCES
  const mood =
    recurrence &&
    !suppressed.anyPattern &&
    !suppressed.resurfacingOff &&
    !suppressed.moodClauseRetired &&
    everyInstanceHoldsAMood &&
    priorInstanceCount >= MOON_RECURRENCE_MIN_PRIOR_INSTANCES_WITH_MOOD &&
    moodSide !== null

  return {
    ...base,
    priorInstanceCount,
    ...(everyInstanceHoldsAMood ? {} : { moodInstanceCount }),
    missedLunations,
    medianIntensity,
    moodSide,
    eligible: { recurrence, mood },
    suppressed,
  }
}

const LUNAR_STATION_VALUES: ReadonlySet<string> = new Set(LUNAR_STATIONS)

const stationField = (value: unknown): LunarStation | null =>
  typeof value === 'string' && LUNAR_STATION_VALUES.has(value) ? (value as LunarStation) : null

const booleanField = (obj: Record<string, unknown>, key: string): boolean =>
  obj[key] === true

const numberField = (value: unknown): number | null =>
  typeof value === 'number' && Number.isFinite(value) ? value : null

const objectField = (value: unknown): Record<string, unknown> | null =>
  value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null

export const readMoonRecurrenceContext = (raw: unknown): MoonRecurrenceContext | null => {
  const obj = objectField(raw)
  if (!obj || obj.schemaKind !== 'moon-recurrence') return null
  const station = stationField(obj.station)
  const stationInstant = typeof obj.stationInstant === 'string' ? obj.stationInstant : null
  const eligible = objectField(obj.eligible)
  const suppressed = objectField(obj.suppressed)
  if (station === null || stationInstant === null || !eligible || !suppressed) return null
  const moodSide = obj.moodSide === 'above' || obj.moodSide === 'below' ? obj.moodSide : null
  const moodInstanceCount = numberField(obj.moodInstanceCount)
  return {
    schemaKind: 'moon-recurrence',
    version: MOON_RECURRENCE_CONTEXT_VERSION,
    templateId: moonRecurrenceTemplateId(station),
    requiredTier: 'core',
    station,
    stationInstant,
    priorInstanceCount: numberField(obj.priorInstanceCount) ?? 0,
    ...(moodInstanceCount !== null ? { moodInstanceCount } : {}),
    missedLunations: numberField(obj.missedLunations) ?? 0,
    medianIntensity: numberField(obj.medianIntensity),
    moodSide,
    eligible: {
      recurrence: booleanField(eligible, 'recurrence'),
      mood: booleanField(eligible, 'mood'),
    },
    suppressed: {
      eclipse: booleanField(suppressed, 'eclipse'),
      lunarPattern: booleanField(suppressed, 'lunarPattern'),
      anyPattern: booleanField(suppressed, 'anyPattern'),
      resurfacingOff: booleanField(suppressed, 'resurfacingOff'),
      moodClauseRetired: booleanField(suppressed, 'moodClauseRetired'),
    },
    windowDays: numberField(obj.windowDays) ?? MOON_RECURRENCE_WINDOW_DAYS,
    evaluatedAt: typeof obj.evaluatedAt === 'string' ? obj.evaluatedAt : '',
  }
}
