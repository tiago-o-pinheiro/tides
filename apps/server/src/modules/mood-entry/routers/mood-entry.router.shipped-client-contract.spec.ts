import { FormatRegistry } from '@sinclair/typebox'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import Fastify from 'fastify'
import type { TypeBoxTypeProvider } from '@fastify/type-provider-typebox'
import { StatusCodes } from 'http-status-codes'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))

const {
  verifyAccessTokenSpy,
  userGetUniqueSpy,
  sessionUpdateManySpy,
  createExecuteSpy,
  updateExecuteSpy,
  listExecuteSpy,
  oneExecuteSpy,
  todayExecuteSpy,
  anniversaryExecuteSpy,
} = vi.hoisted(() => ({
  verifyAccessTokenSpy: vi.fn(),
  userGetUniqueSpy: vi.fn(),
  sessionUpdateManySpy: vi.fn(),
  createExecuteSpy: vi.fn(),
  updateExecuteSpy: vi.fn(),
  listExecuteSpy: vi.fn(),
  oneExecuteSpy: vi.fn(),
  todayExecuteSpy: vi.fn(),
  anniversaryExecuteSpy: vi.fn(),
}))

vi.mock('../../../services/auth/jwt', () => ({ verifyAccessToken: verifyAccessTokenSpy }))

vi.mock('../../auth/repositories/user.repository', () => ({
  UserInclude: {},
  UserRepository: class {
    getUnique = userGetUniqueSpy
  },
}))

vi.mock('../../auth/repositories/session.repository', () => ({
  SessionInclude: {},
  SessionRepository: class {
    updateMany = sessionUpdateManySpy
  },
}))

vi.mock('../use-cases/create-mood-entry.use-case', () => ({
  CreateMoodEntryUseCase: class {
    execute = createExecuteSpy
  },
}))

vi.mock('../use-cases/get-mood-entries.use-case', () => ({
  GetMoodEntriesUseCase: class {
    execute = listExecuteSpy
  },
}))

vi.mock('../use-cases/get-mood-entry.use-case', () => ({
  GetMoodEntryUseCase: class {
    execute = oneExecuteSpy
  },
}))

vi.mock('../use-cases/get-today-mood-entry.use-case', () => ({
  GetTodayMoodEntryUseCase: class {
    execute = todayExecuteSpy
  },
}))

vi.mock('../use-cases/get-anniversary-candidates.use-case', () => ({
  GetAnniversaryCandidatesUseCase: class {
    execute = anniversaryExecuteSpy
  },
}))

vi.mock('../use-cases/update-mood-entry.use-case', () => ({
  UpdateMoodEntryUseCase: class {
    execute = updateExecuteSpy
  },
}))

import { moodEntryRouter } from './mood-entry.router'
import { registerErrorHandler } from '../../../server/api-error-handler/api-error-handler'

const VALID_TOKEN = 'a-valid-access-token'
const AUTH = { authorization: `Bearer ${VALID_TOKEN}` }

const SHIPPED_1_1_CREATE_BODY = {
  intensity: 3,
  moodSlot: 1,
  descriptor: 'at ease',
  reflection: 'the train was late',
  capturedAt: '2026-10-09T18:40:00.000Z',
  moonPhase: { phase: 'waningCrescent', illumination: 0.12, age: 26.1 },
  clientTimeZone: 'Europe/Madrid',
  weatherLat: 41.387412,
  weatherLng: 2.168568,
  weatherFixAgeMs: 120_000,
}

const LEGACY_ENTRY = {
  id: 'entry-1',
  userId: 'user-1',
  intensity: 3,
  moodSlot: 1,
  descriptor: 'at ease',
  reflection: 'the train was late',
  capturedAt: '2026-10-09T18:40:00.000Z',
  weather: null,
  moonPhase: null,
  moonSign: null,
  createdAt: '2026-10-09T18:40:01.000Z',
  updatedAt: '2026-10-09T18:40:01.000Z',
}

const SHIPPED_1_1_RESPONSE_KEYS = Object.keys(LEGACY_ENTRY).sort()

const buildApp = async () => {
  const baseApp = Fastify({ logger: false })
  registerErrorHandler(baseApp)
  const app = baseApp.withTypeProvider<TypeBoxTypeProvider>()
  await app.register(moodEntryRouter, { prefix: '/mood-entries' })
  await baseApp.ready()
  return baseApp
}

