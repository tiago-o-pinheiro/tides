import { describe, expect, it } from 'vitest'
import { fisherExactOneSided, logFactorialTable } from './fisher-exact'

describe('[logFactorialTable]', () => {
  it('Given a size, should hold log(k!) for every k up to it', () => {
    const table = logFactorialTable(5)
    expect(table[0]).toBe(0)
    expect(table[1]).toBe(0)
    expect(Math.exp(table[5]!)).toBeCloseTo(120, 9)
  })
})

describe('[fisherExactOneSided]', () => {
  it('Given a perfectly separated 3x3 table, should give 1/20 for the greater tail', () => {
    expect(fisherExactOneSided({ a: 3, b: 0, c: 0, d: 3 }, 'greater')).toBeCloseTo(1 / 20, 12)
  })

  it('Given the tea-tasting table, should give 17/70 for the greater tail', () => {
    expect(fisherExactOneSided({ a: 3, b: 1, c: 1, d: 3 }, 'greater')).toBeCloseTo(17 / 70, 12)
  })

  it('Given the tea-tasting table, should give 1 - 1/70 for the less tail', () => {
    expect(fisherExactOneSided({ a: 3, b: 1, c: 1, d: 3 }, 'less')).toBeCloseTo(69 / 70, 12)
  })

  it('Given a 3x3 table with one off-diagonal pair, should give 19/20 greater and 1/2 less', () => {
    expect(fisherExactOneSided({ a: 1, b: 2, c: 2, d: 1 }, 'greater')).toBeCloseTo(19 / 20, 12)
    expect(fisherExactOneSided({ a: 1, b: 2, c: 2, d: 1 }, 'less')).toBeCloseTo(1 / 2, 12)
  })

  it('Given a perfectly separated table in the other direction, should give 1/20 for the less tail', () => {
    expect(fisherExactOneSided({ a: 0, b: 3, c: 3, d: 0 }, 'less')).toBeCloseTo(1 / 20, 12)
  })

  it('Given a supplied table of log factorials, should give the same answer', () => {
    const table = logFactorialTable(40)
    expect(fisherExactOneSided({ a: 7, b: 3, c: 2, d: 8 }, 'greater', table)).toBe(
      fisherExactOneSided({ a: 7, b: 3, c: 2, d: 8 }, 'greater'),
    )
  })

  it('Given a larger table, should match the hand-summed hypergeometric tail', () => {
    const expected = (45 * 45 + 10 * 10 + 1) / 184756
    expect(fisherExactOneSided({ a: 8, b: 2, c: 2, d: 8 }, 'greater')).toBeCloseTo(expected, 12)
  })
})
