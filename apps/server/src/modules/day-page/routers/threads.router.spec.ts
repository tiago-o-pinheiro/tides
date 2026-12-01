import '../../../core/typebox/register-formats'
import Fastify from 'fastify'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const setChoice = vi.fn()
const getKept = vi.fn()
const drop = vi.fn()
const getOpen = vi.fn()
const dropOffer = vi.fn()

vi.mock('../../../services/auth/auth.middleware', () => ({
  authMiddleware: async (request: { user: { id: string } }) => {
    request.user = { id: 'user-1' }
  },
}))
vi.mock('../use-cases/set-thread-choice.use-case', () => ({
  SetThreadChoiceUseCase: class {
    execute = setChoice
  },
}))
vi.mock('../use-cases/get-kept-thread.use-case', () => ({
  GetKeptThreadUseCase: class {
    execute = getKept
  },
}))
vi.mock('../use-cases/drop-thread.use-case', () => ({
  DropThreadUseCase: class {
    execute = drop
  },
}))

vi.mock('../use-cases/get-open-threads.use-case', () => ({ GetOpenThreadsUseCase: class { execute = getOpen } }))
vi.mock('../use-cases/drop-thread-offer.use-case', () => ({ DropThreadOfferUseCase: class { execute = dropOffer } }))

const { dayPageRouter } = await import('./day-page.router')
const { threadsRouter } = await import('./threads.router')

const build = async () => {
  const app = Fastify()
  app.register(dayPageRouter, { prefix: '/mood-entries' })
  app.register(threadsRouter, { prefix: '/threads' })
  await app.ready()
  return app
}

describe('[thread routes]', () => {
  beforeEach(() => {
    for (const mock of [setChoice, getKept, drop, getOpen, dropOffer]) mock.mockReset()
  })

  it('Given PUT /mood-entries/:id/thread, should return the offer', async () => {
    setChoice.mockResolvedValue({ label: 'the move', state: 'kept', threadId: 't1' })
    const app = await build()

    const response = await app.inject({ method: 'PUT', url: '/mood-entries/e1/thread', payload: { choice: 'keep' } })

    expect(response.statusCode).toBe(200)
    expect(response.json()).toEqual({ label: 'the move', state: 'kept', threadId: 't1' })
    expect(setChoice).toHaveBeenCalledWith('user-1', 'e1', { choice: 'keep' })
  })

  it('Given GET /threads/kept with nothing kept, should return null', async () => {
    getKept.mockResolvedValue(null)
    const app = await build()

    const response = await app.inject({ method: 'GET', url: '/threads/kept' })

    expect(response.statusCode).toBe(200)
    expect(response.body).toBe('null')
  })

  it('Given DELETE /threads/:id, should answer 204 with no body', async () => {
    drop.mockResolvedValue(undefined)
    const app = await build()

    const response = await app.inject({ method: 'DELETE', url: '/threads/t1' })

    expect(response.statusCode).toBe(204)
    expect(response.body).toBe('')
    expect(drop).toHaveBeenCalledWith('user-1', 't1')
  })
})

describe('3A thread routes', () => {
  it('decodes the limit and preserves the exact open/kept envelope', async () => {
    const result = { items: [{ sourceEntryId: 'e', label: 'the move', state: 'open', threadId: null, capturedAt: '2026-10-29T10:00:00Z' }], nextCursor: null }
    getOpen.mockResolvedValue(result)
    const app = await build()
    try {
      const response = await app.inject('/threads/open?limit=1')
      expect(response.statusCode).toBe(200)
      expect(response.json()).toEqual(result)
      expect(getOpen).toHaveBeenCalledWith('user-1', 1)
    } finally { await app.close() }
  })
  it.each(['0', '3', 'word'])('rejects an invalid limit %s before any read', async (limit) => {
    getOpen.mockClear()
    const app = await build()
    try {
      const response = await app.inject(`/threads/open?limit=${limit}`)
      expect(response.statusCode).toBe(400)
      expect(getOpen).not.toHaveBeenCalled()
    } finally { await app.close() }
  })
  it('drops an owned entry offer without changing the shipped PUT and thread DELETE contracts', async () => {
    dropOffer.mockResolvedValue(undefined)
    const app = await build()
    try {
      const response = await app.inject({ method: 'DELETE', url: '/mood-entries/e/thread' })
      expect(response.statusCode).toBe(204)
      expect(response.body).toBe('')
      expect(dropOffer).toHaveBeenCalledWith('user-1', 'e')
    } finally { await app.close() }
  })
})
