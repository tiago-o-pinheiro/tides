import { describe, it, expect, vi } from 'vitest'
import type { FastifyPluginCallback } from 'fastify'

vi.mock('../services/email/config', () => ({ assertEmailConfig: vi.fn() }))
vi.mock('../services/auth/config', async () => ({
  ...(await vi.importActual<typeof import('../services/auth/config')>('../services/auth/config')),
  assertEmailAuthCodePepper: vi.fn(),
}))

vi.mock('./api-routers/api.router', () => {
  const apiRouter: FastifyPluginCallback = (app, _opts, done) => {
    app.get('/probe', async (request) => request.clientCapabilities)
    done()
  }
  return { apiRouter }
})

import { buildServer } from './server'

const probe = async (headers: Record<string, string>) => {
  const app = await buildServer()
  const response = await app.inject({ method: 'GET', url: '/api/probe', headers })
  await app.close()
  return response.json() as { declared: boolean; features: unknown }
}

describe('[buildServer] client capability wiring', () => {
  it('Given a request whose features header lacks astrology, should reach a handler as a declared client', async () => {
    const capabilities = await probe({ 'x-tides-features': 'dreams,essays' })

    expect(capabilities.declared).toBe(true)
  })

  it('Given a request with no capability header, should reach a handler as undeclared', async () => {
    const capabilities = await probe({})

    expect(capabilities.declared).toBe(false)
  })
})
