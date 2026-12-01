import { Type, type Static } from '@sinclair/typebox'
import { AwarenessConsentStanding } from './awareness'

export const Language = Type.Union([
  Type.Literal('en'),
  Type.Literal('es'),
  Type.Literal('pt-br'),
])
export type Language = Static<typeof Language>

// Compatibility boundary for clients released before Catalan was retired.
// Server use-cases normalize this legacy value to Spanish before persistence.
export const LegacyLanguageInput = Type.Union([Language, Type.Literal('ca')])
export type LegacyLanguageInput = Static<typeof LegacyLanguageInput>

export const Theme = Type.Union([Type.Literal('light'), Type.Literal('dark')])
export type Theme = Static<typeof Theme>

export const REFLECTION_LENSES = ['gestalt', 'psychoanalysis', 'cbt', 'neo-spiritual'] as const
export const ReflectionLens = Type.Union([
  Type.Literal('gestalt'),
  Type.Literal('psychoanalysis'),
  Type.Literal('cbt'),
  Type.Literal('neo-spiritual'),
])
export type ReflectionLens = Static<typeof ReflectionLens>

export const User = Type.Object({
  id: Type.String(),
  email: Type.String({ format: 'email' }),
  language: Type.String(),
  theme: Type.String(),
  createdAt: Type.String({ format: 'date-time' }),
  locationLabel: Type.Union([Type.String(), Type.Null()]),
  locationLat: Type.Union([Type.Number(), Type.Null()]),
  locationLng: Type.Union([Type.Number(), Type.Null()]),
  birthDate: Type.Union([Type.String({ format: 'date' }), Type.Null()]),
  birthTime: Type.Union([Type.String(), Type.Null()]),
  birthPlace: Type.Union([Type.String(), Type.Null()]),
  birthPlaceLat: Type.Union([Type.Number(), Type.Null()]),
  birthPlaceLng: Type.Union([Type.Number(), Type.Null()]),
  name: Type.Union([Type.String(), Type.Null()]),
  onboardedAt: Type.Union([Type.String({ format: 'date-time' }), Type.Null()]),
  aiReflectionsEnabled: Type.Boolean(),
  resurfacingEnabled: Type.Boolean(),
  astrologyEnabled: Type.Boolean(),
  dreamJournalEnabled: Type.Optional(Type.Boolean()),
  awarenessConsent: Type.Optional(AwarenessConsentStanding),
  awarenessOfferable: Type.Optional(Type.Boolean()),
  awarenessIntroShown: Type.Optional(Type.Boolean()),
  termsAcceptedVersion: Type.Optional(Type.Union([Type.String(), Type.Null()])),
  termsDeclinedAt: Type.Optional(Type.Union([Type.String({ format: 'date-time' }), Type.Null()])),
  isPremium: Type.Boolean(),
  trialEndsAt: Type.Union([Type.String({ format: 'date-time' }), Type.Null()]),
  paywallEnabled: Type.Boolean(),
  questionsEnabled: Type.Boolean(),
  voiceTranscribeEnabled: Type.Optional(Type.Boolean()),
  entryCount: Type.Integer({ minimum: 0 }),
  natalChart: Type.Union([
    Type.Object({}, { additionalProperties: true }),
    Type.Null(),
  ]),
  // Type.String(), not the ReflectionLens union — mirrors language/theme.
  // Never-narrow rule: a closed-enum response field can't gain a fifth lens
  // without re-typing what shipped clients already read. The strict union is
  // input-side only (see UpdateMeInput).
  reflectionLens: Type.String(),
})
export type User = Static<typeof User>

export const RecordTermsInput = Type.Object(
  {
    decision: Type.Union([Type.Literal('accepted'), Type.Literal('declined')]),
    version: Type.String({ minLength: 1, maxLength: 64 }),
  },
  { additionalProperties: false },
)
export type RecordTermsInput = Static<typeof RecordTermsInput>
