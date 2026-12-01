import Fastify from 'fastify'
import { describe, expect, it, vi } from 'vitest'
const execute = vi.fn()
const auth = vi.fn(async (request: { user: { id: string } }) => { request.user = { id: 'owner' } })
vi.mock('../../../services/auth/auth.middleware', () => ({ authMiddleware: auth }))
vi.mock('../use-cases/get-echoes-overview.use-case', () => ({ GetEchoesOverviewUseCase: class { execute = execute } }))
const { echoesRouter } = await import('./echoes.router')

describe('GET /echoes/overview', () => {
  it('authenticates and encodes the owner-scoped overview', async () => {
    const result = { themes: [], people: [], places: [], firstDayKey: null }
    execute.mockResolvedValue(result)
    const app = Fastify()
    app.register(echoesRouter, { prefix: '/echoes' })
    try {
      const response = await app.inject('/echoes/overview')
      expect(response.statusCode).toBe(200)
      expect(response.json()).toEqual(result)
      expect(auth).toHaveBeenCalledOnce()
      expect(execute).toHaveBeenCalledWith('owner')
    } finally { await app.close() }
  })
})
