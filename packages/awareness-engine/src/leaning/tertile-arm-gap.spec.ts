import { describe, expect, it } from 'vitest'
import { tertileArmGap, type TertileRow } from './tertile-arm-gap'

const GATES = { minPerArm: 5, minMedianGap: 1 }

const rowsFrom = (pairs: readonly (readonly [number, number])[]): TertileRow[] =>
  pairs.map(([value, outcome], index) => ({ value, outcome, key: `2025-01-${String(index + 1).padStart(2, '0')}` }))

const ramp = (outcomeOf: (index: number) => number, count = 15): TertileRow[] =>
  rowsFrom(Array.from({ length: count }, (_, index) => [index, outcomeOf(index)] as const))

describe('[tertileArmGap]', () => {
  it('Given higher values with higher outcomes, should report the higher direction and arm size', () => {
    const result = tertileArmGap(ramp((index) => (index < 5 ? 1 : index < 10 ? 2 : 4)), GATES)
    expect(result).toEqual({ direction: 'higher', medianGap: 3, armSize: 5, rowCount: 15 })
  })

  it('Given higher values with lower outcomes, should report the lower direction', () => {
    const result = tertileArmGap(ramp((index) => (index < 5 ? 5 : index < 10 ? 3 : 2)), GATES)
    expect(result).toMatchObject({ direction: 'lower', medianGap: -3 })
  })

  it('Given unsorted input, should sort by value before cutting arms', () => {
    const rows = ramp((index) => (index < 5 ? 1 : 4))
    expect(tertileArmGap([...rows].reverse(), GATES)).toEqual(tertileArmGap(rows, GATES))
  })

  it('Given fewer rows than the minimum arm needs, should return null', () => {
    expect(tertileArmGap(ramp((index) => (index < 7 ? 1 : 5), 14), GATES)).toBeNull()
  })

  it('Given a tie straddling the tertile boundary, should return null', () => {
    const rows = rowsFrom(Array.from({ length: 15 }, (_, index) => [index < 11 ? 0 : index, index < 5 ? 1 : 5] as const))
    expect(tertileArmGap(rows, GATES)).toBeNull()
  })

  it('Given a median gap under the minimum, should return null', () => {
    expect(tertileArmGap(ramp((index) => (index < 5 ? 3 : index < 10 ? 3 : 3.5)), GATES)).toBeNull()
  })

  it('Given equal values, should order them by key so the arms are deterministic', () => {
    const rows: TertileRow[] = [
      ...Array.from({ length: 5 }, (_, index) => ({ value: 1, outcome: 1, key: `2025-01-0${index + 1}` })),
      ...Array.from({ length: 5 }, (_, index) => ({ value: 2, outcome: 3, key: `2025-02-0${index + 1}` })),
      ...Array.from({ length: 5 }, (_, index) => ({ value: 3, outcome: 5, key: `2025-03-0${index + 1}` })),
    ]
    expect(tertileArmGap([...rows].reverse(), GATES)).toMatchObject({ direction: 'higher', medianGap: 4 })
  })
})
