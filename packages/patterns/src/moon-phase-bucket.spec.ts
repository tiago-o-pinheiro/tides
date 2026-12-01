import { describe, expect, it } from 'vitest'
import { moonPhaseBucket } from './moon-phase-bucket'

describe('[moonPhaseBucket]', () => {
  it('Given the convention 0 = new and π = full, should map the quadrant centers', () => {
    expect(moonPhaseBucket(0)).toBe('new')
    expect(moonPhaseBucket(Math.PI / 2)).toBe('waxing')
    expect(moonPhaseBucket(Math.PI)).toBe('full')
    expect(moonPhaseBucket((3 * Math.PI) / 2)).toBe('waning')
  })

  it('Given angles near a center, should bucket to the nearest center', () => {
    expect(moonPhaseBucket(Math.PI - 0.3)).toBe('full')
    expect(moonPhaseBucket(Math.PI + 0.3)).toBe('full')
    expect(moonPhaseBucket(0.3)).toBe('new')
  })

  it('Given wraparound angles, should normalize before bucketing', () => {
    expect(moonPhaseBucket((15 * Math.PI) / 8)).toBe('new')
    expect(moonPhaseBucket(-Math.PI / 8)).toBe('new')
    expect(moonPhaseBucket(2 * Math.PI + Math.PI)).toBe('full')
  })

  it('Given an exact boundary, should resolve deterministically to the first-listed bucket', () => {
    expect(moonPhaseBucket(Math.PI / 4)).toBe('new')
  })
})
