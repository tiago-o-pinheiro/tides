import { describe, expect, it } from 'vitest'
import { PRE_4B_TUNING, SHIPPING_TUNING } from './gate-sets'
import { evaluateUnderTuning } from './evaluate'
import { buildNullUser, ENTRY_BANDS } from './null-users'

const belowPre4bMaturity = buildNullUser({
  id: 'evaluate-young',
  band: ENTRY_BANDS[0]!,
  cityIndex: 2,
  windowStartIndex: 220,
  tier: 'free',
  nullMethod: 'circular-shift',
})

describe('[evaluateUnderTuning]', () => {
  it('Given a user under the maturity gate, should refuse to run the engine at all', () => {
    const evaluation = evaluateUnderTuning(belowPre4bMaturity.input, PRE_4B_TUNING)
    expect(evaluation.mature).toBe(false)
    expect(evaluation.surfaced).toBe(false)
  })

  it('Given the shipping maturity gate, should admit the same user', () => {
    expect(evaluateUnderTuning(belowPre4bMaturity.input, SHIPPING_TUNING).mature).toBe(true)
  })

  it('Given a null user, should never report a servable verdict without an emitted one', () => {
    const evaluation = evaluateUnderTuning(belowPre4bMaturity.input, SHIPPING_TUNING)
    if (evaluation.servable) expect(evaluation.surfaced).toBe(true)
  })
})
