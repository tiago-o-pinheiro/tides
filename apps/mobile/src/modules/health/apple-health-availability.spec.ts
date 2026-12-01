import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  platform: { OS: 'ios', Version: '18.0' as string | number },
  isHealthDataAvailable: vi.fn<() => Promise<boolean>>(async () => true),
}))

vi.mock('react-native', () => ({ Platform: mocks.platform }))
vi.mock('./healthkit-adapter', () => ({ isHealthDataAvailable: mocks.isHealthDataAvailable }))

import {
  isAppleHealthAvailable,
  isAppleHealthSupportedOn,
} from './apple-health-availability'

describe('[apple-health-availability]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.platform.OS = 'ios'
    mocks.platform.Version = '18.0'
    mocks.isHealthDataAvailable.mockResolvedValue(true)
  })

  it('Given Android, should be unavailable without touching HealthKit', async () => {
    mocks.platform.OS = 'android'
    mocks.platform.Version = 35

    expect(isAppleHealthSupportedOn('android', 35)).toBe(false)
    expect(await isAppleHealthAvailable()).toBe(false)
    expect(mocks.isHealthDataAvailable).not.toHaveBeenCalled()
  })

  it('Given iOS 17, should be unavailable without touching HealthKit', async () => {
    mocks.platform.Version = '17.5.1'

    expect(await isAppleHealthAvailable()).toBe(false)
    expect(mocks.isHealthDataAvailable).not.toHaveBeenCalled()
  })

  it('Given iOS 18 with HealthKit on the device, should be available', async () => {
    expect(await isAppleHealthAvailable()).toBe(true)
  })

  it('Given iOS 18 where HealthKit reports no data store, should be unavailable', async () => {
    mocks.isHealthDataAvailable.mockResolvedValue(false)

    expect(await isAppleHealthAvailable()).toBe(false)
  })

  it('Given iOS 18 where the native module throws, should be unavailable', async () => {
    mocks.isHealthDataAvailable.mockRejectedValue(new Error('native'))

    expect(await isAppleHealthAvailable()).toBe(false)
  })

  it('Given iOS 26, should be available', () => {
    expect(isAppleHealthSupportedOn('ios', '26.0')).toBe(true)
  })
})
