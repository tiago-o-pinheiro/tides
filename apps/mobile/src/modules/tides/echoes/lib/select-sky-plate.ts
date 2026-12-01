import { localDayKeyOf, localMidnightUtc } from '@tides/astro'
import type { Models } from '@tides/models'
import {
  candidatesOf,
  contactOf,
  priorityOf,
  separationOf,
  type Candidate,
  type SkyContact,
} from './select-sky-contact'

export type SkyPlateRow = {
  key: string
  contact: SkyContact
  detail: {
    title: string
    body: string
  }
}

export type SelectSkyPlateInput = {
  insights: readonly Models.InsightItem[]
  now?: Date
  timeZone?: string
}

export const SKY_PLATE_MAX_ROWS = 10

const MS_PER_DAY = 86_400_000
const FRESH_INGRESS_DAYS = 7
const MAX_ROWS_PER_TRANSIT_PLANET = 3
const MAX_ROWS_TRANSIT_MOON = 1
const SKY_PLATE_HEAD_ROWS = 3

const STATION_LIST_PRIORITY: Readonly<Record<string, number>> = {
  'stationing-rx': 8,
  'stationing-direct': 8,
  'mid-rx': 5,
  'pre-shadow': 4,
  'post-shadow': 4,
}

const PINNED_STATIONS = new Set(['stationing-rx', 'stationing-direct'])

const parseInstant = (raw: unknown): number | null => {
  if (typeof raw !== 'string') return null
  const parsed = Date.parse(raw)
  return Number.isNaN(parsed) ? null : parsed
}

const daysSinceIngress = (candidate: Candidate, dayStart: number): number =>
  ((instant) => (instant === null ? Number.POSITIVE_INFINITY : (dayStart - instant) / MS_PER_DAY))(
    parseInstant(candidate.item.contextJson?.windowStart),
  )

/**
 * One ladder for the whole plate, read top to bottom: an eclipse on a
 * luminary (9) · a lunation on a natal point, a Mercury station, a peaking
 * personal transit (8) · a fresh ingress, a Moon trigger (7) · a live transit
 * (6) · a mid-retrograde, a sign-only transit (5) · a shadow arc (4) · a
 * standing occupancy (3). The shipped `priorityOf` is an `argmax` score and
 * survives only where it already reads as a sequence, so the retrograde
 * phases are re-scored and the transiting Moon is demoted: the Moon times the
 * day, it does not lead it (sky-plate-selection-verdict-2026-09-09 §1–§2).
 */
export const listPriorityOf = (candidate: Candidate, dayStart: number): number => {
  switch (candidate.family) {
    case 'lunar-event-on-natal':
      return priorityOf(candidate)

    case 'mercury-retrograde': {
      const phase = candidate.item.contextJson?.phase
      return phase === undefined ? 0 : (STATION_LIST_PRIORITY[phase] ?? 0)
    }

    case 'transit-aspect-to-natal':
      return (
        priorityOf(candidate) - (candidate.item.contextJson?.transitPlanet === 'moon' ? 2 : 0)
      )

    case 'inner-planet-in-sign':
      return daysSinceIngress(candidate, dayStart) <= FRESH_INGRESS_DAYS ? 7 : 3
  }
}

/**
 * How near a candidate is to its own peak, in days. Orb tightness cannot do
 * this job across bodies: one degree of Moon separation is two hours, one
 * degree of Mars separation is two days.
 */
export const timeToExactOf = (candidate: Candidate, dayStart: number): number => {
  const exactInDays = candidate.item.contextJson?.exactInDays
  if (typeof exactInDays === 'number' && Number.isFinite(exactInDays)) return Math.abs(exactInDays)
  const exactAt = parseInstant(candidate.item.contextJson?.exactAt)
  if (exactAt === null) return Number.POSITIVE_INFINITY
  return Math.abs(exactAt - dayStart) / MS_PER_DAY
}

const ascending = (a: number, b: number): number => (a === b ? 0 : a < b ? -1 : 1)

const comparatorAt =
  (dayStart: number) =>
  (a: Candidate, b: Candidate): number =>
    ascending(listPriorityOf(b, dayStart), listPriorityOf(a, dayStart)) ||
    ascending(timeToExactOf(a, dayStart), timeToExactOf(b, dayStart)) ||
    ascending(separationOf(a), separationOf(b)) ||
    a.index - b.index

