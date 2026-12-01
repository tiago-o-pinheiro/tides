import { describe, expect, it } from 'vitest'
import { holdsBirthData } from './holds-birth-data'

const empty = { astrologyEnabled: false, birthDate: null, birthTime: null, birthPlace: null }

describe('[holdsBirthData]', () => {
  it('Given no account, should be false', () => {
    expect(holdsBirthData(null)).toBe(false)
  })

  it('Given an account with nothing stored, should be false', () => {
    expect(holdsBirthData(empty)).toBe(false)
  })

  it.each([
    ['astrologyEnabled', { astrologyEnabled: true }],
    ['birthDate', { birthDate: '1990-01-01' }],
    ['birthTime', { birthTime: '08:30' }],
    ['birthPlace', { birthPlace: 'Madrid' }],
  ])('Given %s is set, should be true', (_name, patch) => {
    expect(holdsBirthData({ ...empty, ...patch })).toBe(true)
  })
})
