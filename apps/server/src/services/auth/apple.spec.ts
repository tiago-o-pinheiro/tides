import { createHash } from 'node:crypto'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { exportPKCS8, generateKeyPair, SignJWT, type CryptoKey } from 'jose'

const jwks = vi.hoisted(() => ({ key: null as unknown }))

vi.mock('jose', async () => {
  const actual = await vi.importActual<typeof import('jose')>('jose')
  return { ...actual, createRemoteJWKSet: () => async () => jwks.key }
})

const {
  verifyAppleIdentityToken,
  exchangeAppleAuthorizationCode,
  revokeAppleRefreshToken,
  isAppleRevocationConfigured,
} = await import('./apple')

const BUNDLE_ID = 'com.tidesmobile.app'
const ISSUER = 'https://appleid.apple.com'
const RAW_NONCE = 'a-raw-nonce-from-the-device'
const HASHED_NONCE = createHash('sha256').update(RAW_NONCE).digest('hex')

const signingKeys = await generateKeyPair('ES256', { extractable: true })
jwks.key = signingKeys.publicKey

const appleToken = async (
  claims: Record<string, unknown>,
  overrides: { audience?: string; expiresIn?: string } = {},
): Promise<string> => {
  return new SignJWT(claims)
    .setProtectedHeader({ alg: 'ES256' })
    .setIssuer(ISSUER)
    .setAudience(overrides.audience ?? BUNDLE_ID)
    .setIssuedAt()
    .setExpirationTime(overrides.expiresIn ?? '5m')
    .sign(signingKeys.privateKey as CryptoKey)
}

const identityClaims = (overrides: Record<string, unknown> = {}) => ({
  sub: 'apple-sub-1',
  nonce: HASHED_NONCE,
  email: 'user@example.com',
  email_verified: true,
  ...overrides,
})

