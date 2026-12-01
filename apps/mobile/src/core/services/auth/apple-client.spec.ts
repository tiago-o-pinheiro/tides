import { createHash, randomBytes } from 'node:crypto'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Models } from '@tides/models'

vi.stubGlobal('__DEV__', false)

type Credential = {
  user: string
  identityToken: string | null
  authorizationCode?: string | null
  fullName: { givenName: string | null; familyName: string | null } | null
}

type PendingAppleName = { appleUserId: string; name: string }

const callOrder: string[] = []

const mocks = vi.hoisted(() => ({
  signInAsync: vi.fn(),
  digestStringAsync: vi.fn(),
  getRandomBytesAsync: vi.fn(),
  writePendingAppleName: vi.fn(),
  readPendingAppleName: vi.fn(),
  clearPendingAppleName: vi.fn(async () => {}),
  writeAppleUserId: vi.fn(async () => {}),
  apiPost: vi.fn(),
  adoptSession: vi.fn(),
}))

vi.mock('expo-apple-authentication', () => ({
  signInAsync: mocks.signInAsync,
  AppleAuthenticationScope: { FULL_NAME: 0, EMAIL: 1 },
}))

vi.mock('expo-crypto', () => ({
  CryptoDigestAlgorithm: { SHA256: 'SHA-256' },
  digestStringAsync: mocks.digestStringAsync,
  getRandomBytesAsync: mocks.getRandomBytesAsync,
}))

vi.mock('../prefs', () => ({
  APPLE_NAME_MAX_LENGTH: 200,
  writePendingAppleName: mocks.writePendingAppleName,
  readPendingAppleName: mocks.readPendingAppleName,
  clearPendingAppleName: mocks.clearPendingAppleName,
  writeAppleUserId: mocks.writeAppleUserId,
}))

vi.mock('./api-client', () => ({ apiClient: { post: mocks.apiPost } }))

vi.mock('./adopt-session', () => ({ adoptSession: mocks.adoptSession }))

import { signInWithApple } from './apple-client'
import { isNameFromProvider } from './provider-name'

const SESSION = {
  accessToken: 'access',
  refreshToken: 'refresh',
  user: { id: 'user-1' },
} as unknown as Models.AuthSession

const credentialWith = (overrides: Partial<Credential> = {}): Credential => ({
  user: 'apple-a',
  identityToken: 'identity-token',
  authorizationCode: 'authorization-code',
  fullName: { givenName: 'Montserrat', familyName: 'Roig' },
  ...overrides,
})

const nonceHandedToApple = (): string =>
  (mocks.signInAsync.mock.calls.at(-1)?.[0] as { nonce: string }).nonce

const postedBody = (): Models.AppleSignInInput =>
  mocks.apiPost.mock.calls.at(-1)?.[1] as Models.AppleSignInInput

