import { Value } from '@sinclair/typebox/value'
import { Type, type Static } from '@sinclair/typebox'

export const InsightCadence = Type.Union([
  Type.Literal('daily'),
  Type.Literal('weekly'),
  Type.Literal('horoscope'),
  Type.Literal('natal-story'),
  Type.Literal('pattern'),
  Type.Literal('pattern-eval'),
  Type.Literal('moon-recurrence'),
  Type.Literal('leaning'),
  Type.Literal('leaning-eval'),
])
export type InsightCadence = Static<typeof InsightCadence>

export const InsightSource = Type.Union([
  Type.Literal('ai'),
  Type.Literal('canned'),
])
export type InsightSource = Static<typeof InsightSource>

export const LunarStationName = Type.Union([
  Type.Literal('new'),
  Type.Literal('firstQuarter'),
  Type.Literal('full'),
  Type.Literal('thirdQuarter'),
])
export type LunarStationName = Static<typeof LunarStationName>

export const MoonRecurrenceMoodSide = Type.Union([
  Type.Literal('above'),
  Type.Literal('below'),
  Type.Null(),
])
export type MoonRecurrenceMoodSide = Static<typeof MoonRecurrenceMoodSide>

// `stationInstant` is a full instant and deliberately carries no day: which
// local day the card may speak on is the reader's to decide, so that a reader
// east of the instant is never shown a moon that has not arrived for them.
export const MoonRecurrence = Type.Object(
  {
    station: LunarStationName,
    stationInstant: Type.String({ format: 'date-time' }),
    priorInstanceCount: Type.Integer(),
    missedLunations: Type.Integer(),
    moodSide: MoonRecurrenceMoodSide,
    eligible: Type.Object(
      { recurrence: Type.Boolean(), mood: Type.Boolean() },
      { additionalProperties: true },
    ),
  },
  { additionalProperties: true },
)
export type MoonRecurrence = Static<typeof MoonRecurrence>

const EvidenceDayKey = Type.String({ pattern: '^\\d{4}-\\d{2}-\\d{2}$' })

export const PatternDayEvidence = Type.Object({
  version: Type.Literal(1),
  from: EvidenceDayKey,
  to: EvidenceDayKey,
  groups: Type.Array(Type.Object({
    conditionKey: Type.String({ minLength: 1 }),
    days: Type.Array(Type.Object({
      localDayKey: EvidenceDayKey,
      moodSlot: Type.Union([Type.Integer({ minimum: 0, maximum: 4 }), Type.Null()]),
    }), { minItems: 1, maxItems: 180 }),
  }), { minItems: 2, maxItems: 180 }),
})
export type PatternDayEvidence = Static<typeof PatternDayEvidence>

const dayEvidenceField = (raw: unknown): PatternDayEvidence | undefined => {
  if (!Value.Check(PatternDayEvidence, raw)) return undefined
  const validDay = (key: string): boolean => {
    const date = new Date(`${key}T00:00:00.000Z`)
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === key
  }
  if (!validDay(raw.from) || !validDay(raw.to)) return undefined
  const seen = new Set<string>()
  const conditions = new Set<string>()
  for (const group of raw.groups) {
    if (conditions.has(group.conditionKey)) return undefined
    conditions.add(group.conditionKey)
    for (const day of group.days) {
      if (!validDay(day.localDayKey) || seen.has(day.localDayKey) || day.localDayKey < raw.from || day.localDayKey > raw.to) return undefined
      seen.add(day.localDayKey)
    }
  }
  if (seen.size > 180 || raw.from > raw.to) return undefined
  return {
    version: 1,
    from: raw.from,
    to: raw.to,
    groups: raw.groups.map(({ conditionKey, days }) => ({
      conditionKey,
      days: days.map(({ localDayKey, moodSlot }) => ({ localDayKey, moodSlot })),
    })),
  }
}

