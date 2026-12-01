import Fastify from 'fastify'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AWARENESS_CONSENT_VERSIONS } from '@tides/models'
import '../../../core/typebox/register-formats'
import { registerErrorHandler } from '../../../server/api-error-handler/api-error-handler'
import { FakeAwarenessConsents, FakeAwarenessRetention, type FakeConsentSetup } from '../awareness.fixtures'

const world = vi.hoisted(() => ({ consents: null as unknown, retention: null as unknown, flag: true }))

vi.mock('../../../services/auth/auth.middleware', () => ({
  authMiddleware: async (request: { user?: { id: string } }) => {
    request.user = { id: 'user-1' }
  },
}))
vi.mock('../../../services/awareness/config', () => ({
  awarenessConfig: { enabled: () => world.flag },
}))
vi.mock('../repositories/awareness-consent.repository', () => ({
  PrismaAwarenessConsentRepository: class {
    constructor() {
      return world.consents as object
    }
  },
}))

vi.mock('../repositories/awareness-retention.repository', () => ({
  PrismaAwarenessRetentionRepository: class {
    constructor() {
      return world.retention as object
    }
  },
}))


vi.mock('../repositories/awareness-transaction.repository', () => ({
  runAwarenessTransaction: async (_userId: string, work: (stores: object) => Promise<unknown>) =>
    work({ consents: world.consents, retention: world.retention }),
}))

const { awarenessRouter } = await import('./awareness.router')

const CURRENT_EN = { decision: 'granted', locale: 'en', version: AWARENESS_CONSENT_VERSIONS.en.version }

const start = async (consent: FakeConsentSetup = { standing: 'never-chosen' }, flag = true) => {
  const consents = new FakeAwarenessConsents(consent)
  const retention = new FakeAwarenessRetention()
  world.consents = consents
  world.retention = retention
  world.flag = flag
  const app = Fastify()
  registerErrorHandler(app)
  await app.register(awarenessRouter, { prefix: '/awareness' })
  return { app, consents, retention }
}

beforeEach(() => {
  world.flag = true
})

describe('[POST /awareness/consent]', () => {
  it('Given a grant on the current version, should store it, create the state row and answer the view', async () => {
    const { app, consents } = await start()

    const response = await app.inject({ method: 'POST', url: '/awareness/consent', payload: CURRENT_EN })

    expect(response.statusCode).toBe(200)
    expect(response.json()).toMatchObject({ enabled: true, consent: 'granted', offerable: true })
    expect(consents.grants).toHaveLength(1)
  })

  it('Given any non-empty version label, should store the grant', async () => {
    const { app, consents } = await start()

    const response = await app.inject({
      method: 'POST',
      url: '/awareness/consent',
      payload: { ...CURRENT_EN, version: 'awareness-consent:0' },
    })

    expect(response.statusCode).toBe(200)
    expect(consents.grants).toHaveLength(1)
  })

  it('Given an account under 16, should answer 422 and write nothing', async () => {
    const { app, consents } = await start({ standing: 'never-chosen', birthDate: new Date('2012-06-01T00:00:00.000Z') })

    const response = await app.inject({ method: 'POST', url: '/awareness/consent', payload: CURRENT_EN })

    expect(response.statusCode).toBe(422)
    expect(consents.grants).toEqual([])
  })

  it('Given a repeat grant, should write nothing', async () => {
    const { app, consents } = await start({ standing: 'granted' })

    const response = await app.inject({ method: 'POST', url: '/awareness/consent', payload: CURRENT_EN })

    expect(response.statusCode).toBe(200)
    expect(consents.grants).toEqual([])
  })

  it('Given a withdrawal, should keep the grant fields, erase and answer disabled', async () => {
    const { app, consents, retention } = await start({ standing: 'granted' })
    const { grantedAt, version, locale } = consents.record

    const response = await app.inject({
      method: 'POST',
      url: '/awareness/consent',
      payload: { decision: 'withdrawn', locale: 'en', version: 'shown' },
    })

    expect(response.json()).toMatchObject({ enabled: false, consent: 'withdrawn' })
    expect(consents.record).toMatchObject({ grantedAt, version, locale, standing: 'withdrawn' })
    expect(retention.erased).toEqual(['user-1'])
  })

  it('Given a withdrawal with the server flag off, should still withdraw and erase', async () => {
    const { app, consents, retention } = await start({ standing: 'granted' }, false)

    await app.inject({
      method: 'POST',
      url: '/awareness/consent',
      payload: { decision: 'withdrawn', locale: 'en', version: 'shown' },
    })

    expect(consents.record.standing).toBe('withdrawn')
    expect(retention.erased).toEqual(['user-1'])
  })

  it('Given the shown decision, should set only the intro record', async () => {
    const { app, consents } = await start()

    const response = await app.inject({
      method: 'POST',
      url: '/awareness/consent',
      payload: { decision: 'shown', locale: 'en', version: 'awareness-consent:1' },
    })

    expect(response.statusCode).toBe(200)
    expect(consents.introMarks).toHaveLength(1)
    expect(consents.grants).toEqual([])
    expect(consents.record.standing).toBe('never-chosen')
  })

  it('Given the server flag off, should write nothing and offer nothing', async () => {
    const { app, consents } = await start({ standing: 'never-chosen' }, false)

    const response = await app.inject({ method: 'POST', url: '/awareness/consent', payload: CURRENT_EN })

    expect(response.statusCode).toBe(200)
    expect(response.json()).toMatchObject({ enabled: false, offerable: false, consent: 'never-chosen' })
    expect(consents.grants).toEqual([])
  })

  it.each([
    { decision: 'maybe', locale: 'en', version: 'x' },
    { decision: 'granted', locale: 'ca', version: 'x' },
    { decision: 'granted', locale: 'en' },
    { decision: 'granted', locale: 'en', version: '' },
    { decision: 'granted', locale: 'en', version: 'x'.repeat(65) },
  ])('Given the body %j, should answer 400', async (payload) => {
    const { app, consents } = await start()

    const response = await app.inject({ method: 'POST', url: '/awareness/consent', payload })

    expect(response.statusCode).toBe(400)
    expect(consents.grants).toEqual([])
  })
})
