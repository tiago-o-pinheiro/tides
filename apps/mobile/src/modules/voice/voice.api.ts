import { VOICE_LIMITS, type VoiceLocale } from '@tides/models'
import { baseURL, performRefresh } from '../../core/services/auth/api-client'
import { readCapabilityHeaders } from '../../core/services/auth/capability-headers'
import { getAccessToken } from '../../core/services/auth/token-storage'
import { VOICE_UPLOAD_CONTENT_TYPE } from './lib/recording-options'
import { VoiceUploadError } from './voice-upload-error'
import { type VoiceError } from './voice.types'

const UPLOAD_TIMEOUT_MS = 70_000

export type VoiceUploadRequest = {
  uri: string
  durationMs: number
  locale: VoiceLocale
  idempotencyKey: string
}

const errorKindFor = (status: number, code: string | null): VoiceError => {
  if (code === 'VOICE_OFF') return 'flag-off'
  if (code === 'VOICE_AI_OFF') return 'ai-off'
  if (code === 'VOICE_DAILY_CAP') return 'daily-cap'
  if (code === 'VOICE_TOO_LONG' || code === 'VOICE_TOO_LARGE' || status === 413) return 'too-long'
  return 'provider'
}

const readErrorCode = async (response: Response): Promise<string | null> => {
  try {
    const body = (await response.json()) as { code?: unknown }
    return typeof body.code === 'string' ? body.code : null
  } catch {
    return null
  }
}

const post = async (
  request: VoiceUploadRequest,
  audio: Blob,
  token: string | null,
): Promise<Response> => {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), UPLOAD_TIMEOUT_MS)
  try {
    return await fetch(`${baseURL}/voice/transcriptions?locale=${request.locale}`, {
      method: 'POST',
      headers: {
        ...readCapabilityHeaders(),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        'Content-Type': VOICE_UPLOAD_CONTENT_TYPE,
        'X-Audio-Duration-Ms': String(Math.max(1, Math.round(request.durationMs))),
        'Idempotency-Key': request.idempotencyKey,
      },
      body: audio,
      signal: controller.signal,
    })
  } finally {
    clearTimeout(timer)
  }
}

export const uploadRecording = async (request: VoiceUploadRequest): Promise<string> => {
  let audio: Blob
  try {
    audio = await (await fetch(request.uri)).blob()
  } catch {
    throw new VoiceUploadError('provider')
  }
  if (audio.size > VOICE_LIMITS.maxBytes) throw new VoiceUploadError('too-long')

  let response: Response
  try {
    response = await post(request, audio, await getAccessToken())
    if (response.status === 401) {
      const refreshed = await performRefresh()
      if (refreshed) response = await post(request, audio, refreshed)
    }
  } catch {
    throw new VoiceUploadError('offline')
  }

  if (!response.ok) {
    throw new VoiceUploadError(errorKindFor(response.status, await readErrorCode(response)))
  }
  const body = (await response.json()) as { text?: unknown }
  if (typeof body.text !== 'string') throw new VoiceUploadError('provider')
  return body.text
}
