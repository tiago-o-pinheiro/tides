import { FormatRegistry } from '@sinclair/typebox'
import Fastify, { type FastifyInstance } from 'fastify'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))

const USER_ID = 'user-1'

const stored = vi.hoisted(() => ({
  consent: null as Record<string, unknown> | null,
  rows: [] as Record<string, unknown>[],
  updates: [] as Record<string, unknown>[],
  creates: [] as Record<string, unknown>[],
}))

const authMiddleware = vi.hoisted(() =>
  vi.fn(async (request: { user: { id: string } }) => {
    request.user = { id: USER_ID }
  }),
)

vi.mock('../../../services/auth/auth.middleware', () => ({ authMiddleware }))

const questionSetResponseDelegate = vi.hoisted(() => ({
  findMany: vi.fn(async () => stored.rows),
  deleteMany: vi.fn(async () => {
    stored.rows = []
  }),
  create: vi.fn(async ({ data }: { data: Record<string, unknown> }) => {
    stored.creates.push(data)
    const row = { ...data, id: 'response-1', createdAt: new Date('2026-09-01T09:00:00.000Z') }
    stored.rows = [row]
    return row
  }),
}))

const userDelegate = vi.hoisted(() => ({
  findUnique: vi.fn(async () => stored.consent),
  update: vi.fn(async ({ data }: { data: Record<string, unknown> }) => {
    stored.updates.push(data)
    stored.consent = {
      questionsConsentAt: data.questionsConsentAt,
      questionsConsentVersion: data.questionsConsentVersion,
      questionsConsentDecision: data.questionsConsentDecision,
    }
    return stored.consent
  }),
}))

vi.mock('../../../services/db/prisma', () => ({
  prisma: {
    user: userDelegate,
    questionSetResponse: questionSetResponseDelegate,
    $transaction: vi.fn(async (fn: (tx: unknown) => Promise<unknown>) =>
      fn({ questionSetResponse: questionSetResponseDelegate }),
    ),
  },
}))

const { registerErrorHandler } = await import('../../../server/api-error-handler/api-error-handler')
const { questionsRouter } = await import('./questions.router')

const keptBody = {
  outcome: 'kept',
  itemSetVersion: 'items:1',
  consentVersion: 'consent:999',
  answers: [{ itemId: 'tempo', kind: 'answered', optionId: 'blurred' }],
}

type RegisteredRoute = { method: string; url: string; exempt: boolean }

const buildApp = async (): Promise<{ app: FastifyInstance; routes: RegisteredRoute[] }> => {
  const app = Fastify()
  const routes: RegisteredRoute[] = []
  registerErrorHandler(app)
  app.addHook('onRoute', (route) => {
    const methods = Array.isArray(route.method) ? route.method : [route.method]
    for (const method of methods) {
      routes.push({
        method,
        url: route.url,
        exempt: route.config?.questionsConsentExempt === true,
      })
    }
  })
  await app.register(questionsRouter, { prefix: '/questions' })
  await app.ready()
  return { app, routes }
}

beforeEach(() => {
  // Every test below states the flag it runs under, because the default is dark
  // and a suite that inherited it would prove the gate by proving nothing.
  vi.stubEnv('QUESTIONS_ENABLED', 'true')
  stored.consent = null
  stored.rows = []
  stored.updates = []
  stored.creates = []
  questionSetResponseDelegate.create.mockClear()
  questionSetResponseDelegate.deleteMany.mockClear()
  userDelegate.findUnique.mockClear()
  userDelegate.update.mockClear()
  authMiddleware.mockClear()
})

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('[questions router] the gate is on the server, not on the surface', () => {
  it('Given a user with no consent record, should refuse a write that reaches the endpoint directly', async () => {
    const { app } = await buildApp()

    const reply = await app.inject({
      method: 'POST',
      url: '/questions/responses',
      payload: keptBody,
    })

    expect(reply.statusCode).toBe(403)
    expect(reply.json()).toMatchObject({ code: 'QUESTIONS_CONSENT_MISSING' })
    expect(questionSetResponseDelegate.create).not.toHaveBeenCalled()
  })

  it('Given a user who refused, should refuse the same write', async () => {
    stored.consent = {
      questionsConsentAt: new Date('2026-08-01T10:00:00.000Z'),
      questionsConsentVersion: 'consent:2',
      questionsConsentDecision: 'refused',
    }
    const { app } = await buildApp()

    const reply = await app.inject({
      method: 'POST',
      url: '/questions/responses',
      payload: keptBody,
    })

    expect(reply.statusCode).toBe(403)
    expect(questionSetResponseDelegate.create).not.toHaveBeenCalled()
  })

  it('Given consent recorded through the endpoint first, should then accept the write and store the version the server holds', async () => {
    const { app } = await buildApp()

    const consented = await app.inject({
      method: 'POST',
      url: '/questions/consent',
      payload: { decision: 'granted', consentVersion: 'consent:2' },
    })
    expect(consented.statusCode).toBe(200)
    expect(consented.json()).toMatchObject({ consentStanding: 'granted' })

    const written = await app.inject({
      method: 'POST',
      url: '/questions/responses',
      payload: keptBody,
    })

    expect(written.statusCode).toBe(200)
    expect(stored.creates[0]).toMatchObject({ consentVersion: 'consent:2' })
  })

  it('Given a user with no consent record, should still answer the state call so the client can learn it has none', async () => {
    const { app } = await buildApp()

    const reply = await app.inject({ method: 'GET', url: '/questions/state' })

    expect(reply.statusCode).toBe(200)
    expect(reply.json()).toEqual({
      holdsAnswers: false,
      answeredItemCount: 0,
      respondedAt: null,
      consentStanding: 'never-asked',
      consentDecidedAt: null,
      consentVersion: null,
    })
  })
})

