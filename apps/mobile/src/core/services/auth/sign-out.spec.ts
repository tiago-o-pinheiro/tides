import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  clearQueryStore: vi.fn(),
  clearTodayEntryCache: vi.fn(),
  clearAllPersistedCaches: vi.fn(),
  clearMoonSignCache: vi.fn(),
  outboxClear: vi.fn(async () => {}),
  resetFirstCheckinFlag: vi.fn(async () => {}),
  resetTrialWelcomeFlag: vi.fn(async () => {}),
  resetTrialEndingFlag: vi.fn(async () => {}),
  resetSessionGlimpse: vi.fn(),
  clearPendingOnboardingMood: vi.fn(),
  clearNotifySession: vi.fn(async () => {}),
  clearAppleHealthEnabled: vi.fn(async () => {}),
  clearAppleIdentity: vi.fn(async () => {}),
  clearPendingEmailConfirmation: vi.fn(async () => {}),
  setGuest: vi.fn(),
  invalidateSession: vi.fn(),
  apiPost: vi.fn(async (_path?: unknown, _body?: unknown, _config?: unknown) => {}),
  googleSignOut: vi.fn(async () => {}),
  clearUserCache: vi.fn(),
  clearTokens: vi.fn(async () => {}),
  getAccessToken: vi.fn(async (): Promise<string | null> => null),
  googleModuleLoads: 0,
}))

vi.mock('@tides/react-kit', () => ({ clearQueryStore: mocks.clearQueryStore }))

vi.mock('../../../modules/health/apple-health-pref', () => ({
  clearAppleHealthEnabled: mocks.clearAppleHealthEnabled,
}))

vi.mock('../../../modules/notifications', () => ({
  clearNotifySession: mocks.clearNotifySession,
}))

vi.mock('../../../modules/tides/hooks/use-moon-in-sign', () => ({
  clearMoonSignCache: mocks.clearMoonSignCache,
}))

vi.mock('../../../modules/tides/hooks/use-today-entry-cache', () => ({
  clearTodayEntryCache: mocks.clearTodayEntryCache,
}))

vi.mock('../../../modules/tides/paywall/hooks/use-glimpse', () => ({
  resetSessionGlimpse: mocks.resetSessionGlimpse,
}))

vi.mock('../cache', () => ({
  clearAllPersistedCaches: mocks.clearAllPersistedCaches,
}))

vi.mock('../outbox', () => ({
  outboxStore: { clear: mocks.outboxClear },
}))

vi.mock('../prefs', () => ({
  clearAppleIdentity: mocks.clearAppleIdentity,
  clearPendingEmailConfirmation: mocks.clearPendingEmailConfirmation,
  clearPendingOnboardingMood: mocks.clearPendingOnboardingMood,
  resetFirstCheckinFlag: mocks.resetFirstCheckinFlag,
  resetTrialEndingFlag: mocks.resetTrialEndingFlag,
  resetTrialWelcomeFlag: mocks.resetTrialWelcomeFlag,
}))

vi.mock('./api-client', () => ({ apiClient: { post: mocks.apiPost } }))

vi.mock('./auth-store', () => ({
  authStore: { setGuest: mocks.setGuest, invalidateSession: mocks.invalidateSession },
}))

vi.mock('./token-storage', () => ({
  clearTokens: mocks.clearTokens,
  getAccessToken: mocks.getAccessToken,
}))

vi.mock('./user-cache', () => ({ clearUserCache: mocks.clearUserCache }))

vi.mock('@react-native-google-signin/google-signin', () => {
  mocks.googleModuleLoads += 1
  return { GoogleSignin: { signOut: mocks.googleSignOut } }
})

import { performSignOut } from './sign-out'

const TOKEN_AT_ENTRY = 'access-at-entry'

const GOOGLE_SIGN_OUT_TIMEOUT_MS = 4_000

const drainMicrotasks = async (): Promise<void> => {
  for (let tick = 0; tick < 100; tick += 1) await Promise.resolve()
}

const firstCallOrder = (spy: { mock: { invocationCallOrder: number[] } }): number => {
  const [order] = spy.mock.invocationCallOrder
  expect(order).toBeDefined()
  return order as number
}