describe('[signInWithApple]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    callOrder.length = 0

    mocks.getRandomBytesAsync.mockImplementation(async (byteCount: number) =>
      new Uint8Array(randomBytes(byteCount)),
    )
    mocks.digestStringAsync.mockImplementation(async (_algorithm: string, value: string) =>
      createHash('sha256').update(value).digest('hex'),
    )
    mocks.signInAsync.mockResolvedValue(credentialWith())
    mocks.readPendingAppleName.mockResolvedValue(null as PendingAppleName | null)
    mocks.writePendingAppleName.mockImplementation(async () => {
      callOrder.push('writePendingAppleName')
    })
    mocks.apiPost.mockImplementation(async () => {
      callOrder.push('post')
      return SESSION
    })
    mocks.adoptSession.mockImplementation(async (session: Models.AuthSession) => session)
  })

  it('Given a sign-in, should hand Apple the hashed nonce and send the raw one to Tides', async () => {
    await signInWithApple('en')

    const rawNonce = postedBody().rawNonce
    expect(rawNonce).toMatch(/^[0-9a-f]{64}$/)
    expect(nonceHandedToApple()).not.toBe(rawNonce)
    expect(mocks.digestStringAsync).toHaveBeenCalledWith('SHA-256', rawNonce)
  })

  it("Given the raw nonce we post, should hash to exactly what Apple was given — the server's own verification", async () => {
    await signInWithApple('en')

    const serverSideHash = createHash('sha256')
      .update(postedBody().rawNonce)
      .digest('hex')

    expect(nonceHandedToApple()).toBe(serverSideHash)
  })

  it('Given two sign-in attempts, should mint a fresh nonce for each', async () => {
    await signInWithApple('en')
    const first = postedBody().rawNonce
    await signInWithApple('en')
    const second = postedBody().rawNonce

    expect(second).not.toBe(first)
  })

  it('Given Apple offers the name, should park it before the request and release it only once the server has it', async () => {
    await signInWithApple('es')

    expect(mocks.writePendingAppleName).toHaveBeenCalledWith({
      appleUserId: 'apple-a',
      name: 'Montserrat Roig',
    })
    expect(callOrder).toEqual(['writePendingAppleName', 'post'])
    expect(postedBody().fullName).toBe('Montserrat Roig')
    expect(mocks.clearPendingAppleName).toHaveBeenCalledTimes(1)
  })

  it('Given the request fails after Apple offered the name, should leave the name parked for the retry', async () => {
    mocks.apiPost.mockRejectedValue(new Error('network down'))

    await expect(signInWithApple('es')).rejects.toThrow('network down')

    expect(mocks.writePendingAppleName).toHaveBeenCalledTimes(1)
    expect(mocks.clearPendingAppleName).not.toHaveBeenCalled()
    expect(mocks.writeAppleUserId).not.toHaveBeenCalled()
  })

  it('Given a later sign-in where Apple withholds the name, should send the parked one', async () => {
    mocks.signInAsync.mockResolvedValue(credentialWith({ fullName: null }))
    mocks.readPendingAppleName.mockResolvedValue({
      appleUserId: 'apple-a',
      name: 'Montserrat Roig',
    })

    await signInWithApple('es')


    expect(mocks.writePendingAppleName).not.toHaveBeenCalled()
    expect(postedBody().fullName).toBe('Montserrat Roig')
  })

  it('Given a parked name belonging to a different Apple user, should not attach it to this one', async () => {
    mocks.signInAsync.mockResolvedValue(credentialWith({ user: 'apple-b', fullName: null }))
    mocks.readPendingAppleName.mockResolvedValue({
      appleUserId: 'apple-a',
      name: 'Montserrat Roig',
    })

    await signInWithApple('es')


    expect(postedBody()).not.toHaveProperty('fullName')
  })

  it('Given Apple offers only whitespace for a name, should send no name at all', async () => {
    mocks.signInAsync.mockResolvedValue(
      credentialWith({ fullName: { givenName: '   ', familyName: null } }),
    )

    await signInWithApple('en')

    expect(mocks.writePendingAppleName).not.toHaveBeenCalled()
    expect(postedBody()).not.toHaveProperty('fullName')
  })

  it('Given Apple returns an authorization code, should forward it', async () => {
    await signInWithApple('en')

    expect(postedBody().authorizationCode).toBe('authorization-code')
  })

  it('Given Apple omits the authorization code, should leave the key off the body entirely', async () => {
    mocks.signInAsync.mockResolvedValue(credentialWith({ authorizationCode: null }))

    await signInWithApple('en')

    expect(postedBody()).not.toHaveProperty('authorizationCode')
  })

  it('Given Apple returns no identity token, should throw before posting anything', async () => {
    mocks.signInAsync.mockResolvedValue(credentialWith({ identityToken: null }))

    await expect(signInWithApple('en')).rejects.toThrow(/identity token/i)

    expect(mocks.apiPost).not.toHaveBeenCalled()
    expect(mocks.adoptSession).not.toHaveBeenCalled()
  })

  it('Given the sign-in succeeds, should remember the Apple user and adopt the session', async () => {
    const result = await signInWithApple('pt-br')

    expect(postedBody().locale).toBe('pt-br')
    expect(mocks.writeAppleUserId).toHaveBeenCalledWith('apple-a')
    expect(mocks.adoptSession).toHaveBeenCalledWith(SESSION)
    expect(result).toBe(SESSION)
  })

  it('Given Apple offers the name, should note it as this account’s provider name before the session is adopted', async () => {
    const notedAtAdoption: boolean[] = []
    mocks.adoptSession.mockImplementation(async (session: Models.AuthSession) => {
      notedAtAdoption.push(isNameFromProvider({ id: 'user-1', name: 'Montserrat Roig' }))
      return session
    })

    await signInWithApple('es')

    expect(notedAtAdoption).toEqual([true])
  })

  it('Given Apple withholds the name and none is parked, should note no provider name', async () => {
    await signInWithApple('es')
    mocks.signInAsync.mockResolvedValue(credentialWith({ fullName: null }))

    await signInWithApple('es')

    expect(isNameFromProvider({ id: 'user-1', name: 'Montserrat Roig' })).toBe(false)
  })
})
