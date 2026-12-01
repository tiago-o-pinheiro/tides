import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  executionEnvironment: 'bare',
  notificationModuleLoads: 0,
  setNotificationChannelAsync: vi.fn(async () => {}),
  getPermissionsAsync: vi.fn(async () => ({ granted: false, canAskAgain: true })),
  requestPermissionsAsync: vi.fn(async () => ({ granted: true })),
}))

vi.mock('expo-constants', () => ({
  default: {
    get executionEnvironment() {
      return mocks.executionEnvironment
    },
  },
  ExecutionEnvironment: { StoreClient: 'storeClient' },
}))

vi.mock('expo-notifications', () => {
  mocks.notificationModuleLoads += 1
  return {
    AndroidImportance: { DEFAULT: 3 },
    setNotificationChannelAsync: mocks.setNotificationChannelAsync,
    getPermissionsAsync: mocks.getPermissionsAsync,
    requestPermissionsAsync: mocks.requestPermissionsAsync,
  }
})

const runtime = await import('./runtime')

describe('[notifications runtime]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.executionEnvironment = 'bare'
    mocks.getPermissionsAsync.mockResolvedValue({ granted: false, canAskAgain: true })
    mocks.requestPermissionsAsync.mockResolvedValue({ granted: true })
  })

  it('Given the scheduler module has loaded, should have notifications bundled before scheduling and create the channel once', async () => {
    expect(mocks.notificationModuleLoads).toBe(1)

    const [first, second] = await Promise.all([
      runtime.loadNotifications(),
      runtime.loadNotifications(),
    ])

    expect(first).toBe(second)
    expect(first?.getPermissionsAsync).toBe(mocks.getPermissionsAsync)
    expect(mocks.setNotificationChannelAsync).toHaveBeenCalledExactlyOnceWith(
      runtime.DEFAULT_CHANNEL_ID,
      { name: 'Tides', importance: 3 },
    )
  })

  it('Given permission is askable, should use the loaded runtime and report the granted result', async () => {
    expect(await runtime.requestPermissionIfNeeded()).toBe('granted')
    expect(mocks.getPermissionsAsync).toHaveBeenCalledOnce()
    expect(mocks.requestPermissionsAsync).toHaveBeenCalledOnce()
  })

  it('Given Expo Go, should not access the notification channel or ask for permission', async () => {
    mocks.executionEnvironment = 'storeClient'

    expect(await runtime.loadNotifications()).toBeNull()
    expect(await runtime.requestPermissionIfNeeded()).toBe('blocked')
    expect(mocks.setNotificationChannelAsync).not.toHaveBeenCalled()
    expect(mocks.getPermissionsAsync).not.toHaveBeenCalled()
  })
})
