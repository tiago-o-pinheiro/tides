import { beforeEach, describe, expect, it, vi } from 'vitest'
import { HttpError } from '@tides/http-client'
import { Models } from '@tides/models'

vi.stubGlobal('__DEV__', false)

const platform = vi.hoisted(() => ({ OS: 'android' }))
vi.mock('react-native', () => ({ Platform: platform }))

const mocks = vi.hoisted(() => ({
  clearQueryStore: vi.fn(),
  clearTodayEntryCache: vi.fn(),
  clearAllPersistedCaches: vi.fn(),
  apiGet: vi.fn(),
  setAuthed: vi.fn(),
  setAuthedPending: vi.fn(),
  setGuest: vi.fn(),
  invalidateSession: vi.fn(),
  setProfileFresh: vi.fn(),
  getState: vi.fn(() => ({ status: 'loading' as string, user: null as Models.User | null })),
  clearTokens: vi.fn(async () => {}),
  getAccessToken: vi.fn(async () => 'access-token' as string | null),
  writeUserCache: vi.fn(),
  clearUserCache: vi.fn(),
  readUserCache: vi.fn(async () => null as Models.User | null),
  outboxClear: vi.fn(async () => {}),
  configureRevenueCat: vi.fn(),
  clearNotifySession: vi.fn(async () => {}),
  clearWidgetPayload: vi.fn(async () => {}),
  clearPendingEmailConfirmation: vi.fn(async () => {}),
}))

const {
  clearQueryStore,
  clearTodayEntryCache,
  clearAllPersistedCaches,
  apiGet,
  setAuthed,
  setAuthedPending,
  setGuest,
  setProfileFresh,
  getState,
  clearTokens,
  getAccessToken,
  writeUserCache,
  clearUserCache,
  readUserCache,
  configureRevenueCat,
  clearNotifySession,
  clearWidgetPayload,
  clearPendingEmailConfirmation,
} = mocks

vi.mock('@tides/react-kit', () => ({ clearQueryStore: mocks.clearQueryStore }))

vi.mock('../../../modules/notifications', () => ({
  clearNotifySession: mocks.clearNotifySession,
}))

