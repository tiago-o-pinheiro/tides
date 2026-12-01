import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.stubGlobal('__DEV__', false)

const mocks = vi.hoisted(() => ({
  platform: { OS: 'ios' as 'ios' | 'android' },
  getCredentialStateAsync: vi.fn(),
  addRevokeListener: vi.fn(),
  remove: vi.fn(),
  readAppleUserId: vi.fn(),
  performSignOut: vi.fn(async () => {}),
}))

vi.mock('react-native', () => ({ Platform: mocks.platform }))

vi.mock('expo-apple-authentication', () => ({
  AppleAuthenticationCredentialState: {
    REVOKED: 0,
    AUTHORIZED: 1,
    NOT_FOUND: 2,
    TRANSFERRED: 3,
  },
  getCredentialStateAsync: mocks.getCredentialStateAsync,
  addRevokeListener: mocks.addRevokeListener,
}))

vi.mock('../prefs', () => ({ readAppleUserId: mocks.readAppleUserId }))

vi.mock('./sign-out', () => ({ performSignOut: mocks.performSignOut }))

import { watchAppleRevocation } from './apple-revocation'

const flushAsync = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0))

const STORED_APPLE_USER_ID = 'apple-a'

const fireRevokeListener = (): void => {
  const listener = mocks.addRevokeListener.mock.calls.at(-1)?.[0] as () => void
  listener()
}

const rejectionsEscapingDuring = async (act: () => void): Promise<unknown[]> => {
  const escaped: unknown[] = []
  const capture = (reason: unknown): void => {
    escaped.push(reason)
  }
  process.on('unhandledRejection', capture)
  act()
  await flushAsync()
  await flushAsync()
  process.off('unhandledRejection', capture)
  return escaped
}

const resetToAppleSession = (): void => {
  vi.clearAllMocks()
  mocks.platform.OS = 'ios'
  mocks.readAppleUserId.mockResolvedValue(STORED_APPLE_USER_ID)
  mocks.addRevokeListener.mockReturnValue({ remove: mocks.remove })
}

describe('[watchAppleRevocation]', () => {
  beforeEach(resetToAppleSession)

  it('Given iOS posts a revocation event to a session signed in with Apple, should sign out', async () => {
    watchAppleRevocation()
    await flushAsync()

    expect(mocks.performSignOut).not.toHaveBeenCalled()

    fireRevokeListener()
    await flushAsync()

    expect(mocks.performSignOut).toHaveBeenCalledTimes(1)
  })

  it('Given a revocation event reaching a session signed in with Google, should leave that session alone', async () => {
    mocks.readAppleUserId.mockResolvedValue(null)

    watchAppleRevocation()
    fireRevokeListener()
    await flushAsync()

    expect(mocks.performSignOut).not.toHaveBeenCalled()
  })

  it('Given no revocation event, should never sign out on its own', async () => {
    watchAppleRevocation()
    await flushAsync()

    expect(mocks.addRevokeListener).toHaveBeenCalledTimes(1)
    expect(mocks.readAppleUserId).not.toHaveBeenCalled()
    expect(mocks.performSignOut).not.toHaveBeenCalled()
  })

  it('Given any path at all, should never probe Apple for a credential state', async () => {
    watchAppleRevocation()
    await flushAsync()

    fireRevokeListener()
    await flushAsync()

    mocks.readAppleUserId.mockResolvedValue(null)
    fireRevokeListener()
    await flushAsync()

    expect(mocks.getCredentialStateAsync).not.toHaveBeenCalled()
  })

  it('Given the stored id read throws, should let nothing escape and leave the session alone', async () => {
    mocks.readAppleUserId.mockRejectedValue(new Error('SecureStore is unavailable'))
    watchAppleRevocation()

    const escaped = await rejectionsEscapingDuring(fireRevokeListener)

    expect(escaped).toEqual([])
    expect(mocks.performSignOut).not.toHaveBeenCalled()
  })

  it('Given the sign-out itself throws, should let nothing escape', async () => {
    mocks.performSignOut.mockRejectedValue(new Error('the network is unreachable'))
    watchAppleRevocation()

    const escaped = await rejectionsEscapingDuring(fireRevokeListener)

    expect(escaped).toEqual([])
    expect(mocks.performSignOut).toHaveBeenCalledTimes(1)
  })

  it('Given the watcher is torn down, should remove its subscription', () => {
    const teardown = watchAppleRevocation()

    expect(mocks.remove).not.toHaveBeenCalled()

    teardown()

    expect(mocks.remove).toHaveBeenCalledTimes(1)
  })

  it('Given Android, should never attach a listener and still return a callable teardown', async () => {
    mocks.platform.OS = 'android'

    const teardown = watchAppleRevocation()
    await flushAsync()

    expect(mocks.addRevokeListener).not.toHaveBeenCalled()
    expect(mocks.performSignOut).not.toHaveBeenCalled()
    expect(() => teardown()).not.toThrow()
    expect(mocks.remove).not.toHaveBeenCalled()
  })
})
