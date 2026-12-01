import { describe, expect, it } from 'vitest'
import { isUnder } from './age'

const at = (iso: string): Date => new Date(`${iso}T15:30:00.000Z`)

describe('[isUnder]', () => {
  const born = at('2010-06-15')

  it('Given the day before the 16th birthday, should be under', () => {
    expect(isUnder(born, 16, at('2026-06-14'))).toBe(true)
  })

  it('Given the 16th birthday itself, should not be under', () => {
    expect(isUnder(born, 16, at('2026-06-15'))).toBe(false)
  })

  it('Given a 29 February birthday, should turn the age on 1 March in a common year', () => {
    const leapBorn = at('2012-02-29')
    expect(isUnder(leapBorn, 16, at('2028-02-28'))).toBe(true)
    expect(isUnder(leapBorn, 16, at('2028-02-29'))).toBe(false)
    expect(isUnder(leapBorn, 15, at('2027-02-28'))).toBe(true)
    expect(isUnder(leapBorn, 15, at('2027-03-01'))).toBe(false)
  })

  it('Given no known birth date, should not be under', () => {
    expect(isUnder(null, 16, at('2026-06-15'))).toBe(false)
  })
})
