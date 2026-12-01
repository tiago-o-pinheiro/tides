import Fastify, { type FastifyInstance } from 'fastify'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import '../../../core/typebox/register-formats'

const executed = vi.hoisted(() => ({ names: [] as string[] }))

const stubUseCase = vi.hoisted(
  () => (name: string, result: unknown) =>
    class {
      execute = async (): Promise<unknown> => {
        executed.names.push(name)
        return result
      }
    },
)

const SESSION_USER = {
  id: 'user-1',
  email: 'someone@example.com',
  language: 'en',
  theme: 'dark',
  createdAt: '2026-09-01T09:00:00.000Z',
  locationLabel: null,
  locationLat: null,
  locationLng: null,
  birthDate: null,
  birthTime: null,
  birthPlace: null,
  birthPlaceLat: null,
  birthPlaceLng: null,
  name: null,
  onboardedAt: null,
  aiReflectionsEnabled: true,
  resurfacingEnabled: true,
  astrologyEnabled: false,
  isPremium: false,
  trialEndsAt: null,
  paywallEnabled: false,
  questionsEnabled: false,
  entryCount: 0,
  natalChart: null,
  reflectionLens: 'gestalt',
}

const SESSION = {
  accessToken: 'access',
  refreshToken: 'refresh',
  user: SESSION_USER,
}

vi.mock('../../../services/auth/auth.middleware', () => ({
  authMiddleware: vi.fn(async (request: { user: { id: string } }) => {
    request.user = { id: 'user-1' }
  }),
}))

vi.mock('../use-cases/google-sign-in.use-case', () => ({
  GoogleSignInUseCase: stubUseCase('google', SESSION),
}))
vi.mock('../use-cases/apple-sign-in.use-case', () => ({
  AppleSignInUseCase: stubUseCase('apple', SESSION),
}))
vi.mock('../use-cases/refresh.use-case', () => ({
  RefreshUseCase: stubUseCase('refresh', { accessToken: 'access', refreshToken: 'refresh' }),
}))
vi.mock('../use-cases/logout.use-case', () => ({
  LogoutUseCase: stubUseCase('logout', undefined),
}))
vi.mock('../use-cases/email-register.use-case', () => ({
  EmailRegisterUseCase: stubUseCase('email-register', undefined),
}))
vi.mock('../use-cases/email-confirm.use-case', () => ({
  EmailConfirmUseCase: stubUseCase('email-confirm', SESSION),
}))
vi.mock('../use-cases/email-login.use-case', () => ({
  EmailLoginUseCase: stubUseCase('email-login', SESSION),
}))
vi.mock('../use-cases/email-forgot-password.use-case', () => ({
  EmailForgotPasswordUseCase: stubUseCase('email-forgot', undefined),
}))
vi.mock('../use-cases/email-reset-password.use-case', () => ({
  EmailResetPasswordUseCase: stubUseCase('email-reset', undefined),
}))
vi.mock('../use-cases/email-resend-confirmation.use-case', () => ({
  EmailResendConfirmationUseCase: stubUseCase('email-resend', undefined),
}))

const { registerErrorHandler } = await import('../../../server/api-error-handler/api-error-handler')
const { authRouter } = await import('./auth.router')

const PASSWORD = 'a-long-enough-password'

type Call = { url: string; payload: Record<string, unknown> }

const EMAIL_CALLS: Call[] = [
  { url: '/auth/email/register', payload: { email: 'someone@example.com', password: PASSWORD } },
  {
    url: '/auth/email/confirm',
    payload: { email: 'someone@example.com', code: '123456', password: PASSWORD },
  },
  { url: '/auth/email/login', payload: { email: 'someone@example.com', password: PASSWORD } },
  { url: '/auth/email/forgot', payload: { email: 'someone@example.com' } },
  {
    url: '/auth/email/reset',
    payload: { email: 'someone@example.com', code: '123456', password: PASSWORD },
  },
  {
    url: '/auth/email/resend-confirmation',
    payload: { email: 'someone@example.com', password: PASSWORD },
  },
]

// The three that answer an identical empty 204 in every branch, so that no
// response can say whether an address is already registered.
const NON_ENUMERATING_CALLS = EMAIL_CALLS.filter((call) =>
  ['/auth/email/register', '/auth/email/forgot', '/auth/email/resend-confirmation'].includes(
    call.url,
  ),
)

const buildApp = async (): Promise<FastifyInstance> => {
  const app = Fastify()
  registerErrorHandler(app)
  await app.register(authRouter, { prefix: '/auth' })
  await app.ready()
  return app
}

