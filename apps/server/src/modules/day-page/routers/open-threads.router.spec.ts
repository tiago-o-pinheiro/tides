import '../../../core/typebox/register-formats'
import Fastify from 'fastify'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const getOpen = vi.fn()
const dropOffer = vi.fn()
vi.mock('../../../services/auth/auth.middleware', () => ({
  authMiddleware: async (request: { user: { id: string } }) => { request.user = { id: 'owner' } },
}))
vi.mock('../use-cases/get-open-threads.use-case', () => ({ GetOpenThreadsUseCase: class { execute = getOpen } }))
vi.mock('../use-cases/drop-thread-offer.use-case', () => ({ DropThreadOfferUseCase: class { execute = dropOffer } }))
const { threadsRouter } = await import('./threads.router')
const { dayPageRouter } = await import('./day-page.router')
const apps: ReturnType<typeof Fastify>[] = []
const build = async () => {
  const app = Fastify()
  apps.push(app)
  app.register(threadsRouter, { prefix: '/threads' })
  app.register(dayPageRouter, { prefix: '/mood-entries' })
  await app.ready()
  return app
}

describe('[3A thread routes]', () => {
  beforeEach(() => {
    getOpen.mockReset().mockResolvedValue({ items: [], nextCursor: null })
    dropOffer.mockReset().mockResolvedValue(undefined)
  })
  afterEach(async () => { await Promise.all(apps.splice(0).map((app) => app.close())) })

  it.each(['', '?limit=1', '?limit=2'])('decodes the bounded limit and scopes the new read to the authenticated owner: %s', async (query) => {
    const app = await build()
    const response = await app.inject(`/threads/open${query}`)
    expect(response.statusCode).toBe(200)
    expect(response.json()).toEqual({ items: [], nextCursor: null })
    expect(getOpen).toHaveBeenCalledExactlyOnceWith('owner', query === '?limit=1' ? 1 : 2)
  })

  it.each(['0', '3', '-1', '1.5', 'bad'])('rejects invalid limits before any read: %s', async (limit) => {
    const app = await build()
    expect((await app.inject(`/threads/open?limit=${limit}`)).statusCode).toBe(400)
    expect(getOpen).not.toHaveBeenCalled()
  })

  it('encodes the source id, nullable choice id, state and capture instant', async () => {
    const item = { sourceEntryId: 'e', label: 'the move', state: 'open', threadId: null, capturedAt: '2026-10-29T10:00:00.000Z' }
    getOpen.mockResolvedValue({ items: [item], nextCursor: null })
    const app = await build()
    expect((await app.inject('/threads/open')).json()).toEqual({ items: [item], nextCursor: null })
  })

  it('drops an unchosen offer through the entry route and returns an empty 204 on repeated requests', async () => {
    const app = await build()
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const response = await app.inject({ method: 'DELETE', url: '/mood-entries/e/thread' })
      expect(response.statusCode).toBe(204)
      expect(response.body).toBe('')
    }
    expect(dropOffer).toHaveBeenCalledWith('owner', 'e')
    expect(getOpen).not.toHaveBeenCalled()
  })
})
