import { Type, type Static } from '@sinclair/typebox'

export const AdminExplorationQuery = Type.Object({
  days: Type.Optional(Type.Union([Type.Literal(7), Type.Literal(30), Type.Literal(90)])),
  language: Type.Optional(
    Type.Union([
      Type.Literal('all'),
      Type.Literal('en'),
      Type.Literal('es'),
      Type.Literal('pt-br'),
    ]),
  ),
  basis: Type.Optional(Type.Union([Type.Literal('people'), Type.Literal('checkins')])),
})
export type AdminExplorationQuery = Static<typeof AdminExplorationQuery>

export const AdminExplorationMoodKey = Type.Union([
  Type.Literal('bright'),
  Type.Literal('at-ease'),
  Type.Literal('okay'),
  Type.Literal('restless'),
  Type.Literal('sad'),
  Type.Literal('unknown'),
])
export type AdminExplorationMoodKey = Static<typeof AdminExplorationMoodKey>

export const AdminExplorationMoodBucket = Type.Object({
  mood: AdminExplorationMoodKey,
  count: Type.Integer({ minimum: 0 }),
  pct: Type.Union([Type.Number({ minimum: 0, maximum: 100 }), Type.Null()]),
})
export type AdminExplorationMoodBucket = Static<typeof AdminExplorationMoodBucket>

export const AdminExplorationSignKey = Type.Union([
  Type.Literal('aries'),
  Type.Literal('taurus'),
  Type.Literal('gemini'),
  Type.Literal('cancer'),
  Type.Literal('leo'),
  Type.Literal('virgo'),
  Type.Literal('libra'),
  Type.Literal('scorpio'),
  Type.Literal('sagittarius'),
  Type.Literal('capricorn'),
  Type.Literal('aquarius'),
  Type.Literal('pisces'),
  Type.Literal('unknown'),
])
export type AdminExplorationSignKey = Static<typeof AdminExplorationSignKey>

export const AdminExplorationSignBucket = Type.Object({
  sign: AdminExplorationSignKey,
  count: Type.Integer({ minimum: 0 }),
  pct: Type.Union([Type.Number({ minimum: 0, maximum: 100 }), Type.Null()]),
})
export type AdminExplorationSignBucket = Static<typeof AdminExplorationSignBucket>

export const AdminExplorationSignMoodRow = Type.Object({
  sign: AdminExplorationSignKey,
  distinctUsers: Type.Integer({ minimum: 0 }),
  observations: Type.Integer({ minimum: 0 }),
  suppressed: Type.Boolean(),
  cells: Type.Union([Type.Array(AdminExplorationMoodBucket), Type.Null()]),
})
export type AdminExplorationSignMoodRow = Static<typeof AdminExplorationSignMoodRow>

export const AdminExplorationSignupCohort = Type.Object({
  signedUp: Type.Integer({ minimum: 0 }),
  onboarded: Type.Integer({ minimum: 0 }),
  firstCheckIn: Type.Integer({ minimum: 0 }),
  medianHoursToFirstCheckIn: Type.Union([Type.Number({ minimum: 0 }), Type.Null()]),
})
export type AdminExplorationSignupCohort = Static<typeof AdminExplorationSignupCohort>

export const AdminExplorationPeriod = Type.Object({
  observations: Type.Integer({ minimum: 0 }),
  distinctUsers: Type.Integer({ minimum: 0 }),
  classifiedMoodObservations: Type.Integer({ minimum: 0 }),
  signEligibleUsers: Type.Integer({ minimum: 0 }),
  firstTimeWriters: Type.Integer({ minimum: 0 }),
  returningWriters: Type.Integer({ minimum: 0 }),
  signupCohort: AdminExplorationSignupCohort,
  moods: Type.Array(AdminExplorationMoodBucket),
  signs: Type.Array(AdminExplorationSignBucket),
  moodBySign: Type.Array(AdminExplorationSignMoodRow),
})
export type AdminExplorationPeriod = Static<typeof AdminExplorationPeriod>

export const AdminExplorationDay = Type.Object({
  date: Type.String({ format: 'date' }),
  observations: Type.Integer({ minimum: 0 }),
  distinctUsers: Type.Integer({ minimum: 0 }),
  moods: Type.Array(AdminExplorationMoodBucket),
})
export type AdminExplorationDay = Static<typeof AdminExplorationDay>

export const AdminExploration = Type.Object({
  days: Type.Union([Type.Literal(7), Type.Literal(30), Type.Literal(90)]),
  language: Type.String(),
  basis: Type.Union([Type.Literal('people'), Type.Literal('checkins')]),
  asOf: Type.String({ format: 'date-time' }),
  window: Type.Object({
    start: Type.String({ format: 'date-time' }),
    end: Type.String({ format: 'date-time' }),
    previousStart: Type.String({ format: 'date-time' }),
  }),
  minimumSegmentUsers: Type.Integer(),
  current: AdminExplorationPeriod,
  previous: AdminExplorationPeriod,
  trend: Type.Array(AdminExplorationDay),
})
export type AdminExploration = Static<typeof AdminExploration>