describe('[verifyAppleIdentityToken]', () => {
  it('Given a nonce claim holding the SHA-256 of the raw nonce, should accept the token', async () => {
    const token = await appleToken(identityClaims())

    const identity = await verifyAppleIdentityToken(token, RAW_NONCE)

    expect(identity.appleId).toBe('apple-sub-1')
    expect(identity.email).toBe('user@example.com')
  })

  it('Given a nonce claim holding the raw nonce unhashed, should reject: the claim proves only that the caller read the token', async () => {
    const token = await appleToken(identityClaims({ nonce: RAW_NONCE }))

    await expect(verifyAppleIdentityToken(token, RAW_NONCE)).rejects.toMatchObject({
      code: 'APPLE_NONCE_MISMATCH',
      statusCode: 401,
    })
  })

  it('Given a nonce claim matching neither the raw nor the hashed nonce, should reject', async () => {
    const token = await appleToken(identityClaims({ nonce: 'someone-elses-nonce' }))

    await expect(verifyAppleIdentityToken(token, RAW_NONCE)).rejects.toMatchObject({
      code: 'APPLE_NONCE_MISMATCH',
      statusCode: 401,
    })
  })

  it('Given a token with no nonce claim at all, should reject rather than treat absence as a pass', async () => {
    const claims = identityClaims()
    delete (claims as Record<string, unknown>).nonce
    const token = await appleToken(claims)

    await expect(verifyAppleIdentityToken(token, RAW_NONCE)).rejects.toMatchObject({
      code: 'APPLE_NONCE_MISMATCH',
    })
  })

  it('Given a token whose audience is another app, should reject', async () => {
    const token = await appleToken(identityClaims(), { audience: 'com.someone.else' })

    await expect(verifyAppleIdentityToken(token, RAW_NONCE)).rejects.toMatchObject({
      code: 'APPLE_AUDIENCE_MISMATCH',
      statusCode: 401,
    })
  })

  it('Given an expired token, should reject', async () => {
    const token = await appleToken(identityClaims(), { expiresIn: '-1m' })

    await expect(verifyAppleIdentityToken(token, RAW_NONCE)).rejects.toMatchObject({
      code: 'APPLE_TOKEN_EXPIRED',
      statusCode: 401,
    })
  })

  it('Given a token signed by a key Apple did not publish, should reject', async () => {
    const impostor = await generateKeyPair('ES256', { extractable: true })
    const token = await new SignJWT(identityClaims())
      .setProtectedHeader({ alg: 'ES256' })
      .setIssuer(ISSUER)
      .setAudience(BUNDLE_ID)
      .setIssuedAt()
      .setExpirationTime('5m')
      .sign(impostor.privateKey as CryptoKey)

    await expect(verifyAppleIdentityToken(token, RAW_NONCE)).rejects.toMatchObject({
      code: 'APPLE_TOKEN_INVALID',
    })
  })

  it('Given a token with no sub claim, should reject', async () => {
    const claims = identityClaims()
    delete (claims as Record<string, unknown>).sub
    const token = await appleToken(claims)

    await expect(verifyAppleIdentityToken(token, RAW_NONCE)).rejects.toMatchObject({
      code: 'APPLE_TOKEN_INVALID',
    })
  })

  it('Given no email claim, should return a null email rather than throwing', async () => {
    const claims = identityClaims()
    delete (claims as Record<string, unknown>).email
    delete (claims as Record<string, unknown>).email_verified
    const token = await appleToken(claims)

    const identity = await verifyAppleIdentityToken(token, RAW_NONCE)

    expect(identity.email).toBeNull()
    expect(identity.emailVerified).toBe(false)
  })

  it('Given boolean email_verified and is_private_email claims, should coerce them', async () => {
    const token = await appleToken(
      identityClaims({ email_verified: true, is_private_email: false }),
    )

    const identity = await verifyAppleIdentityToken(token, RAW_NONCE)

    expect(identity.emailVerified).toBe(true)
    expect(identity.isPrivateEmail).toBe(false)
  })

  it('Given string "true"/"false" email_verified and is_private_email claims, should coerce them', async () => {
    const token = await appleToken(
      identityClaims({ email_verified: 'true', is_private_email: 'true' }),
    )

    const identity = await verifyAppleIdentityToken(token, RAW_NONCE)

    expect(identity.emailVerified).toBe(true)
    expect(identity.isPrivateEmail).toBe(true)
  })

  it('Given a string "false" email_verified claim, should not read it as verified', async () => {
    const token = await appleToken(identityClaims({ email_verified: 'false' }))

    const identity = await verifyAppleIdentityToken(token, RAW_NONCE)

    expect(identity.emailVerified).toBe(false)
  })
})

