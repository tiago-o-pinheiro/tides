import { describe, expect, it } from 'vitest'
import { feltLightBucket } from './felt-light-bucket'
import type { PhaseName } from './types'

describe('[feltLightBucket]', () => {
  it('Given the new moon, should return dark', () => {
    expect(feltLightBucket('new')).toBe('dark')
  })

  it('Given either crescent, should return thin', () => {
    expect(feltLightBucket('waxingCrescent')).toBe('thin')
    expect(feltLightBucket('waningCrescent')).toBe('thin')
  })

  it('Given either quarter, should return half', () => {
    expect(feltLightBucket('firstQuarter')).toBe('half')
    expect(feltLightBucket('thirdQuarter')).toBe('half')
  })

  it('Given full or either gibbous, should return full', () => {
    expect(feltLightBucket('waxingGibbous')).toBe('full')
    expect(feltLightBucket('full')).toBe('full')
    expect(feltLightBucket('waningGibbous')).toBe('full')
  })

  it('Given every PhaseName, should resolve to a bucket', () => {
    const phases: PhaseName[] = [
      'new',
      'waxingCrescent',
      'firstQuarter',
      'waxingGibbous',
      'full',
      'waningGibbous',
      'thirdQuarter',
      'waningCrescent',
    ]
    for (const phase of phases) {
      expect(feltLightBucket(phase)).toMatch(/^(dark|thin|half|full)$/)
    }
  })
})