export const EcoInsightContext = Type.Object(
  {
    templateId: Type.Optional(Type.String()),
    eventKey: Type.Optional(Type.String()),
    transitPlanet: Type.Optional(Type.String()),
    planet: Type.Optional(Type.String()),
    sign: Type.Optional(Type.String()),
    aspectType: Type.Optional(Type.String()),
    phase: Type.Optional(Type.String()),
    windowStart: Type.Optional(Type.String()),
    windowEnd: Type.Optional(Type.String()),
    exactAt: Type.Optional(Type.String()),
    natalTarget: Type.Optional(
      Type.Object(
        { kind: Type.String(), key: Type.String() },
        { additionalProperties: true },
      ),
    ),
    patternVariable: Type.Optional(Type.String()),
    direction: Type.Optional(Type.Union([Type.Literal('higher'), Type.Literal('lower')])),
    lagFrame: Type.Optional(
      Type.Union([
        Type.Literal('same-day'),
        Type.Literal('day-before'),
        Type.Literal('trend'),
      ]),
    ),
    manifestVersion: Type.Optional(Type.Integer()),
    dayEvidence: Type.Optional(PatternDayEvidence),
    separation: Type.Optional(Type.Number()),
    isEclipse: Type.Optional(Type.Boolean()),
    exactInDays: Type.Optional(Type.Number()),
    avgIntensity: Type.Optional(Type.Number()),
    avgValence: Type.Optional(Type.Number()),
    weekStart: Type.Optional(Type.String()),
    weekEnd: Type.Optional(Type.String()),
    entryCount: Type.Optional(Type.Integer()),
    tier: Type.Optional(
      Type.Union([Type.Literal('full'), Type.Literal('half'), Type.Literal('minimal')]),
    ),
    sunSeason: Type.Optional(
      Type.Object({ sign: Type.String() }, { additionalProperties: true }),
    ),
    transits: Type.Optional(
      Type.Array(
        Type.Object(
          {
            transitPlanet: Type.String(),
            natalTarget: Type.Object(
              { kind: Type.String(), key: Type.String() },
              { additionalProperties: true },
            ),
            aspectType: Type.String(),
            phase: Type.String(),
            peaksThisWeek: Type.Boolean(),
            exactDate: Type.Union([Type.String(), Type.Null()]),
            tightness: Type.Number(),
            house: Type.Optional(Type.Integer()),
            themeToken: Type.String(),
          },
          { additionalProperties: true },
        ),
      ),
    ),
    lunation: Type.Optional(
      Type.Object(
        {
          kind: Type.String(),
          isEclipse: Type.Boolean(),
          sign: Type.String(),
          exactDate: Type.String(),
          isHeadline: Type.Boolean(),
          hitsNatal: Type.Optional(
            Type.Object(
              { target: Type.String(), orb: Type.Number() },
              { additionalProperties: true },
            ),
          ),
        },
        { additionalProperties: true },
      ),
    ),
    mercuryStation: Type.Optional(
      Type.Object({ phase: Type.String() }, { additionalProperties: true }),
    ),
    moonRecurrence: Type.Optional(MoonRecurrence),
    natalSummary: Type.Optional(
      Type.Object(
        {
          tier: Type.String(),
          sun: Type.Object(
            { sign: Type.String(), uncertain: Type.Boolean() },
            { additionalProperties: true },
          ),
          moon: Type.Object(
            { sign: Type.String(), uncertain: Type.Boolean() },
            { additionalProperties: true },
          ),
          rising: Type.Union([
            Type.Object({ sign: Type.String() }, { additionalProperties: true }),
            Type.Null(),
          ]),
          dominantElement: Type.String(),
          dominantModality: Type.String(),
          aspects: Type.Array(
            Type.Object(
              {
                a: Type.String(),
                b: Type.String(),
                aspectType: Type.String(),
                orb: Type.Number(),
              },
              { additionalProperties: true },
            ),
          ),
        },
        { additionalProperties: true },
      ),
    ),
  },
  { additionalProperties: true },
)
export type EcoInsightContext = Static<typeof EcoInsightContext>

export type NatalTarget = { kind: string; key: string }

export const numberField = (obj: Record<string, unknown>, key: string): number | undefined =>
  typeof obj[key] === 'number' ? (obj[key] as number) : undefined

export const stringField = (obj: Record<string, unknown>, key: string): string | undefined =>
  typeof obj[key] === 'string' ? (obj[key] as string) : undefined

export const booleanField = (obj: Record<string, unknown>, key: string): boolean | undefined =>
  typeof obj[key] === 'boolean' ? (obj[key] as boolean) : undefined

export const PATTERN_DIRECTIONS = ['higher', 'lower'] as const
export const PATTERN_LAG_FRAMES = ['same-day', 'day-before', 'trend'] as const
export const ECO_COPY_TIERS = ['full', 'half', 'minimal'] as const

export const literalField = <T extends string>(
  obj: Record<string, unknown>,
  key: string,
  allowed: readonly T[],
): T | undefined => {
  const value = obj[key]
  return typeof value === 'string' && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : undefined
}

export const natalTargetField = (
  obj: Record<string, unknown>,
  key: string,
): NatalTarget | undefined => {
  const value = obj[key]
  if (!value || typeof value !== 'object' || Array.isArray(value)) return undefined
  const target = value as Record<string, unknown>
  const kind = stringField(target, 'kind')
  const targetKey = stringField(target, 'key')
  if (kind === undefined || targetKey === undefined) return undefined
  return { kind, key: targetKey }
}

