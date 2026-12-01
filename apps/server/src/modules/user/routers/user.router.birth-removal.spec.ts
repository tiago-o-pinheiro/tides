import { FormatRegistry } from '@sinclair/typebox'
import Fastify, { type FastifyInstance } from 'fastify'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))
FormatRegistry.Set('date', (value) => /^\d{4}-\d{2}-\d{2}$/.test(value))
FormatRegistry.Set('email', (value) => value.includes('@'))

const USER_ID = 'user-1'

const BARCELONA = {
  birthDate: new Date('1989-07-16T00:00:00.000Z'),
  birthTime: '15:50',
  birthPlace: 'Barcelona, Spain',
  birthPlaceLat: 41.3874,
  birthPlaceLng: 2.1686,
}

const stored = vi.hoisted(() => ({
  user: {} as Record<string, unknown>,
  updates: [] as Record<string, unknown>[],
}))

vi.mock('../../../services/auth/auth.middleware', () => ({
  authMiddleware: vi.fn(async (request: { user: { id: string } }) => {
    request.user = { id: USER_ID }
  }),
}))

const userDelegate = vi.hoisted(() => ({
  findUnique: vi.fn(async () => stored.user),
  update: vi.fn(async ({ data }: { data: Record<string, unknown> }) => {
    stored.updates.push(data)
    stored.user = { ...stored.user, ...data }
    return stored.user
  }),
}))

vi.mock('../../../services/db/prisma', () => ({
  prisma: {
    user: userDelegate,
    insightItem: { deleteMany: vi.fn(async () => ({ count: 0 })) },
    moodEntry: { count: vi.fn(async () => 0) },
  },
}))

const { registerErrorHandler } = await import('../../../server/api-error-handler/api-error-handler')
const { userRouter } = await import('./user.router')

const buildApp = async (): Promise<FastifyInstance> => {
  const app = Fastify()
  registerErrorHandler(app)
  await app.register(userRouter, { prefix: '/me' })
  await app.ready()
  return app
}

const REMOVAL_PAYLOAD = {
  birthDate: null,
  birthTime: null,
  birthPlace: null,
  birthPlaceLat: null,
  birthPlaceLng: null,
  astrologyEnabled: false,
}

beforeEach(() => {
  stored.user = {
    id: USER_ID,
    email: 'someone@example.com',
    language: 'en',
    theme: 'dark',
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    locationLabel: null,
    locationLat: null,
    locationLng: null,
    name: null,
    onboardedAt: new Date('2026-01-01T00:00:00.000Z'),
    aiReflectionsEnabled: true,
    resurfacingEnabled: true,
    astrologyEnabled: true,
    isPremium: false,
    trialEndsAt: null,
    natalChart: null,
    reflectionLens: 'gestalt',
    ...BARCELONA,
  }
  stored.updates = []
  userDelegate.update.mockClear()
  userDelegate.findUnique.mockClear()
})

// These go through a real Fastify instance on purpose. The use-case's own spec
// calls execute() with literal nulls, which the wire never delivers: Fastify's
// ajv coerces a JSON null to '' for a string branch and to 0 for a number
// branch of a nullable union. A removal that passed at the use-case layer
// answered 409 BIRTH_DATA_LOCKED over HTTP for that reason alone.
describe('[PATCH /me] removing birth details over the wire', () => {
  it('Given a locked birthPlace, when the removal payload arrives as JSON, should clear every birth field', async () => {
    const app = await buildApp()

    const reply = await app.inject({ method: 'PATCH', url: '/me', payload: REMOVAL_PAYLOAD })

    expect(reply.statusCode).toBe(200)
    expect(reply.json()).toMatchObject({
      birthDate: null,
      birthTime: null,
      birthPlace: null,
      birthPlaceLat: null,
      birthPlaceLng: null,
      astrologyEnabled: false,
    })
    await app.close()
  })

  it('Given a locked birthPlace, when the removal payload arrives as JSON, should persist null coordinates rather than a coerced zero', async () => {
    const app = await buildApp()

    await app.inject({ method: 'PATCH', url: '/me', payload: REMOVAL_PAYLOAD })

    expect(stored.updates[0]).toMatchObject({
      birthPlace: null,
      birthPlaceLat: null,
      birthPlaceLng: null,
    })
    await app.close()
  })

  it('Given a locked birthPlace, when a different place is sent over the wire, should still reject it as locked', async () => {
    const app = await buildApp()

    const reply = await app.inject({
      method: 'PATCH',
      url: '/me',
      payload: { birthPlace: 'Lisbon, Portugal', birthPlaceLat: 38.72, birthPlaceLng: -9.14 },
    })

    expect(reply.statusCode).toBe(409)
    expect(reply.json()).toMatchObject({ code: 'BIRTH_DATA_LOCKED' })
    expect(userDelegate.update).not.toHaveBeenCalled()
    await app.close()
  })

  it('Given a locked birthPlace, when a blank label carries new coordinates, should clear rather than smuggle the coordinates past the lock', async () => {
    const app = await buildApp()

    const reply = await app.inject({
      method: 'PATCH',
      url: '/me',
      payload: { birthPlace: '', birthPlaceLat: 38.72, birthPlaceLng: -9.14 },
    })

    expect(reply.statusCode).toBe(200)
    expect(stored.updates[0]).toMatchObject({
      birthPlace: null,
      birthPlaceLat: null,
      birthPlaceLng: null,
    })
    await app.close()
  })

  it('Given the astrology switch alone, when it is sent over the wire, should save without touching birth data', async () => {
    const app = await buildApp()

    const reply = await app.inject({
      method: 'PATCH',
      url: '/me',
      payload: { astrologyEnabled: false },
    })

    expect(reply.statusCode).toBe(200)
    expect(stored.updates[0]).toEqual({ astrologyEnabled: false })
    await app.close()
  })
})
