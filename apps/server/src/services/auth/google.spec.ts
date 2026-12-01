import { describe, it, expect, vi, beforeEach } from 'vitest'

const verifyIdTokenMock = vi.fn()

vi.mock('google-auth-library', () => ({
  OAuth2Client: class {
    verifyIdToken = verifyIdTokenMock
  },
}))

process.env.GOOGLE_WEB_CLIENT_ID = 'test-web-client-id'

const { verifyGoogleIdToken } = await import('./google')

const payloadWith = (overrides: Record<string, unknown> = {}) => ({
  sub: 'google-sub-1',
  email: 'User@Example.com',
  email_verified: true,
  name: 'User',
  ...overrides,
})

const resolveWith = (payload: Record<string, unknown> | undefined) => {
  verifyIdTokenMock.mockResolvedValueOnce({ getPayload: () => payload })
}

describe('[verifyGoogleIdToken]', () => {
  beforeEach(() => {
    verifyIdTokenMock.mockReset()
  })

  it('Given a boolean email_verified claim, should report the email as verified', async () => {
    resolveWith(payloadWith({ email_verified: true }))

    const identity = await verifyGoogleIdToken('token')

    expect(identity).toEqual({
      googleId: 'google-sub-1',
      email: 'user@example.com',
      emailVerified: true,
      name: 'User',
    })
  })

  it('Given a string "true" email_verified claim, should report the email as verified', async () => {
    resolveWith(payloadWith({ email_verified: 'true' }))

    await expect(verifyGoogleIdToken('token')).resolves.toMatchObject({ emailVerified: true })
  })

  it('Given a false email_verified claim, should report the email as unverified', async () => {
    resolveWith(payloadWith({ email_verified: false }))

    await expect(verifyGoogleIdToken('token')).resolves.toMatchObject({ emailVerified: false })
  })

  it('Given a string "false" email_verified claim, should report the email as unverified', async () => {
    resolveWith(payloadWith({ email_verified: 'false' }))

    await expect(verifyGoogleIdToken('token')).resolves.toMatchObject({ emailVerified: false })
  })

  it('Given no email_verified claim at all, should treat absence as unverified', async () => {
    const payload = payloadWith()
    delete (payload as Record<string, unknown>).email_verified
    resolveWith(payload)

    await expect(verifyGoogleIdToken('token')).resolves.toMatchObject({ emailVerified: false })
  })

  it('Given no email claim, should reject rather than return an empty address', async () => {
    const payload = payloadWith()
    delete (payload as Record<string, unknown>).email
    resolveWith(payload)

    await expect(verifyGoogleIdToken('token')).rejects.toMatchObject({
      code: 'GOOGLE_EMAIL_MISSING',
      statusCode: 401,
    })
  })

  it('Given no sub claim, should reject', async () => {
    const payload = payloadWith()
    delete (payload as Record<string, unknown>).sub
    resolveWith(payload)

    await expect(verifyGoogleIdToken('token')).rejects.toMatchObject({
      code: 'GOOGLE_TOKEN_INVALID',
    })
  })

  it('Given an expired token, should reject with the expiry code', async () => {
    verifyIdTokenMock.mockRejectedValueOnce(new Error('Token used too late, it is expired'))

    await expect(verifyGoogleIdToken('token')).rejects.toMatchObject({
      code: 'GOOGLE_TOKEN_EXPIRED',
      statusCode: 401,
    })
  })
})
