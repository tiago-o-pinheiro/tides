import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type PlatformFeatureName } from '@tides/models'

const platform = vi.hoisted(() => ({ OS: 'android' as string }))

vi.mock('react-native', () => ({ Platform: platform }))

import { usePlatformFeature } from './use-platform-feature'

const readFeatureOn = (os: string, feature: PlatformFeatureName): boolean => {
  platform.OS = os
  let available: boolean | undefined
  const Probe = () => {
    available = usePlatformFeature(feature)
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  return available!
}

describe('[usePlatformFeature]', () => {
  it('Given an Android build, should grant dreams', () => {
    expect(readFeatureOn('android', 'dreams')).toBe(true)
  })

  it('Given an iOS build, should grant dreams', () => {
    expect(readFeatureOn('ios', 'dreams')).toBe(true)
  })

  it('Given an Android build, should withhold Apple Health', () => {
    expect(readFeatureOn('android', 'appleHealth')).toBe(false)
  })

  it('Given an iOS build, should grant Apple Health', () => {
    expect(readFeatureOn('ios', 'appleHealth')).toBe(true)
  })

  it('Given an iOS build, should not grant astrology', () => {
    expect(readFeatureOn('ios', 'astrology')).toBe(false)
    expect(readFeatureOn('android', 'astrology')).toBe(true)
  })

  it('Given a web build, should grant nothing', () => {
    expect(readFeatureOn('web', 'dreams')).toBe(false)
    expect(readFeatureOn('web', 'astrology')).toBe(false)
  })
})
