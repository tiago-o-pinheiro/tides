import type { InsightItem as PrismaInsightItem } from '@prisma/client'
import { Models } from '@tides/models'
import { safeHoroscopeContext } from './_encode-horoscope-context'
import { type EncodedContext, type NatalStandoutAspect } from './_encoded-context.types'

const { booleanField, literalField, numberField, stringField } = Models

/**
 * Delegates to the shared allow-list in `@tides/models`, the same function
 * the Echoes contact-selection round-trip spec imports on the mobile side —
 * there is one whitelist, not a server copy and a hand-kept mirror.
 */
const safeEcoContext = (
  raw: PrismaInsightItem['contextJson'],
): EncodedContext | undefined => Models.encodeEcoInsightContext(raw)

const safeWeeklyContext = (
  raw: PrismaInsightItem['contextJson'],
): EncodedContext | undefined => {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined
  const obj = raw as Record<string, unknown>
  const avgIntensity = numberField(obj, 'avgIntensity')
  const avgValence = numberField(obj, 'avgValence')
  const weekStart = stringField(obj, 'weekStart')
  const weekEnd = stringField(obj, 'weekEnd')
  const entryCount = numberField(obj, 'entryCount')
  const summary: EncodedContext = {
    ...(avgIntensity !== undefined ? { avgIntensity } : {}),
    ...(avgValence !== undefined ? { avgValence } : {}),
    ...(weekStart !== undefined ? { weekStart } : {}),
    ...(weekEnd !== undefined ? { weekEnd } : {}),
    ...(entryCount !== undefined ? { entryCount } : {}),
  }
  return Object.keys(summary).length > 0 ? summary : undefined
}

const signUncertainField = (
  value: unknown,
): { sign: string; uncertain: boolean } | undefined => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return undefined
  const obj = value as Record<string, unknown>
  const sign = stringField(obj, 'sign')
  const uncertain = booleanField(obj, 'uncertain')
  if (sign === undefined) return undefined
  return { sign, uncertain: uncertain ?? false }
}

const natalAspectField = (value: unknown): NatalStandoutAspect | undefined => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return undefined
  const obj = value as Record<string, unknown>
  const a = stringField(obj, 'a')
  const b = stringField(obj, 'b')
  const aspectType = stringField(obj, 'aspectType')
  const orb = numberField(obj, 'orb')
  if (a === undefined || b === undefined || aspectType === undefined || orb === undefined) {
    return undefined
  }
  return { a, b, aspectType, orb }
}

const LUNAR_STATION_NAMES = ['new', 'firstQuarter', 'full', 'thirdQuarter'] as const
const MOON_RECURRENCE_MOOD_SIDES = ['above', 'below'] as const

/**
 * Its own branch rather than `safeEcoContext`'s whitelist: that whitelist keeps
 * `templateId` and drops everything it does not name, which would leave the
 * station, the instant, the counts and the eligibility flags off the wire and
 * the card with nothing to say. Every field here is new; no other cadence's
 * encoded shape is touched.
 */
const safeMoonRecurrenceContext = (
  raw: PrismaInsightItem['contextJson'],
): EncodedContext | undefined => {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined
  const obj = raw as Record<string, unknown>
  const templateId = stringField(obj, 'templateId')
  const station = literalField(obj, 'station', LUNAR_STATION_NAMES)
  const stationInstant = stringField(obj, 'stationInstant')
  const priorInstanceCount = numberField(obj, 'priorInstanceCount')
  if (
    templateId === undefined ||
    station === undefined ||
    stationInstant === undefined ||
    priorInstanceCount === undefined
  ) {
    return undefined
  }
  const eligibleRaw = obj['eligible']
  if (!eligibleRaw || typeof eligibleRaw !== 'object' || Array.isArray(eligibleRaw)) {
    return undefined
  }
  const eligible = eligibleRaw as Record<string, unknown>
  const moodSide = literalField(obj, 'moodSide', MOON_RECURRENCE_MOOD_SIDES)
  return {
    templateId,
    moonRecurrence: {
      station,
      stationInstant,
      priorInstanceCount,
      missedLunations: numberField(obj, 'missedLunations') ?? 0,
      moodSide: moodSide ?? null,
      eligible: {
        recurrence: eligible['recurrence'] === true,
        mood: eligible['mood'] === true,
      },
    },
  }
}

const safeNatalStoryContext = (
  raw: PrismaInsightItem['contextJson'],
): EncodedContext | undefined => {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined
  const obj = raw as Record<string, unknown>
  const sun = signUncertainField(obj['sun'])
  const moon = signUncertainField(obj['moon'])
  const tier = stringField(obj, 'tier')
  const dominantElement = stringField(obj, 'dominantElement')
  const dominantModality = stringField(obj, 'dominantModality')
  if (
    sun === undefined ||
    moon === undefined ||
    tier === undefined ||
    dominantElement === undefined ||
    dominantModality === undefined
  ) {
    return undefined
  }
  const risingRaw = obj['rising']
  const risingSign =
    risingRaw && typeof risingRaw === 'object' && !Array.isArray(risingRaw)
      ? stringField(risingRaw as Record<string, unknown>, 'sign')
      : undefined
  const aspectsRaw = obj['aspects']
  const aspects = Array.isArray(aspectsRaw)
    ? aspectsRaw
        .map(natalAspectField)
        .filter((a): a is NatalStandoutAspect => a !== undefined)
    : []
  return {
    natalSummary: {
      tier,
      sun,
      moon,
      rising: risingSign !== undefined ? { sign: risingSign } : null,
      dominantElement,
      dominantModality,
      aspects,
    },
  }
}

/**
 * One whitelist per cadence, and the dispatcher that chooses between them. What
 * a cadence does not name here does not reach the device — which is why an
 * unfamiliar cadence must never be allowed to fall through to the Eco branch:
 * that branch keeps `templateId` and drops the rest, and the card arrives with
 * nothing to say.
 */
export const encodeInsightContext = (
  row: PrismaInsightItem,
): EncodedContext | undefined =>
  row.cadence === 'weekly'
    ? safeWeeklyContext(row.contextJson)
    : row.cadence === 'horoscope'
      ? safeHoroscopeContext(row.contextJson)
      : row.cadence === 'natal-story'
        ? safeNatalStoryContext(row.contextJson)
        : row.cadence === 'moon-recurrence'
          ? safeMoonRecurrenceContext(row.contextJson)
          : safeEcoContext(row.contextJson)
