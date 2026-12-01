import {
  VoiceTranscriptionHeaders,
  VoiceTranscriptionQuery,
  VoiceTranscriptionResult,
} from '../schemas/voice.schema'

export const TranscribeVoiceDto = {
  tags: ['Voice'],
  description:
    'Write out a spoken entry. Raw audio/* body (m4a), at most five minutes; the audio is never stored. 403 VOICE_OFF or VOICE_AI_OFF, 413 too large, 422 VOICE_TOO_LONG, 429 VOICE_DAILY_CAP, 502 VOICE_PROVIDER_FAILED. A repeated Idempotency-Key returns the same text without a second call.',
  querystring: VoiceTranscriptionQuery,
  headers: VoiceTranscriptionHeaders,
  response: { 200: VoiceTranscriptionResult },
} as const
