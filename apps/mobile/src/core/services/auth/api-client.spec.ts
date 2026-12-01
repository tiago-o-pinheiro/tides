import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'


vi.hoisted(() => {
  ;(globalThis as { __DEV__?: boolean }).__DEV__ = false
})

const mocks = vi.hoisted(() => ({
  clearQueryStore: vi.fn(),
  clearTodayEntryCache: vi.fn(),
  clearAllPersistedCaches: vi.fn(),
  clearUserCache: vi.fn(),
  setGuest: vi.fn(),
  invalidateSession: vi.fn(),
  clearTokens: vi.fn(async () => {}),
  setTokens: vi.fn(async () => {}),
  getAccessToken: vi.fn(async () => 'access-token' as string | null),
  getRefreshToken: vi.fn(async () => 'refresh-token' as string | null),
  outboxClear: vi.fn(async () => {}),
  clearNotifySession: vi.fn(async () => {}),
  clearPendingEmailConfirmation: vi.fn(async () => {}),
}))

const {
  clearQueryStore,
  clearTodayEntryCache,
  clearAllPersistedCaches,
  clearUserCache,
  clearNotifySession,
  clearPendingEmailConfirmation,
  setGuest,
  clearTokens,
  setTokens,
  getRefreshToken,
} = mocks

vi.mock('expo-constants', () => ({
  default: { expoConfig: { hostUri: '127.0.0.1:8081' } },
}))

vi.mock('react-native', () => ({ Platform: { OS: 'ios' } }))

vi.mock('@tides/react-kit', () => ({ clearQueryStore: mocks.clearQueryStore }))

vi.mock('../../../modules/notifications', () => ({
  clearNotifySession: mocks.clearNotifySession,
}))

vi.mock('../../../modules/tides/hooks/use-today-entry-cache', () => ({
  clearTodayEntryCache: mocks.clearTodayEntryCache,
}))

vi.mock('../cache', () => ({
  clearAllPersistedCaches: mocks.clearAllPersistedCaches,
}))

vi.mock('../outbox/outbox-store', () => ({
  outboxStore: { clear: mocks.outboxClear },
}))

vi.mock('../prefs/pending-email-confirmation', () => ({
  clearPendingEmailConfirmation: mocks.clearPendingEmailConfirmation,
}))

vi.mock('./user-cache', () => ({ clearUserCache: mocks.clearUserCache }))

vi.mock('./auth-store', () => ({
  authStore: { setGuest: mocks.setGuest, invalidateSession: mocks.invalidateSession },
}))

vi.mock('./token-storage', () => ({
  clearTokens: mocks.clearTokens,
  setTokens: mocks.setTokens,
  getAccessToken: () => mocks.getAccessToken(),
  getRefreshToken: () => mocks.getRefreshToken(),
}))

import { apiClient, performRefresh } from './api-client'

const mockFetch = vi.fn()

const expectNoEviction = (): void => {
  expect(mocks.invalidateSession).not.toHaveBeenCalled()
  expect(setGuest).not.toHaveBeenCalled()
  expect(clearTokens).not.toHaveBeenCalled()
  expect(clearQueryStore).not.toHaveBeenCalled()
  expect(clearTodayEntryCache).not.toHaveBeenCalled()
  expect(clearAllPersistedCaches).not.toHaveBeenCalled()
  expect(clearUserCache).not.toHaveBeenCalled()
  expect(clearNotifySession).not.toHaveBeenCalled()
  expect(clearPendingEmailConfirmation).not.toHaveBeenCalled()
}

const expectEviction = (): void => {
  expect(mocks.invalidateSession).toHaveBeenCalledOnce()
  expect(mocks.invalidateSession.mock.invocationCallOrder[0]).toBeLessThan(
    clearQueryStore.mock.invocationCallOrder[0]!,
  )
  expect(setGuest).toHaveBeenCalledTimes(1)
  expect(clearTokens).toHaveBeenCalledTimes(1)
  expect(clearQueryStore).toHaveBeenCalledTimes(1)
  expect(clearTodayEntryCache).toHaveBeenCalledTimes(1)
  expect(clearAllPersistedCaches).toHaveBeenCalledTimes(1)
  expect(clearUserCache).toHaveBeenCalledTimes(1)
  expect(clearNotifySession).toHaveBeenCalledTimes(1)
  // The key holds an email address. A refresh rejected for one account must not
  // leave the next person on this device looking at it.
  expect(clearPendingEmailConfirmation).toHaveBeenCalledTimes(1)
}

