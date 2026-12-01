import { Type, type Static } from '@sinclair/typebox'
import { VOICE_LIMITS } from '@tides/models'

export const VoiceTranscriptionQuery = Type.Object({
  locale: Type.Union(VOICE_LIMITS.locales.map((locale) => Type.Literal(locale))),
})
export type VoiceTranscriptionQuery = Static<typeof VoiceTranscriptionQuery>

export const VoiceTranscriptionHeaders = Type.Object({
  'x-audio-duration-ms': Type.Integer({ minimum: 1 }),
  'idempotency-key': Type.Optional(Type.String({ minLength: 8, maxLength: 80 })),
})
export type VoiceTranscriptionHeaders = Static<typeof VoiceTranscriptionHeaders>

export const VoiceTranscriptionResult = Type.Object({ text: Type.String() })
export type VoiceTranscriptionResult = Static<typeof VoiceTranscriptionResult>
