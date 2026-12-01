import { Type, type Static } from '@sinclair/typebox'
import { Models } from '@tides/models'

export const InsightItem = Models.InsightItem
export type InsightItem = Models.InsightItem

export const InsightLocaleQuery = Type.Object({
  locale: Type.Optional(Type.String()),
})
export type InsightLocaleQuery = Static<typeof InsightLocaleQuery>

/**
 * `clientTimeZone` is the device's IANA zone (e.g. `Intl.DateTimeFormat().resolvedOptions().timeZone`),
 * used only as a fallback tier below a saved lat/lng lookup — see `insight-date-math.ts`.
 * Old clients that omit it keep exactly today's behavior (saved location, then UTC).
 */
export const GetActiveInsightsQuery = Type.Object({
  locale: Type.Optional(Type.String()),
  clientTimeZone: Type.Optional(Type.String()),
  withRoomSky: Type.Optional(Type.Boolean()),
  withPatternCards: Type.Optional(Type.Boolean()),
})
export type GetActiveInsightsQuery = Static<typeof GetActiveInsightsQuery>

/**
 * The envelope form of `GET /insights/active`, served only to a client that
 * asks for it with `withRoomSky=true`. Every shipped client omits the flag and
 * keeps receiving the bare `InsightItem[]` it has always received: the array is
 * the wire contract with those builds and is never reshaped underneath them.
 * `roomSky` absent and `roomSky: null` mean the same thing — no room's sky
 * today — and neither is an error. `moonRecurrence` reads the same way, and it
 * rides its own slot rather than `items` on purpose: a shipped client renders
 * every member of `items` as an eco card, so a row it has no copy for would
 * surface as a blank one.
 *
 * `leaning` takes that slot for a second reason on top of the first. A shipped
 * client's new-insight trigger fires on any unseen id it finds in `items`, with
 * no template filter — and the leaning regenerates weekly, forever. In the
 * array it would push a notification every week on builds we cannot patch, for
 * the least confident sentence the app says, against a cap of two a week. It
 * must never be moved back into `items`.
 */
export const ActiveInsightsPage = Type.Object({
  items: Type.Array(InsightItem),
  roomSky: Type.Optional(Type.Union([Models.RoomSky, Type.Null()])),
  moonRecurrence: Type.Optional(Type.Union([InsightItem, Type.Null()])),
  leaning: Type.Optional(Type.Union([InsightItem, Type.Null()])),
})
export type ActiveInsightsPage = Static<typeof ActiveInsightsPage>

// Deliberately its own union, not `Models.InsightCadence` — `pattern` and
// `pattern-eval` ride `/insights/active` only (pattern) or are server-internal
// forever (pattern-eval); widening this to the full model union would let a
// client request them here by accident.
const CurrentInsightCadence = Type.Union([
  Type.Literal('daily'),
  Type.Literal('weekly'),
  Type.Literal('horoscope'),
  Type.Literal('natal-story'),
])

export const GetCurrentInsightQuery = Type.Object({
  locale: Type.Optional(Type.String()),
  cadence: Type.Optional(CurrentInsightCadence),
})
export type GetCurrentInsightQuery = Static<typeof GetCurrentInsightQuery>

export const GetInsightByMoodEntryQuery = Type.Object({
  moodEntryId: Type.String({ minLength: 1 }),
  locale: Type.Optional(Type.String()),
})
export type GetInsightByMoodEntryQuery = Static<typeof GetInsightByMoodEntryQuery>

export const RegenerateInsightInput = Type.Object({
  moodEntryId: Type.String({ minLength: 1 }),
})
export type RegenerateInsightInput = Static<typeof RegenerateInsightInput>

const HoroscopeNatalTargetInput = Type.Object(
  { kind: Type.String(), key: Type.String() },
  { additionalProperties: true },
)

const HoroscopeTransitInput = Type.Object(
  {
    transitPlanet: Type.Optional(Type.String()),
    natalTarget: Type.Optional(HoroscopeNatalTargetInput),
    aspectType: Type.Optional(Type.String()),
    phase: Type.Optional(Type.String()),
    peaksThisWeek: Type.Optional(Type.Boolean()),
    exactDate: Type.Optional(Type.Union([Type.Null(), Type.String()])),
    tightness: Type.Optional(Type.Number()),
    house: Type.Optional(Type.Integer()),
    themeToken: Type.Optional(Type.String()),
  },
  { additionalProperties: true },
)

const HoroscopeLunationInput = Type.Object(
  {
    kind: Type.Optional(Type.String()),
    isEclipse: Type.Optional(Type.Boolean()),
    sign: Type.Optional(Type.String()),
    exactDate: Type.Optional(Type.String()),
    isHeadline: Type.Optional(Type.Boolean()),
    hitsNatal: Type.Optional(
      Type.Object(
        { target: Type.String(), orb: Type.Number() },
        { additionalProperties: true },
      ),
    ),
  },
  { additionalProperties: true },
)

export const WeeklyHoroscopeDigestInput = Type.Object(
  {
    tier: Type.Optional(Type.String()),
    weekStart: Type.Optional(Type.String()),
    weekEnd: Type.Optional(Type.String()),
    sunSeason: Type.Optional(
      Type.Object({ sign: Type.String() }, { additionalProperties: true }),
    ),
    transits: Type.Optional(Type.Array(HoroscopeTransitInput)),
    lunation: Type.Optional(Type.Union([HoroscopeLunationInput, Type.Null()])),
    mercuryStation: Type.Optional(
      Type.Union([
        Type.Object({ phase: Type.String() }, { additionalProperties: true }),
        Type.Null(),
      ]),
    ),
    cuspUncertainBodies: Type.Optional(Type.Array(Type.String())),
  },
  { additionalProperties: true },
)
export type WeeklyHoroscopeDigestInput = Static<typeof WeeklyHoroscopeDigestInput>

export const PostHoroscopeQuery = Type.Object({
  locale: Type.Optional(Type.String()),
})
export type PostHoroscopeQuery = Static<typeof PostHoroscopeQuery>

export const GlimpseQuery = Type.Object({
  surface: Models.GlimpseSurface,
  locale: Type.Optional(Type.String()),
})
export type GlimpseQuery = Static<typeof GlimpseQuery>

export const RecordGlimpseInput = Type.Object({
  surface: Models.GlimpseSurface,
  items: Type.Optional(Type.Array(Models.GlimpseShownItem)),
})
export type RecordGlimpseInput = Static<typeof RecordGlimpseInput>
