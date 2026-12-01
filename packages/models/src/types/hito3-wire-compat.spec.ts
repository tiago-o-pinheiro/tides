import { FormatRegistry, type TSchema } from '@sinclair/typebox'
import { Value } from '@sinclair/typebox/value'
import { describe, expect, it } from 'vitest'
import * as Models from '../namespace'

FormatRegistry.Set('date-time', (value) => !Number.isNaN(Date.parse(value)))
FormatRegistry.Set('date', (value) => /^\d{4}-\d{2}-\d{2}$/.test(value))
FormatRegistry.Set('email', (value) => value.includes('@'))

const fullFixture = (schema: TSchema): unknown => {
  if ('const' in schema) return schema.const
  if (schema.anyOf) return fullFixture(schema.anyOf[0])
  if (schema.type === 'null') return null
  if (schema.type === 'boolean') return true
  if (schema.type === 'number' || schema.type === 'integer') return schema.minimum ?? 1
  if (schema.type === 'array') return [fullFixture(schema.items)]
  if (schema.type === 'object') return Object.fromEntries(Object.entries(schema.properties ?? {}).filter(([key]) => key !== 'dayEvidence').map(([key, value]) => [key, fullFixture(value as TSchema)]))
  if (schema.format === 'date-time') return '2026-10-29T10:00:00.000Z'
  if (schema.format === 'date') return '2026-10-29'
  if (schema.format === 'email') return 'fixture@example.invalid'
  return 'fixture'
}

const contracts = [
  ['MoodEntry', Models.MoodEntry, 'id,userId,intensity,moodSlot,descriptor,reflection,capturedAt,createdAt,updatedAt,safetyFlag,weather,moonPhase,moonSign,lightBucket,placeLabel,placeLat,placeLng'],
  ['WeatherSnapshot', Models.WeatherSnapshot, 'temperatureC,apparentTemperatureC,weatherCode,cloudCoverPct,precipitationMm,humidityPct,pressureHpa,windSpeedMs,isDay,uvIndexMax,sunriseAt,sunsetAt'],
  ['MoonPhaseSnapshot', Models.MoonPhaseSnapshot, 'phase,illumination,age'],
  ['DreamEntry', Models.DreamEntry, 'id,userId,localDayKey,capturedAt,moodSlot,descriptor,text,createdAt,updatedAt'],
  ['InsightItem', Models.InsightItem, 'id,userId,moodEntryId,cadence,source,localeSubstituted,locale,title,body,contextJson,reading,createdAt'],
  ['InsightReading', Models.InsightReading, 'version,paragraphs,echo,question,care'],
  ['InsightReadingEcho', Models.InsightReadingEcho, 'text,moodEntryId,localDayKey,lead,after'],
  ['EntryLabel', Models.EntryLabel, 'labelId,kind,key,display,span'],
  ['LabelPageRow', Models.LabelPageRow, 'moodEntryId,capturedAt,localDayKey,moodSlot,descriptor,intensity,span'],
  ['LabelPage', Models.LabelPage, 'label,rows,nextCursor'],
  ['ThreadOffer', Models.ThreadOffer, 'label,state,threadId'],
  ['KeptThread', Models.KeptThread, 'id,label,sourceEntryId,chosenAt'],
  ['DayExtras', Models.DayExtras, 'labels,thread,replies,canReply,support'],
  ['ReplyTurn', Models.ReplyTurn, 'id,turn,text,answer,answerSource,support,createdAt'],
  ['MemoryThreadCard', Models.MemoryThreadCard, 'threadKey,label,ageInDays,ageBucket,sourceEntryId,occurrenceEntryIds'],
  ['MoonRecurrence', Models.MoonRecurrence, 'station,stationInstant,priorInstanceCount,missedLunations,moodSide,eligible'],
  ['User', Models.User, 'id,email,language,theme,createdAt,locationLabel,locationLat,locationLng,birthDate,birthTime,birthPlace,birthPlaceLat,birthPlaceLng,name,onboardedAt,aiReflectionsEnabled,resurfacingEnabled,astrologyEnabled,dreamJournalEnabled,awarenessConsent,awarenessOfferable,awarenessIntroShown,termsAcceptedVersion,termsDeclinedAt,isPremium,trialEndsAt,paywallEnabled,questionsEnabled,voiceTranscribeEnabled,entryCount,natalChart,reflectionLens'],
] as const

describe('3A shipped wire compatibility', () => {
  it.each(contracts)('retains and round-trips every shipped %s field including optional fields', (_name, schema, fields) => {
    for (const key of fields.split(',')) expect(schema.properties).toHaveProperty(key)
    const fixture = fullFixture(schema)
    expect(Value.Check(schema, fixture)).toBe(true)
    expect(Value.Encode(schema, Value.Decode(schema, fixture))).toEqual(fixture)
  })

  it('retains all historical cadence/source values and chart tiers', () => {
    for (const cadence of ['daily', 'weekly', 'horoscope', 'natal-story', 'pattern', 'pattern-eval', 'moon-recurrence', 'leaning', 'leaning-eval']) expect(Value.Check(Models.InsightCadence, cadence)).toBe(true)
    for (const source of ['ai', 'canned']) expect(Value.Check(Models.InsightSource, source)).toBe(true)
    for (const tier of ['full', 'half', 'minimal']) expect(Value.Check(Models.EcoInsightContext, { tier })).toBe(true)
  })

  it('keeps legacy short dream creates/edits and day request fixtures valid without any new field', () => {
    const oldDream = { moodSlot: 2, descriptor: 'steady', text: 'a dream', capturedAt: '2026-10-29T10:00:00.000Z' }
    expect(Value.Check(Models.CreateDreamEntryInput, oldDream)).toBe(true)
    expect(Value.Check(Models.UpdateDreamEntryInput, { text: 'shorter' })).toBe(true)
    expect(Value.Check(Models.CreateMoodEntryInput, { intensity: 2, descriptor: 'steady', reflection: 'today', moonPhase: null, capturedAt: oldDream.capturedAt })).toBe(true)
    expect(Value.Check(Models.SetThreadChoiceInput, { choice: 'keep' })).toBe(true)
    expect(Value.Check(Models.SetThreadChoiceInput, { choice: 'decline' })).toBe(true)
    expect(Value.Check(Models.GetDreamEntriesQuery, { from: '2026-10-01', to: '2026-10-29' })).toBe(true)
  })
})
