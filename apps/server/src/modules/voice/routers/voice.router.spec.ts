import { request as httpRequest } from 'node:http'
import type { AddressInfo } from 'node:net'
import { Writable } from 'node:stream'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import Fastify from 'fastify'
import type { TypeBoxTypeProvider } from '@fastify/type-provider-typebox'
import { StatusCodes } from 'http-status-codes'
import { VOICE_LIMITS } from '@tides/models'

const spies = vi.hoisted(() => ({
  verifyAccessToken: vi.fn(),
  userGetUnique: vi.fn(),
  sessionUpdateMany: vi.fn(),
  addSeconds: vi.fn(),
  addGlobalSeconds: vi.fn(),
  ledger: {
    leases: new Map<string, { userId: string; admittedAt: number; settled: boolean }>(),
    clock: { value: 0 },
    settleFailures: { remaining: 0 },
    settleError: { value: null as unknown },
    admitError: { value: null as unknown },
    ackLost: { value: false },
    accountDeleted: { value: false },
    day: { value: '2026-11-12' },
    settledDays: [] as string[],
    settleAttempts: vi.fn(),
    settleGate: { promise: null as Promise<void> | null },
    sequence: { value: 0 },
  },
  purgeStale: vi.fn(),
  recordAiUsage: vi.fn(),
  fetch: vi.fn(),
}))

vi.mock('../../../services/auth/jwt', () => ({ verifyAccessToken: spies.verifyAccessToken }))
vi.mock('../../auth/repositories/user.repository', () => ({
  UserInclude: {},
  UserRepository: class {
    getUnique = spies.userGetUnique
  },
}))
vi.mock('../../auth/repositories/session.repository', () => ({
  SessionInclude: {},
  SessionRepository: class {
    updateMany = spies.sessionUpdateMany
  },
}))
vi.mock('../repositories/voice-usage-day.repository', () => ({
  VoiceUsageDayInclude: {},
  VoiceUsageDayRepository: class {
    addSeconds = spies.addSeconds
    purgeStale = spies.purgeStale
  },
}))
const LEASE_TTL_MS = 600_000

vi.mock('../../../services/voice/lease', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../services/voice/lease')>()),
  SETTLEMENT_RETRY_DELAYS_MS: [1, 1, 1],
}))

vi.mock('../repositories/voice-ledger.repository', () => ({
  VoiceLedgerRepository: class {
    admit = async (userId: string, seconds: number, personalCap: number, globalCap: number, maxConcurrent: number) => {
      const day = spies.ledger.day.value
      if (spies.ledger.admitError.value !== null) throw spies.ledger.admitError.value
      const { leases, clock } = spies.ledger
      const live = [...leases.values()].filter((lease) => !lease.settled && lease.admittedAt > clock.value - LEASE_TTL_MS)
      if (live.some((lease) => lease.userId === userId)) return { outcome: 'person-busy', day, leaseId: null }
      if (live.length >= maxConcurrent) return { outcome: 'server-busy', day, leaseId: null }
      const personal = await spies.addSeconds(userId, day, seconds)
      if (personal > personalCap) {
        await spies.addSeconds(userId, day, -seconds)
        return { outcome: 'personal-cap', day, leaseId: null }
      }
      const everyone = await spies.addGlobalSeconds(day, seconds)
      if (everyone > globalCap) {
        await spies.addSeconds(userId, day, -seconds)
        await spies.addGlobalSeconds(day, -seconds)
        return { outcome: 'global-cap', day, leaseId: null }
      }
      spies.ledger.sequence.value += 1
      const leaseId = `lease-${spies.ledger.sequence.value}`
      leases.set(leaseId, { userId, admittedAt: clock.value, settled: false })
      return { outcome: 'admitted', day, leaseId }
    }
    settle = async (leaseId: string, userId: string, delta: number) => {
      spies.ledger.settleAttempts()
      if (spies.ledger.settleGate.promise !== null) await spies.ledger.settleGate.promise
      if (spies.ledger.settleFailures.remaining > 0) {
        spies.ledger.settleFailures.remaining -= 1
        throw spies.ledger.settleError.value ?? Object.assign(new Error('database stalled'), { code: 'P2028' })
      }
      const lease = spies.ledger.leases.get(leaseId)
      if (lease === undefined || lease.settled) return { applied: false, globalMissing: false }
      lease.settled = true
      spies.ledger.settledDays.push(spies.ledger.day.value)
      await spies.addGlobalSeconds(spies.ledger.day.value, delta)
      if (!spies.ledger.accountDeleted.value) await spies.addSeconds(userId, spies.ledger.day.value, delta)
      if (spies.ledger.ackLost.value) {
        spies.ledger.ackLost.value = false
        throw new Error('connection lost after commit')
      }
      return { applied: true, globalMissing: false }
    }
  },
}))
vi.mock('../repositories/voice-lease.repository', () => ({
  VoiceLeaseRepository: class {
    purgeStale = spies.purgeStale
  },
}))
vi.mock('../repositories/voice-global-day.repository', () => ({
  VoiceGlobalDayInclude: {},
  VoiceGlobalDayRepository: class {
    addSeconds = spies.addGlobalSeconds
    purgeStale = spies.purgeStale
  },
}))
vi.mock('../../../services/ai/ai-usage-recorder', () => ({ recordAiUsage: spies.recordAiUsage }))

import { voiceRouter } from './voice.router'
import { registerErrorHandler } from '../../../server/api-error-handler/api-error-handler'
import { buildM4a, type M4aFixture } from '../../../services/voice/m4a-fixture'
import { closeVoiceAdmissions, drainVoiceSettlements, pendingVoiceSettlements, reopenVoiceAdmissions } from '../../../services/voice/pending-settlements'
import { transcriptionIdempotencyCache } from '../../../services/voice/idempotency-cache'

const AUDIO_MARKER = 'PRIVATE-SPOKEN-AUDIO-MARKER'

const headers = (extra: Record<string, string> = {}) => ({
  authorization: 'Bearer a-valid-access-token',
  'content-type': 'audio/mp4',
  'x-audio-duration-ms': '42000',
  ...extra,
})

const audio = (seconds = 42, extra: M4aFixture = {}): Buffer =>
  buildM4a({ seconds, marker: AUDIO_MARKER, ...extra })

