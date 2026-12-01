import { describe, expect, it } from 'vitest'
import { addDays } from './fixtures'
import { stepSupport } from './step-support'

const D = '2026-10-01'
const m = Math.pow(0.5, 1 / 13)
const base = { support: 0.6, supportDay: D, asOfDay: addDays(D, 10), activeDays: [] as string[], observed: false, halfLifeDays: 13 }

describe('[stepSupport]', () => {
  it('Given three active days inside (D, asOfDay] and two outside, should decay by m cubed', () => {
    const activeDays = [addDays(D, 2), addDays(D, 5), addDays(D, 10), D, addDays(D, 11)]
    const result = stepSupport({ ...base, activeDays })
    expect(result.steps).toBe(3)
    expect(result.support).toBeCloseTo(0.6 * Math.pow(m, 3), 10)
    expect(result.supportDay).toBe(addDays(D, 10))
  })

  it('Given no active days, should return support and supportDay unchanged', () => {
    expect(stepSupport(base)).toEqual({ support: 0.6, supportDay: D, steps: 0 })
  })

  it('Given duplicate active days, should count each day once', () => {
    const result = stepSupport({ ...base, activeDays: [addDays(D, 3), addDays(D, 3), addDays(D, 3)] })
    expect(result.steps).toBe(1)
  })

  it('Given invalid day keys, should ignore them', () => {
    const result = stepSupport({ ...base, activeDays: ['nope', '2026-13-40', '2026-10-5', addDays(D, 4)] })
    expect(result.steps).toBe(1)
  })

  it('Given an observed run, should pull support toward one', () => {
    const result = stepSupport({ ...base, observed: true, activeDays: [addDays(D, 1), addDays(D, 2)] })
    const retained = Math.pow(m, 2)
    expect(result.support).toBeCloseTo(0.6 * retained + (1 - retained), 10)
  })

  it('Given an unobserved run, should only decay support', () => {
    const result = stepSupport({ ...base, activeDays: [addDays(D, 1)] })
    expect(result.support).toBeCloseTo(0.6 * m, 10)
  })

  it('Given a longer half-life, should decay more slowly', () => {
    const slow = stepSupport({ ...base, halfLifeDays: 26, activeDays: [addDays(D, 1)] })
    expect(slow.support).toBeCloseTo(0.6 * Math.pow(0.5, 1 / 26), 10)
  })
})
