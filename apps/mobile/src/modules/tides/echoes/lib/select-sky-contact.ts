import { getMoonSign } from '@tides/astro'
import { getInsightTemplate } from '@tides/insights'
import type { Models } from '@tides/models'
import type { AspectGlyph, PlanetGlyph, SignGlyph } from '@tides/ui'
import { readAspect, readPlanet, readSign } from '../../lib/sky-glyph-format'

export type SkyFamily =
  | 'inner-planet-in-sign'
  | 'mercury-retrograde'
  | 'transit-aspect-to-natal'
  | 'lunar-event-on-natal'

export type SkyNatalTarget =
  | { kind: 'planet'; key: PlanetGlyph }
  | { kind: 'angle'; key: 'asc' | 'mc' }

export type SkyContact =
  | {
      family: 'inner-planet-in-sign'
      planet: PlanetGlyph
      sign: SignGlyph
      windowEnd: string | null
      exactAt: null
    }
  | { family: 'mercury-retrograde'; station: string; sign: SignGlyph | null; exactAt: null }
  | {
      family: 'transit-aspect-to-natal'
      transitPlanet: PlanetGlyph
      aspect: AspectGlyph
      target: SkyNatalTarget
      phase: 'applying' | 'separating'
      exactAt: string | null
    }
  | {
      family: 'lunar-event-on-natal'
      event: 'new' | 'full'
      target: PlanetGlyph
      exactAt: string
    }
  | { family: 'moon-in-sign'; sign: SignGlyph; exactAt: null }

export type SelectSkyContactInput = {
  insights: readonly Models.InsightItem[]
  readingReady: boolean
  now?: Date
}

const RETROGRADE_STATION_PRIORITY: Readonly<Record<string, number>> = {
  'pre-shadow': 2,
  'stationing-rx': 5,
  'mid-rx': 3,
  'stationing-direct': 5,
  'post-shadow': 2,
}

const LUNAR_EVENT_ON_NATAL_TARGET: Readonly<Record<string, PlanetGlyph>> = {
  sun: 'sun',
  mercury: 'mercury',
  venus: 'venus',
  mars: 'mars',
}

const LUNAR_EVENT_ON_NATAL_RE =
  /^lunar-event-(new-moon|full-moon)-on-natal-(sun|moon|mercury|venus|mars)$/

const rawContextOf = (item: Models.InsightItem): Record<string, unknown> =>
  item.contextJson && typeof item.contextJson === 'object'
    ? (item.contextJson as Record<string, unknown>)
    : {}

const familyOf = (templateId: string): SkyFamily | null => {
  if (templateId.startsWith('inner-planet-')) return 'inner-planet-in-sign'
  if (templateId.startsWith('mercury-retrograde-')) return 'mercury-retrograde'
  if (templateId.startsWith('transit-aspect-')) return 'transit-aspect-to-natal'
  if (templateId.startsWith('lunar-event-')) return 'lunar-event-on-natal'
  return null
}

/**
 * `lunar-event-on-natal`'s `contextJson.natalTarget` is unconditionally
 * absent from the wire (a pre-existing shape hazard — the selector writes a
 * bare `PlanetKey` string against a schema field typed as `{kind,key}`, and
 * the server's whitelist drops it). The target is recovered from the
 * template id instead, which the whitelist always emits, composed
 * deterministically as `lunar-event-${event}-on-natal-${target}`.
 */
const parseLunarEventOnNatal = (
  templateId: string,
): { event: 'new' | 'full'; target: PlanetGlyph | 'moon' } | null => {
  const match = LUNAR_EVENT_ON_NATAL_RE.exec(templateId)
  if (match === null) return null
  const [, eventSlug, targetSlug] = match
  if (eventSlug === undefined || targetSlug === undefined) return null
  return {
    event: eventSlug === 'new-moon' ? 'new' : 'full',
    target: targetSlug === 'moon' ? 'moon' : (LUNAR_EVENT_ON_NATAL_TARGET[targetSlug] ?? 'moon'),
  }
}

const isAngleKey = (value: unknown): value is 'asc' | 'mc' => value === 'asc' || value === 'mc'

const natalTargetOf = (raw: unknown): SkyNatalTarget | null => {
  if (!raw || typeof raw !== 'object') return null
  const target = raw as { kind?: unknown; key?: unknown }
  if (target.kind === 'planet') {
    const planet = readPlanet(target.key)
    return planet === null ? null : { kind: 'planet', key: planet }
  }
  if (target.kind === 'angle' && isAngleKey(target.key)) {
    return { kind: 'angle', key: target.key }
  }
  return null
}

export type Candidate = { item: Models.InsightItem; index: number; family: SkyFamily }

export const candidatesOf = (insights: readonly Models.InsightItem[]): Candidate[] => {
  const out: Candidate[] = []
  insights.forEach((item, index) => {
    const historicalTier = rawContextOf(item).tier
    if (historicalTier === 'half' || historicalTier === 'minimal') return
    const templateId = item.contextJson?.templateId
    if (templateId === undefined) return
    const family = familyOf(templateId)
    if (family === null) return
    if (family === 'lunar-event-on-natal') {
      const parsed = parseLunarEventOnNatal(templateId)
      if (parsed === null) return
    }
    out.push({ item, index, family })
  })
  return out
}

