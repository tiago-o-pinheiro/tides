import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { FastifyReply } from 'fastify'
import { parseClientCapabilities } from '../../../core/client-capability/client-capability'

const spies = vi.hoisted(() => ({ google: vi.fn(), apple: vi.fn(), emailLogin: vi.fn(), emailConfirm: vi.fn() }))

vi.mock('../use-cases/google-sign-in.use-case', () => ({
  GoogleSignInUseCase: class {
    execute = spies.google
  },
}))
vi.mock('../use-cases/apple-sign-in.use-case', () => ({
  AppleSignInUseCase: class {
    execute = spies.apple
  },
}))
vi.mock('../use-cases/email-login.use-case', () => ({
  EmailLoginUseCase: class {
    execute = spies.emailLogin
  },
}))
vi.mock('../use-cases/email-confirm.use-case', () => ({
  EmailConfirmUseCase: class {
    execute = spies.emailConfirm
  },
}))

import { AuthHandler } from './auth.handler'

const SESSION = {
  accessToken: 'access',
  refreshToken: 'refresh',
  user: {
    id: 'user-1',
    astrologyEnabled: true,
    natalChart: { planets: { sun: { sign: 'Capricorn' } } },
    birthDate: '1990-01-01',
  },
}

const requestWith = (headers: Record<string, string>) =>
  ({
    body: {},
    log: {},
    clientCapabilities: parseClientCapabilities(headers),
  }) as never

const buildReply = () => {
  const reply = {
    payload: undefined as unknown,
    code: () => reply,
    send: (payload: unknown) => {
      reply.payload = payload
      return reply
    },
  }
  return reply as unknown as FastifyReply & { payload: unknown }
}

const sessionRoutes = ['googleSignIn', 'appleSignIn', 'emailLogin', 'emailConfirm'] as const

describe('[AuthHandler] astrology capability', () => {
  beforeEach(() => {
    for (const spy of Object.values(spies)) spy.mockReset().mockResolvedValue(SESSION)
  })

  describe.each(sessionRoutes)('%s', (route) => {
    it('Given no capability header, should answer the session untouched', async () => {
      const reply = buildReply()

      await new AuthHandler()[route](requestWith({}), reply)

      expect(reply.payload).toEqual(SESSION)
    })

    it('Given a client that does not declare astrology, should keep the tokens and drop the natal chart', async () => {
      const reply = buildReply()

      await new AuthHandler()[route](requestWith({ 'x-tides-features': 'dreams' }), reply)

      expect(reply.payload).toEqual({
        ...SESSION,
        user: { ...SESSION.user, astrologyEnabled: false, natalChart: null },
      })
    })
  })
})
