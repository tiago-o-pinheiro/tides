import { describe, it, expect, beforeAll } from 'vitest'
import { decodeTokenSubjectUnverified, signAccessToken } from './jwt'

const base64Url = (value: unknown): string =>
  Buffer.from(JSON.stringify(value)).toString('base64url')

describe('[decodeTokenSubjectUnverified]', () => {
  beforeAll(() => {
    process.env.JWT_SECRET = 'test-secret-for-jwt-spec'
  })

  it('Given a signed access token, should return its subject without verifying the signature', async () => {
    const token = await signAccessToken('user-123', 0)
    expect(decodeTokenSubjectUnverified(token)).toBe('user-123')
  })

  it('Given a token with a tampered signature, should still return the subject', async () => {
    const token = await signAccessToken('user-123', 0)
    const [header, payload] = token.split('.')
    expect(decodeTokenSubjectUnverified(`${header}.${payload}.forged`)).toBe('user-123')
  })

  it('Given a token without a payload segment, should return null', () => {
    expect(decodeTokenSubjectUnverified('not-a-jwt')).toBeNull()
    expect(decodeTokenSubjectUnverified('')).toBeNull()
  })

  it('Given a payload that is not valid JSON, should return null', () => {
    expect(decodeTokenSubjectUnverified('a.%%%.c')).toBeNull()
  })

  it('Given a payload with a non-string or empty sub, should return null', () => {
    expect(decodeTokenSubjectUnverified(`a.${base64Url({ sub: 42 })}.c`)).toBeNull()
    expect(decodeTokenSubjectUnverified(`a.${base64Url({ sub: '' })}.c`)).toBeNull()
    expect(decodeTokenSubjectUnverified(`a.${base64Url({})}.c`)).toBeNull()
  })
})
