import { Type, type Static } from '@sinclair/typebox'
import { DiaryCard } from './diary'

export const REFLECTION_MAX_LENGTH = 5000

export const MOOD_INTENSITY = {
  calm: 1,
  steady: 2,
  restless: 3,
  heavy: 4,
  turbulent: 5,
} as const
export type MoodIntensity = (typeof MOOD_INTENSITY)[keyof typeof MOOD_INTENSITY]

export const WeatherSnapshot = Type.Object({
  temperatureC: Type.Union([Type.Number(), Type.Null()]),
  apparentTemperatureC: Type.Union([Type.Number(), Type.Null()]),
  weatherCode: Type.Union([Type.Integer(), Type.Null()]),
  cloudCoverPct: Type.Union([Type.Integer(), Type.Null()]),
  precipitationMm: Type.Union([Type.Number(), Type.Null()]),
  humidityPct: Type.Union([Type.Integer(), Type.Null()]),
  pressureHpa: Type.Union([Type.Number(), Type.Null()]),
  windSpeedMs: Type.Union([Type.Number(), Type.Null()]),
  isDay: Type.Union([Type.Boolean(), Type.Null()]),
  uvIndexMax: Type.Union([Type.Number(), Type.Null()]),
  sunriseAt: Type.Union([Type.String({ format: 'date-time' }), Type.Null()]),
  sunsetAt: Type.Union([Type.String({ format: 'date-time' }), Type.Null()]),
})
export type WeatherSnapshot = Static<typeof WeatherSnapshot>

export const SUN_LIGHT_BUCKET_VALUES = ['full-light', 'dusk', 'dark', 'dawn'] as const

export const SunLightBucket = Type.Union(
  SUN_LIGHT_BUCKET_VALUES.map((bucket) => Type.Literal(bucket)),
)
export type SunLightBucket = (typeof SUN_LIGHT_BUCKET_VALUES)[number]

export const isSunLightBucket = (value: unknown): value is SunLightBucket =>
  typeof value === 'string' && (SUN_LIGHT_BUCKET_VALUES as readonly string[]).includes(value)

export const PLACE_LABEL_MAX_LENGTH = 120

export const MoonPhaseSnapshot = Type.Object({
  phase: Type.Optional(Type.String()),
  illumination: Type.Optional(Type.Number()),
  age: Type.Optional(Type.Number()),
})
export type MoonPhaseSnapshot = Static<typeof MoonPhaseSnapshot>

export const MoodEntry = Type.Object({
  diaryCard: Type.Optional(DiaryCard),
  id: Type.String(),
  userId: Type.String(),
  intensity: Type.Integer({ minimum: 1, maximum: 5 }),
  moodSlot: Type.Optional(Type.Union([Type.Integer({ minimum: 0, maximum: 4 }), Type.Null()])),
  descriptor: Type.String({ maxLength: 60 }),
  reflection: Type.String({ maxLength: REFLECTION_MAX_LENGTH }),
  capturedAt: Type.String({ format: 'date-time' }),
  weather: Type.Optional(Type.Union([WeatherSnapshot, Type.Null()])),
  moonPhase: Type.Optional(Type.Union([MoonPhaseSnapshot, Type.Null()])),
  moonSign: Type.Optional(Type.Union([Type.String(), Type.Null()])),
  createdAt: Type.String({ format: 'date-time' }),
  updatedAt: Type.String({ format: 'date-time' }),
  safetyFlag: Type.Optional(Type.Boolean()),
  lightBucket: Type.Optional(SunLightBucket),
  placeLabel: Type.Optional(Type.String()),
  placeLat: Type.Optional(Type.Number()),
  placeLng: Type.Optional(Type.Number()),
  captureLocalHour: Type.Optional(Type.Integer({ minimum: 0, maximum: 23 })),
})
export type MoodEntry = Static<typeof MoodEntry>

/**
 * Weather coordinates only make an entry's anchor final when the phone knew where the
 * user was at commit. `weatherFixAgeMs` is optional on the wire: clients shipped before
 * it existed send coordinates from an unbounded last-known read that may be days old,
 * so an absent age means "not final" and leaves the entry re-anchorable.
 */
export const LIVE_ANCHOR_MAX_FIX_AGE_MS = 30 * 60 * 1000