describe('[performRefresh]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    getRefreshToken.mockResolvedValue('refresh-token')
    vi.stubGlobal('fetch', mockFetch)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('Given the refresh succeeds, should set the new tokens and not evict', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ accessToken: 'new-access', refreshToken: 'new-refresh' }),
    })

    const result = await performRefresh()

    expect(result).toBe('new-access')
    expect(setTokens).toHaveBeenCalledWith({
      accessToken: 'new-access',
      refreshToken: 'new-refresh',
    })
    expectNoEviction()
  })

  it('Given a refresh, should carry the capability headers so the server answers it as it answers every other call', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ accessToken: 'new-access', refreshToken: 'new-refresh' }),
    })

    await performRefresh()

    const init = mockFetch.mock.calls[0]![1] as { headers: Record<string, string> }
    expect(init.headers).toMatchObject({
      'X-Tides-Platform': 'ios',
      'X-Tides-Features': expect.stringContaining('dreams'),
      'Content-Type': 'application/json',
    })
  })

  it('Given the shared client, should send the capability headers by default on every request', () => {
    const defaults = apiClient.raw.defaults.headers as unknown as Record<string, string>

    expect(defaults['X-Tides-Platform']).toBe('ios')
    expect(defaults['X-Tides-Features']).toContain('dreams')
  })

  it('Given there is no refresh token, should evict', async () => {
    getRefreshToken.mockResolvedValue(null)

    const result = await performRefresh()

    expect(result).toBeNull()
    expect(mockFetch).not.toHaveBeenCalled()
    expectEviction()
  })

  it('Given the server rejects with 401, should evict', async () => {
    mockFetch.mockResolvedValue({ ok: false, status: 401, json: async () => ({}) })

    const result = await performRefresh()

    expect(result).toBeNull()
    expectEviction()
  })

  it('Given the server rejects with 403, should evict', async () => {
    mockFetch.mockResolvedValue({ ok: false, status: 403, json: async () => ({}) })

    const result = await performRefresh()

    expect(result).toBeNull()
    expectEviction()
  })

  it('Given the body is malformed, should evict', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ accessToken: 'new-access' }),
    })

    const result = await performRefresh()

    expect(result).toBeNull()
    expect(setTokens).not.toHaveBeenCalled()
    expectEviction()
  })

  it('Given the body fails to parse, should evict', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => {
        throw new Error('parse fail')
      },
    })

    const result = await performRefresh()

    expect(result).toBeNull()
    expectEviction()
  })

  it('Given fetch throws (network), should return null WITHOUT evicting', async () => {
    mockFetch.mockRejectedValue(new TypeError('Network request failed'))

    const result = await performRefresh()

    expect(result).toBeNull()
    expect(setTokens).not.toHaveBeenCalled()
    expectNoEviction()
  })

  it('Given a 5xx status, should return null WITHOUT evicting', async () => {
    mockFetch.mockResolvedValue({ ok: false, status: 503, json: async () => ({}) })

    const result = await performRefresh()

    expect(result).toBeNull()
    expect(setTokens).not.toHaveBeenCalled()
    expectNoEviction()
  })
})

describe('[apiClient] cancelled session requests', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.getAccessToken.mockResolvedValue('access-token')
    mocks.getRefreshToken.mockResolvedValue('refresh-token')
    vi.stubGlobal('fetch', mockFetch)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('Given token retrieval crosses a session change, should never dispatch the old request with the new token', async () => {
    const originalAdapter = apiClient.raw.defaults.adapter
    const adapter = vi.fn()
    apiClient.raw.defaults.adapter = adapter
    let finishToken!: (token: string) => void
    let announceRead!: () => void
    const reading = new Promise<void>((resolve) => { announceRead = resolve })
    mocks.getAccessToken.mockImplementationOnce(() => {
      announceRead()
      return new Promise<string>((resolve) => { finishToken = resolve })
    })
    const session = new AbortController()

    try {
      const request = apiClient.post('/awareness/claims', { key: 'k', verdict: 'undo' }, {
        signal: session.signal,
      })
      await reading
      session.abort()
      finishToken('next-account-access-token')

      await expect(request).rejects.toMatchObject({ status: 0 })
      expect(adapter).not.toHaveBeenCalled()
      expect(mockFetch).not.toHaveBeenCalled()
    } finally {
      if (originalAdapter) apiClient.raw.defaults.adapter = originalAdapter
      else delete apiClient.raw.defaults.adapter
    }
  })

  it('Given a 401 refresh crosses a session change, should never replay the old claim', async () => {
    const originalAdapter = apiClient.raw.defaults.adapter
    const adapter = vi.fn(async (config) => {
      throw { response: { status: 401, data: {} }, config }
    })
    apiClient.raw.defaults.adapter = adapter
    let announceRefresh!: () => void
    let finishRefresh!: (response: unknown) => void
    const refreshing = new Promise<void>((resolve) => { announceRefresh = resolve })
    mockFetch.mockImplementationOnce(() => {
      announceRefresh()
      return new Promise((resolve) => { finishRefresh = resolve })
    })
    const session = new AbortController()

    try {
      const request = apiClient.post('/awareness/claims', { key: 'k', verdict: 'confirm' }, {
        signal: session.signal,
      })
      await refreshing
      session.abort()
      mocks.getAccessToken.mockResolvedValue('next-account-access-token')
      finishRefresh({
        ok: true,
        status: 200,
        json: async () => ({ accessToken: 'refreshed-access', refreshToken: 'refreshed-refresh' }),
      })

      await expect(request).rejects.toMatchObject({ status: 0 })
      expect(adapter).toHaveBeenCalledOnce()
    } finally {
      if (originalAdapter) apiClient.raw.defaults.adapter = originalAdapter
      else delete apiClient.raw.defaults.adapter
    }
  })
})
