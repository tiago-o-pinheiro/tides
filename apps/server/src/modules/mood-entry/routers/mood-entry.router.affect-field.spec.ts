import { FormatRegistry } from '@sinclair/typebox'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import Fastify from 'fastify'
import type { TypeBoxTypeProvider } from '@fastify/type-provider-typebox'
import { StatusCodes } from 'http-status-codes'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))

const { verifyAccessTokenSpy, userGetUniqueSpy, sessionUpdateManySpy, getAffectFieldSpy } =
  vi.hoisted(() => ({
    verifyAccessTokenSpy: vi.fn(),
    userGetUniqueSpy: vi.fn(),
    sessionUpdateManySpy: vi.fn(),
    getAffectFieldSpy: vi.fn(),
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

vi.mock('../use-cases/get-affect-field.use-case', () => ({
  GetAffectFieldUseCase: class {
    execute = getAffectFieldSpy
  },
}))

import { moodEntryRouter } from './mood-entry.router'
import { registerErrorHandler } from '../../../server/api-error-handler/api-error-handler'

const VALID_TOKEN = 'a-valid-access-token'

const buildApp = async () => {
  const baseApp = Fastify({ logger: false })
  registerErrorHandler(baseApp)
  const app = baseApp.withTypeProvider<TypeBoxTypeProvider>()
  await app.register(moodEntryRouter, { prefix: '/mood-entries' })
  await baseApp.ready()
  return baseApp
}

const requestField = async (headers: Record<string, string>, url = '/mood-entries/field') => {
  const app = await buildApp()
  const response = await app.inject({ method: 'GET', url, headers })
  await app.close()
  return response
}

describe('[moodEntryRouter] GET /mood-entries/field', () => {
  beforeEach(() => {
    verifyAccessTokenSpy.mockReset()
    verifyAccessTokenSpy.mockImplementation(async (token: string) => {
      if (token !== VALID_TOKEN) throw new Error('bad token')
      return { userId: 'user-1', tokenVersion: 1 }
    })
    userGetUniqueSpy.mockReset()
    userGetUniqueSpy.mockResolvedValue({ tokenVersion: 1 })
    sessionUpdateManySpy.mockReset()
    sessionUpdateManySpy.mockResolvedValue({ count: 0 })
    getAffectFieldSpy.mockReset()
    getAffectFieldSpy.mockResolvedValue({ entries: [], truncated: false })
  })

  it('Given no Authorization header, should refuse the archive and never reach the use-case', async () => {
    const response = await requestField({})

    expect(response.statusCode).toBe(StatusCodes.UNAUTHORIZED)
    expect(getAffectFieldSpy).not.toHaveBeenCalled()
  })

  it('Given an invalid access token, should refuse the archive and never reach the use-case', async () => {
    const response = await requestField({ authorization: 'Bearer not-a-token' })

    expect(response.statusCode).toBe(StatusCodes.UNAUTHORIZED)
    expect(getAffectFieldSpy).not.toHaveBeenCalled()
  })

  it("Given a query naming another user, should read the archive of the token's user only", async () => {
    const response = await requestField(
      { authorization: `Bearer ${VALID_TOKEN}` },
      '/mood-entries/field?userId=user-2',
    )

    expect(response.statusCode).toBe(StatusCodes.OK)
    expect(getAffectFieldSpy).toHaveBeenCalledTimes(1)
    expect(getAffectFieldSpy).toHaveBeenCalledWith('user-1')
  })

  it('Given a row that still carries what the user wrote, should serialise neither descriptor nor reflection onto the wire', async () => {
    getAffectFieldSpy.mockResolvedValue({
      entries: [
        {
          id: 'entry-1',
          capturedAt: '2026-07-01T20:00:00.000Z',
          intensity: 3,
          moodSlot: 2,
          descriptor: 'okay',
          reflection: 'a private sentence',
        },
      ],
      truncated: false,
    })

    const response = await requestField({ authorization: `Bearer ${VALID_TOKEN}` })

    expect(response.json()).toEqual({
      entries: [
        { id: 'entry-1', capturedAt: '2026-07-01T20:00:00.000Z', intensity: 3, moodSlot: 2 },
      ],
      truncated: false,
    })
    expect(response.body).not.toContain('a private sentence')
  })

  it('Given an unplaced entry, should serialise its null slot rather than drop the row', async () => {
    getAffectFieldSpy.mockResolvedValue({
      entries: [
        { id: 'entry-1', capturedAt: '2026-07-01T20:00:00.000Z', intensity: 4, moodSlot: null },
      ],
      truncated: false,
    })

    const response = await requestField({ authorization: `Bearer ${VALID_TOKEN}` })

    expect(response.json().entries).toEqual([
      { id: 'entry-1', capturedAt: '2026-07-01T20:00:00.000Z', intensity: 4, moodSlot: null },
    ])
  })
})
