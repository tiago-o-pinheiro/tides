import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.stubGlobal('__DEV__', false)

const secureStore = new Map<string, string>()

const mocks = vi.hoisted(() => ({
  platform: { OS: 'ios' as 'ios' | 'android' },
  addRevokeListener: vi.fn((_listener: () => void) => ({ remove: vi.fn() })),
  clearNotifySession: vi.fn(async () => {}),
  noop: vi.fn(),
  asyncNoop: vi.fn(async () => {}),
}))

vi.mock('react-native', () => ({ Platform: mocks.platform }))

vi.mock('expo-apple-authentication', () => ({
  addRevokeListener: mocks.addRevokeListener,
}))

vi.mock('expo-secure-store', () => ({
  isAvailableAsync: async () => true,
  getItemAsync: async (key: string) => secureStore.get(key) ?? null,
  setItemAsync: async (key: string, value: string) => {
    secureStore.set(key, value)
  },
  deleteItemAsync: async (key: string) => {
    secureStore.delete(key)
  },
}))

vi.mock('@tides/react-kit', () => ({ clearQueryStore: mocks.noop }))

vi.mock('../../../modules/notifications', () => ({
  clearNotifySession: mocks.clearNotifySession,
}))

vi.mock('../../../modules/tides/hooks/use-moon-in-sign', () => ({
  clearMoonSignCache: mocks.noop,
}))

vi.mock('../../../modules/tides/hooks/use-today-entry-cache', () => ({
  clearTodayEntryCache: mocks.noop,
}))

vi.mock('../../../modules/tides/paywall/hooks/use-glimpse', () => ({
  resetSessionGlimpse: mocks.noop,
}))

vi.mock('../cache', () => ({ clearAllPersistedCaches: mocks.noop }))

vi.mock('../outbox', () => ({ outboxStore: { clear: mocks.asyncNoop } }))

vi.mock('./api-client', () => ({ apiClient: { post: mocks.asyncNoop } }))

vi.mock('./auth-store', () => ({
  authStore: { setGuest: mocks.noop, invalidateSession: mocks.noop },
}))

vi.mock('./token-storage', () => ({
  clearTokens: mocks.asyncNoop,
  getAccessToken: async () => null,
}))

vi.mock('./user-cache', () => ({ clearUserCache: mocks.noop }))

vi.mock('@react-native-google-signin/google-signin', () => ({
  GoogleSignin: { signOut: mocks.asyncNoop },
}))

import {
  readAppleUserId,
  readPendingAppleName,
  writeAppleUserId,
  writePendingAppleName,
} from '../prefs'
import { watchAppleRevocation } from './apple-revocation'
import { performSignOut } from './sign-out'

const flushAsync = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0))

const fireRevokeListener = (): void => {
  const listener = mocks.addRevokeListener.mock.calls.at(-1)?.[0]
  expect(listener).toBeDefined()
  listener?.()
}

describe('[performSignOut] the Apple identity handoff between accounts', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    secureStore.clear()
    mocks.platform.OS = 'ios'
  })

  it('Given the previous account revoked Tides in iOS Settings, should leave no stale id for a later revocation event to act on', async () => {
    await writeAppleUserId('apple-a')
    expect(await readAppleUserId()).toBe('apple-a')

    const teardown = watchAppleRevocation()
    await performSignOut()

    expect(await readAppleUserId()).toBeNull()

    mocks.clearNotifySession.mockClear()
    fireRevokeListener()
    await flushAsync()

    expect(mocks.clearNotifySession).not.toHaveBeenCalled()

    teardown()
  })

  it('Given a name Apple only ever offers once, should not carry it into the next account', async () => {
    await writePendingAppleName({ appleUserId: 'apple-a', name: 'Montserrat Roig' })

    await performSignOut()

    expect(await readPendingAppleName()).toBeNull()
  })
})
