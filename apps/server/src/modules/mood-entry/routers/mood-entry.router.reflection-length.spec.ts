import { FormatRegistry } from '@sinclair/typebox'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import Fastify from 'fastify'
import type { TypeBoxTypeProvider } from '@fastify/type-provider-typebox'
import { StatusCodes } from 'http-status-codes'
import { REFLECTION_MAX_LENGTH } from '@tides/models'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))

const spies = vi.hoisted(() => ({
  verifyAccessToken: vi.fn(),
  userGetUnique: vi.fn(),
  sessionUpdateMany: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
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

import { moodEntryRouter } from './mood-entry.router'
import { registerErrorHandler } from '../../../server/api-error-handler/api-error-handler'
import { registerClientCapabilities } from '../../../core/client-capability/client-capability'

const LONGEST_REFLECTION = 'a'.repeat(REFLECTION_MAX_LENGTH)
const ONE_TOO_LONG = 'a'.repeat(REFLECTION_MAX_LENGTH + 1)

const CREATE_BODY = {
  intensity: 3,
  moodSlot: 1,
  descriptor: 'at ease',
  reflection: 'the train was late',
  capturedAt: '2026-10-09T18:40:00.000Z',
  moonPhase: null,
  clientTimeZone: 'Europe/Madrid',
}

const ENTRY = {
  id: 'entry-1',
  userId: 'user-1',
  intensity: 3,
  moodSlot: 1,
  descriptor: 'at ease',
  reflection: LONGEST_REFLECTION,
  capturedAt: '2026-10-09T18:40:00.000Z',
  weather: null,
  moonPhase: null,
  moonSign: null,
  createdAt: '2026-10-09T18:40:01.000Z',
  updatedAt: '2026-10-09T18:40:01.000Z',
}

const clientHeaders = (appVersion: string): Record<string, string> => ({
  'x-tides-features': 'dreams,essays',
  'x-tides-platform': 'android',
  'x-tides-app-version': appVersion,
})

const inject = async (
  method: 'POST' | 'PATCH',
  url: string,
  payload: Record<string, unknown>,
  headers: Record<string, string> = {},
) => {
  const baseApp = Fastify({ logger: false })
  registerErrorHandler(baseApp)
  registerClientCapabilities(baseApp)
  const app = baseApp.withTypeProvider<TypeBoxTypeProvider>()
  await app.register(moodEntryRouter, { prefix: '/mood-entries' })
  await baseApp.ready()
  const response = await baseApp.inject({
    method,
    url,
    headers: { authorization: 'Bearer token', ...headers },
    payload,
  })
  await baseApp.close()
  return response
}

const sendsUntruncatedArgument = (): unknown => spies.update.mock.calls[0]?.[5]

describe('[moodEntryRouter] the 5,000-character reflection', () => {
  beforeEach(() => {
    spies.verifyAccessToken.mockReset().mockResolvedValue({ userId: 'user-1', tokenVersion: 1 })
    spies.userGetUnique.mockReset().mockResolvedValue({ tokenVersion: 1 })
    spies.sessionUpdateMany.mockReset().mockResolvedValue({ count: 0 })
    spies.create.mockReset().mockResolvedValue(ENTRY)
    spies.update.mockReset().mockResolvedValue(ENTRY)
  })

  it('Given a create with a reflection at the limit, should accept it whole', async () => {
    const response = await inject('POST', '/mood-entries', {
      ...CREATE_BODY,
      reflection: LONGEST_REFLECTION,
    })

    expect(response.statusCode).toBe(StatusCodes.CREATED)
    expect(spies.create.mock.calls[0]?.[1]).toMatchObject({ reflection: LONGEST_REFLECTION })
  })

  it('Given a create one character over the limit, should refuse it before the use-case', async () => {
    const response = await inject('POST', '/mood-entries', { ...CREATE_BODY, reflection: ONE_TOO_LONG })

    expect(response.statusCode).toBe(StatusCodes.BAD_REQUEST)
    expect(spies.create).not.toHaveBeenCalled()
  })

  it('Given an edit with a reflection at the limit, should accept it whole', async () => {
    const response = await inject('PATCH', '/mood-entries/entry-1', { reflection: LONGEST_REFLECTION })

    expect(response.statusCode).toBe(StatusCodes.OK)
    expect(spies.update.mock.calls[0]?.[2]).toEqual({ reflection: LONGEST_REFLECTION })
  })

  it('Given an edit one character over the limit, should refuse it before the use-case', async () => {
    const response = await inject('PATCH', '/mood-entries/entry-1', { reflection: ONE_TOO_LONG })

    expect(response.statusCode).toBe(StatusCodes.BAD_REQUEST)
    expect(spies.update).not.toHaveBeenCalled()
  })

  it('Given a stored reflection at the limit, should send it whole to a shipped client', async () => {
    const response = await inject('POST', '/mood-entries', CREATE_BODY, clientHeaders('1.2.0'))

    expect(response.json()).toMatchObject({ reflection: LONGEST_REFLECTION })
  })

  it.each([
    ['a client sending no capability headers', {}, false],
    ['a shipped 1.2.0 client', clientHeaders('1.2.0'), false],
    ['a 1.3.0 client', clientHeaders('1.3.0'), true],
  ])(
    'Given an edit from %s, should tell the use-case whether it sends the whole reflection',
    async (_label, headers, expected) => {
      await inject('PATCH', '/mood-entries/entry-1', { reflection: 'a quiet afternoon' }, headers)

      expect(sendsUntruncatedArgument()).toBe(expected)
    },
  )
})
