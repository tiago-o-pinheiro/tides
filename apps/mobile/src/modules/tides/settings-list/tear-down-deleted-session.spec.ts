import { describe, expect, it, vi } from 'vitest'

const { order, ...mocks } = vi.hoisted(() => {
  const callOrder: string[] = []
  const track =
    (name: string, resolved: unknown = undefined) =>
    vi.fn(() => {
      callOrder.push(name)
      return resolved
    })
  return {
    order: callOrder,
    clearQueryStore: track('clearQueryStore'),
    clearTodayEntryCache: track('clearTodayEntryCache'),
    clearAllPersistedCaches: track('clearAllPersistedCaches'),
    clearMoonSignCache: track('clearMoonSignCache'),
    outboxClear: track('outboxClear', Promise.resolve()),
    clearUserCache: track('clearUserCache'),
    resetFirstCheckinFlag: track('resetFirstCheckinFlag', Promise.resolve()),
    resetTrialWelcomeFlag: track('resetTrialWelcomeFlag', Promise.resolve()),
    resetTrialEndingFlag: track('resetTrialEndingFlag', Promise.resolve()),
    clearAppleIdentity: track('clearAppleIdentity', Promise.resolve()),
    clearPendingEmailConfirmation: track(
      'clearPendingEmailConfirmation',
      Promise.resolve(),
    ),
    resetSessionGlimpse: track('resetSessionGlimpse'),
    clearPendingOnboardingMood: track('clearPendingOnboardingMood'),
    clearNotifySession: track('clearNotifySession', Promise.resolve()),
    clearAppleHealthEnabled: track('clearAppleHealthEnabled', Promise.resolve()),
    clearTokens: track('clearTokens', Promise.resolve()),
    authSetGuest: track('authSetGuest'),
  }
})

vi.mock('@tides/react-kit', () => ({ clearQueryStore: mocks.clearQueryStore }))

vi.mock('../../../core/services/auth', () => ({
  authStore: { setGuest: mocks.authSetGuest },
  clearTokens: mocks.clearTokens,
  clearUserCache: mocks.clearUserCache,
}))

vi.mock('../../../core/services/cache', () => ({
  clearAllPersistedCaches: mocks.clearAllPersistedCaches,
}))

vi.mock('../../../core/services/outbox', () => ({
  outboxStore: { clear: mocks.outboxClear },
}))

vi.mock('../../../core/services/prefs', () => ({
  clearAppleIdentity: mocks.clearAppleIdentity,
  clearPendingEmailConfirmation: mocks.clearPendingEmailConfirmation,
  clearPendingOnboardingMood: mocks.clearPendingOnboardingMood,
  resetFirstCheckinFlag: mocks.resetFirstCheckinFlag,
  resetTrialEndingFlag: mocks.resetTrialEndingFlag,
  resetTrialWelcomeFlag: mocks.resetTrialWelcomeFlag,
}))

vi.mock('../../health/apple-health-pref', () => ({
  clearAppleHealthEnabled: mocks.clearAppleHealthEnabled,
}))

vi.mock('../../notifications', () => ({
  clearNotifySession: mocks.clearNotifySession,
}))

vi.mock('../hooks/use-moon-in-sign', () => ({
  clearMoonSignCache: mocks.clearMoonSignCache,
}))

vi.mock('../hooks/use-today-entry-cache', () => ({
  clearTodayEntryCache: mocks.clearTodayEntryCache,
}))

vi.mock('../paywall/hooks/use-glimpse', () => ({
  resetSessionGlimpse: mocks.resetSessionGlimpse,
}))

import { tearDownDeletedSession } from './tear-down-deleted-session'

describe('[tearDownDeletedSession]', () => {
  it('Given a deletion, should clear every session surface in the wheel’s exact order, ending in guest', async () => {
    await tearDownDeletedSession()

    expect(order).toEqual([
      'clearQueryStore',
      'clearTodayEntryCache',
      'clearAllPersistedCaches',
      'clearMoonSignCache',
      'outboxClear',
      'clearUserCache',
      'resetFirstCheckinFlag',
      'resetTrialWelcomeFlag',
      'resetTrialEndingFlag',
      'clearAppleIdentity',
      'resetSessionGlimpse',
      'clearPendingOnboardingMood',
      'clearPendingEmailConfirmation',
      'clearNotifySession',
      'clearAppleHealthEnabled',
      'clearTokens',
      'authSetGuest',
    ])
  })
})
