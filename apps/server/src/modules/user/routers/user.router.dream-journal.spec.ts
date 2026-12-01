import { FormatRegistry } from '@sinclair/typebox'
import Fastify, { type FastifyInstance } from 'fastify'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))
FormatRegistry.Set('date', (value) => /^\d{4}-\d{2}-\d{2}$/.test(value))
FormatRegistry.Set('email', (value) => value.includes('@'))

const USER_ID = 'user-1'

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

const ADDITIVE_ME_KEYS = [
  'dreamJournalEnabled',
  'awarenessConsent',
  'awarenessOfferable',
  'awarenessIntroShown',
  'termsAcceptedVersion',
  'termsDeclinedAt',
  'voiceTranscribeEnabled',
]

const SHIPPED_1_1_ME_KEYS = [
  'id',
  'email',
  'language',
  'theme',
  'createdAt',
  'locationLabel',
  'locationLat',
  'locationLng',
  'birthDate',
  'birthTime',
  'birthPlace',
  'birthPlaceLat',
  'birthPlaceLng',
  'name',
  'onboardedAt',
  'aiReflectionsEnabled',
  'resurfacingEnabled',
  'astrologyEnabled',
  'isPremium',
  'trialEndsAt',
  'paywallEnabled',
  'questionsEnabled',
  'entryCount',
  'natalChart',
  'reflectionLens',
].sort()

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
  }
  stored.updates = []
  userDelegate.update.mockClear()
})

describe('[PATCH /me] the dream journal switch', () => {
  it('Given the switch turned on, should persist it and answer with it on', async () => {
    const app = await buildApp()

    const reply = await app.inject({
      method: 'PATCH',
      url: '/me',
      payload: { dreamJournalEnabled: true },
    })

    expect(reply.statusCode).toBe(200)
    expect(stored.updates[0]).toEqual({ dreamJournalEnabled: true })
    expect(reply.json().dreamJournalEnabled).toBe(true)
    await app.close()
  })

  it('Given the switch turned off, should persist the refusal', async () => {
    stored.user = { ...stored.user, dreamJournalEnabled: true }
    const app = await buildApp()

    const reply = await app.inject({
      method: 'PATCH',
      url: '/me',
      payload: { dreamJournalEnabled: false },
    })

    expect(stored.updates[0]).toEqual({ dreamJournalEnabled: false })
    expect(reply.json().dreamJournalEnabled).toBe(false)
    await app.close()
  })
})

describe('[/me] the contract with shipped 1.1 clients', () => {
  it('Given a 1.1 patch that never mentions dreams, should leave the switch untouched', async () => {
    const app = await buildApp()

    const reply = await app.inject({
      method: 'PATCH',
      url: '/me',
      payload: { aiReflectionsEnabled: false, resurfacingEnabled: false, language: 'es' },
    })

    expect(reply.statusCode).toBe(200)
    expect(stored.updates[0]).not.toHaveProperty('dreamJournalEnabled')
    await app.close()
  })

  it('Given GET /me, should keep every key a 1.1 client reads and add only the dream switch', async () => {
    const app = await buildApp()

    const reply = await app.inject({ method: 'GET', url: '/me' })
    const keys = Object.keys(reply.json()).sort()

    expect(reply.statusCode).toBe(200)
    expect(keys.filter((key) => !ADDITIVE_ME_KEYS.includes(key))).toEqual(SHIPPED_1_1_ME_KEYS)
    expect(keys).toContain('dreamJournalEnabled')
    expect(reply.json().dreamJournalEnabled).toBe(false)
    await app.close()
  })

  it('Given a 1.1 patch, should answer with every 1.1 key at its 1.1 type', async () => {
    const app = await buildApp()

    const reply = await app.inject({ method: 'PATCH', url: '/me', payload: { language: 'pt-br' } })
    const body = reply.json()

    expect(Object.keys(body).filter((key) => !ADDITIVE_ME_KEYS.includes(key)).sort()).toEqual(
      SHIPPED_1_1_ME_KEYS,
    )
    expect(typeof body.aiReflectionsEnabled).toBe('boolean')
    expect(typeof body.resurfacingEnabled).toBe('boolean')
    expect(typeof body.astrologyEnabled).toBe('boolean')
    expect(typeof body.entryCount).toBe('number')
    await app.close()
  })
})