vi.mock('../../../modules/widget', () => ({
  clearWidgetPayload: mocks.clearWidgetPayload,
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

vi.mock('./api-client', () => ({
  apiClient: { get: (path: string) => mocks.apiGet(path) },
}))

vi.mock('../purchases/revenuecat', () => ({
  configureRevenueCat: mocks.configureRevenueCat,
}))

vi.mock('./auth-store', () => ({
  authStore: {
    setAuthed: mocks.setAuthed,
    setAuthedPending: mocks.setAuthedPending,
    setGuest: mocks.setGuest,
    invalidateSession: mocks.invalidateSession,
    setProfileFresh: mocks.setProfileFresh,
    getState: mocks.getState,
  },
}))

vi.mock('./token-storage', () => ({
  clearTokens: mocks.clearTokens,
  getAccessToken: () => mocks.getAccessToken(),
}))

vi.mock('./user-cache', () => ({
  writeUserCache: mocks.writeUserCache,
  clearUserCache: mocks.clearUserCache,
  readUserCache: () => mocks.readUserCache(),
}))

import { bootstrapAuth } from './auth-bootstrap'

const makeUser = (id: string, paywallEnabled = true): Models.User =>
  ({ id, onboardedAt: null, paywallEnabled } as unknown as Models.User)

const flushAsync = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0))

describe('[bootstrapAuth]', () => {
  beforeEach(() => {
    platform.OS = 'android'
    vi.clearAllMocks()
    getAccessToken.mockResolvedValue('access-token')
    readUserCache.mockResolvedValue(null)
    getState.mockReturnValue({ status: 'loading', user: null })
  })

  it('Given no token, should evict to guest', async () => {
    getAccessToken.mockResolvedValue(null)

    await bootstrapAuth()

    expect(apiGet).not.toHaveBeenCalled()
    expect(setGuest).toHaveBeenCalledTimes(1)
    expect(clearQueryStore).toHaveBeenCalledTimes(1)
    expect(clearTodayEntryCache).toHaveBeenCalledTimes(1)
    expect(clearAllPersistedCaches).toHaveBeenCalledTimes(1)
    expect(clearUserCache).toHaveBeenCalledTimes(1)
    expect(clearNotifySession).toHaveBeenCalledTimes(1)
    expect(clearWidgetPayload).toHaveBeenCalledTimes(1)
    expect(clearPendingEmailConfirmation).toHaveBeenCalledTimes(1)
    expect(clearTokens).not.toHaveBeenCalled()
    expect(setAuthed).not.toHaveBeenCalled()
    expect(mocks.invalidateSession).toHaveBeenCalledOnce()
    expect(mocks.invalidateSession.mock.invocationCallOrder[0]).toBeLessThan(
      clearQueryStore.mock.invocationCallOrder[0]!,
    )
  })

  it('Given /me succeeds and no cached user, should set authed and write the user cache', async () => {
    const user = makeUser('user-1')
    apiGet.mockResolvedValue(user)

    await bootstrapAuth()

    expect(setAuthed).toHaveBeenCalledWith(user)
    expect(writeUserCache).toHaveBeenCalledWith(user)
    expect(configureRevenueCat).toHaveBeenCalledWith('user-1')
    expect(setProfileFresh).toHaveBeenCalledWith(true)
    expect(setGuest).not.toHaveBeenCalled()
    expect(clearTokens).not.toHaveBeenCalled()
  })

  it('Given /me succeeds and the server reports paywallEnabled: false, should never configure RevenueCat', async () => {
    const user = makeUser('user-1', false)
    apiGet.mockResolvedValue(user)

    await bootstrapAuth()

    expect(setAuthed).toHaveBeenCalledWith(user)
    expect(configureRevenueCat).not.toHaveBeenCalled()
    expect(setProfileFresh).toHaveBeenCalledWith(true)
  })

  it('Given an iOS build, should not configure RevenueCat even if the server flag is on', async () => {
    platform.OS = 'ios'
    apiGet.mockResolvedValue(makeUser('user-1', true))

    await bootstrapAuth()

    expect(setAuthed).toHaveBeenCalled()
    expect(configureRevenueCat).not.toHaveBeenCalled()
  })

  it("Given /me returns reflectionLens: 'neo-spiritual', should land it in authStore and the user cache", async () => {
    const user = { ...makeUser('user-1'), reflectionLens: 'neo-spiritual' } as Models.User
    apiGet.mockResolvedValue(user)

    await bootstrapAuth()

    expect(setAuthed).toHaveBeenCalledWith(expect.objectContaining({ reflectionLens: 'neo-spiritual' }))
    expect(writeUserCache).toHaveBeenCalledWith(
      expect.objectContaining({ reflectionLens: 'neo-spiritual' }),
    )
  })

  it('Given a cached user whose cached paywallEnabled is stale-true, should render authed from the cache before /me resolves but never configure RevenueCat from that cache', async () => {
    const cachedUser = makeUser('cached-1', true)
    readUserCache.mockResolvedValue(cachedUser)
    let resolveMe: (user: Models.User) => void = () => {}
    apiGet.mockReturnValue(
      new Promise<Models.User>((resolve) => {
        resolveMe = resolve
      }),
    )

    await bootstrapAuth()

    expect(setAuthed).toHaveBeenCalledWith(cachedUser)
    // the whole point of the fix: a cached paywallEnabled — however it
    // reads — can predate a flag flip, so the cache render alone must
    // never be trusted to turn RevenueCat on
    expect(configureRevenueCat).not.toHaveBeenCalled()
    // nor claim freshness — the background /me is still in flight
    expect(setProfileFresh).not.toHaveBeenCalled()

    resolveMe(makeUser('cached-1'))
  })

  it('Given a cached user whose cached paywallEnabled is already false, should render authed without configuring RevenueCat', async () => {
    const cachedUser = makeUser('cached-1', false)
    readUserCache.mockResolvedValue(cachedUser)
    apiGet.mockReturnValue(new Promise<Models.User>(() => {}))

    await bootstrapAuth()

    expect(setAuthed).toHaveBeenCalledWith(cachedUser)
    expect(configureRevenueCat).not.toHaveBeenCalled()
  })

  it('Given a cached user with a stale paywallEnabled: true, should only configure RevenueCat once the background /me confirms it', async () => {
    const cachedUser = makeUser('cached-1', true)
    readUserCache.mockResolvedValue(cachedUser)
    const confirmedUser = makeUser('cached-1', true)
    apiGet.mockResolvedValue(confirmedUser)

    await bootstrapAuth()
    expect(configureRevenueCat).not.toHaveBeenCalled()

    await flushAsync()

    expect(configureRevenueCat).toHaveBeenCalledWith('cached-1')
    expect(setProfileFresh).toHaveBeenCalledWith(true)
  })

  it('Given a device that never reaches the server (no adb reverse, /me never resolves), should never configure RevenueCat no matter how long the cache renders', async () => {
    const cachedUser = makeUser('cached-1', true)
    readUserCache.mockResolvedValue(cachedUser)
    apiGet.mockReturnValue(new Promise<Models.User>(() => {}))

    await bootstrapAuth()
    await flushAsync()

    expect(setAuthed).toHaveBeenCalledWith(cachedUser)
    expect(configureRevenueCat).not.toHaveBeenCalled()
    expect(setProfileFresh).not.toHaveBeenCalled()
  })

  it('Given a cached user, should revalidate /me in the background and update the store on success', async () => {
    const cachedUser = makeUser('cached-1')
    readUserCache.mockResolvedValue(cachedUser)
    const freshUser = { ...cachedUser, name: 'Fresh' } as Models.User
    apiGet.mockResolvedValue(freshUser)

    await bootstrapAuth()
    await flushAsync()

    expect(setAuthed).toHaveBeenCalledWith(freshUser)
    expect(writeUserCache).toHaveBeenCalledWith(freshUser)
    expect(setProfileFresh).toHaveBeenCalledWith(true)
  })

  it('Given a cached user and a background network failure, should stay authed on the cache', async () => {
    const cachedUser = makeUser('cached-1')
    readUserCache.mockResolvedValue(cachedUser)
    getState.mockReturnValue({ status: 'authed', user: cachedUser })
    apiGet.mockRejectedValue(
      new HttpError({ code: 'NETWORK_ERROR', message: "Couldn't reach Tides.", status: 0 }),
    )

    await bootstrapAuth()
    await flushAsync()

    expect(setGuest).not.toHaveBeenCalled()
    expect(setAuthedPending).not.toHaveBeenCalled()
    expect(clearUserCache).not.toHaveBeenCalled()
  })

  it('Given a cached user and a background 401 (token revoked), should evict to guest', async () => {
    const cachedUser = makeUser('cached-1')
    readUserCache.mockResolvedValue(cachedUser)
    apiGet.mockRejectedValue(
      new HttpError({ code: 'UNAUTHORIZED', message: 'Unauthorized.', status: 401 }),
    )

    await bootstrapAuth()
    // renders the cache first, then the revocation is discovered and evicts
    expect(setAuthed).toHaveBeenCalledWith(cachedUser)

    await flushAsync()

    expect(setGuest).toHaveBeenCalledTimes(1)
    expect(clearTokens).toHaveBeenCalledTimes(1)
    expect(mocks.invalidateSession).toHaveBeenCalledOnce()
    expect(mocks.invalidateSession.mock.invocationCallOrder[0]).toBeLessThan(
      clearQueryStore.mock.invocationCallOrder[0]!,
    )
    expect(clearQueryStore).toHaveBeenCalledTimes(1)
    expect(clearTodayEntryCache).toHaveBeenCalledTimes(1)
    expect(clearAllPersistedCaches).toHaveBeenCalledTimes(1)
    expect(clearUserCache).toHaveBeenCalledTimes(1)
    expect(clearNotifySession).toHaveBeenCalledTimes(1)
    expect(clearWidgetPayload).toHaveBeenCalledTimes(1)
    expect(clearPendingEmailConfirmation).toHaveBeenCalledTimes(1)
  })

  it('Given a transient failure WITHOUT a cached user, should stay authed-pending and not evict', async () => {
    readUserCache.mockResolvedValue(null)
    apiGet.mockRejectedValue(
      new HttpError({ code: 'TIMEOUT', message: 'The request took too long.', status: 0 }),
    )

    await bootstrapAuth()

    expect(setAuthedPending).toHaveBeenCalledTimes(1)
    expect(setGuest).not.toHaveBeenCalled()
    expect(clearTokens).not.toHaveBeenCalled()
    expect(clearUserCache).not.toHaveBeenCalled()
    expect(clearNotifySession).not.toHaveBeenCalled()
    expect(clearWidgetPayload).not.toHaveBeenCalled()
    expect(clearPendingEmailConfirmation).not.toHaveBeenCalled()
    expect(setAuthed).not.toHaveBeenCalled()
  })

  it('Given a non-HttpError throw without a cached user, should stay authed-pending and not evict', async () => {
    apiGet.mockRejectedValue(new Error('boom'))

    await bootstrapAuth()

    expect(setAuthedPending).toHaveBeenCalledTimes(1)
    expect(setGuest).not.toHaveBeenCalled()
    expect(clearTokens).not.toHaveBeenCalled()
  })

  it('Given a non-auth failure WITH a cached user, should stay authed on the cache', async () => {
    const user = makeUser('cached-1')
    readUserCache.mockResolvedValue(user)
    apiGet.mockRejectedValue(new Error('boom'))

    await bootstrapAuth()

    expect(setAuthed).toHaveBeenCalledWith(user)
    expect(setAuthedPending).not.toHaveBeenCalled()
    expect(setGuest).not.toHaveBeenCalled()
  })

  it('Given a cached user onboarded locally (a kill inside the settle window, before the server ever learned), revalidating /me returning a stale null should not eject them back into onboarding', async () => {
    const localOnboardedAt = '2026-08-08T09:00:00.000Z'
    const cachedUser = {
      ...makeUser('cached-1'),
      onboardedAt: localOnboardedAt,
    } as Models.User
    readUserCache.mockResolvedValue(cachedUser)
    getState.mockReturnValue({ status: 'authed', user: cachedUser })
    const staleServerUser = { ...cachedUser, onboardedAt: null } as Models.User
    apiGet.mockResolvedValue(staleServerUser)

    await bootstrapAuth()
    await flushAsync()

    const lastAuthed = setAuthed.mock.calls.at(-1)![0] as Models.User
    expect(lastAuthed.onboardedAt).toBe(localOnboardedAt)
    const written = writeUserCache.mock.calls.at(-1)![0] as Models.User
    expect(written.onboardedAt).toBe(localOnboardedAt)
  })

  it('Given a cached user with a locally-synthesised onboardedAt, revalidating /me should overwrite it with the server timestamp rather than merge', async () => {
    const synthesisedOnboardedAt = '2026-08-08T09:00:00.000Z'
    const cachedUser = {
      ...makeUser('cached-1'),
      onboardedAt: synthesisedOnboardedAt,
    } as Models.User
    readUserCache.mockResolvedValue(cachedUser)
    const serverOnboardedAt = '2026-08-08T09:03:41.512Z'
    const serverUser = { ...cachedUser, onboardedAt: serverOnboardedAt } as Models.User
    apiGet.mockResolvedValue(serverUser)

    await bootstrapAuth()
    await flushAsync()

    expect(setAuthed).toHaveBeenLastCalledWith(serverUser)
    expect(writeUserCache).toHaveBeenCalledWith(serverUser)
    const written = writeUserCache.mock.calls.at(-1)![0] as Models.User
    expect(written.onboardedAt).toBe(serverOnboardedAt)
    expect(written.onboardedAt).not.toBe(synthesisedOnboardedAt)
  })
})
