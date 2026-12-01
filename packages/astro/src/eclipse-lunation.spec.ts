import { describe, it, expect } from 'vitest'
import {
  isEclipseLunation,
  ECLIPSE_NODE_ORB_DEG,
  ECLIPSE_SUPPRESSION_NODE_ORB_DEG,
} from './eclipse-lunation'

const PARTIAL_SOLAR_ECLIPSE_2025_03_29 = new Date('2025-03-29T10:58:49.125Z')
const TOTAL_LUNAR_ECLIPSE_2026_03_03 = new Date('2026-03-03T11:39:55.785Z')
const ORDINARY_FULL_MOON_2026_05_31 = new Date('2026-05-31T08:46:55.080Z')

describe('[isEclipseLunation]', () => {
  it('Given the orbs, should keep the suppression orb wider than the naming orb', () => {
    expect(ECLIPSE_SUPPRESSION_NODE_ORB_DEG).toBeGreaterThan(ECLIPSE_NODE_ORB_DEG)
    expect(ECLIPSE_NODE_ORB_DEG).toBe(12)
    expect(ECLIPSE_SUPPRESSION_NODE_ORB_DEG).toBe(18)
  })

  it('Given a real partial solar eclipse the naming orb misses, should fire at the suppression orb', () => {
    expect(
      isEclipseLunation('new', PARTIAL_SOLAR_ECLIPSE_2025_03_29, ECLIPSE_NODE_ORB_DEG),
    ).toBe(false)
    expect(
      isEclipseLunation('new', PARTIAL_SOLAR_ECLIPSE_2025_03_29, ECLIPSE_SUPPRESSION_NODE_ORB_DEG),
    ).toBe(true)
  })

  it('Given a total lunar eclipse, should fire at both orbs', () => {
    expect(isEclipseLunation('full', TOTAL_LUNAR_ECLIPSE_2026_03_03, ECLIPSE_NODE_ORB_DEG)).toBe(true)
    expect(
      isEclipseLunation('full', TOTAL_LUNAR_ECLIPSE_2026_03_03, ECLIPSE_SUPPRESSION_NODE_ORB_DEG),
    ).toBe(true)
  })

  it('Given an ordinary full moon far from the nodes, should fire at neither orb', () => {
    expect(
      isEclipseLunation('full', ORDINARY_FULL_MOON_2026_05_31, ECLIPSE_SUPPRESSION_NODE_ORB_DEG),
    ).toBe(false)
  })

  it('Given no orb argument, should default to the naming orb', () => {
    expect(isEclipseLunation('new', PARTIAL_SOLAR_ECLIPSE_2025_03_29)).toBe(false)
  })
})