const inject = async (method: 'POST' | 'PATCH', url: string, payload: Record<string, unknown>) => {
  const app = await buildApp()
  const response = await app.inject({ method, url, headers: AUTH, payload })
  await app.close()
  return response
}

describe('[moodEntryRouter] the contract with shipped 1.1 clients', () => {
  beforeEach(() => {
    verifyAccessTokenSpy.mockReset().mockResolvedValue({ userId: 'user-1', tokenVersion: 1 })
    userGetUniqueSpy.mockReset().mockResolvedValue({ tokenVersion: 1 })
    sessionUpdateManySpy.mockReset().mockResolvedValue({ count: 0 })
    createExecuteSpy.mockReset().mockResolvedValue(LEGACY_ENTRY)
    updateExecuteSpy.mockReset().mockResolvedValue(LEGACY_ENTRY)
  })

  it('Given the exact create body a 1.1 client sends, should accept it and pass it through untouched', async () => {
    const response = await inject('POST', '/mood-entries', SHIPPED_1_1_CREATE_BODY)

    expect(response.statusCode).toBe(StatusCodes.CREATED)
    expect(createExecuteSpy.mock.calls[0]?.[1]).toEqual(SHIPPED_1_1_CREATE_BODY)
  })

  it('Given a 1.1 create body without coordinates, should still accept it', async () => {
    const { weatherLat: _lat, weatherLng: _lng, weatherFixAgeMs: _age, ...withoutFix } =
      SHIPPED_1_1_CREATE_BODY
    const response = await inject('POST', '/mood-entries', withoutFix)

    expect(response.statusCode).toBe(StatusCodes.CREATED)
  })

  it('Given a 1.1 re-anchor body, should accept it', async () => {
    const response = await inject('PATCH', '/mood-entries/entry-1', {
      weatherLat: 41.387412,
      weatherLng: 2.168568,
      weatherFixAgeMs: 0,
    })

    expect(response.statusCode).toBe(StatusCodes.OK)
  })

  it('Given an entry written before the light and place existed, should answer with exactly the keys a 1.1 client reads', async () => {
    const response = await inject('POST', '/mood-entries', SHIPPED_1_1_CREATE_BODY)

    expect(Object.keys(response.json()).sort()).toEqual(SHIPPED_1_1_RESPONSE_KEYS)
  })

  it('Given an entry with a light and a place, should keep every 1.1 key and only add the new ones', async () => {
    createExecuteSpy.mockResolvedValue({
      ...LEGACY_ENTRY,
      lightBucket: 'dusk',
      placeLabel: 'Barcelona',
      placeLat: 41.39,
      placeLng: 2.17,
    })

    const response = await inject('POST', '/mood-entries', SHIPPED_1_1_CREATE_BODY)

    expect(response.json()).toMatchObject({
      ...LEGACY_ENTRY,
      lightBucket: 'dusk',
      placeLabel: 'Barcelona',
      placeLat: 41.39,
      placeLng: 2.17,
    })
  })
})

const WITH_HOUR = { ...LEGACY_ENTRY, captureLocalHour: 22 }

const request = async (method: 'GET' | 'POST' | 'PATCH', url: string, payload?: Record<string, unknown>) => {
  const app = await buildApp()
  const response = await app.inject({ method, url, headers: AUTH, ...(payload ? { payload } : {}) })
  await app.close()
  return response
}

