import { beforeEach, describe, expect, it, vi } from 'vitest'
import { VOICE_LIMITS } from '@tides/models'

const mocks = vi.hoisted(() => ({
  fetch: vi.fn(),
  performRefresh: vi.fn(),
  getAccessToken: vi.fn(),
}))

vi.mock('../../core/services/auth/api-client', () => ({
  baseURL: 'https://api.test/api',
  performRefresh: mocks.performRefresh,
}))
vi.mock('../../core/services/auth/capability-headers', () => ({ readCapabilityHeaders: () => ({}) }))
vi.mock('../../core/services/auth/token-storage', () => ({ getAccessToken: mocks.getAccessToken }))
vi.mock('./lib/recording-options', () => ({ VOICE_UPLOAD_CONTENT_TYPE: 'audio/mp4' }))

import { uploadRecording } from './voice.api'
import { VoiceUploadError } from './voice-upload-error'

const request = { uri: 'file:///cache/r.m4a', durationMs: 41_600, locale: 'pt-BR' as const, idempotencyKey: 'key-0001' }

const audioResponse = (size = 2048) => ({ blob: async () => ({ size }) as Blob })
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status })

const rejection = async (): Promise<VoiceUploadError> => {
  try {
    await uploadRecording(request)
  } catch (error) {
    return error as VoiceUploadError
  }
  throw new Error('expected a rejection')
}

describe('[uploadRecording]', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', mocks.fetch)
    mocks.fetch.mockReset()
    mocks.performRefresh.mockReset()
    mocks.getAccessToken.mockReset().mockResolvedValue('access-1')
    mocks.fetch
      .mockResolvedValueOnce(audioResponse())
      .mockResolvedValue(json(200, { text: 'oi, tudo bem' }))
  })

  it('Given a recording, should post the audio with the duration, locale, key and token, and return the text', async () => {
    await expect(uploadRecording(request)).resolves.toBe('oi, tudo bem')

    const [url, init] = mocks.fetch.mock.calls[1] as [string, RequestInit & { headers: Record<string, string> }]
    expect(url).toBe('https://api.test/api/voice/transcriptions?locale=pt-BR')
    expect(init.headers).toMatchObject({
      Authorization: 'Bearer access-1',
      'Content-Type': 'audio/mp4',
      'X-Audio-Duration-Ms': '41600',
      'Idempotency-Key': 'key-0001',
    })
  })

  it('Given a file over the byte limit, should refuse before any upload', async () => {
    mocks.fetch.mockReset().mockResolvedValueOnce(audioResponse(VOICE_LIMITS.maxBytes + 1))

    expect((await rejection()).kind).toBe('too-long')
    expect(mocks.fetch).toHaveBeenCalledTimes(1)
  })

  it.each([
    [403, 'VOICE_OFF', 'flag-off'],
    [403, 'VOICE_AI_OFF', 'ai-off'],
    [429, 'VOICE_DAILY_CAP', 'daily-cap'],
    [422, 'VOICE_TOO_LONG', 'too-long'],
    [413, 'FST_ERR_CTP_BODY_TOO_LARGE', 'too-long'],
    [502, 'VOICE_PROVIDER_FAILED', 'provider'],
    [429, 'RATE_LIMITED', 'provider'],
    [409, 'VOICE_BUSY', 'provider'],
  ])('Given %d %s from the server, should map to %s', async (status, code, kind) => {
    mocks.fetch.mockReset().mockResolvedValueOnce(audioResponse()).mockResolvedValue(json(status, { code }))

    expect((await rejection()).kind).toBe(kind)
  })

  it('Given the network failing, should map to offline', async () => {
    mocks.fetch.mockReset().mockResolvedValueOnce(audioResponse()).mockRejectedValue(new TypeError('Network request failed'))

    expect((await rejection()).kind).toBe('offline')
  })

  it('Given a 401, should refresh once and retry with the new token and the same key', async () => {
    mocks.performRefresh.mockResolvedValue('access-2')
    mocks.fetch
      .mockReset()
      .mockResolvedValueOnce(audioResponse())
      .mockResolvedValueOnce(json(401, { code: 'UNAUTHENTICATED' }))
      .mockResolvedValueOnce(json(200, { text: 'after refresh' }))

    await expect(uploadRecording(request)).resolves.toBe('after refresh')
    const retried = mocks.fetch.mock.calls[2] as [string, { headers: Record<string, string> }]
    expect(retried[1].headers).toMatchObject({ Authorization: 'Bearer access-2', 'Idempotency-Key': 'key-0001' })
  })

  it('Given a reply without text, should map to a provider failure', async () => {
    mocks.fetch.mockReset().mockResolvedValueOnce(audioResponse()).mockResolvedValue(json(200, {}))

    expect((await rejection()).kind).toBe('provider')
  })
})
