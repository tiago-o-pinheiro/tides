import { describe, expect, it } from 'vitest'
import { isUnderSixteen } from './is-under-sixteen'

const NOW = new Date(2026, 7, 31)

describe('[isUnderSixteen]', () => {
  it('Given no stored birth date, should not suppress', () => {
    expect(isUnderSixteen(null, NOW)).toBe(false)
    expect(isUnderSixteen(undefined, NOW)).toBe(false)
    expect(isUnderSixteen('', NOW)).toBe(false)
  })

  it('Given an unparseable stored value, should not suppress', () => {
    expect(isUnderSixteen('31/08/2010', NOW)).toBe(false)
    expect(isUnderSixteen('2010-13-01', NOW)).toBe(false)
  })

  it('Given a date fifteen years and eleven months back, should suppress', () => {
    expect(isUnderSixteen('2010-09-30', NOW)).toBe(true)
  })

  it('Given the sixteenth birthday falling today, should not suppress', () => {
    expect(isUnderSixteen('2010-08-31', NOW)).toBe(false)
  })

  it('Given the day before the sixteenth birthday, should suppress', () => {
    expect(isUnderSixteen('2010-09-01', NOW)).toBe(true)
  })

  it('Given a two-digit-looking year, should read it as written rather than as 19xx', () => {
    expect(isUnderSixteen('0099-01-01', NOW)).toBe(false)
  })
})