describe('[moodEntryRouter] the capture hour is opt-in per request', () => {
  beforeEach(() => {
    verifyAccessTokenSpy.mockReset().mockResolvedValue({ userId: 'user-1', tokenVersion: 1 })
    userGetUniqueSpy.mockReset().mockResolvedValue({ tokenVersion: 1 })
    sessionUpdateManySpy.mockReset().mockResolvedValue({ count: 0 })
    createExecuteSpy.mockReset().mockResolvedValue(WITH_HOUR)
    updateExecuteSpy.mockReset().mockResolvedValue(WITH_HOUR)
    listExecuteSpy.mockReset().mockResolvedValue([WITH_HOUR])
    oneExecuteSpy.mockReset().mockResolvedValue(WITH_HOUR)
    todayExecuteSpy.mockReset().mockResolvedValue(WITH_HOUR)
    anniversaryExecuteSpy.mockReset().mockResolvedValue([WITH_HOUR])
  })

  const routes = [
    ['create', 'POST', '/mood-entries', SHIPPED_1_1_CREATE_BODY, 201],
    ['update', 'PATCH', '/mood-entries/entry-1', { reflection: 'x' }, 200],
    ['today', 'GET', '/mood-entries/today', undefined, 200],
    ['one', 'GET', '/mood-entries/entry-1', undefined, 200],
    ['list', 'GET', '/mood-entries', undefined, 200],
    ['anniversaries', 'GET', '/mood-entries/anniversaries', undefined, 200],
  ] as const

  const firstEntry = (body: unknown) => (Array.isArray(body) ? body[0] : body)

  it.each(routes)('Given the request shape a shipped client sends to %s, should answer exactly as before, with no capture hour', async (_name, method, url, payload, status) => {
    const response = await request(method, url, payload)

    expect(response.statusCode).toBe(status)
    expect(firstEntry(response.json())).toEqual(LEGACY_ENTRY)
    expect(Object.keys(firstEntry(response.json())).sort()).toEqual(SHIPPED_1_1_RESPONSE_KEYS)
  })

  it.each(routes)('Given withCaptureHour=true on %s, should add the hour and change nothing else', async (_name, method, url, payload, status) => {
    const response = await request(method, `${url}?withCaptureHour=true`, payload)

    expect(response.statusCode).toBe(status)
    expect(firstEntry(response.json())).toEqual(WITH_HOUR)
  })

  it('Given withCaptureHour=false, should send no hour', async () => {
    const response = await request('GET', '/mood-entries/today?withCaptureHour=false')

    expect(response.json()).toEqual(LEGACY_ENTRY)
  })

  it('Given no entry today and the flag, should still answer null', async () => {
    todayExecuteSpy.mockResolvedValue(null)

    const response = await request('GET', '/mood-entries/today?withCaptureHour=true')

    expect(response.json()).toBeNull()
  })

  it('Given the flag on create, should keep it out of the use-case payload', async () => {
    await request('POST', '/mood-entries?withCaptureHour=true', SHIPPED_1_1_CREATE_BODY)

    expect(createExecuteSpy.mock.calls[0]?.[1]).not.toHaveProperty('captureLocalHour')
  })
})

describe('[moodEntryRouter] the light and the place a new client sends', () => {
  beforeEach(() => {
    verifyAccessTokenSpy.mockReset().mockResolvedValue({ userId: 'user-1', tokenVersion: 1 })
    userGetUniqueSpy.mockReset().mockResolvedValue({ tokenVersion: 1 })
    sessionUpdateManySpy.mockReset().mockResolvedValue({ count: 0 })
    createExecuteSpy.mockReset().mockResolvedValue(LEGACY_ENTRY)
    updateExecuteSpy.mockReset().mockResolvedValue(LEGACY_ENTRY)
  })

  it('Given a create body with a light and a city, should reach the use-case with both', async () => {
    const response = await inject('POST', '/mood-entries', {
      ...SHIPPED_1_1_CREATE_BODY,
      lightBucket: 'dawn',
      placeLabel: 'Barcelona',
    })

    expect(response.statusCode).toBe(StatusCodes.CREATED)
    expect(createExecuteSpy.mock.calls[0]?.[1]).toMatchObject({
      lightBucket: 'dawn',
      placeLabel: 'Barcelona',
    })
  })

  it('Given a light no build can compute, should refuse the body', async () => {
    const response = await inject('POST', '/mood-entries', {
      ...SHIPPED_1_1_CREATE_BODY,
      lightBucket: 'before-dawn',
    })

    expect(response.statusCode).toBe(StatusCodes.BAD_REQUEST)
    expect(createExecuteSpy).not.toHaveBeenCalled()
  })

  it('Given a re-anchor body with a light and a city, should reach the use-case with both', async () => {
    const response = await inject('PATCH', '/mood-entries/entry-1', {
      weatherLat: 41.387412,
      weatherLng: 2.168568,
      weatherFixAgeMs: 0,
      lightBucket: 'dark',
      placeLabel: 'Barcelona',
    })

    expect(response.statusCode).toBe(StatusCodes.OK)
    expect(updateExecuteSpy.mock.calls[0]?.[2]).toMatchObject({
      lightBucket: 'dark',
      placeLabel: 'Barcelona',
    })
  })
})