/**
 * The single allow-list for the Eco cadence's stored `contextJson`, shared by
 * the server's encode path and every client that must build a wire fixture
 * shaped like one (the Echoes contact-selection round-trip spec). A field a
 * selector writes but this function does not name here never reaches the
 * wire on either side — there is one list, not a server list and a mirror.
 */
export const encodeEcoInsightContext = (raw: unknown): EcoInsightContext | undefined => {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined
  const obj = raw as Record<string, unknown>
  if (typeof obj['templateId'] !== 'string') return undefined
  const eventKey = stringField(obj, 'eventKey')
  const transitPlanet = stringField(obj, 'transitPlanet')
  const planet = stringField(obj, 'planet')
  const sign = stringField(obj, 'sign')
  const aspectType = stringField(obj, 'aspectType')
  const phase = stringField(obj, 'phase')
  const windowStart = stringField(obj, 'windowStart')
  const windowEnd = stringField(obj, 'windowEnd')
  const exactAt = stringField(obj, 'exactAt')
  const natalTarget = natalTargetField(obj, 'natalTarget')
  const patternVariable = stringField(obj, 'variable')
  const direction = literalField(obj, 'direction', PATTERN_DIRECTIONS)
  const lagFrame = literalField(obj, 'lagFrame', PATTERN_LAG_FRAMES)
  const manifestVersion = numberField(obj, 'manifestVersion')
  const separation = numberField(obj, 'separation')
  const isEclipse = booleanField(obj, 'isEclipse')
  const exactInDays = numberField(obj, 'exactInDays')
  const tier = literalField(obj, 'tier', ECO_COPY_TIERS)
  const dayEvidence = dayEvidenceField(obj['dayEvidence'])
  return {
    templateId: obj['templateId'] as string,
    ...(dayEvidence !== undefined ? { dayEvidence } : {}),
    ...(eventKey !== undefined ? { eventKey } : {}),
    ...(transitPlanet !== undefined ? { transitPlanet } : {}),
    ...(planet !== undefined ? { planet } : {}),
    ...(sign !== undefined ? { sign } : {}),
    ...(aspectType !== undefined ? { aspectType } : {}),
    ...(phase !== undefined ? { phase } : {}),
    ...(windowStart !== undefined ? { windowStart } : {}),
    ...(windowEnd !== undefined ? { windowEnd } : {}),
    ...(exactAt !== undefined ? { exactAt } : {}),
    ...(natalTarget !== undefined ? { natalTarget } : {}),
    ...(patternVariable !== undefined ? { patternVariable } : {}),
    ...(direction !== undefined ? { direction } : {}),
    ...(lagFrame !== undefined ? { lagFrame } : {}),
    ...(manifestVersion !== undefined ? { manifestVersion } : {}),
    ...(separation !== undefined ? { separation } : {}),
    ...(isEclipse !== undefined ? { isEclipse } : {}),
    ...(exactInDays !== undefined ? { exactInDays } : {}),
    ...(tier !== undefined ? { tier } : {}),
  }
}

export const INSIGHT_READING_VERSION = 1

export const InsightReadingEcho = Type.Object({
  text: Type.String(),
  moodEntryId: Type.String(),
  localDayKey: Type.String(),
  lead: Type.String(),
  after: Type.Integer({ minimum: 1 }),
})
export type InsightReadingEcho = Static<typeof InsightReadingEcho>

// `body` stays the shipped clients' copy of the same reading; a client that
// knows `reading` renders it instead, and every row without it keeps `body`.
export const InsightReading = Type.Object({
  version: Type.Integer({ minimum: 1 }),
  paragraphs: Type.Array(Type.String()),
  echo: Type.Union([InsightReadingEcho, Type.Null()]),
  question: Type.Union([Type.String(), Type.Null()]),
  care: Type.Boolean(),
})
export type InsightReading = Static<typeof InsightReading>

// `source: 'canned'` alone does not mean the AI failed: a read in a locale the
// stored row was not written in is answered with in-locale canned prose. Only
// present (true) in that case, so older clients that never saw it are unaffected.
export const InsightItem = Type.Object({
  id: Type.String(),
  userId: Type.String(),
  moodEntryId: Type.Union([Type.String(), Type.Null()]),
  cadence: InsightCadence,
  source: InsightSource,
  localeSubstituted: Type.Optional(Type.Boolean()),
  locale: Type.String(),
  title: Type.String(),
  body: Type.String(),
  contextJson: Type.Optional(EcoInsightContext),
  reading: Type.Optional(InsightReading),
  createdAt: Type.String({ format: 'date-time' }),
})
export type InsightItem = Static<typeof InsightItem>
