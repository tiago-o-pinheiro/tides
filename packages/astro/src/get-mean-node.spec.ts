import { describe, expect, it } from 'vitest'
import { getMeanNode } from './get-mean-node'

describe('[getMeanNode]', () => {
  it('Given a known date, should return a finite longitude in [0, 360)', () => {
    const lon = getMeanNode(new Date('2026-05-19T12:00:00Z'))
    expect(lon).not.toBeNull()
    expect(Number.isFinite(lon as number)).toBe(true)
    expect(lon as number).toBeGreaterThanOrEqual(0)
    expect(lon as number).toBeLessThan(360)
  })

  it('Given two dates 6 months apart, should yield distinct values (the node moves)', () => {
    const may = getMeanNode(new Date('2026-05-19T12:00:00Z'))
    const nov = getMeanNode(new Date('2026-11-19T12:00:00Z'))
    expect(may).not.toBeNull()
    expect(nov).not.toBeNull()
    expect(Math.abs((may as number) - (nov as number))).toBeGreaterThan(1)
  })
})
