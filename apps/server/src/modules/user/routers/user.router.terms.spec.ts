import { FormatRegistry } from '@sinclair/typebox'
import Fastify, { type FastifyInstance } from 'fastify'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { LEGAL_DOCUMENTS_VERSION } from '@tides/models'

FormatRegistry.Set('date-time', (value) => /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/.test(value))
FormatRegistry.Set('date', (value) => /^\d{4}-\d{2}-\d{2}$/.test(value))
FormatRegistry.Set('email', (value) => value.includes('@'))

const USER_ID = 'user-1'
const OUTDATED = 'privacy:1.0|terms:1.0'
const SENT_BY_BUILD_1_2_0 = 'privacy:1.12|terms:1.7'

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

const post = (app: FastifyInstance, payload: Record<string, unknown>) => app.inject({ method: 'POST', url: '/me/terms', payload })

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
    birthDate: null,
    birthTime: null,
    birthPlace: null,
    birthPlaceLat: null,
    birthPlaceLng: null,
    name: null,
    onboardedAt: new Date('2026-01-01T00:00:00.000Z'),
    aiReflectionsEnabled: true,
    resurfacingEnabled: true,
    astrologyEnabled: false,
    dreamJournalEnabled: false,
    isPremium: false,
    trialEndsAt: null,
    natalChart: null,
    reflectionLens: 'gestalt',
    termsAcceptedVersion: null,
    termsAcceptedAt: null,
    termsDeclinedAt: null,
  }
  stored.updates = []
  userDelegate.update.mockClear()
})

describe('[POST /me/terms]', () => {
  it('Given the current version accepted, should stamp it and answer the user with the version and no decline', async () => {
    const app = await buildApp()

    const reply = await post(app, { decision: 'accepted', version: LEGAL_DOCUMENTS_VERSION })

    expect(reply.statusCode).toBe(200)
    expect(stored.updates[0]).toMatchObject({ termsAcceptedVersion: LEGAL_DOCUMENTS_VERSION, termsDeclinedAt: null })
    expect(reply.json()).toMatchObject({ id: USER_ID, termsAcceptedVersion: LEGAL_DOCUMENTS_VERSION, termsDeclinedAt: null })
    await app.close()
  })

  it('Given an outdated version, should answer 422, write nothing and leave /me unchanged', async () => {
    const app = await buildApp()

    const reply = await post(app, { decision: 'accepted', version: OUTDATED })
    const me = await app.inject({ method: 'GET', url: '/me' })

    expect(reply.statusCode).toBe(422)
    expect(stored.updates).toEqual([])
    expect(me.json()).toMatchObject({ termsAcceptedVersion: null, termsDeclinedAt: null })
    await app.close()
  })

  it('Given the 1.2.0 build accepting 1.12 after Not now, should answer 200 with 1.12 accepted and the decline cleared on /me', async () => {
    stored.user = { ...stored.user, termsAcceptedVersion: 'privacy:1.11|terms:1.6', termsDeclinedAt: new Date('2026-10-18T21:00:00.000Z') }
    const app = await buildApp()

    const reply = await post(app, { decision: 'accepted', version: SENT_BY_BUILD_1_2_0 })
    const me = await app.inject({ method: 'GET', url: '/me' })

    expect(reply.statusCode).toBe(200)
    expect(stored.updates).toEqual([
      { termsAcceptedVersion: SENT_BY_BUILD_1_2_0, termsAcceptedAt: expect.any(Date), termsDeclinedAt: null },
    ])
    expect(reply.json()).toMatchObject({ termsAcceptedVersion: SENT_BY_BUILD_1_2_0, termsDeclinedAt: null })
    expect(me.json()).toMatchObject({ termsAcceptedVersion: SENT_BY_BUILD_1_2_0, termsDeclinedAt: null })
    await app.close()
  })

  it('Given a decline, should set termsDeclinedAt once and show it on /me', async () => {
    const app = await buildApp()

    const first = await post(app, { decision: 'declined', version: LEGAL_DOCUMENTS_VERSION })
    const firstInstant = first.json().termsDeclinedAt
    const second = await post(app, { decision: 'declined', version: LEGAL_DOCUMENTS_VERSION })
    const me = await app.inject({ method: 'GET', url: '/me' })

    expect(first.statusCode).toBe(200)
    expect(firstInstant).toEqual(expect.any(String))
    expect(second.json().termsDeclinedAt).toBe(firstInstant)
    expect(stored.updates).toHaveLength(1)
    expect(me.json()).toMatchObject({ termsAcceptedVersion: null, termsDeclinedAt: firstInstant })
    await app.close()
  })

  it('Given a decline and then an accept of the current version, should clear the decline on /me', async () => {
    const app = await buildApp()

    await post(app, { decision: 'declined', version: LEGAL_DOCUMENTS_VERSION })
    const reply = await post(app, { decision: 'accepted', version: LEGAL_DOCUMENTS_VERSION })

    expect(reply.json()).toMatchObject({ termsAcceptedVersion: LEGAL_DOCUMENTS_VERSION, termsDeclinedAt: null })
    await app.close()
  })

  it('Given the current version already accepted, should ignore a decline', async () => {
    stored.user = { ...stored.user, termsAcceptedVersion: LEGAL_DOCUMENTS_VERSION }
    const app = await buildApp()

    const reply = await post(app, { decision: 'declined', version: LEGAL_DOCUMENTS_VERSION })

    expect(stored.updates).toEqual([])
    expect(reply.json()).toMatchObject({ termsAcceptedVersion: LEGAL_DOCUMENTS_VERSION, termsDeclinedAt: null })
    await app.close()
  })

  it.each([{ decision: 'maybe', version: 'x' }, { decision: 'accepted' }, { decision: 'accepted', version: '' }])(
    'Given the body %j, should answer 400',
    async (payload) => {
      const app = await buildApp()

      expect((await post(app, payload)).statusCode).toBe(400)
      expect(stored.updates).toEqual([])
      await app.close()
    },
  )
})
