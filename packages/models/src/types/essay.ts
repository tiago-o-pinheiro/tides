import { Type, type Static } from '@sinclair/typebox'

export const ESSAY_MOOD_WORDS = ['bright', 'at-ease', 'okay', 'restless', 'sad'] as const
export type EssayMoodWord = (typeof ESSAY_MOOD_WORDS)[number]

export const ESSAY_TAGS = [
  'general',
  'mood:bright',
  'mood:at-ease',
  'mood:okay',
  'mood:restless',
  'mood:sad',
  'light:shortening',
  'light:lengthening',
] as const
export type EssayTag = (typeof ESSAY_TAGS)[number]

export const isEssayTag = (value: unknown): value is EssayTag =>
  typeof value === 'string' && (ESSAY_TAGS as readonly string[]).includes(value)

export const ESSAY_LOCALES = ['en', 'es', 'pt-br'] as const
export type EssayLocale = (typeof ESSAY_LOCALES)[number]

export const ESSAY_ID_PATTERN = '^[a-z0-9]+(-[a-z0-9]+)*$'
export const ESSAY_ID_MAX_LENGTH = 64

const EssayId = Type.String({ pattern: ESSAY_ID_PATTERN, maxLength: ESSAY_ID_MAX_LENGTH })
const EssayTagSchema = Type.Union(ESSAY_TAGS.map((tag) => Type.Literal(tag)))
const EssayLocaleSchema = Type.Union(ESSAY_LOCALES.map((locale) => Type.Literal(locale)))

export const Essay = Type.Object({
  id: EssayId,
  tags: Type.Array(EssayTagSchema),
  title: Type.String(),
  body: Type.String(),
})
export type Essay = Static<typeof Essay>

export const GetEssaysQuery = Type.Object({ locale: EssayLocaleSchema })
export type GetEssaysQuery = Static<typeof GetEssaysQuery>

export const GetEssaysResponse = Type.Object({ essays: Type.Array(Essay) })
export type GetEssaysResponse = Static<typeof GetEssaysResponse>

export const UnpinEssayQuery = Type.Object({ withhold: Type.Optional(Type.Literal('week')) })
export type UnpinEssayQuery = Static<typeof UnpinEssayQuery>

export const EssayParams = Type.Object({ id: EssayId })
export type EssayParams = Static<typeof EssayParams>

const NullableTimestamp = Type.Union([Type.String({ format: 'date-time' }), Type.Null()])

export const EssayState = Type.Object({
  essayId: Type.String(),
  pinnedAt: NullableTimestamp,
  dismissedAt: NullableTimestamp,
  releasedAt: NullableTimestamp,
})
export type EssayState = Static<typeof EssayState>

export const GetEssayStatesResponse = Type.Object({ states: Type.Array(EssayState) })
export type GetEssayStatesResponse = Static<typeof GetEssayStatesResponse>
