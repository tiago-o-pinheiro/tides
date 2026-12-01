import { describe, expect, it } from 'vitest'
import withHealthKitWriteOnly from './with-healthkit-write-only'

const { applyEntitlements, applyInfoPlist } = withHealthKitWriteOnly

describe('[with-healthkit-write-only]', () => {
  it('Given empty entitlements, should declare HealthKit and nothing else', () => {
    expect(applyEntitlements({})).toEqual({ 'com.apple.developer.healthkit': true })
  })

  it('Given background delivery or clinical-record access already present, should strip them', () => {
    const next = applyEntitlements({
      'com.apple.developer.healthkit.background-delivery': true,
      'com.apple.developer.healthkit.access': ['health-records'],
      'aps-environment': 'production',
    })

    expect(next).toEqual({ 'com.apple.developer.healthkit': true, 'aps-environment': 'production' })
  })

  it('Given both descriptions, should write the update and share purpose strings and keep other keys', () => {
    const next = applyInfoPlist({ Other: 1 }, 'write', 'share')

    expect(next).toEqual({ NSHealthUpdateUsageDescription: 'write', NSHealthShareUsageDescription: 'share', Other: 1 })
  })

  it('Given a stale share description in Info.plist, should replace it with the configured one', () => {
    const next = applyInfoPlist({ NSHealthShareUsageDescription: 'old' }, 'write', 'share')

    expect(next.NSHealthShareUsageDescription).toBe('share')
  })

  it('Given no update description, should refuse to build', () => {
    expect(() => applyInfoPlist({}, undefined, 'share')).toThrow('updateDescription')
  })

  it('Given no share description, should refuse to build', () => {
    expect(() => applyInfoPlist({}, 'write', undefined)).toThrow('shareDescription')
  })
})