const mostRecentPassage = (pool: readonly Candidate[]): Candidate | null => {
  let best: Candidate | null = null
  let bestIngress = Number.NEGATIVE_INFINITY
  for (const candidate of pool) {
    if (candidate.family !== 'inner-planet-in-sign') continue
    const ingress = parseInstant(candidate.item.contextJson?.windowStart) ?? Number.NEGATIVE_INFINITY
    if (best === null || ingress > bestIngress) {
      best = candidate
      bestIngress = ingress
    }
  }
  return best
}

const eligiblePassages = (
  pool: readonly Candidate[],
  dayStart: number,
): readonly Candidate[] => {
  const passages = pool.filter((candidate) => candidate.family === 'inner-planet-in-sign')
  const fresh = passages.filter(
    (candidate) => daysSinceIngress(candidate, dayStart) <= FRESH_INGRESS_DAYS,
  )
  if (fresh.length > 0) return fresh
  const mostRecent = mostRecentPassage(passages)
  return mostRecent === null ? [] : [mostRecent]
}

const isPinnedStation = (candidate: Candidate): boolean =>
  candidate.family === 'mercury-retrograde' &&
  candidate.item.contextJson?.phase !== undefined &&
  PINNED_STATIONS.has(candidate.item.contextJson.phase)

const transitPlanetOf = (candidate: Candidate): string | null =>
  candidate.family === 'transit-aspect-to-natal'
    ? (candidate.item.contextJson?.transitPlanet ?? null)
    : null

const isTailAdmissible = (candidate: Candidate, dayStart: number): boolean => {
  switch (candidate.family) {
    case 'transit-aspect-to-natal':
      return Number.isFinite(timeToExactOf(candidate, dayStart))
    case 'lunar-event-on-natal':
    case 'mercury-retrograde':
      return true
    case 'inner-planet-in-sign':
      return daysSinceIngress(candidate, dayStart) <= FRESH_INGRESS_DAYS
  }
}

const rowOf = (candidate: Candidate): SkyPlateRow | null => {
  const contact = contactOf(candidate)
  return contact === null
    ? null
    : {
        key: candidate.item.id,
        contact,
        detail: { title: candidate.item.title, body: candidate.item.body },
      }
}

/**
 * The rows of the planets plate, in the order they are read. Dated events —
 * an active Mercury station, a lunation on a natal point — hold a row against
 * a peaking aspect pool; the rest fill by score. The Moon's current sign is
 * deliberately absent: it was THE SKY row's floor, and a plate that is allowed
 * to be silent has no floor.
 */
export const selectSkyPlate = ({
  insights,
  now = new Date(),
  timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone,
}: SelectSkyPlateInput): readonly SkyPlateRow[] => {
  const dayStart = localMidnightUtc(localDayKeyOf(now, timeZone), timeZone).getTime()
  const compare = comparatorAt(dayStart)

  const candidates = candidatesOf(insights)
  const passages = new Set(eligiblePassages(candidates, dayStart))
  const pool = candidates
    .filter(
      (candidate) => candidate.family !== 'inner-planet-in-sign' || passages.has(candidate),
    )
    .filter((candidate) => contactOf(candidate) !== null)
    .sort(compare)

  const pinned = [
    pool.find(isPinnedStation),
    pool.find((candidate) => candidate.family === 'lunar-event-on-natal'),
  ].filter((candidate): candidate is Candidate => candidate !== undefined)

  const chosen = [...pinned]
  const transitPlanetTally = new Map<string, number>()

  for (const candidate of pool) {
    if (chosen.length === SKY_PLATE_MAX_ROWS) break
    if (chosen.includes(candidate)) continue
    if (chosen.length >= SKY_PLATE_HEAD_ROWS && !isTailAdmissible(candidate, dayStart)) continue

    const transitPlanet = transitPlanetOf(candidate)
    if (transitPlanet !== null) {
      const spent = transitPlanetTally.get(transitPlanet) ?? 0
      const limit = transitPlanet === 'moon' ? MAX_ROWS_TRANSIT_MOON : MAX_ROWS_PER_TRANSIT_PLANET
      if (spent === limit) continue
      transitPlanetTally.set(transitPlanet, spent + 1)
    }

    chosen.push(candidate)
  }

  return chosen
    .sort(compare)
    .map(rowOf)
    .filter((row): row is SkyPlateRow => row !== null)
}