describe('[questions router] what is exempt is exactly what has to be', () => {
  it('Given every registered route, should exempt only the consent write and the state read — HEAD is the state read, added by Fastify beside its GET', async () => {
    const { routes } = await buildApp()

    expect(
      routes
        .filter((route) => route.exempt)
        .map((route) => `${route.method} ${route.url}`)
        .sort(),
    ).toEqual(['GET /questions/state', 'HEAD /questions/state', 'POST /questions/consent'])
  })

  it('Given every registered route, should leave every other one gated — an unlisted route is closed, never open', async () => {
    const { routes } = await buildApp()

    expect(
      routes
        .filter((route) => !route.exempt)
        .map((route) => `${route.method} ${route.url}`)
        .sort(),
    ).toEqual(['POST /questions/responses'])
  })
})


describe('[questions router] the kill switch is the server, not the surface', () => {
  const darken = (): void => {
    vi.stubEnv('QUESTIONS_ENABLED', 'false')
  }

  it('Given the feature is dark, should refuse the state read as absent', async () => {
    darken()
    const { app } = await buildApp()

    const reply = await app.inject({ method: 'GET', url: '/questions/state' })

    expect(reply.statusCode).toBe(404)
    expect(reply.json()).toMatchObject({ code: 'QUESTIONS_UNAVAILABLE' })
  })

  it('Given the feature is dark, should refuse the consent write — no decision is recorded for something no one can reach', async () => {
    darken()
    const { app } = await buildApp()

    const reply = await app.inject({
      method: 'POST',
      url: '/questions/consent',
      payload: { decision: 'granted', consentVersion: 'consent:2' },
    })

    expect(reply.statusCode).toBe(404)
    expect(reply.json()).toMatchObject({ code: 'QUESTIONS_UNAVAILABLE' })
    expect(userDelegate.update).not.toHaveBeenCalled()
    expect(stored.consent).toBeNull()
  })

  it('Given the feature is dark and a granted consent is already stored, should still refuse the response write', async () => {
    stored.consent = {
      questionsConsentAt: new Date('2026-08-01T10:00:00.000Z'),
      questionsConsentVersion: 'consent:2',
      questionsConsentDecision: 'granted',
    }
    darken()
    const { app } = await buildApp()

    const reply = await app.inject({
      method: 'POST',
      url: '/questions/responses',
      payload: keptBody,
    })

    expect(reply.statusCode).toBe(404)
    expect(reply.json()).toMatchObject({ code: 'QUESTIONS_UNAVAILABLE' })
    expect(questionSetResponseDelegate.create).not.toHaveBeenCalled()
  })

  it('Given the feature is dark, should refuse before the token is read — nothing behind the gate runs', async () => {
    darken()
    const { app } = await buildApp()

    await app.inject({ method: 'GET', url: '/questions/state' })
    await app.inject({
      method: 'POST',
      url: '/questions/responses',
      payload: keptBody,
    })

    expect(authMiddleware).not.toHaveBeenCalled()
    expect(userDelegate.findUnique).not.toHaveBeenCalled()
  })

  it('Given the feature is dark and a set is already held, should leave it where it is — the switch hides the offer, it never erases an answer', async () => {
    stored.rows = [
      {
        id: 'response-1',
        userId: USER_ID,
        itemSetVersion: 'items:1',
        consentVersion: 'consent:2',
        createdAt: new Date('2026-08-20T09:00:00.000Z'),
      },
    ]
    darken()
    const { app } = await buildApp()

    await app.inject({ method: 'GET', url: '/questions/state' })
    await app.inject({
      method: 'POST',
      url: '/questions/responses',
      payload: keptBody,
    })

    expect(questionSetResponseDelegate.deleteMany).not.toHaveBeenCalled()
    expect(stored.rows).toHaveLength(1)
  })

  it('Given the feature is lit again, should answer the state read it refused while dark', async () => {
    vi.stubEnv('QUESTIONS_ENABLED', 'true')
    const { app } = await buildApp()

    const reply = await app.inject({ method: 'GET', url: '/questions/state' })

    expect(reply.statusCode).toBe(200)
  })
})
