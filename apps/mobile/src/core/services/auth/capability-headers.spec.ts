import { beforeEach, describe, expect, it, vi } from 'vitest'

const platform = vi.hoisted(() => ({ OS: 'ios' as string }))
const constants = vi.hoisted(() => ({ expoConfig: { version: '1.2.0' } as { version?: string } | null }))

vi.mock('react-native', () => ({ Platform: platform }))
vi.mock('expo-constants', () => ({ default: constants }))

import { readCapabilityHeaders } from './capability-headers'

describe('[readCapabilityHeaders]', () => {
  beforeEach(() => {
    platform.OS = 'ios'
    constants.expoConfig = { version: '1.2.0' }
  })

  it('Given an iOS build, should declare the platform, the app version and every feature iOS has', () => {
    expect(readCapabilityHeaders()).toEqual({
      'X-Tides-Features': 'dreams,essays,appleHealth',
      'X-Tides-Platform': 'ios',
      'X-Tides-App-Version': '1.2.0',
    })
  })

  it('Given an Android build, should declare android and leave out iOS-only features', () => {
    platform.OS = 'android'

    const headers = readCapabilityHeaders()

    expect(headers['X-Tides-Platform']).toBe('android')
    expect(headers['X-Tides-Features']).toBe('astrology,dreams,essays')
  })

  it('Given a build with no version in its config, should still declare an app version', () => {
    constants.expoConfig = null

    expect(readCapabilityHeaders()['X-Tides-App-Version']).toBe('unknown')
  })
})
