import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  PLATFORM_FEATURES,
  CAPABILITY_HEADER_MAX_LENGTH,
  buildCapabilityHeaders,
  PLATFORM_FEATURE_NAMES,
  isPlatformFeatureAvailable,
} from './platform-features'

describe('[PLATFORM_FEATURES]', () => {
  it('Given the shipped matrix, should hold exactly the four features and their platforms', () => {
    expect(PLATFORM_FEATURES).toEqual({
      astrology: ['android'],
      dreams: ['android', 'ios'],
      essays: ['android', 'ios'],
      appleHealth: ['ios'],
    })
  })

  it('Given astrology, should exist on Android only', () => {
    expect(isPlatformFeatureAvailable('astrology', 'ios')).toBe(false)
    expect(isPlatformFeatureAvailable('astrology', 'android')).toBe(true)
  })

  it('Given Apple Health, should exist on iOS only', () => {
    expect(isPlatformFeatureAvailable('appleHealth', 'ios')).toBe(true)
    expect(isPlatformFeatureAvailable('appleHealth', 'android')).toBe(false)
  })

  it('Given a platform no store reviews, should grant it nothing', () => {
    for (const feature of PLATFORM_FEATURE_NAMES) {
      expect(isPlatformFeatureAvailable(feature, 'web')).toBe(false)
    }
  })

  it('Given code that tries to widen the matrix at runtime, should refuse the write', () => {
    expect(Object.isFrozen(PLATFORM_FEATURES)).toBe(true)
    for (const feature of PLATFORM_FEATURE_NAMES) {
      expect(Object.isFrozen(PLATFORM_FEATURES[feature])).toBe(true)
    }
  })

  it('Given the module source, should import nothing — a build-time constant has no remote input', () => {
    const source = readFileSync(join(__dirname, 'platform-features.ts'), 'utf-8')
    expect(source).not.toMatch(/^\s*import\s/m)
  })
})

describe('[buildCapabilityHeaders]', () => {
  it('Given ios, should declare the ios features, the platform and the version', () => {
    expect(buildCapabilityHeaders('ios', '1.2.0')).toEqual({
      'X-Tides-Features': 'dreams,essays,appleHealth',
      'X-Tides-Platform': 'ios',
      'X-Tides-App-Version': '1.2.0',
    })
  })

  it('Given android, should leave out the features it lacks', () => {
    expect(buildCapabilityHeaders('android', '1.1.0')['X-Tides-Features']).toBe(
      'astrology,dreams,essays',
    )
  })

  it.each(['ios', 'android'])('Given %s, should build a features header within the server bound', (platform) => {
    const features = buildCapabilityHeaders(platform, '1.0.0')['X-Tides-Features']!

    expect(features.length).toBeLessThanOrEqual(CAPABILITY_HEADER_MAX_LENGTH)
  })
})
