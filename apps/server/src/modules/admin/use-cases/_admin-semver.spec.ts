import { describe, expect, it } from 'vitest'
import { compareSemverDesc, oldestPerPlatform } from './_admin-semver'

describe('[compareSemverDesc]', () => {
  it('Given versions, should sort newest first by number rather than by text', () => {
    expect(['1.0.9', '1.0.10', '1.1.0', '0.9.99'].sort(compareSemverDesc)).toEqual([
      '1.1.0',
      '1.0.10',
      '1.0.9',
      '0.9.99',
    ])
  })
})

describe('[oldestPerPlatform]', () => {
  it('Given several versions per platform, should keep the oldest of each', () => {
    expect(
      oldestPerPlatform([
        { platform: 'ios', appVersion: '1.1.0', users: 4 },
        { platform: 'android', appVersion: '1.0.10', users: 2 },
        { platform: 'ios', appVersion: '1.0.4', users: 1 },
        { platform: 'android', appVersion: '1.0.9', users: 3 },
      ]),
    ).toEqual([
      { platform: 'android', appVersion: '1.0.9', users: 3 },
      { platform: 'ios', appVersion: '1.0.4', users: 1 },
    ])
  })
})