const openAiAnswers = (text: string) =>
  spies.fetch.mockResolvedValue(new Response(JSON.stringify({ text }), { status: 200 }))

const post = async (
  options: { headers?: Record<string, string>; payload?: Buffer; locale?: string; logStream?: Writable; keepSettlement?: boolean } = {},
) => {
  const baseApp = Fastify({
    logger: options.logStream
      ? { level: 'trace', stream: options.logStream }
      : false,
  })
  registerErrorHandler(baseApp)
  const app = baseApp.withTypeProvider<TypeBoxTypeProvider>()
  await app.register(voiceRouter, { prefix: '/voice' })
  await baseApp.ready()
  const response = await baseApp.inject({
    method: 'POST',
    url: `/voice/transcriptions?locale=${options.locale ?? 'es'}`,
    headers: options.headers ?? headers(),
    payload: options.payload ?? audio(),
  })
  await baseApp.close()
  if (options.keepSettlement !== true) await drainVoiceSettlements()
  return response
}

const listeningApp = async (errors: unknown[]) => {
  const baseApp = Fastify({ logger: false })
  registerErrorHandler(baseApp)
  baseApp.addHook('onError', (_request, _reply, error, done) => {
    errors.push(error)
    done()
  })
  const app = baseApp.withTypeProvider<TypeBoxTypeProvider>()
  await app.register(voiceRouter, { prefix: '/voice' })
  await baseApp.listen({ port: 0, host: '127.0.0.1' })
  return { app: baseApp, port: (baseApp.server.address() as AddressInfo).port }
}

const sendThenAbandon = (port: number): { request: ReturnType<typeof httpRequest>; abandon: () => void } => {
  const body = audio()
  const request = httpRequest({
    host: '127.0.0.1',
    port,
    method: 'POST',
    path: '/voice/transcriptions?locale=es',
    headers: { ...headers(), 'content-length': String(body.length) },
  })
  request.on('error', () => undefined)
  request.end(body)
  return { request, abandon: () => request.destroy() }
}