describe('[Apple client-secret credentials]', () => {
  const originalEnv = { ...process.env }
  let pkcs8: string

  const configure = async () => {
    if (!pkcs8) {
      const keyPair = await generateKeyPair('ES256', { extractable: true })
      pkcs8 = await exportPKCS8(keyPair.privateKey as CryptoKey)
    }
    process.env.APPLE_TEAM_ID = 'TEAM123456'
    process.env.APPLE_KEY_ID = 'KEY1234567'
    process.env.APPLE_PRIVATE_KEY = pkcs8
  }

  beforeEach(() => {
    delete process.env.APPLE_TEAM_ID
    delete process.env.APPLE_KEY_ID
    delete process.env.APPLE_PRIVATE_KEY
    vi.unstubAllGlobals()
  })

  afterEach(() => {
    process.env = { ...originalEnv }
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it('Given no Apple credentials, should report revocation as unconfigured', () => {
    expect(isAppleRevocationConfigured()).toBe(false)
  })

  it('Given all three Apple credentials, should report revocation as configured', async () => {
    await configure()

    expect(isAppleRevocationConfigured()).toBe(true)
  })

  it('Given a private key pasted as one line with escaped newlines, should accept it', async () => {
    await configure()
    process.env.APPLE_PRIVATE_KEY = pkcs8.replace(/\n/g, '\\n')
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ refresh_token: 'r-1' })))
    vi.stubGlobal('fetch', fetchMock)

    await expect(exchangeAppleAuthorizationCode('code-1')).resolves.toBe('r-1')
  })

  it('Given a private key with real newlines, should accept it', async () => {
    await configure()
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ refresh_token: 'r-2' })))
    vi.stubGlobal('fetch', fetchMock)

    await expect(exchangeAppleAuthorizationCode('code-1')).resolves.toBe('r-2')
  })

  it('Given an authorization code, should post it form-encoded with a signed ES256 client secret', async () => {
    await configure()
    const fetchMock = vi.fn(
      async (_url: string, _init: RequestInit) =>
        new Response(JSON.stringify({ refresh_token: 'r-3' })),
    )
    vi.stubGlobal('fetch', fetchMock)

    await exchangeAppleAuthorizationCode('code-1')

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toBe('https://appleid.apple.com/auth/token')
    const body = new URLSearchParams(init.body as string)
    expect(body.get('grant_type')).toBe('authorization_code')
    expect(body.get('code')).toBe('code-1')
    expect(body.get('client_id')).toBe(BUNDLE_ID)

    const clientSecret = body.get('client_secret') ?? ''
    const [header, payload] = clientSecret
      .split('.')
      .slice(0, 2)
      .map((segment) => JSON.parse(Buffer.from(segment, 'base64url').toString('utf8')))
    expect(header).toMatchObject({ alg: 'ES256', kid: 'KEY1234567' })
    expect(payload).toMatchObject({
      iss: 'TEAM123456',
      aud: 'https://appleid.apple.com',
      sub: BUNDLE_ID,
    })
    expect(payload.exp - payload.iat).toBe(15 * 60)
  })

  it('Given Apple credentials are absent, should return null without calling Apple', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    await expect(exchangeAppleAuthorizationCode('code-1')).resolves.toBeNull()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('Given Apple rejects the exchange, should return null rather than throw', async () => {
    await configure()
    vi.stubGlobal('fetch', vi.fn(async () => new Response('nope', { status: 400 })))

    await expect(exchangeAppleAuthorizationCode('code-1')).resolves.toBeNull()
  })

  it('Given the exchange request itself fails, should return null rather than throw', async () => {
    await configure()
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('network down') }))

    await expect(exchangeAppleAuthorizationCode('code-1')).resolves.toBeNull()
  })

  it('Given Apple never responds to the exchange, should abort after the bound and return null', async () => {
    await configure()
    const fetchMock = vi.fn((_url: string, init: RequestInit) => {
      return new Promise<Response>((_resolve, reject) => {
        ;(init.signal as AbortSignal).addEventListener('abort', () => {
          reject(new DOMException('Aborted', 'AbortError'))
        })
      })
    })
    vi.stubGlobal('fetch', fetchMock)

    await expect(exchangeAppleAuthorizationCode('code-1')).resolves.toBeNull()
  }, 7000)

  it('Given a refresh token and configured credentials, should post a revoke request and report success', async () => {
    await configure()
    const fetchMock = vi.fn(
      async (_url: string, _init: RequestInit) => new Response(null, { status: 200 }),
    )
    vi.stubGlobal('fetch', fetchMock)

    await expect(revokeAppleRefreshToken('refresh-1')).resolves.toBe(true)

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toBe('https://appleid.apple.com/auth/revoke')
    const body = new URLSearchParams(init.body as string)
    expect(body.get('token')).toBe('refresh-1')
    expect(body.get('token_type_hint')).toBe('refresh_token')
    expect(body.get('client_id')).toBe(BUNDLE_ID)
  })

  it('Given Apple rejects the revoke, should report failure rather than throw', async () => {
    await configure()
    vi.stubGlobal('fetch', vi.fn(async () => new Response('nope', { status: 400 })))

    await expect(revokeAppleRefreshToken('refresh-1')).resolves.toBe(false)
  })

  it('Given Apple never responds to the revoke, should abort after the bound and report failure', async () => {
    await configure()
    const fetchMock = vi.fn((_url: string, init: RequestInit) => {
      return new Promise<Response>((_resolve, reject) => {
        ;(init.signal as AbortSignal).addEventListener('abort', () => {
          reject(new DOMException('Aborted', 'AbortError'))
        })
      })
    })
    vi.stubGlobal('fetch', fetchMock)

    await expect(revokeAppleRefreshToken('refresh-1')).resolves.toBe(false)
  }, 7000)

  it('Given no Apple credentials, should report revoke failure without calling Apple', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    await expect(revokeAppleRefreshToken('refresh-1')).resolves.toBe(false)
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
