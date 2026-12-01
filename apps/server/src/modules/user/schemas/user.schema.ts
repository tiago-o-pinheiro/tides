import { Type, type Static } from '@sinclair/typebox'
import { Models } from '@tides/models'

// TODO(sub-phase E): UserPublic moves to `@tides/models`. Until then we
// re-export the auth module's local schema so this module can stay the
// single import surface for user shapes.
export { UserPublic } from '../../auth/schemas/auth.schema'
export type { UserPublic as UserPublicType } from '../../auth/schemas/auth.schema'

const SupportedTheme = Type.Union([Type.Literal('light'), Type.Literal('dark')])

export const UpdateMeInput = Type.Object({
  language: Type.Optional(Models.LegacyLanguageInput),
  theme: Type.Optional(SupportedTheme),
  locationLabel: Type.Optional(Type.Union([Type.String(), Type.Null()])),
  locationLat: Type.Optional(Type.Union([Type.Number(), Type.Null()])),
  locationLng: Type.Optional(Type.Union([Type.Number(), Type.Null()])),
  birthDate: Type.Optional(Type.Union([Type.String({ format: 'date' }), Type.Null()])),
  birthTime: Type.Optional(
    Type.Union([Type.String({ pattern: '^\\d{1,2}:[0-5]\\d$' }), Type.Null()]),
  ),
  birthPlace: Type.Optional(Type.Union([Type.String(), Type.Null()])),
  birthPlaceLat: Type.Optional(
    Type.Union([Type.Number({ minimum: -90, maximum: 90 }), Type.Null()]),
  ),
  birthPlaceLng: Type.Optional(
    Type.Union([Type.Number({ minimum: -180, maximum: 180 }), Type.Null()]),
  ),
  name: Type.Optional(Type.Union([Type.String({ maxLength: 80 }), Type.Null()])),
  onboardedAt: Type.Optional(Type.Boolean()),
  aiReflectionsEnabled: Type.Optional(Type.Boolean()),
  resurfacingEnabled: Type.Optional(Type.Boolean()),
  astrologyEnabled: Type.Optional(Type.Boolean()),
  dreamJournalEnabled: Type.Optional(Type.Boolean()),
  reflectionLens: Type.Optional(Models.ReflectionLens),
})
export type UpdateMeInput = Static<typeof UpdateMeInput>
