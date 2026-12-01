import rateLimit from '@fastify/rate-limit'
import Fastify from 'fastify'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { registerErrorHandler } from '../../../server/api-error-handler/api-error-handler'

const execute = vi.hoisted(() => vi.fn())

vi.mock('../../../services/auth/auth.middleware', () => ({
  authMiddleware: async (request: { user: { id: string } }) => {
    request.user = { id: 'user-1' }
  },
}))
vi.mock('../use-cases/post-reply.use-case', () => ({
  PostReplyUseCase: class {
    execute = execute
  },
}))

const { dayPageRouter } = await import('./day-page.router')

const EXTRAS = { labels: [], thread: null, replies: [], canReply: true, support: false }
const BODY = { text: 'Fue por la casa.', clientTurnId: 'client-turn-1' }

const build = async () => {
  const baseApp = Fastify()
  await baseApp.register(rateLimit, { global: true, max: 100, timeWindow: '1 minute' })
  registerErrorHandler(baseApp)
  await baseApp.register(dayPageRouter, { prefix: '/mood-entries' })
  await baseApp.ready()
  return baseApp
}

describe('[POST /mood-entries/:id/replies]', () => {
  beforeEach(() => execute.mockReset())

  it('Given a turn, should answer 200 with the day extras', async () => {
    execute.mockResolvedValue({ extras: EXTRAS, raced: false })
    const app = await build()

    const response = await app.inject({ method: 'POST', url: '/mood-entries/e1/replies', payload: BODY })

    expect(response.statusCode).toBe(200)
    expect(response.json()).toEqual(EXTRAS)
    expect(execute.mock.calls[0]?.slice(0, 3)).toEqual(['user-1', 'e1', BODY])
  })

  it('Given a race, should answer 409 with the current state', async () => {
    execute.mockResolvedValue({ extras: EXTRAS, raced: true })
    const app = await build()

    const response = await app.inject({ method: 'POST', url: '/mood-entries/e1/replies', payload: BODY })

    expect(response.statusCode).toBe(409)
    expect(response.json()).toEqual(EXTRAS)
  })

  it('Given an empty text or a short clientTurnId, should answer 400', async () => {
    const app = await build()

    const empty = await app.inject({ method: 'POST', url: '/mood-entries/e1/replies', payload: { ...BODY, text: '' } })
    const short = await app.inject({ method: 'POST', url: '/mood-entries/e1/replies', payload: { ...BODY, clientTurnId: 'x' } })

    expect(empty.statusCode).toBe(400)
    expect(short.statusCode).toBe(400)
    expect(execute).not.toHaveBeenCalled()
  })

  it('Given a seventh post inside a minute, should answer 429', async () => {
    execute.mockResolvedValue({ extras: EXTRAS, raced: false })
    const app = await build()
    const statuses: number[] = []

    for (let i = 0; i < 7; i += 1) {
      const response = await app.inject({ method: 'POST', url: '/mood-entries/e1/replies', payload: BODY })
      statuses.push(response.statusCode)
    }

    expect(statuses).toEqual([200, 200, 200, 200, 200, 200, 429])
  })
})