beforeEach(() => {
  executed.names = []
})

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('[email auth kill switch] while the lever is pulled', () => {
  beforeEach(() => {
    vi.stubEnv('EMAIL_AUTH_ENABLED', 'false')
  })

  it('Given every email route, should refuse with 503 and one shared code', async () => {
    const app = await buildApp()

    for (const call of EMAIL_CALLS) {
      const reply = await app.inject({ method: 'POST', url: call.url, payload: call.payload })

      expect(reply.statusCode).toBe(503)
      expect(reply.json()).toMatchObject({ code: 'EMAIL_AUTH_UNAVAILABLE' })
    }
  })

  it('Given every email route, should refuse before any use-case runs — no lookup, nothing to leak', async () => {
    const app = await buildApp()

    for (const call of EMAIL_CALLS) {
      await app.inject({ method: 'POST', url: call.url, payload: call.payload })
    }

    expect(executed.names).toEqual([])
  })

  it('Given the three non-enumerating routes, should answer byte-identically to each other', async () => {
    const app = await buildApp()

    const bodies = new Set<string>()
    const statuses = new Set<number>()
    for (const call of NON_ENUMERATING_CALLS) {
      const reply = await app.inject({ method: 'POST', url: call.url, payload: call.payload })
      bodies.add(reply.body)
      statuses.add(reply.statusCode)
    }

    expect(bodies.size).toBe(1)
    expect(statuses.size).toBe(1)
  })

  it('Given a registered address and an unknown one, should answer identically — the refusal precedes the lookup', async () => {
    const app = await buildApp()

    const known = await app.inject({
      method: 'POST',
      url: '/auth/email/register',
      payload: { email: 'someone@example.com', password: PASSWORD },
    })
    const unknown = await app.inject({
      method: 'POST',
      url: '/auth/email/register',
      payload: { email: 'nobody@example.com', password: PASSWORD },
    })

    expect(unknown.statusCode).toBe(known.statusCode)
    expect(unknown.body).toBe(known.body)
  })

  it('Given a body that would not validate, should still refuse the same way — the gate runs before parsing', async () => {
    const app = await buildApp()

    const malformed = await app.inject({
      method: 'POST',
      url: '/auth/email/login',
      payload: { email: 'not-an-email' },
    })

    expect(malformed.statusCode).toBe(503)
    expect(malformed.json()).toMatchObject({ code: 'EMAIL_AUTH_UNAVAILABLE' })
  })

  it('Given the provider routes, should leave them untouched', async () => {
    const app = await buildApp()

    const google = await app.inject({
      method: 'POST',
      url: '/auth/google',
      payload: { idToken: 'token' },
    })
    const apple = await app.inject({
      method: 'POST',
      url: '/auth/apple',
      payload: { identityToken: 'token', rawNonce: 'nonce' },
    })
    const refresh = await app.inject({
      method: 'POST',
      url: '/auth/refresh',
      payload: { refreshToken: 'token' },
    })
    const logout = await app.inject({ method: 'POST', url: '/auth/logout' })

    expect([google.statusCode, apple.statusCode, refresh.statusCode, logout.statusCode]).toEqual([
      200, 200, 200, 204,
    ])
    expect(executed.names).toEqual(['google', 'apple', 'refresh', 'logout'])
  })
})

describe('[email auth kill switch] while the lever is open', () => {
  it('Given the flag is unset, should serve every email route — an absent variable is not an outage', async () => {
    vi.stubEnv('EMAIL_AUTH_ENABLED', undefined)
    const app = await buildApp()

    for (const call of EMAIL_CALLS) {
      const reply = await app.inject({ method: 'POST', url: call.url, payload: call.payload })

      expect(reply.statusCode).not.toBe(503)
    }

    expect(executed.names).toEqual([
      'email-register',
      'email-confirm',
      'email-login',
      'email-forgot',
      'email-reset',
      'email-resend',
    ])
  })

  it('Given the flag is explicitly on, should serve every email route', async () => {
    vi.stubEnv('EMAIL_AUTH_ENABLED', 'true')
    const app = await buildApp()

    for (const call of EMAIL_CALLS) {
      const reply = await app.inject({ method: 'POST', url: call.url, payload: call.payload })

      expect(reply.statusCode).not.toBe(503)
    }
  })

  it('Given the three non-enumerating routes, should still answer an identical empty 204', async () => {
    vi.stubEnv('EMAIL_AUTH_ENABLED', 'true')
    const app = await buildApp()

    const bodies = new Set<string>()
    for (const call of NON_ENUMERATING_CALLS) {
      const reply = await app.inject({ method: 'POST', url: call.url, payload: call.payload })
      expect(reply.statusCode).toBe(204)
      bodies.add(reply.body)
    }

    expect(bodies).toEqual(new Set(['']))
  })

  it('Given the provider routes, should leave them untouched', async () => {
    vi.stubEnv('EMAIL_AUTH_ENABLED', 'true')
    const app = await buildApp()

    const google = await app.inject({
      method: 'POST',
      url: '/auth/google',
      payload: { idToken: 'token' },
    })
    const logout = await app.inject({ method: 'POST', url: '/auth/logout' })

    expect([google.statusCode, logout.statusCode]).toEqual([200, 204])
    expect(executed.names).toEqual(['google', 'logout'])
  })
})
