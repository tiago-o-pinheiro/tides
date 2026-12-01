import type { FastifyPluginCallback } from 'fastify'
import { describe, expect, it } from 'vitest'
import { requireEmailAuthEnabled } from '../adapters/require-email-auth-enabled.adapter'
import { authRouter } from './auth.router'

type RegisteredRoute = {
  path: string
  options: {
    schema?: { body?: unknown; response?: Record<string, unknown> }
    config?: { rateLimit?: { max: number; timeWindow: string } }
    onRequest?: unknown
    preHandler?: unknown
  }
}

const collectRoutes = (): Map<string, RegisteredRoute['options']> => {
  const routes = new Map<string, RegisteredRoute['options']>()
  const app = {
    post: (path: string, options: RegisteredRoute['options']) => {
      routes.set(path, options)
    },
  }
  ;(authRouter as FastifyPluginCallback)(app as never, {}, () => {})
  return routes
}

const routes = collectRoutes()

describe('[authRouter] email routes', () => {
  it('Given the router, should register all six email routes', () => {
    expect([...routes.keys()]).toEqual(
      expect.arrayContaining([
        '/email/register',
        '/email/confirm',
        '/email/login',
        '/email/forgot',
        '/email/reset',
        '/email/resend-confirmation',
      ]),
    )
  })

  it('Given the provider routes, should leave them exactly as they were', () => {
    for (const path of ['/google', '/apple', '/refresh']) {
      expect(routes.get(path)?.config?.rateLimit).toEqual({ max: 10, timeWindow: '1 minute' })
    }
  })

  it('Given sign-in, should cap it tighter than the shared public limit', () => {
    expect(routes.get('/email/login')?.config?.rateLimit).toEqual({
      max: 5,
      timeWindow: '1 minute',
    })
  })

  it('Given code entry, should allow ten a minute — a person mistyping is not an attacker', () => {
    expect(routes.get('/email/confirm')?.config?.rateLimit).toEqual({
      max: 10,
      timeWindow: '1 minute',
    })
  })

  it('Given every route that sends mail, should cap it where carrier NAT does not trip it — the per-address throttle is the real guard', () => {
    for (const path of ['/email/register', '/email/forgot', '/email/resend-confirmation']) {
      expect(routes.get(path)?.config?.rateLimit).toEqual({ max: 10, timeWindow: '1 hour' })
    }
  })

  it('Given the reset route, should cap it at five an hour', () => {
    expect(routes.get('/email/reset')?.config?.rateLimit).toEqual({
      max: 5,
      timeWindow: '1 hour',
    })
  })

  it('Given every email route, should be public — none may sit behind the auth middleware', () => {
    for (const [path, options] of routes) {
      if (!path.startsWith('/email/')) continue
      expect(options.preHandler).toBeUndefined()
    }
  })

  it('Given every email route, should carry the availability gate — one added later may not go ungated by omission', () => {
    for (const [path, options] of routes) {
      if (!path.startsWith('/email/')) continue
      expect(options.onRequest).toBe(requireEmailAuthEnabled)
    }
  })

  it('Given the provider routes, should carry no availability gate — they hold every existing user', () => {
    for (const path of ['/google', '/apple', '/refresh', '/logout']) {
      expect(routes.get(path)?.onRequest).toBeUndefined()
    }
  })

  it('Given the non-enumerating routes, should declare a 204 with no body', () => {
    for (const path of [
      '/email/register',
      '/email/forgot',
      '/email/reset',
      '/email/resend-confirmation',
    ]) {
      expect(Object.keys(routes.get(path)?.schema?.response ?? {})).toEqual(['204'])
    }
  })

  it('Given the routes that authenticate, should answer with the same AuthSession the providers answer with', () => {
    const provider = routes.get('/google')?.schema?.response?.['200']
    expect(routes.get('/email/confirm')?.schema?.response?.['200']).toBe(provider)
    expect(routes.get('/email/login')?.schema?.response?.['200']).toBe(provider)
  })
})
