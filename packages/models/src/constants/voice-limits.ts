export const VOICE_LIMITS = {
  maxSeconds: 300,
  toleranceSeconds: 2,
  clientStopSeconds: 298,
  dailySeconds: 900,
  bitrate: 64_000,
  maxBytes: 3_000_000,
  locales: ['en', 'es', 'pt-BR'],
} as const

export type VoiceLocale = (typeof VOICE_LIMITS.locales)[number]