/**
 * `lightBucket` and `placeLabel` describe where and in what light the entry was written.
 * Both are sent only alongside a live fix, and the server keeps them only when that fix
 * makes the anchor final, so an entry never claims a light or a place it was not written in.
 *
 * `clientTimeZone` is the device's IANA zone. It only ever acts as a fallback
 * — below a saved lat/lng lookup, above UTC — when the server resolves the
 * entry's civil day and time-of-day. Old clients that omit it keep exactly
 * today's behavior.
 */
export const CreateMoodEntryInput = Type.Object({
  intensity: Type.Integer({ minimum: 1, maximum: 5 }),
  moodSlot: Type.Optional(Type.Integer({ minimum: 0, maximum: 4 })),
  descriptor: Type.String({ maxLength: 60 }),
  reflection: Type.String({ maxLength: REFLECTION_MAX_LENGTH }),
  capturedAt: Type.String({ format: 'date-time' }),
  moonPhase: Type.Union([MoonPhaseSnapshot, Type.Null()]),
  weatherLat: Type.Optional(Type.Number({ minimum: -90, maximum: 90 })),
  weatherLng: Type.Optional(Type.Number({ minimum: -180, maximum: 180 })),
  weatherFixAgeMs: Type.Optional(Type.Number({ minimum: 0 })),
  clientTimeZone: Type.Optional(Type.String()),
  lightBucket: Type.Optional(SunLightBucket),
  placeLabel: Type.Optional(Type.String({ minLength: 1, maxLength: PLACE_LABEL_MAX_LENGTH })),
  resumesThreadId: Type.Optional(Type.String()),
})
export type CreateMoodEntryInput = Static<typeof CreateMoodEntryInput>

export const UpdateMoodEntryInput = Type.Object({
  intensity: Type.Optional(Type.Integer({ minimum: 1, maximum: 5 })),
  moodSlot: Type.Optional(Type.Integer({ minimum: 0, maximum: 4 })),
  descriptor: Type.Optional(Type.String({ maxLength: 60 })),
  reflection: Type.Optional(Type.String({ maxLength: REFLECTION_MAX_LENGTH })),
  weatherLat: Type.Optional(Type.Number({ minimum: -90, maximum: 90 })),
  weatherLng: Type.Optional(Type.Number({ minimum: -180, maximum: 180 })),
  weatherFixAgeMs: Type.Optional(Type.Number({ minimum: 0 })),
  lightBucket: Type.Optional(SunLightBucket),
  placeLabel: Type.Optional(Type.String({ minLength: 1, maxLength: PLACE_LABEL_MAX_LENGTH })),
  placeLat: Type.Optional(Type.Number({ minimum: -90, maximum: 90 })),
  placeLng: Type.Optional(Type.Number({ minimum: -180, maximum: 180 })),
})
export type UpdateMoodEntryInput = Static<typeof UpdateMoodEntryInput>

/**
 * The compact archive the affect map draws — one row per check-in, ever. It
 * deliberately carries neither the descriptor nor the reflection: the map needs
 * a position, not a word, and the drawing must never be a route by which what
 * the user wrote leaves the server.
 *
 * `moodSlot` is recovered from the descriptor server-side before it reaches the
 * wire, so the client never re-implements the recovery. A null that survives
 * recovery is a genuinely unplaced entry — the map draws it as a haze at its
 * radius rather than dropping it, so it must not be filtered out here.
 */
export const AffectFieldEntry = Type.Object({
  id: Type.String(),
  capturedAt: Type.String({ format: 'date-time' }),
  intensity: Type.Integer({ minimum: 1, maximum: 5 }),
  moodSlot: Type.Union([Type.Integer({ minimum: 0, maximum: 4 }), Type.Null()]),
})
export type AffectFieldEntry = Static<typeof AffectFieldEntry>

/**
 * An envelope rather than a bare array, so a later addition is additive on a
 * response no shipped client reads yet. `entries` is ordered oldest first: the
 * map's trail, recency weighting and decimation all walk the archive
 * chronologically.
 */
export const AffectField = Type.Object({
  entries: Type.Array(AffectFieldEntry),
  truncated: Type.Boolean(),
})
export type AffectField = Static<typeof AffectField>
