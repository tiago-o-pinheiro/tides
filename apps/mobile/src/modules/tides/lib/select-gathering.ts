import {
  feltLightBucket,
  getMoonSign,
  type FeltLightBucket,
  type PhaseName,
} from '@tides/astro'
import { type TranslationKey } from '@tides/translations'
import {
  clearExtreme,
  daysAgo,
  localDateString,
  RECAP_MIN_ENTRIES,
  RECAP_RECENCY_DAYS,
  RECAP_WINDOW_DAYS,
  toDated,
  type LightReflectionEntry,
} from '../components/journey-light-reflection/lib/select-light-reflection'
import { countWordKey } from './count-word'
import { cyclePick } from './cycle-pick'
import { localDayOfYear, localNoonOffset } from './local-day-index'
import { isPhaseName, isSignName, SIGN_KEY } from '../tides.layout'
import { weekdayLongKey } from '../hooks/journey-date'

export type GatheringEntry = LightReflectionEntry & {
  moonPhase: { phase: string } | null
}

export type GatheringLane = 'presence' | 'noticing'

export type GatheringVarKey = 'sign' | 'count' | 'signs' | 'moons' | 'phasePair' | 'weekday'

export type GatheringResult = {
  lane: GatheringLane
  key: TranslationKey
  vars: Partial<Record<GatheringVarKey, TranslationKey>>
}

export type PhaseBucket = FeltLightBucket

export type GatheringFacts = {
  count: number
  minCapturedAt: string | null
  phaseBuckets: readonly PhaseBucket[]
}

export type GatheringFactSource = {
  capturedAt: string
  moonPhase: { phase: string } | null
}

export type SelectGatheringInput = {
  facts: GatheringFacts
  entries: readonly GatheringEntry[]
  now: Date
  isPremium: boolean
  astrologyEnabled: boolean
  suppressNoticingLane?: boolean
}

const DAY_MS = 86_400_000
const SYNODIC_MONTH_DAYS = 29.53
const AROUND_THRESHOLD_DAYS = 28
const SIGN_SAMPLE_CAP_DAYS = 40
const SIGNS_ELIGIBLE_MIN = 3
const MOONS_SEVERAL_MIN = 4

const ZERO_KEYS = [
  'notice.gathering.presence.zero.v1',
  'notice.gathering.presence.zero.v2',
] as const

const ZERO_CORE_KEYS = [
  'notice.gathering.presence.zero.core.v1',
  'notice.gathering.presence.zero.core.v2',
] as const

const ONE_KEYS = [
  'notice.gathering.presence.one.v1',
  'notice.gathering.presence.one.v2',
] as const

const ONE_CORE_KEYS = [
  'notice.gathering.presence.one.core.v1',
  'notice.gathering.presence.one.core.v2',
] as const

const EARLY_KEYS = [
  'notice.gathering.presence.early.v1',
  'notice.gathering.presence.early.v2',
  'notice.gathering.presence.early.v3',
] as const

const HELD_ORDER = ['signs', 'moons', 'around', 'witness'] as const
const HELD_ORDER_CORE = ['moons', 'around', 'witness'] as const
type HeldVariant = (typeof HELD_ORDER)[number]

const BUCKET_ORDER: readonly PhaseBucket[] = ['thin', 'half', 'full', 'dark']

const GATHERING_EXCLUDED_PHASES: ReadonlySet<PhaseName> = new Set([
  'waxingGibbous',
  'waningGibbous',
])

export const bucketForPhase = (phase: string): PhaseBucket | null => {
  if (!isPhaseName(phase)) return null
  if (GATHERING_EXCLUDED_PHASES.has(phase)) return null
  return feltLightBucket(phase)
}

const PHASE_PAIR_KEYS: Readonly<Record<string, TranslationKey>> = {
  'thin-half': 'notice.gathering.phasepair.thin-half',
  'thin-full': 'notice.gathering.phasepair.thin-full',
  'thin-dark': 'notice.gathering.phasepair.thin-dark',
  'half-full': 'notice.gathering.phasepair.half-full',
  'half-dark': 'notice.gathering.phasepair.half-dark',
  'full-dark': 'notice.gathering.phasepair.full-dark',
}

const SIGNS_KEYS: Readonly<Record<number, TranslationKey>> = {
  3: 'notice.gathering.signs.3',
  4: 'notice.gathering.signs.4',
  5: 'notice.gathering.signs.5',
  6: 'notice.gathering.signs.6',
  7: 'notice.gathering.signs.7',
  8: 'notice.gathering.signs.8',
  9: 'notice.gathering.signs.9',
  10: 'notice.gathering.signs.10',
  11: 'notice.gathering.signs.11',
}

const MOONS_KEYS: Readonly<Record<number, TranslationKey>> = {
  1: 'notice.gathering.moons.1',
  2: 'notice.gathering.moons.2',
  3: 'notice.gathering.moons.3',
}