export const priorityOf = (candidate: Candidate): number => {
  const { item, family } = candidate
  const ctx = item.contextJson
  const raw = rawContextOf(item)

  switch (family) {
    case 'inner-planet-in-sign':
      return ctx?.phase === 'early' ? 5 : 4

    case 'mercury-retrograde': {
      const station = ctx?.phase
      return station !== undefined ? (RETROGRADE_STATION_PRIORITY[station] ?? 0) : 0
    }

    case 'transit-aspect-to-natal': {
      const exactInDays = typeof raw.exactInDays === 'number' ? raw.exactInDays : null
      const transitPlanet = ctx?.transitPlanet
      const natalTarget = ctx?.natalTarget
      const isLuminary =
        transitPlanet === 'sun' ||
        transitPlanet === 'moon' ||
        (natalTarget?.kind === 'planet' && (natalTarget.key === 'sun' || natalTarget.key === 'moon'))
      let priority = 6
      if (exactInDays !== null && Math.abs(exactInDays) <= 1.5) priority += 2
      if (isLuminary) priority += 1
      if (natalTarget?.kind === 'angle') priority += 1
      return priority
    }

    case 'lunar-event-on-natal': {
      const parsed = parseLunarEventOnNatal(item.contextJson?.templateId ?? '')
      const isEclipse = raw.isEclipse === true
      const isLuminaryTarget = parsed?.target === 'sun' || parsed?.target === 'moon'
      return isEclipse && isLuminaryTarget ? 9 : 8
    }
  }
}

export const separationOf = (candidate: Candidate): number => {
  if (candidate.family !== 'transit-aspect-to-natal' && candidate.family !== 'lunar-event-on-natal') {
    return Number.POSITIVE_INFINITY
  }
  const raw = rawContextOf(candidate.item)
  return typeof raw.separation === 'number' ? raw.separation : Number.POSITIVE_INFINITY
}

export const isBetter = (candidate: Candidate, current: Candidate): boolean => {
  const priorityDelta = priorityOf(candidate) - priorityOf(current)
  if (priorityDelta !== 0) return priorityDelta > 0
  const separationDelta = separationOf(candidate) - separationOf(current)
  if (separationDelta !== 0) return separationDelta < 0
  return false
}

export const contactOf = (candidate: Candidate): SkyContact | null => {
  const { item, family } = candidate
  const ctx = item.contextJson

  switch (family) {
    case 'inner-planet-in-sign': {
      const planet = readPlanet(ctx?.planet)
      const sign = readSign(ctx?.sign)
      if (planet === null || sign === null) return null
      return { family, planet, sign, windowEnd: ctx?.windowEnd ?? null, exactAt: null }
    }

    case 'mercury-retrograde': {
      const station = ctx?.phase
      if (station === undefined) return null
      return { family, station, sign: readSign(ctx?.sign), exactAt: null }
    }

    case 'transit-aspect-to-natal': {
      const transitPlanet = readPlanet(ctx?.transitPlanet)
      const aspect = readAspect(ctx?.aspectType)
      const target = natalTargetOf(ctx?.natalTarget)
      const phase = ctx?.phase
      if (transitPlanet === null || aspect === null || target === null) return null
      if (phase !== 'applying' && phase !== 'separating') return null
      return { family, transitPlanet, aspect, target, phase, exactAt: ctx?.exactAt ?? null }
    }

    case 'lunar-event-on-natal': {
      const parsed = parseLunarEventOnNatal(ctx?.templateId ?? '')
      if (parsed === null) return null
      const exactAt = ctx?.exactAt
      if (exactAt === undefined) return null
      return { family, event: parsed.event, target: parsed.target, exactAt }
    }
  }
}

/**
 * The Moon's current sign, off the scored pool entirely: every real
 * ephemeris prints it daily whether or not a scored event is active, so it
 * is the row's floor, never a competitor inside `isBetter`'s comparison. It
 * is computed from the ephemeris, not from `insights`, so it never depends
 * on `/insights/active` succeeding.
 */
const moonInSignFallback = (now: Date): SkyContact | null => {
  const rawSign = getMoonSign(now)
  if (rawSign === undefined) return null
  const sign = readSign(rawSign.toLowerCase())
  if (sign === null) return null
  const template = getInsightTemplate(`current-moon-mood-${sign}`)
  if (template === undefined || template.type !== 'current-moon-mood') return null
  return { family: 'moon-in-sign', sign, exactAt: null }
}

/**
 * THE SKY speaks about one contact only, chosen from the astrologer's
 * priority order (echoes-phase-2-sky-spec.md §1–§2): every eligible family
 * sits in one pool, `argmax` picks one — there is no per-family precedence
 * list, only the shared priority score, tie-broken by orb tightness and
 * then by the order the array was received in. When the pool has nothing,
 * the Moon's current sign is the floor — a fallback outside the pool, never
 * a scored entry inside it, so it can never outrank a real event.
 */
export const selectSkyContact = ({
  insights,
  readingReady,
  now = new Date(),
}: SelectSkyContactInput): SkyContact | null => {
  if (readingReady) return null

  const [first, ...rest] = candidatesOf(insights)
  if (first !== undefined) {
    let best = first
    for (const candidate of rest) {
      if (isBetter(candidate, best)) best = candidate
    }
    const contact = contactOf(best)
    if (contact !== null) return contact
  }

  return moonInSignFallback(now)
}
