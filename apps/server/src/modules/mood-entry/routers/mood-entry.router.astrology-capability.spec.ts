import { FormatRegistry } from '@sinclair/typebox'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import Fastify from 'fastify'
import type { TypeBoxTypeProvider } from '@fastify/type-provider-typebox'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))

const spies = vi.hoisted(() => ({
  verifyAccessToken: vi.fn(),
  userGetUnique: vi.fn(),
  sessionUpdateMany: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  getMany: vi.fn(),
  getOne: vi.fn(),
  getToday: vi.fn(),
  getAnniversaryCandidates: vi.fn(),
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
vi.mock('../use-cases/create-mood-entry.use-case', () => ({
  CreateMoodEntryUseCase: class {
    execute = spies.create
  },
}))
vi.mock('../use-cases/update-mood-entry.use-case', () => ({
  UpdateMoodEntryUseCase: class {
    execute = spies.update
  },
}))
vi.mock('../use-cases/get-mood-entries.use-case', () => ({
  GetMoodEntriesUseCase: class {
    execute = spies.getMany
  },
}))
vi.mock('../use-cases/get-mood-entry.use-case', () => ({
  GetMoodEntryUseCase: class {
    execute = spies.getOne
  },
}))
vi.mock('../use-cases/get-today-mood-entry.use-case', () => ({
  GetTodayMoodEntryUseCase: class {
    execute = spies.getToday
  },
}))
vi.mock('../use-cases/get-anniversary-candidates.use-case', () => ({
  GetAnniversaryCandidatesUseCase: class {
    execute = spies.getAnniversaryCandidates
  },
}))

import { moodEntryRouter } from './mood-entry.router'
import { registerErrorHandler } from '../../../server/api-error-handler/api-error-handler'
import { registerClientCapabilities } from '../../../core/client-capability/client-capability'

const ENTRY = {
  id: 'entry-1',
  userId: 'user-1',
  intensity: 3,
  moodSlot: 1,
  descriptor: 'at ease',
  reflection: 'the train was late',
  capturedAt: '2026-10-09T18:40:00.000Z',
  weather: null,
  moonPhase: { phase: 'waningCrescent', illumination: 0.12, age: 26.1 },
  moonSign: 'Scorpio',
  createdAt: '2026-10-09T18:40:01.000Z',
  updatedAt: '2026-10-09T18:40:01.000Z',
}

const CREATE_BODY = {
  intensity: 3,
  moodSlot: 1,
  descriptor: 'at ease',
  reflection: 'the train was late',
  capturedAt: '2026-10-09T18:40:00.000Z',
  moonPhase: { phase: 'waningCrescent', illumination: 0.12, age: 26.1 },
  clientTimeZone: 'Europe/Madrid',
}

const NO_HEADER = {}
const DECLARES_ASTROLOGY = { 'x-tides-features': 'astrology,dreams,essays' }
const OMITS_ASTROLOGY = { 'x-tides-features': 'dreams,essays,appleHealth' }

type Probe = {
  name: string
  method: 'GET' | 'POST' | 'PATCH'
  url: string
  payload?: Record<string, unknown>
  mockResult: () => void
  pick: (body: unknown) => unknown[]
}

const probes: Probe[] = [
  {
    name: 'GET /mood-entries',
    method: 'GET',
    url: '/mood-entries',
    mockResult: () => spies.getMany.mockResolvedValue([ENTRY, { ...ENTRY, id: 'entry-2' }]),
    pick: (body) => body as unknown[],
  },
  {
    name: 'GET /mood-entries/anniversaries',
    method: 'GET',
    url: '/mood-entries/anniversaries',
    mockResult: () => spies.getAnniversaryCandidates.mockResolvedValue([ENTRY]),
    pick: (body) => body as unknown[],
  },
  {
    name: 'GET /mood-entries/today',
    method: 'GET',
    url: '/mood-entries/today',
    mockResult: () => spies.getToday.mockResolvedValue(ENTRY),
    pick: (body) => [body],
  },
  {
    name: 'GET /mood-entries/:id',
    method: 'GET',
    url: '/mood-entries/entry-1',
    mockResult: () => spies.getOne.mockResolvedValue(ENTRY),
    pick: (body) => [body],
  },
  {
    name: 'POST /mood-entries',
    method: 'POST',
    url: '/mood-entries',
    payload: CREATE_BODY,
    mockResult: () => spies.create.mockResolvedValue(ENTRY),
    pick: (body) => [body],
  },
  {
    name: 'PATCH /mood-entries/:id',
    method: 'PATCH',
    url: '/mood-entries/entry-1',
    payload: { weatherLat: 41.38, weatherLng: 2.16, weatherFixAgeMs: 0 },
    mockResult: () => spies.update.mockResolvedValue(ENTRY),
    pick: (body) => [body],
  },
]

const request = async (probe: Probe, headers: Record<string, string>) => {
  const baseApp = Fastify({ logger: false })
  registerErrorHandler(baseApp)
  registerClientCapabilities(baseApp)
  const app = baseApp.withTypeProvider<TypeBoxTypeProvider>()
  await app.register(moodEntryRouter, { prefix: '/mood-entries' })
  await baseApp.ready()
  const response = await baseApp.inject({
    method: probe.method,
    url: probe.url,
    headers: { authorization: 'Bearer token', ...headers },
    ...(probe.payload ? { payload: probe.payload } : {}),
  })
  await baseApp.close()
  return response
}

describe('[moodEntryRouter] astrology capability', () => {
  beforeEach(() => {
    spies.verifyAccessToken.mockReset().mockResolvedValue({ userId: 'user-1', tokenVersion: 1 })
    spies.userGetUnique.mockReset().mockResolvedValue({ tokenVersion: 1 })
    spies.sessionUpdateMany.mockReset().mockResolvedValue({ count: 0 })
    for (const spy of [
      spies.create,
      spies.update,
      spies.getMany,
      spies.getOne,
      spies.getToday,
      spies.getAnniversaryCandidates,
    ]) {
      spy.mockReset()
    }
  })

  describe.each(probes)('$name', (probe) => {
    it('Given no capability header, should answer with the entry exactly as stored, moon sign included', async () => {
      probe.mockResult()

      const response = await request(probe, NO_HEADER)

      expect(response.statusCode).toBeLessThan(300)
      for (const entry of probe.pick(response.json())) {
        expect(entry).toMatchObject({ moonSign: 'Scorpio', moonPhase: ENTRY.moonPhase })
      }
    })

    it('Given a client declaring astrology, should answer identically to a client with no header', async () => {
      probe.mockResult()
      const noHeader = (await request(probe, NO_HEADER)).json()
      probe.mockResult()

      const declaring = (await request(probe, DECLARES_ASTROLOGY)).json()

      expect(declaring).toEqual(noHeader)
    })

    it('Given a client that does not declare astrology, should null the moon sign and keep the moon phase', async () => {
      probe.mockResult()

      const response = await request(probe, OMITS_ASTROLOGY)

      for (const entry of probe.pick(response.json())) {
        expect(entry).toEqual({ ...ENTRY, id: expect.any(String), moonSign: null })
        expect(JSON.stringify(entry)).not.toContain('Scorpio')
      }
    })
  })

  it('Given a create from a client that does not declare astrology, should tell the use-case so the dispatch can drop astrology context', async () => {
    spies.create.mockResolvedValue(ENTRY)
    const create = probes.find((probe) => probe.method === 'POST')!

    await request(create, OMITS_ASTROLOGY)

    expect(spies.create.mock.calls[0]?.[4]).toBe(false)
  })

  it('Given a create from a client with no header, should tell the use-case astrology is allowed', async () => {
    spies.create.mockResolvedValue(ENTRY)
    const create = probes.find((probe) => probe.method === 'POST')!

    await request(create, NO_HEADER)

    expect(spies.create.mock.calls[0]?.[4]).toBe(true)
  })

  it('Given an edit from a client that does not declare astrology, should tell the use-case so a reading it requests can drop astrology context', async () => {
    spies.update.mockResolvedValue(ENTRY)
    const edit = probes.find((probe) => probe.method === 'PATCH')!

    await request(edit, OMITS_ASTROLOGY)

    expect(spies.update.mock.calls[0]?.[6]).toBe(false)
  })

  it('Given an edit from a client with no header, should tell the use-case astrology is allowed', async () => {
    spies.update.mockResolvedValue(ENTRY)
    const edit = probes.find((probe) => probe.method === 'PATCH')!

    await request(edit, NO_HEADER)

    expect(spies.update.mock.calls[0]?.[6]).toBe(true)
  })

  it('Given no entry today and a client that does not declare astrology, should still answer null', async () => {
    spies.getToday.mockResolvedValue(null)
    const today = probes.find((probe) => probe.url === '/mood-entries/today')!

    const response = await request(today, OMITS_ASTROLOGY)

    expect(response.json()).toBeNull()
  })
})