/**
 * Every literal key `selectGathering` can return, and every key each of its
 * substitution variables can resolve to — the closing-line width-budget spec's
 * source of truth, so a new rotation variant is measured automatically rather
 * than needing a second, easily-forgotten list kept in sync by hand.
 */
export const PRESENCE_BASE_KEYS = [
  ...ZERO_KEYS,
  ...ZERO_CORE_KEYS,
  ...ONE_KEYS,
  ...ONE_CORE_KEYS,
  ...EARLY_KEYS,
] as const

export const PRESENCE_HELD_KEYS = [
  'notice.gathering.presence.held.signs.v1',
  'notice.gathering.presence.held.moons.v1',
  'notice.gathering.presence.held.around.v1',
  'notice.gathering.presence.held.witness.v1',
] as const satisfies readonly TranslationKey[]

export const GATHERING_SIGNS_VAR_KEYS: readonly TranslationKey[] = Object.values(SIGNS_KEYS)

export const GATHERING_MOONS_VAR_KEYS: readonly TranslationKey[] = [
  ...Object.values(MOONS_KEYS),
  'notice.gathering.moons.several',
]

export const GATHERING_PHASE_PAIR_VAR_KEYS: readonly TranslationKey[] = Object.values(PHASE_PAIR_KEYS)

const daysBetween = (from: Date, to: Date): number => (to.getTime() - from.getTime()) / DAY_MS

const currentSignKey = (date: Date): TranslationKey | null => {
  const sign = getMoonSign(date)
  if (sign === undefined || !isSignName(sign)) return null
  return SIGN_KEY[sign]
}

const countVar = (
  count: number,
): Partial<Record<GatheringVarKey, TranslationKey>> => {
  const key = countWordKey(count)
  return key === null ? {} : { count: key }
}

const moonsKey = (moons: number): TranslationKey | undefined =>
  moons >= MOONS_SEVERAL_MIN ? 'notice.gathering.moons.several' : MOONS_KEYS[moons]

const earliestCapturedAt = (entries: readonly GatheringFactSource[]): Date | null => {
  let earliest: Date | null = null
  for (const entry of entries) {
    const at = new Date(entry.capturedAt)
    if (Number.isNaN(at.getTime())) continue
    if (earliest === null || at < earliest) earliest = at
  }
  return earliest
}

const distinctSignsSince = (firstEntryAt: Date, spanDays: number): number => {
  if (spanDays >= AROUND_THRESHOLD_DAYS) return 0
  const sampleDays = Math.min(Math.floor(spanDays), SIGN_SAMPLE_CAP_DAYS)
  const signs = new Set<string>()
  for (let offset = 0; offset <= sampleDays; offset += 1) {
    const sign = getMoonSign(localNoonOffset(firstEntryAt, offset))
    if (sign !== undefined) signs.add(sign)
  }
  return signs.size
}

const distinctPhaseBuckets = (
  entries: readonly GatheringFactSource[],
): ReadonlySet<PhaseBucket> => {
  const buckets = new Set<PhaseBucket>()
  for (const entry of entries) {
    const phase = entry.moonPhase?.phase
    if (phase === undefined || phase === null) continue
    const bucket = bucketForPhase(phase)
    if (bucket !== null) buckets.add(bucket)
  }
  return buckets
}

export const deriveGatheringFacts = (
  entries: readonly GatheringFactSource[],
): GatheringFacts => {
  const firstEntryAt = earliestCapturedAt(entries)
  return {
    count: entries.length,
    minCapturedAt: firstEntryAt === null ? null : firstEntryAt.toISOString(),
    phaseBuckets: [...distinctPhaseBuckets(entries)],
  }
}

const phasePairKey = (buckets: ReadonlySet<PhaseBucket>): TranslationKey | null => {
  const present = BUCKET_ORDER.filter((bucket) => buckets.has(bucket))
  const first = present[0]
  const last = present[present.length - 1]
  if (first === undefined || last === undefined || first === last) return null
  return PHASE_PAIR_KEYS[`${first}-${last}`] ?? null
}

const buildEarlyStyle = (seed: number, entryCount: number): GatheringResult => ({
  lane: 'presence',
  key: cyclePick(EARLY_KEYS, seed + entryCount),
  vars: countVar(entryCount),
})

