import { describe, expect, it } from 'vitest'
import { planHourChange, planMinuteChange } from './birth-time-complement'

describe('[birth-time-complement] planHourChange', () => {
  it('Given minute unset, should seed the displayed minute so the time is complete', () => {
    expect(planHourChange(null, 30, 7)).toEqual({ hour: 7, minute: 30 })
  })

  it('Given minute already set, should not re-seed it', () => {
    const plan = planHourChange(45, 30, 7)
    expect(plan).toEqual({ hour: 7 })
    expect(plan.minute).toBeUndefined()
  })
})

describe('[birth-time-complement] planMinuteChange', () => {
  it('Given hour unset, should seed the displayed hour', () => {
    expect(planMinuteChange(null, 9, 15)).toEqual({ minute: 15, hour: 9 })
  })

  it('Given hour already set, should not re-seed it', () => {
    const plan = planMinuteChange(6, 9, 15)
    expect(plan).toEqual({ minute: 15 })
    expect(plan.hour).toBeUndefined()
  })
})