describe('[performSignOut]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.apiPost.mockResolvedValue(undefined)
    mocks.googleSignOut.mockResolvedValue(undefined)
    mocks.getAccessToken.mockResolvedValue(TOKEN_AT_ENTRY)
  })

  it('Given a sign-out, should clear every local cache and session store', async () => {
    await performSignOut()

    expect(mocks.clearQueryStore).toHaveBeenCalledTimes(1)
    expect(mocks.clearTodayEntryCache).toHaveBeenCalledTimes(1)
    expect(mocks.clearAllPersistedCaches).toHaveBeenCalledTimes(1)
    expect(mocks.clearMoonSignCache).toHaveBeenCalledTimes(1)
    expect(mocks.outboxClear).toHaveBeenCalledTimes(1)
    expect(mocks.resetFirstCheckinFlag).toHaveBeenCalledTimes(1)
    expect(mocks.resetTrialWelcomeFlag).toHaveBeenCalledTimes(1)
    expect(mocks.resetTrialEndingFlag).toHaveBeenCalledTimes(1)
    expect(mocks.resetSessionGlimpse).toHaveBeenCalledTimes(1)
    expect(mocks.clearPendingOnboardingMood).toHaveBeenCalledTimes(1)
    expect(mocks.clearNotifySession).toHaveBeenCalledTimes(1)
    expect(mocks.clearAppleHealthEnabled).toHaveBeenCalledTimes(1)
    expect(mocks.clearAppleIdentity).toHaveBeenCalledTimes(1)
    expect(mocks.clearPendingEmailConfirmation).toHaveBeenCalledTimes(1)
    expect(mocks.setGuest).toHaveBeenCalledTimes(1)
    expect(mocks.apiPost).toHaveBeenCalledWith('/auth/logout', undefined, {
      headers: { Authorization: `Bearer ${TOKEN_AT_ENTRY}` },
      __tidesSkipAuth: true,
    })
    expect(mocks.googleSignOut).toHaveBeenCalledTimes(1)
    expect(mocks.clearUserCache).toHaveBeenCalledTimes(1)
    expect(mocks.clearTokens).toHaveBeenCalledTimes(1)
  })

  it('Given token retrieval is pending, should already have cancelled session work before clearing caches', async () => {
    let finishRead!: (token: string | null) => void
    mocks.getAccessToken.mockReturnValueOnce(new Promise<string | null>((resolve) => {
      finishRead = resolve
    }))

    const signingOut = performSignOut()

    expect(mocks.invalidateSession).toHaveBeenCalledOnce()
    expect(mocks.clearQueryStore).not.toHaveBeenCalled()

    finishRead(TOKEN_AT_ENTRY)
    await signingOut

    expect(firstCallOrder(mocks.invalidateSession)).toBeLessThan(
      firstCallOrder(mocks.clearQueryStore),
    )
  })

  it('Given the sign-out module has loaded, should have Google sign-out bundled before the press and finish the native sign-out', async () => {
    expect(mocks.googleModuleLoads).toBe(1)

    await performSignOut()

    expect(mocks.googleSignOut).toHaveBeenCalledOnce()
    expect(mocks.clearTokens).toHaveBeenCalledOnce()
  })

  it('Given the server logout request fails, should still clear the local session', async () => {
    mocks.apiPost.mockRejectedValue(new Error('network down'))

    await performSignOut()

    expect(mocks.clearUserCache).toHaveBeenCalledTimes(1)
    expect(mocks.clearTokens).toHaveBeenCalledTimes(1)
  })

  it('Given the Google sign-out call fails, should still clear the local session', async () => {
    mocks.googleSignOut.mockRejectedValue(new Error('google unavailable'))

    await performSignOut()

    expect(mocks.clearUserCache).toHaveBeenCalledTimes(1)
    expect(mocks.clearTokens).toHaveBeenCalledTimes(1)
  })

  it('Given a sign-out, should have the device forget its tokens before the server is asked to end the session', async () => {
    await performSignOut()

    expect(firstCallOrder(mocks.clearTokens)).toBeLessThan(firstCallOrder(mocks.apiPost))
    expect(firstCallOrder(mocks.clearUserCache)).toBeLessThan(firstCallOrder(mocks.apiPost))
  })

  it('Given a sign-out, should read the access token before any teardown can erase it', async () => {
    await performSignOut()

    expect(firstCallOrder(mocks.getAccessToken)).toBeLessThan(
      firstCallOrder(mocks.clearTokens),
    )
    expect(firstCallOrder(mocks.getAccessToken)).toBeLessThan(
      firstCallOrder(mocks.clearQueryStore),
    )
  })

  it('Given the user signs back in while the sign-out is still in flight, should end the session it started with rather than the new one', async () => {
    let storedAccessToken: string | null = TOKEN_AT_ENTRY
    mocks.getAccessToken.mockImplementation(async () => storedAccessToken)
    mocks.clearNotifySession.mockImplementation(async () => {
      storedAccessToken = 'access-from-the-new-session'
    })

    let sentAuthorization: string | null = null
    mocks.apiPost.mockImplementation(async (_path, _body, config) => {
      const explicit = (config as { headers?: { Authorization?: string } } | undefined)
        ?.headers?.Authorization
      sentAuthorization = explicit ?? `Bearer ${await mocks.getAccessToken()}`
    })

    await performSignOut()

    expect(sentAuthorization).toBe(`Bearer ${TOKEN_AT_ENTRY}`)
  })

  it('Given no token on the device, should not ask the server to end anything', async () => {
    mocks.getAccessToken.mockResolvedValue(null)

    await performSignOut()

    expect(mocks.apiPost).not.toHaveBeenCalled()
    expect(mocks.clearTokens).toHaveBeenCalledTimes(1)
  })

  it('Given a Google sign-out that never settles, should already have cleared the tokens and should still finish', async () => {
    vi.useFakeTimers()
    try {
      mocks.googleSignOut.mockReturnValue(new Promise<void>(() => {}))

      const pending = performSignOut()
      await drainMicrotasks()

      expect(mocks.clearTokens).toHaveBeenCalledTimes(1)
      expect(mocks.apiPost).toHaveBeenCalledTimes(1)

      await vi.advanceTimersByTimeAsync(GOOGLE_SIGN_OUT_TIMEOUT_MS)
      await pending
    } finally {
      vi.useRealTimers()
    }
  })
})
