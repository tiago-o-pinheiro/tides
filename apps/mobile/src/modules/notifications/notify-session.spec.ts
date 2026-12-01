import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  clearNotifyPrefs: vi.fn(async () => {}),
  cancelAllScheduledNotifications: vi.fn(async () => {}),
}))

vi.mock('./notify-prefs', () => ({ clearNotifyPrefs: mocks.clearNotifyPrefs }))

vi.mock('./notify-scheduler', () => ({
  cancelAllScheduledNotifications: mocks.cancelAllScheduledNotifications,
}))

import { clearNotifySession } from './notify-session'

describe('[clearNotifySession]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('Given a session ending, should both forget the prefs and cancel what the OS still holds', async () => {
    await clearNotifySession()

    expect(mocks.clearNotifyPrefs).toHaveBeenCalledTimes(1)
    expect(mocks.cancelAllScheduledNotifications).toHaveBeenCalledTimes(1)
  })

  it('Given a refresher could re-arm from disk mid-teardown, should forget the prefs before cancelling', async () => {
    await clearNotifySession()

    const [prefsOrder] = mocks.clearNotifyPrefs.mock.invocationCallOrder
    const [cancelOrder] = mocks.cancelAllScheduledNotifications.mock.invocationCallOrder
    expect(prefsOrder).toBeLessThan(cancelOrder as number)
  })

  it('Given the prefs clear fails, should still cancel the OS schedule and let sign-out finish', async () => {
    mocks.clearNotifyPrefs.mockRejectedValueOnce(new Error('secure store gone'))

    await expect(clearNotifySession()).resolves.toBeUndefined()
    expect(mocks.cancelAllScheduledNotifications).toHaveBeenCalledTimes(1)
  })

  it('Given the OS cancel fails, should let sign-out finish rather than abort the teardown', async () => {
    mocks.cancelAllScheduledNotifications.mockRejectedValueOnce(new Error('no runtime'))

    await expect(clearNotifySession()).resolves.toBeUndefined()
    expect(mocks.clearNotifyPrefs).toHaveBeenCalledTimes(1)
  })
})
