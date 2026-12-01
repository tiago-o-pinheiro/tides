import { describe, it, expect, beforeAll } from 'vitest'
import type { FastifyRequest } from 'fastify'
import { signAccessToken } from '../services/auth/jwt'
import { rateLimitKeyGenerator } from './server'

const requestWith = (authorization: string | undefined, ip: string): FastifyRequest =>
  ({ headers: { authorization }, ip }) as unknown as FastifyRequest

describe('[rateLimitKeyGenerator]', () => {
  beforeAll(() => {
    process.env.JWT_SECRET = 'test-secret-for-server-spec'
  })

  it('Given a validly-signed token, should key by its verified subject', async () => {
    const token = await signAccessToken('user-123', 0)
    const key = await rateLimitKeyGenerator(requestWith(`Bearer ${token}`, '203.0.113.1'))
    expect(key).toBe('user-123')
  })

  it('Given a forged token with an unsigned/invalid signature, should fall back to the request IP', async () => {
    const token = await signAccessToken('victim-user', 0)
    const [header, payload] = token.split('.')
    const forged = `${header}.${payload}.forged-signature`
    const key = await rateLimitKeyGenerator(requestWith(`Bearer ${forged}`, '203.0.113.2'))
    expect(key).toBe('203.0.113.2')
  })

  it('Given an expired token, should fall back to the request IP', async () => {
    const key = await rateLimitKeyGenerator(
      requestWith('Bearer not-a-real-jwt-at-all', '203.0.113.3'),
    )
    expect(key).toBe('203.0.113.3')
  })

  it('Given no Authorization header, should fall back to the request IP', async () => {
    const key = await rateLimitKeyGenerator(requestWith(undefined, '203.0.113.4'))
    expect(key).toBe('203.0.113.4')
  })

  it('Given a malformed Authorization header, should fall back to the request IP', async () => {
    const key = await rateLimitKeyGenerator(requestWith('NotBearer abc', '203.0.113.5'))
    expect(key).toBe('203.0.113.5')
  })
})
