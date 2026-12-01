import { describe, expect, it } from 'vitest'
import { GATES } from '../gates'
import { FLOORS } from '../floors'
import { PRE_4B_TUNING, SHIPPING_TUNING } from './gate-sets'

describe('[SHIPPING_TUNING]', () => {
  it('Given the roadmap 4b table, should hold the loosened entry gates and the raised weather rho floor as literals', () => {
    expect(SHIPPING_TUNING.gates.globalMinEntries).toBe(45)
    expect(SHIPPING_TUNING.gates.continuousMinN).toBe(30)
    expect(SHIPPING_TUNING.gates.lunarContinuousMinN).toBe(45)
    expect(SHIPPING_TUNING.floors.rho).toBe(0.4)
  })

  it('Given the constants that ship today, should match the simulated shipping arm exactly', () => {
    expect(SHIPPING_TUNING.gates).toEqual({ ...GATES })
    expect(SHIPPING_TUNING.floors).toEqual({ ...FLOORS })
  })
})

describe('[PRE_4B_TUNING]', () => {
  it('Given the constants that shipped before 4b, should stay pinned as the comparison arm', () => {
    expect(PRE_4B_TUNING.gates.globalMinEntries).toBe(60)
    expect(PRE_4B_TUNING.gates.continuousMinN).toBe(45)
    expect(PRE_4B_TUNING.floors.rho).toBe(0.3)
  })

  it('Given the lunar and replication constants, should be identical in both arms', () => {
    expect(SHIPPING_TUNING.gates.lunarContinuousMinN).toBe(PRE_4B_TUNING.gates.continuousMinN)
    expect(SHIPPING_TUNING.gates.lunarMinSpanDays).toBe(PRE_4B_TUNING.gates.lunarMinSpanDays)
    expect(SHIPPING_TUNING.gates.replicationMinHalfN).toBe(PRE_4B_TUNING.gates.replicationMinHalfN)
    expect(SHIPPING_TUNING.floors.lunarRho).toBe(PRE_4B_TUNING.floors.lunarRho)
    expect(SHIPPING_TUNING.floors.lunarEpsilonSq).toBe(PRE_4B_TUNING.floors.lunarEpsilonSq)
    expect(SHIPPING_TUNING.floors.lunarR2).toBe(PRE_4B_TUNING.floors.lunarR2)
  })
})