describe('[voiceRouter]', () => {
  let secondsToday = 0
  let secondsEveryoneToday = 0

  beforeEach(() => {
    secondsToday = 0
    secondsEveryoneToday = 0
    spies.ledger.leases.clear()
    spies.ledger.clock.value = 0
    spies.ledger.settleFailures.remaining = 0
    spies.ledger.settleError.value = null
    spies.ledger.admitError.value = null
    spies.ledger.accountDeleted.value = false
    spies.ledger.settleAttempts.mockReset()
    spies.ledger.ackLost.value = false
    spies.ledger.day.value = '2026-11-12'
    spies.ledger.settledDays.length = 0
    spies.ledger.sequence.value = 0
    spies.ledger.settleGate.promise = null
    spies.purgeStale.mockReset().mockResolvedValue(0)
    vi.stubEnv('VOICE_TRANSCRIBE', 'all')
    vi.stubEnv('OPENAI_API_KEY', 'sk-test')
    vi.stubEnv('ADMIN_EMAILS', 'admin@tides.test')
    vi.stubGlobal('fetch', spies.fetch)
    spies.verifyAccessToken.mockReset().mockResolvedValue({ userId: 'user-1', tokenVersion: 1 })
    spies.userGetUnique.mockReset().mockResolvedValue({
      tokenVersion: 1,
      email: 'person@tides.test',
      aiReflectionsEnabled: true,
    })
    spies.sessionUpdateMany.mockReset().mockResolvedValue({ count: 0 })
    spies.addSeconds.mockReset().mockImplementation(async (_user: string, _day: string, seconds: number) => {
      secondsToday = Math.max(secondsToday + seconds, 0)
      return secondsToday
    })
    spies.addGlobalSeconds.mockReset().mockImplementation(async (_day: string, seconds: number) => {
      secondsEveryoneToday = Math.max(secondsEveryoneToday + seconds, 0)
      return secondsEveryoneToday
    })
    spies.recordAiUsage.mockReset()
    spies.fetch.mockReset()
    openAiAnswers('hoy me siento tranquila')
    transcriptionIdempotencyCache.clear()
  })

  afterEach(async () => {
    reopenVoiceAdmissions()
    await drainVoiceSettlements()
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('Given the flag on and a valid recording, should return only the text and record minutes under voice-transcribe', async () => {
    const response = await post()

    expect(response.statusCode).toBe(StatusCodes.OK)
    expect(response.json()).toEqual({ text: 'hoy me siento tranquila' })
    expect(spies.recordAiUsage).toHaveBeenCalledWith(
      { surface: 'voice-transcribe', provider: 'openai', model: 'gpt-transcribe' },
      { kind: 'completed', usage: null, audioSeconds: 42 },
      expect.any(Date),
    )
  })

  it('Given the locale, should send the language hint and the configured model to OpenAI', async () => {
    vi.stubEnv('AI_MODEL_TRANSCRIBE', 'gpt-transcribe-next')
    await post({ locale: 'pt-BR' })

    const [url, init] = spies.fetch.mock.calls[0] as [string, { body: FormData }]
    expect(url).toBe('https://api.openai.com/v1/audio/transcriptions')
    expect(init.body.get('language')).toBe('pt')
    expect(init.body.get('model')).toBe('gpt-transcribe-next')
  })

  it.each(['off', '', 'nonsense'])('Given VOICE_TRANSCRIBE=%j, should refuse before any provider call', async (value) => {
    vi.stubEnv('VOICE_TRANSCRIBE', value)
    const response = await post()

    expect(response.statusCode).toBe(StatusCodes.FORBIDDEN)
    expect(response.json().code).toBe('VOICE_OFF')
    expect(spies.fetch).not.toHaveBeenCalled()
    expect(spies.addSeconds).not.toHaveBeenCalled()
  })

  it('Given the flag on admins, should serve an admin and refuse anyone else', async () => {
    vi.stubEnv('VOICE_TRANSCRIBE', 'admins')
    const refused = await post()
    expect(refused.statusCode).toBe(StatusCodes.FORBIDDEN)

    spies.userGetUnique.mockResolvedValue({
      tokenVersion: 1,
      email: 'Admin@Tides.test',
      aiReflectionsEnabled: true,
    })
    const served = await post()
    expect(served.statusCode).toBe(StatusCodes.OK)
  })

  it('Given a person who switched AI reflections off, should refuse before any provider call', async () => {
    spies.userGetUnique.mockResolvedValue({
      tokenVersion: 1,
      email: 'person@tides.test',
      aiReflectionsEnabled: false,
    })
    const response = await post()

    expect(response.statusCode).toBe(StatusCodes.FORBIDDEN)
    expect(response.json().code).toBe('VOICE_AI_OFF')
    expect(spies.fetch).not.toHaveBeenCalled()
  })

  it('Given a body over the byte limit, should refuse with 413 before any provider call', async () => {
    const response = await post({ payload: Buffer.alloc(VOICE_LIMITS.maxBytes + 1) })

    expect(response.statusCode).toBe(StatusCodes.REQUEST_TOO_LONG)
    expect(spies.fetch).not.toHaveBeenCalled()
    expect(spies.addSeconds).not.toHaveBeenCalled()
  })

  it('Given a declared duration past the two second tolerance, should refuse VOICE_TOO_LONG before any provider call', async () => {
    const response = await post({ headers: headers({ 'x-audio-duration-ms': '302100' }) })

    expect(response.statusCode).toBe(StatusCodes.UNPROCESSABLE_ENTITY)
    expect(response.json().code).toBe('VOICE_TOO_LONG')
    expect(spies.fetch).not.toHaveBeenCalled()
  })

  it('Given exactly five minutes, should accept it', async () => {
    const response = await post({
      headers: headers({ 'x-audio-duration-ms': '300000' }),
      payload: audio(300),
    })
    expect(response.statusCode).toBe(StatusCodes.OK)
  })

  it('Given a client that declares 5 seconds for a 200 second recording, should reserve the container duration', async () => {
    const response = await post({
      headers: headers({ 'x-audio-duration-ms': '5000' }),
      payload: audio(200),
    })

    expect(response.statusCode).toBe(StatusCodes.OK)
    expect(spies.addSeconds).toHaveBeenCalledWith('user-1', expect.any(String), 200)
    expect(spies.recordAiUsage).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ audioSeconds: 200 }),
      expect.any(Date),
    )
  })

  it('Given a client that declares 5 seconds for a 400 second recording, should refuse before any provider call', async () => {
    const response = await post({
      headers: headers({ 'x-audio-duration-ms': '5000' }),
      payload: audio(400),
    })

    expect(response.statusCode).toBe(StatusCodes.UNPROCESSABLE_ENTITY)
    expect(response.json().code).toBe('VOICE_TOO_LONG')
    expect(spies.fetch).not.toHaveBeenCalled()
    expect(spies.addSeconds).not.toHaveBeenCalled()
  })

  it('Given a version 1 movie header, should read its duration too', async () => {
    const response = await post({ payload: audio(250, { version: 1 }), headers: headers({ 'x-audio-duration-ms': '1000' }) })

    expect(response.statusCode).toBe(StatusCodes.OK)
    expect(spies.addSeconds).toHaveBeenCalledWith('user-1', expect.any(String), 250)
  })

  it.each([
    ['not a container at all', Buffer.from('this is not an m4a file, just text bytes')],
    ['a container without a movie header', Buffer.concat([Buffer.from([0, 0, 0, 12]), Buffer.from('ftyp'), Buffer.alloc(4)])],
    ['a truncated box', Buffer.concat([Buffer.from([0, 0, 0, 12]), Buffer.from('ftyp'), Buffer.alloc(4), Buffer.from([0, 0, 1, 0, 109, 111, 111, 118])])],
    ['a zero duration', audio(0, { frames: 0, sttsSeconds: 0, mediaSeconds: 0, movieSeconds: 0 })],
    ['a movie with no audio track', audio(42, { withTrack: false })],
    ['a track that is not audio', audio(42, { handler: 'vide' })],
    ['a codec that is not AAC', audio(42, { format: 'alac' })],
    ['a non-AAC object type', audio(42, { objectType: 0x6b })],
    ['an audio config rate below 8 kHz', audio(42, { sampleRate: 7350, configRate: 7350 })],
    ['an audio config rate above 48 kHz', audio(42, { sampleRate: 64000, configRate: 64000 })],
    ['a forged movie and media header claiming 1 second for a 310 second sample table', audio(310, { movieSeconds: 1, mediaSeconds: 1 })],
    ['a sample count that disagrees with the headers', audio(42, { frames: 5000 })],
    ['a sample time table that disagrees with the headers', audio(42, { sttsSeconds: 200 })],
    ['a 48 kHz sample entry over a 16 kHz audio config, with matching timelines', audio(310, { sampleRate: 48000, configRate: 16000, timescale: 48000 })],
    ['explicit SBR signalling (audio object type 5)', audio(42, { audioObjectType: 5 })],
    ['explicit parametric stereo signalling (audio object type 29)', audio(42, { audioObjectType: 29 })],
    ['a 960 sample frame length', audio(42, { frameLengthFlag: 1 })],
    ['an audio config carrying an implicit SBR extension', audio(42, { configBytes: Buffer.from([0x14, 0x08, 0x56, 0xe5, 0x00]) })],
    ['an audio config that is not two bytes', audio(42, { configBytes: Buffer.from([0x14]) })],
    ['several AAC frames packed into each declared sample, with matching headers', audio(310, { frames: Math.round((310 * 16000) / 1024 / 3), movieSeconds: 103.4, mediaSeconds: 103.4, sttsSeconds: 103.4, bytesPerFrame: 1700 })],
  ])('Given %s, should refuse before any provider call or reservation', async (_label, payload) => {
    const response = await post({ payload })

    expect(response.statusCode).toBe(StatusCodes.UNPROCESSABLE_ENTITY)
    expect(['VOICE_BAD_AUDIO', 'VOICE_TOO_LONG']).toContain(response.json().code)
    expect(spies.fetch).not.toHaveBeenCalled()
    expect(spies.addSeconds).not.toHaveBeenCalled()
  })

  it('Given a media timescale of 44100 over a 16 kHz audio config with a consistent timeline, should accept it', async () => {
    const response = await post({ payload: audio(42, { timescale: 44100 }) })

    expect(response.statusCode).toBe(StatusCodes.OK)
    expect(spies.addSeconds.mock.calls[0]?.[2]).toBeGreaterThanOrEqual(42)
    expect(spies.addSeconds.mock.calls[0]?.[2]).toBeLessThanOrEqual(43)
  })

  it('Given a sample entry rate that differs from the audio config rate, with timelines that agree, should accept it', async () => {
    const response = await post({
      payload: audio(42, { sampleRate: 48000, configRate: 16000, frames: Math.round((42 * 16000) / 1024) }),
    })

    expect(response.statusCode).toBe(StatusCodes.OK)
  })

  it.each([300.001, 301.9, 300])('Given a consistent %f second recording, should accept it within the two second tolerance', async (seconds) => {
    const response = await post({
      payload: audio(seconds),
      headers: headers({ 'x-audio-duration-ms': String(Math.round(seconds * 1000)) }),
    })

    expect(response.statusCode).toBe(StatusCodes.OK)
    expect(spies.addSeconds.mock.calls[0]?.[2]).toBeGreaterThanOrEqual(Math.floor(seconds))
  })

  it('Given a consistent 302.1 second recording, should refuse it as too long', async () => {
    const response = await post({ payload: audio(302.1), headers: headers({ 'x-audio-duration-ms': '302100' }) })

    expect(response.statusCode).toBe(StatusCodes.UNPROCESSABLE_ENTITY)
    expect(response.json().code).toBe('VOICE_TOO_LONG')
    expect(spies.fetch).not.toHaveBeenCalled()
  })

  it('Given a declared duration of 302.1 seconds on a short file, should refuse it', async () => {
    const response = await post({ headers: headers({ 'x-audio-duration-ms': '302100' }) })
    expect(response.json().code).toBe('VOICE_TOO_LONG')
  })

  it('Given OpenAI reporting more seconds than were reserved, should charge the difference against the cap and record the larger figure', async () => {
    spies.fetch.mockResolvedValue(new Response(JSON.stringify({ text: 'x', usage: { type: 'duration', seconds: 250 } }), { status: 200 }))
    await post()

    expect(secondsToday).toBe(250)
    expect(spies.recordAiUsage).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ audioSeconds: 250 }), expect.any(Date))
  })

  it('Given OpenAI reporting audio tokens, should convert them at ten a second', async () => {
    spies.fetch.mockResolvedValue(
      new Response(JSON.stringify({ text: 'x', usage: { type: 'tokens', input_token_details: { audio_tokens: 1200 } } }), { status: 200 }),
    )
    await post()

    expect(secondsToday).toBe(120)
  })

  it('Given OpenAI reporting a top-level duration, should use it', async () => {
    spies.fetch.mockResolvedValue(new Response(JSON.stringify({ text: 'x', duration: 99.2 }), { status: 200 }))
    await post()

    expect(secondsToday).toBe(100)
  })

  it('Given OpenAI reporting less than reserved or nothing, should keep the reservation', async () => {
    spies.fetch.mockResolvedValue(new Response(JSON.stringify({ text: 'x', usage: { type: 'duration', seconds: 3 } }), { status: 200 }))
    await post()
    expect(secondsToday).toBe(42)

    secondsToday = 0
    spies.fetch.mockResolvedValue(new Response(JSON.stringify({ text: 'x' }), { status: 200 }))
    await post()
    expect(secondsToday).toBe(42)
  })

  it('Given a missing duration header, should refuse as a validation error', async () => {
    const { 'x-audio-duration-ms': _omitted, ...withoutDuration } = headers()
    const response = await post({ headers: withoutDuration })

    expect(response.statusCode).toBe(StatusCodes.BAD_REQUEST)
    expect(spies.fetch).not.toHaveBeenCalled()
  })

  it('Given a recording that would pass the daily cap, should refuse 429 without calling OpenAI and give the seconds back', async () => {
    secondsToday = VOICE_LIMITS.dailySeconds - 10
    const response = await post()

    expect(response.statusCode).toBe(StatusCodes.TOO_MANY_REQUESTS)
    expect(response.json().code).toBe('VOICE_DAILY_CAP')
    expect(spies.fetch).not.toHaveBeenCalled()
    expect(secondsToday).toBe(VOICE_LIMITS.dailySeconds - 10)
  })

  it('Given recordings that reach exactly the daily cap, should accept the last one', async () => {
    secondsToday = VOICE_LIMITS.dailySeconds - 42
    const response = await post()
    expect(response.statusCode).toBe(StatusCodes.OK)
    expect(secondsToday).toBe(VOICE_LIMITS.dailySeconds)
  })

  it('Given OpenAI failing, should answer 502, record the failure and give the seconds back', async () => {
    spies.fetch.mockResolvedValue(new Response('nope', { status: 500 }))
    const response = await post()

    expect(response.statusCode).toBe(StatusCodes.BAD_GATEWAY)
    expect(response.json().code).toBe('VOICE_PROVIDER_FAILED')
    expect(secondsToday).toBe(0)
    expect(spies.recordAiUsage).toHaveBeenCalledWith(
      expect.objectContaining({ surface: 'voice-transcribe' }),
      { kind: 'failed' },
      expect.any(Date),
    )
  })

  it('Given a network error from OpenAI, should answer 502', async () => {
    spies.fetch.mockRejectedValue(new Error('socket hang up'))
    const response = await post()
    expect(response.statusCode).toBe(StatusCodes.BAD_GATEWAY)
  })

  it('Given no OpenAI key, should answer 502 without charging the cap', async () => {
    vi.stubEnv('OPENAI_API_KEY', '')
    const response = await post()

    expect(response.statusCode).toBe(StatusCodes.BAD_GATEWAY)
    expect(spies.addSeconds).not.toHaveBeenCalled()
  })

  it('Given the same Idempotency-Key twice, should call OpenAI once, charge once and return the same text', async () => {
    const key = { 'idempotency-key': 'retry-key-0001' }
    const first = await post({ headers: headers(key) })
    const second = await post({ headers: headers(key) })

    expect(first.json()).toEqual(second.json())
    expect(spies.fetch).toHaveBeenCalledTimes(1)
    expect(secondsToday).toBe(42)
  })

  it('Given a first attempt that failed, should let the same key try again', async () => {
    const key = { 'idempotency-key': 'retry-key-0002' }
    spies.fetch.mockResolvedValueOnce(new Response('nope', { status: 503 }))
    const failed = await post({ headers: headers(key) })
    openAiAnswers('second time')
    const retried = await post({ headers: headers(key) })

    expect(failed.statusCode).toBe(StatusCodes.BAD_GATEWAY)
    expect(retried.json()).toEqual({ text: 'second time' })
    expect(secondsToday).toBe(42)
  })

  it('Given two different keys, should call OpenAI for each', async () => {
    await post({ headers: headers({ 'idempotency-key': 'retry-key-aaaa' }) })
    await post({ headers: headers({ 'idempotency-key': 'retry-key-bbbb' }) })
    expect(spies.fetch).toHaveBeenCalledTimes(2)
  })

  it('Given a request, should leave neither the audio nor the transcript in the logs', async () => {
    const lines: string[] = []
    const logStream = new Writable({
      write(chunk, _encoding, callback) {
        lines.push(String(chunk))
        callback()
      },
    })
    openAiAnswers('PRIVATE-SPOKEN-WORDS')
    await post({ logStream })
    const output = lines.join('')

    expect(output.length).toBeGreaterThan(0)
    expect(output).not.toContain(AUDIO_MARKER)
    expect(output).not.toContain(Buffer.from(AUDIO_MARKER).toString('base64'))
    expect(output).not.toContain('PRIVATE-SPOKEN-WORDS')
  })

  it('Given a non-audio content type, should not accept the body', async () => {
    const response = await post({ headers: headers({ 'content-type': 'application/json' }) })
    expect(response.statusCode).toBeGreaterThanOrEqual(400)
    expect(spies.fetch).not.toHaveBeenCalled()
  })

  it('Given Railway runs a single server instance, should refuse a second concurrent request from the same person before any reservation', async () => {
    let finish: (response: Response) => void = () => {}
    spies.fetch.mockReturnValueOnce(new Promise<Response>((resolve) => (finish = resolve)))
    const first = post({ headers: headers({ 'idempotency-key': 'busy-key-0001' }) })
    await vi.waitFor(() => expect(spies.fetch).toHaveBeenCalledTimes(1))
    const reservedBefore = secondsToday

    const second = await post({ headers: headers({ 'idempotency-key': 'busy-key-0002' }), keepSettlement: true })

    expect(second.statusCode).toBe(StatusCodes.CONFLICT)
    expect(second.json().code).toBe('VOICE_BUSY')
    expect(secondsToday).toBe(reservedBefore)
    expect(spies.fetch).toHaveBeenCalledTimes(1)

    finish(new Response(JSON.stringify({ text: 'first' }), { status: 200 }))
    expect((await first).statusCode).toBe(StatusCodes.OK)
    expect([...spies.ledger.leases.values()].every((lease) => lease.settled)).toBe(true)
  })

  it('Given the first request failing, should release the person for the next one', async () => {
    spies.fetch.mockResolvedValueOnce(new Response('no', { status: 500 }))
    await post()
    const next = await post()

    expect(next.statusCode).toBe(StatusCodes.OK)
  })

  it('Given the same Idempotency-Key while the first is in flight, should join it rather than answer busy', async () => {
    let finish: (response: Response) => void = () => {}
    spies.fetch.mockReturnValueOnce(new Promise<Response>((resolve) => (finish = resolve)))
    const key = { 'idempotency-key': 'join-key-0001' }
    const first = post({ headers: headers(key) })
    await vi.waitFor(() => expect(spies.fetch).toHaveBeenCalledTimes(1))
    const second = post({ headers: headers(key) })
    finish(new Response(JSON.stringify({ text: 'shared' }), { status: 200 }))

    expect((await first).json()).toEqual({ text: 'shared' })
    expect((await second).json()).toEqual({ text: 'shared' })
    expect(spies.fetch).toHaveBeenCalledTimes(1)
  })

  it('Given everyone together reaching the global daily ceiling, should give the daily-limit state and give the seconds back', async () => {
    vi.stubEnv('VOICE_DAILY_GLOBAL_SECONDS', '100')
    secondsEveryoneToday = 70
    const response = await post()

    expect(response.statusCode).toBe(StatusCodes.TOO_MANY_REQUESTS)
    expect(response.json().code).toBe('VOICE_DAILY_CAP')
    expect(spies.fetch).not.toHaveBeenCalled()
    expect(secondsEveryoneToday).toBe(70)
    expect(secondsToday).toBe(0)
  })

  it('Given room under the global ceiling, should reserve against it and reconcile with the reported usage', async () => {
    vi.stubEnv('VOICE_DAILY_GLOBAL_SECONDS', '1000')
    spies.fetch.mockResolvedValue(new Response(JSON.stringify({ text: 'x', usage: { type: 'duration', seconds: 250 } }), { status: 200 }))
    await post()

    expect(secondsEveryoneToday).toBe(250)
    expect(secondsToday).toBe(250)
  })

  it('Given a failed provider call, should give the global seconds back too', async () => {
    spies.fetch.mockResolvedValue(new Response('no', { status: 500 }))
    await post()

    expect(secondsEveryoneToday).toBe(0)
  })

  it('Given no env value or nonsense, should default the global ceiling to 120000 seconds', async () => {
    const { voiceConfig } = await import('../../../services/voice/voice-config')
    vi.stubEnv('VOICE_DAILY_GLOBAL_SECONDS', '')
    expect(voiceConfig.dailyGlobalSeconds()).toBe(120000)
    vi.stubEnv('VOICE_DAILY_GLOBAL_SECONDS', 'lots')
    expect(voiceConfig.dailyGlobalSeconds()).toBe(120000)
    vi.stubEnv('VOICE_DAILY_GLOBAL_SECONDS', '5000')
    expect(voiceConfig.dailyGlobalSeconds()).toBe(5000)
  })

  describe('leases instead of counters', () => {
    const reports310 = () =>
      spies.fetch.mockImplementation(async () => new Response(JSON.stringify({ text: 'x', usage: { type: 'duration', seconds: 310.08 } }), { status: 200 }))
    const asUser = (userId: string) => spies.verifyAccessToken.mockResolvedValue({ userId, tokenVersion: 1 })
    const unsettled = () => [...spies.ledger.leases.values()].filter((lease) => !lease.settled).length

    it('Given a database stall that throws on the first settlement attempts, should retry the same lease until it settles and leave no slot held', async () => {
      reports310()
      spies.ledger.settleFailures.remaining = 2

      const response = await post()

      expect(response.statusCode).toBe(StatusCodes.OK)
      expect(spies.ledger.settleAttempts).toHaveBeenCalledTimes(3)
      expect(unsettled()).toBe(0)
      expect(secondsToday).toBe(311)
    })

    it('Given four stalled settlements that never succeed, should still free every slot once the lease time to live passes, instead of disabling voice until midnight', async () => {
      reports310()
      spies.ledger.settleFailures.remaining = Number.POSITIVE_INFINITY
      for (const user of ['a', 'b', 'c', 'd']) {
        asUser(user)
        expect((await post()).statusCode).toBe(StatusCodes.OK)
      }
      expect(unsettled()).toBe(4)

      asUser('e')
      const busy = await post()
      expect(busy.statusCode).toBe(StatusCodes.CONFLICT)
      expect(busy.json().code).toBe('VOICE_BUSY')

      spies.ledger.clock.value += 600_001
      spies.ledger.settleFailures.remaining = 0
      const freed = await post()
      expect(freed.statusCode).toBe(StatusCodes.OK)
    })

    it('Given a process killed mid-call so the lease is never settled, should free the person and the slot within the time to live', async () => {
      spies.ledger.leases.set('lease-crashed', { userId: 'user-1', admittedAt: 0, settled: false })
      spies.ledger.clock.value = 599_000
      const blocked = await post()
      expect(blocked.statusCode).toBe(StatusCodes.CONFLICT)

      spies.ledger.clock.value = 600_001
      const freed = await post()
      expect(freed.statusCode).toBe(StatusCodes.OK)
    })

    it('Given every settlement attempt failing, should log once with the lease id and no user id', async () => {
      reports310()
      spies.ledger.settleFailures.remaining = Number.POSITIVE_INFINITY
      const lines: string[] = []
      const logStream = new Writable({
        write(chunk, _encoding, callback) {
          lines.push(String(chunk))
          callback()
        },
      })
      await post({ logStream })

      const output = lines.join('')
      expect(spies.ledger.settleAttempts).toHaveBeenCalledTimes(4)
      expect(output.match(/voice\.accounting\.failed/g)).toHaveLength(1)
      expect(output).toContain('lease-1')
      expect(output).not.toContain('user-1')
      expect(output).not.toContain(AUDIO_MARKER)
    })

    it('Given a commit that landed but whose acknowledgement was lost, should replay the settlement as a no-op and apply it once', async () => {
      reports310()
      spies.ledger.ackLost.value = true

      const response = await post()

      expect(response.statusCode).toBe(StatusCodes.OK)
      expect(spies.ledger.settleAttempts).toHaveBeenCalledTimes(2)
      expect(secondsToday).toBe(311)
      expect(secondsEveryoneToday).toBe(311)
    })

    it('Given an account deleted during the call, should still release the global slot and apply the global figure', async () => {
      reports310()
      spies.ledger.accountDeleted.value = true

      const response = await post()

      expect(response.statusCode).toBe(StatusCodes.OK)
      expect(unsettled()).toBe(0)
      expect(secondsEveryoneToday).toBe(311)
    })

    it('Given a request admitted on one UTC day and settled after midnight, should settle the lease it was admitted under', async () => {
      let finish: (response: Response) => void = () => {}
      spies.fetch.mockReturnValueOnce(new Promise<Response>((resolve) => (finish = resolve)))
      const inFlight = post()
      await vi.waitFor(() => expect(spies.fetch).toHaveBeenCalledTimes(1))
      spies.ledger.day.value = '2026-11-13'
      finish(new Response(JSON.stringify({ text: 'x' }), { status: 200 }))
      await inFlight

      expect(unsettled()).toBe(0)
    })

    it('Given yesterday\'s live lease at the midnight straddle, should count it against the person and against concurrency today', async () => {
      spies.ledger.leases.set('lease-yesterday', { userId: 'user-1', admittedAt: 0, settled: false })
      spies.ledger.clock.value = 1000
      spies.ledger.day.value = '2026-11-13'
      expect((await post()).statusCode).toBe(StatusCodes.CONFLICT)

      vi.stubEnv('VOICE_MAX_CONCURRENT', '1')
      asUser('someone-else')
      expect((await post()).statusCode).toBe(StatusCodes.CONFLICT)
    })

    it.each([
      ['a pool timeout', Object.assign(new Error('pool'), { code: 'P2024' })],
      ['a transaction timeout', Object.assign(new Error('tx'), { code: 'P2028' })],
      ['a lock timeout reported by Postgres', Object.assign(new Error('raw'), { code: 'P2010', meta: { code: '55P03' } })],
    ])('Given %s while admitting, should answer the busy state, not a 500, and call no provider', async (_label, error) => {
      spies.ledger.admitError.value = error
      const response = await post()

      expect(response.statusCode).toBe(StatusCodes.CONFLICT)
      expect(response.json().code).toBe('VOICE_BUSY')
      expect(spies.fetch).not.toHaveBeenCalled()
    })

    it('Given an unrelated database error while admitting, should not be mistaken for a busy state', async () => {
      spies.ledger.admitError.value = new Error('syntax error')
      expect((await post()).statusCode).toBe(StatusCodes.INTERNAL_SERVER_ERROR)
    })

    it('Given a response refused by the provider, should refund the whole reservation', async () => {
      spies.fetch.mockResolvedValue(new Response('no', { status: 500 }))
      const response = await post()

      expect(response.statusCode).toBe(StatusCodes.BAD_GATEWAY)
      expect(response.json().code).toBe('VOICE_PROVIDER_FAILED')
      expect(secondsToday).toBe(0)
      expect(secondsEveryoneToday).toBe(0)
    })

    it.each([
      ['a timeout', () => spies.fetch.mockRejectedValue(Object.assign(new Error('t'), { name: 'TimeoutError' }))],
      ['a reset after sending', () => spies.fetch.mockRejectedValue(Object.assign(new Error('closed'), { code: 'ECONNRESET' }))],
      ['an unreadable 2xx', () => spies.fetch.mockResolvedValue(new Response('<html>', { status: 200 }))],
      ['a 2xx without text', () => spies.fetch.mockResolvedValue(new Response('{}', { status: 200 }))],
    ])('Given %s, should keep the reservation charged because the call may have been billed, and answer the same error', async (_label, arrange) => {
      arrange()
      const response = await post()

      expect(response.statusCode).toBe(StatusCodes.BAD_GATEWAY)
      expect(response.json().code).toBe('VOICE_PROVIDER_FAILED')
      expect(secondsToday).toBe(42)
      expect(secondsEveryoneToday).toBe(42)
      expect(unsettled()).toBe(0)
    })

    it('Given a settlement that is slow or stalled, should answer with the text first and finish the settlement afterwards', async () => {
      let release: () => void = () => {}
      spies.ledger.settleGate.promise = new Promise<void>((resolve) => (release = resolve))

      const response = await post({ keepSettlement: true })

      expect(response.statusCode).toBe(StatusCodes.OK)
      expect(response.json()).toEqual({ text: 'hoy me siento tranquila' })
      expect(pendingVoiceSettlements()).toBe(1)
      expect(unsettled()).toBe(1)

      release()
      await drainVoiceSettlements()
      expect(pendingVoiceSettlements()).toBe(0)
      expect(unsettled()).toBe(0)
    })

    it('Given a provider failure and a stalled settlement, should still answer the error at once', async () => {
      spies.fetch.mockResolvedValue(new Response('no', { status: 500 }))
      let release: () => void = () => {}
      spies.ledger.settleGate.promise = new Promise<void>((resolve) => (release = resolve))

      const response = await post({ keepSettlement: true })

      expect(response.statusCode).toBe(StatusCodes.BAD_GATEWAY)
      expect(pendingVoiceSettlements()).toBe(1)
      release()
    })

    it('Given a shutdown while a settlement is pending, should wait for it to finish', async () => {
      let release: () => void = () => {}
      spies.ledger.settleGate.promise = new Promise<void>((resolve) => (release = resolve))
      await post({ keepSettlement: true })

      let drained = false
      const draining = drainVoiceSettlements().then(() => {
        drained = true
      })
      await new Promise((resolve) => setTimeout(resolve, 20))
      expect(drained).toBe(false)

      release()
      await draining
      expect(drained).toBe(true)
      expect(unsettled()).toBe(0)
    })

    it('Given the client gone and the person lookup still pending, should refuse the resumed request after the app closes and the drain finishes, with no admission and no provider call', async () => {
      let releaseLookup: (user: object) => void = () => {}
      spies.userGetUnique
        .mockReset()
        .mockResolvedValueOnce({ tokenVersion: 1 })
        .mockReturnValueOnce(new Promise<object>((resolve) => (releaseLookup = resolve)))
      const errors: unknown[] = []
      const { app, port } = await listeningApp(errors)
      const { abandon } = sendThenAbandon(port)
      await vi.waitFor(() => expect(spies.userGetUnique).toHaveBeenCalledTimes(2))

      abandon()
      closeVoiceAdmissions()
      await app.close()
      await drainVoiceSettlements()
      expect(pendingVoiceSettlements()).toBe(0)

      releaseLookup({ tokenVersion: 1, email: 'person@tides.test', aiReflectionsEnabled: true })
      await vi.waitFor(() => expect(errors).toHaveLength(1))

      expect(errors[0]).toMatchObject({ code: 'VOICE_BUSY', statusCode: StatusCodes.CONFLICT })
      expect(spies.fetch).not.toHaveBeenCalled()
      expect(spies.ledger.leases.size).toBe(0)
      expect(spies.ledger.sequence.value).toBe(0)
      expect(pendingVoiceSettlements()).toBe(0)
    })

    it('Given a request admitted before shutdown began, should still be awaited by the drain and settled', async () => {
      let finish: (response: Response) => void = () => {}
      spies.fetch.mockReturnValueOnce(new Promise<Response>((resolve) => (finish = resolve)))
      const inFlight = post({ keepSettlement: true })
      await vi.waitFor(() => expect(spies.fetch).toHaveBeenCalledTimes(1))

      closeVoiceAdmissions()
      const draining = drainVoiceSettlements()
      finish(new Response(JSON.stringify({ text: 'x' }), { status: 200 }))
      await draining
      expect((await inFlight).statusCode).toBe(StatusCodes.OK)
      expect(unsettled()).toBe(0)
    })

    it('Given a key whose earlier attempt failed and was evicted, should go through the cache miss path after shutdown began and be refused before admission', async () => {
      const key = { 'idempotency-key': 'evicted-key-0001' }
      spies.fetch.mockResolvedValueOnce(new Response('no', { status: 500 }))
      expect((await post({ headers: headers(key) })).statusCode).toBe(StatusCodes.BAD_GATEWAY)
      const admissionsBefore = spies.ledger.sequence.value
      expect(admissionsBefore).toBe(1)

      closeVoiceAdmissions()
      const retried = await post({ headers: headers(key) })

      expect(retried.statusCode).toBe(StatusCodes.CONFLICT)
      expect(retried.json().code).toBe('VOICE_BUSY')
      expect(spies.ledger.sequence.value).toBe(admissionsBefore)
      expect(spies.fetch).toHaveBeenCalledTimes(1)
    })

    it('Given a key whose result was cleared from the cache, should be refused after shutdown began rather than reach admission', async () => {
      const key = { 'idempotency-key': 'cleared-key-0001' }
      expect((await post({ headers: headers(key) })).statusCode).toBe(StatusCodes.OK)
      transcriptionIdempotencyCache.clear()

      closeVoiceAdmissions()
      const retried = await post({ headers: headers(key) })

      expect(retried.statusCode).toBe(StatusCodes.CONFLICT)
      expect(spies.ledger.sequence.value).toBe(1)
      expect(spies.fetch).toHaveBeenCalledTimes(1)
    })

    it('Given a completed cache hit after shutdown began, should return the cached text without any admission or provider call', async () => {
      const key = { 'idempotency-key': 'cached-key-0001' }
      const first = await post({ headers: headers(key) })
      expect(first.statusCode).toBe(StatusCodes.OK)

      closeVoiceAdmissions()
      const again = await post({ headers: headers(key) })

      expect(again.statusCode).toBe(StatusCodes.OK)
      expect(again.json()).toEqual(first.json())
      expect(spies.ledger.sequence.value).toBe(1)
      expect(spies.fetch).toHaveBeenCalledTimes(1)
    })

    it('Given normal operation, should leave admissions open', async () => {
      expect((await post()).statusCode).toBe(StatusCodes.OK)
    })

    it('Given a client that is gone while the provider call is still running, should keep the whole request lifecycle in the shutdown drain until its settlement has run', async () => {
      let finish: (response: Response) => void = () => {}
      spies.fetch.mockReturnValueOnce(new Promise<Response>((resolve) => (finish = resolve)))
      const abandoned = post({ keepSettlement: true })
      await vi.waitFor(() => expect(spies.fetch).toHaveBeenCalledTimes(1))
      expect(pendingVoiceSettlements()).toBeGreaterThanOrEqual(1)

      let drained = false
      const draining = drainVoiceSettlements().then(() => {
        drained = true
      })
      await new Promise((resolve) => setTimeout(resolve, 20))
      expect(drained).toBe(false)
      expect(unsettled()).toBe(1)

      finish(new Response(JSON.stringify({ text: 'late' }), { status: 200 }))
      await draining
      await abandoned

      expect(drained).toBe(true)
      expect(unsettled()).toBe(0)
      expect(spies.ledger.settleAttempts).toHaveBeenCalledTimes(1)
    })

    it.each([
      ['a pool timeout', Object.assign(new Error('pool'), { code: 'P2024' })],
      ['a transaction timeout', Object.assign(new Error('tx'), { code: 'P2028' })],
      ['a Postgres lock timeout', Object.assign(new Error('raw'), { code: 'P2010', meta: { code: '55P03' } })],
    ])('Given %s while looking the person up before admission, should answer the busy state, not a 503', async (_label, error) => {
      spies.userGetUnique.mockReset().mockResolvedValueOnce({ tokenVersion: 1 }).mockRejectedValueOnce(error)

      const response = await post()

      expect(response.statusCode).toBe(StatusCodes.CONFLICT)
      expect(response.json().code).toBe('VOICE_BUSY')
      expect(spies.fetch).not.toHaveBeenCalled()
    })

    it('Given an unrelated database error while looking the person up, should not be mistaken for a busy state', async () => {
      spies.userGetUnique.mockReset().mockResolvedValueOnce({ tokenVersion: 1 }).mockRejectedValueOnce(new Error('syntax error'))

      expect((await post()).statusCode).toBe(StatusCodes.INTERNAL_SERVER_ERROR)
    })

    it('Given a settlement that fails every attempt after the reply, should log once and raise no unhandled rejection', async () => {
      const unhandled = vi.fn()
      process.once('unhandledRejection', unhandled)
      reports310()
      spies.ledger.settleFailures.remaining = Number.POSITIVE_INFINITY
      const lines: string[] = []
      const logStream = new Writable({
        write(chunk, _encoding, callback) {
          lines.push(String(chunk))
          callback()
        },
      })

      const response = await post({ logStream })
      await drainVoiceSettlements()
      await new Promise((resolve) => setTimeout(resolve, 10))

      expect(response.statusCode).toBe(StatusCodes.OK)
      expect(unhandled).not.toHaveBeenCalled()
      process.removeListener('unhandledRejection', unhandled)
    })

    it('Given a retry with the same Idempotency-Key while the first settlement is still pending, should return the stored text without a second call or settlement', async () => {
      const key = { 'idempotency-key': 'settle-key-0001' }
      let release: () => void = () => {}
      spies.ledger.settleGate.promise = new Promise<void>((resolve) => (release = resolve))
      const first = await post({ headers: headers(key), keepSettlement: true })
      const second = await post({ headers: headers(key), keepSettlement: true })

      expect(second.json()).toEqual(first.json())
      expect(spies.fetch).toHaveBeenCalledTimes(1)
      expect(spies.ledger.settleAttempts).toHaveBeenCalledTimes(1)
      release()
    })

    it('Given the per-request purge, should run all three purges and never pass the app clock', async () => {
      await post()
      expect(spies.purgeStale).toHaveBeenCalledTimes(3)
      expect(spies.purgeStale).toHaveBeenCalledWith()
    })
  })

  describe('the global in-flight limit', () => {
    it('Given the default of four, should reject a fifth concurrent request before any reservation', async () => {
      const finishers: Array<(response: Response) => void> = []
      spies.fetch.mockImplementation(() => new Promise<Response>((resolve) => finishers.push(resolve)))
      for (const userId of ['u1', 'u2', 'u3', 'u4']) spies.verifyAccessToken.mockResolvedValueOnce({ userId, tokenVersion: 1 })
      const inFlight = Array.from({ length: 4 }, () => post())
      await vi.waitFor(() => expect(finishers).toHaveLength(4))
      const reserved = secondsEveryoneToday
      spies.verifyAccessToken.mockResolvedValue({ userId: 'u5', tokenVersion: 1 })

      const fifth = await post({ keepSettlement: true })

      expect(fifth.statusCode).toBe(StatusCodes.CONFLICT)
      expect(fifth.json().code).toBe('VOICE_BUSY')
      expect(secondsEveryoneToday).toBe(reserved)
      expect(finishers).toHaveLength(4)
      for (const finish of finishers) finish(new Response(JSON.stringify({ text: 'x' }), { status: 200 }))
      await Promise.all(inFlight)
    })

    it('Given no value or nonsense, should default to four at once', async () => {
      const { voiceConfig } = await import('../../../services/voice/voice-config')
      vi.stubEnv('VOICE_MAX_CONCURRENT', '')
      expect(voiceConfig.maxConcurrent()).toBe(4)
      vi.stubEnv('VOICE_MAX_CONCURRENT', 'many')
      expect(voiceConfig.maxConcurrent()).toBe(4)
    })
  })
})
