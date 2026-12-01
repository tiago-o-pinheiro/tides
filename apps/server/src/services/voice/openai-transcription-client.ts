import { aiSettings } from '../ai/config'
import { PROVIDER_TIMEOUT_MS } from './lease'
import { voiceConfig } from './voice-config'

const OPENAI_TRANSCRIPTIONS_URL = 'https://api.openai.com/v1/audio/transcriptions'

export type TranscriptionRequest = {
  audio: Buffer
  contentType: string
  language: string
}

export type TranscriptionOutcome =
  | { kind: 'transcribed'; text: string; model: string; reportedSeconds: number | null }
  | { kind: 'rejected' }
  | { kind: 'ambiguous' }

const AUDIO_TOKENS_PER_SECOND = 10

type TranscriptionUsage = {
  type?: unknown
  seconds?: unknown
  input_token_details?: { audio_tokens?: unknown }
}

type TranscriptionResponse = { text?: unknown; duration?: unknown; usage?: TranscriptionUsage }

const positive = (value: unknown): number | null =>
  typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : null

export const reportedSecondsOf = (data: TranscriptionResponse): number | null => {
  const usage = data.usage
  if (usage !== undefined && usage !== null) {
    if (usage.type === 'duration') return positive(usage.seconds)
    const audioTokens = positive(usage.input_token_details?.audio_tokens)
    if (audioTokens !== null) return audioTokens / AUDIO_TOKENS_PER_SECOND
    const seconds = positive(usage.seconds)
    if (seconds !== null) return seconds
  }
  return positive(data.duration)
}

const UNREACHED_CODES: readonly string[] = [
  'ConnectionRefused',
  'ECONNREFUSED',
  'ENOTFOUND',
  'EAI_AGAIN',
  'UND_ERR_CONNECT_TIMEOUT',
  'DEPTH_ZERO_SELF_SIGNED_CERT',
  'SELF_SIGNED_CERT_IN_CHAIN',
  'UNABLE_TO_VERIFY_LEAF_SIGNATURE',
  'UNABLE_TO_GET_ISSUER_CERT',
  'UNABLE_TO_GET_ISSUER_CERT_LOCALLY',
  'CERT_HAS_EXPIRED',
  'CERT_NOT_YET_VALID',
  'CERT_REVOKED',
  'CERT_UNTRUSTED',
  'CERT_REJECTED',
  'CERT_SIGNATURE_FAILURE',
  'ERR_TLS_CERT_ALTNAME_INVALID',
  'HOSTNAME_MISMATCH',
]

const codeOf = (value: unknown): string | null => {
  if (typeof value !== 'object' || value === null) return null
  const { code } = value as { code?: unknown }
  return typeof code === 'string' ? code : null
}

export const nothingReachedTheProvider = (error: unknown): boolean => {
  const cause = typeof error === 'object' && error !== null ? (error as { cause?: unknown }).cause : null
  return [codeOf(error), codeOf(cause)].some(
    (code) => code !== null && UNREACHED_CODES.includes(code),
  )
}

const fileNameFor = (contentType: string): string =>
  contentType.includes('mpeg') || contentType.includes('mp3') ? 'speech.mp3' : 'speech.m4a'

export const transcribeWithOpenAi = async (
  request: TranscriptionRequest,
): Promise<TranscriptionOutcome> => {
  const apiKey = aiSettings().moderationApiKey
  if (!apiKey) return { kind: 'rejected' }

  const model = voiceConfig.model()
  const form = new FormData()
  form.append(
    'file',
    new Blob([new Uint8Array(request.audio)], { type: request.contentType }),
    fileNameFor(request.contentType),
  )
  form.append('model', model)
  form.append('language', request.language)
  form.append('response_format', 'json')

  let response: Response
  try {
    response = await fetch(OPENAI_TRANSCRIPTIONS_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}` },
      body: form,
      signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS),
    })
  } catch (error) {
    return nothingReachedTheProvider(error) ? { kind: 'rejected' } : { kind: 'ambiguous' }
  }
  if (!response.ok) return { kind: 'rejected' }
  try {
    const data = (await response.json()) as TranscriptionResponse
    return typeof data.text === 'string'
      ? { kind: 'transcribed', text: data.text.trim(), model, reportedSeconds: reportedSecondsOf(data) }
      : { kind: 'ambiguous' }
  } catch {
    return { kind: 'ambiguous' }
  }
}
