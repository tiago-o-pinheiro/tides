import { adminEmails } from '../auth/config'

export const VOICE_TRANSCRIBE_MODES = ['off', 'admins', 'all'] as const
export type VoiceTranscribeMode = (typeof VOICE_TRANSCRIBE_MODES)[number]

const DEFAULT_TRANSCRIBE_MODEL = 'gpt-transcribe'
export const DEFAULT_DAILY_GLOBAL_SECONDS = 120_000
export const DEFAULT_MAX_CONCURRENT = 4

const isVoiceTranscribeMode = (value: string): value is VoiceTranscribeMode =>
  (VOICE_TRANSCRIBE_MODES as readonly string[]).includes(value)

export const voiceConfig = {
  mode: (): VoiceTranscribeMode => {
    const raw = process.env.VOICE_TRANSCRIBE?.trim().toLowerCase()
    return raw !== undefined && isVoiceTranscribeMode(raw) ? raw : 'off'
  },
  dailyGlobalSeconds: (): number => {
    const parsed = Number.parseInt(process.env.VOICE_DAILY_GLOBAL_SECONDS ?? '', 10)
    return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_DAILY_GLOBAL_SECONDS
  },
  maxConcurrent: (): number => {
    const parsed = Number.parseInt(process.env.VOICE_MAX_CONCURRENT ?? '', 10)
    return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_MAX_CONCURRENT
  },
  model: (): string => {
    const raw = process.env.AI_MODEL_TRANSCRIBE?.trim()
    return raw !== undefined && raw.length > 0 ? raw : DEFAULT_TRANSCRIBE_MODEL
  },
}

export const voiceTranscribeReaches = (
  mode: VoiceTranscribeMode,
  email: string | null | undefined,
): boolean => {
  if (mode === 'all') return true
  if (mode === 'off') return false
  return typeof email === 'string' && adminEmails().has(email.trim().toLowerCase())
}