const buildHeld = (
  facts: GatheringFacts,
  now: Date,
  seed: number,
  entryCount: number,
  astrologyEnabled: boolean,
): GatheringResult => {
  const firstEntryAt = facts.minCapturedAt === null ? null : new Date(facts.minCapturedAt)
  if (firstEntryAt === null || Number.isNaN(firstEntryAt.getTime())) {
    return buildEarlyStyle(seed, entryCount)
  }

  const count = countVar(entryCount)
  const spanDays = daysBetween(firstEntryAt, now)
  const signs = astrologyEnabled ? distinctSignsSince(firstEntryAt, spanDays) : 0
  const moons = Math.floor(spanDays / SYNODIC_MONTH_DAYS)
  const phaseBuckets = new Set(facts.phaseBuckets)

  const heldOrder = astrologyEnabled ? HELD_ORDER : HELD_ORDER_CORE
  const startIndex =
    ((seed + entryCount) % heldOrder.length + heldOrder.length) % heldOrder.length

  for (let step = 0; step < heldOrder.length; step += 1) {
    const variant = heldOrder[(startIndex + step) % heldOrder.length] as HeldVariant

    if (variant === 'signs' && spanDays < AROUND_THRESHOLD_DAYS && signs >= SIGNS_ELIGIBLE_MIN) {
      const signsK = SIGNS_KEYS[signs]
      if (signsK !== undefined) {
        return {
          lane: 'presence',
          key: 'notice.gathering.presence.held.signs.v1',
          vars: { ...count, signs: signsK },
        }
      }
    }

    if (variant === 'moons' && moons >= 1) {
      const moonsK = moonsKey(moons)
      if (moonsK !== undefined) {
        return {
          lane: 'presence',
          key: 'notice.gathering.presence.held.moons.v1',
          vars: { ...count, moons: moonsK },
        }
      }
    }

    if (variant === 'around' && spanDays >= AROUND_THRESHOLD_DAYS) {
      return {
        lane: 'presence',
        key: 'notice.gathering.presence.held.around.v1',
        vars: { ...count },
      }
    }

    if (variant === 'witness') {
      const pairKey = phasePairKey(phaseBuckets)
      if (pairKey !== null) {
        return {
          lane: 'presence',
          key: 'notice.gathering.presence.held.witness.v1',
          vars: { ...count, phasePair: pairKey },
        }
      }
    }
  }

  return buildEarlyStyle(seed, entryCount)
}

const buildPresence = (
  facts: GatheringFacts,
  now: Date,
  seed: number,
  astrologyEnabled: boolean,
): GatheringResult | null => {
  const entryCount = facts.count

  if (entryCount === 0) {
    if (!astrologyEnabled) {
      return { lane: 'presence', key: cyclePick(ZERO_CORE_KEYS, seed), vars: {} }
    }
    const signKey = currentSignKey(now)
    if (signKey === null) return null
    return { lane: 'presence', key: cyclePick(ZERO_KEYS, seed), vars: { sign: signKey } }
  }

  if (entryCount === 1) {
    if (!astrologyEnabled) {
      return {
        lane: 'presence',
        key: cyclePick(ONE_CORE_KEYS, seed + entryCount),
        vars: {},
      }
    }
    const signKey = currentSignKey(now)
    if (signKey === null) return null
    return {
      lane: 'presence',
      key: cyclePick(ONE_KEYS, seed + entryCount),
      vars: { sign: signKey },
    }
  }

  if (entryCount <= 4) return buildEarlyStyle(seed, entryCount)

  return buildHeld(facts, now, seed, entryCount, astrologyEnabled)
}

const buildFreeNoticing = (
  entries: readonly GatheringEntry[],
  now: Date,
): GatheringResult | null => {
  const dated = toDated(entries)
  const inWindow = dated.filter((entry) => {
    const age = daysAgo(now, entry.at)
    return age >= 0 && age <= RECAP_WINDOW_DAYS
  })
  if (inWindow.length < RECAP_MIN_ENTRIES) return null

  const newest = inWindow.reduce((latest, entry) => (entry.at > latest.at ? entry : latest))
  if (daysAgo(now, newest.at) > RECAP_RECENCY_DAYS) return null

  const today = localDateString(now)

  const heaviest = clearExtreme(inWindow, 'heavy')
  if (heaviest) {
    if (localDateString(heaviest.at) === today) {
      return { lane: 'noticing', key: 'notice.gathering.noticing.heaviest-today.v1', vars: {} }
    }
    return {
      lane: 'noticing',
      key: 'notice.gathering.noticing.heaviest-day.v1',
      vars: { weekday: weekdayLongKey(heaviest.at.getDay()) },
    }
  }

  const lightest = clearExtreme(inWindow, 'light')
  if (lightest) {
    if (localDateString(lightest.at) === today) {
      return { lane: 'noticing', key: 'notice.gathering.noticing.lightest-today.v1', vars: {} }
    }
    return {
      lane: 'noticing',
      key: 'notice.gathering.noticing.lightest-day.v1',
      vars: { weekday: weekdayLongKey(lightest.at.getDay()) },
    }
  }

  return null
}

export const selectGathering = ({
  facts,
  entries,
  now,
  isPremium,
  astrologyEnabled,
  suppressNoticingLane = false,
}: SelectGatheringInput): GatheringResult | null => {
  if (Number.isNaN(now.getTime())) return null
  const seed = localDayOfYear(now)

  if (!isPremium && !suppressNoticingLane) {
    const noticing = buildFreeNoticing(entries, now)
    if (noticing !== null && seed % 2 === 1) return noticing
  }

  return buildPresence(facts, now, seed, astrologyEnabled)
}
