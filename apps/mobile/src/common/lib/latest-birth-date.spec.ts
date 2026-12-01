import { describe, expect, it } from 'vitest'
import { clampToLatestBirthDate, latestBirthDate } from './latest-birth-date'

const NOW = new Date(2026, 9, 18)

describe('[latest-birth-date] latestBirthDate', () => {
  it('Given today, should be exactly sixteen years earlier', () => {
    expect(latestBirthDate(NOW)).toEqual({ y: 2010, m: 9, d: 18 })
  })

  it('Given a leap day today, should land on the last day of February sixteen years earlier', () => {
    expect(latestBirthDate(new Date(2028, 1, 29))).toEqual({ y: 2012, m: 1, d: 29 })
    expect(latestBirthDate(new Date(2032, 1, 29))).toEqual({ y: 2016, m: 1, d: 29 })
  })

  it('Given a leap day today that falls in a non-leap year sixteen years earlier, should clamp the day', () => {
    expect(latestBirthDate(new Date(2024, 1, 29))).toEqual({ y: 2008, m: 1, d: 29 })
    expect(latestBirthDate(new Date(2096, 1, 29))).toEqual({ y: 2080, m: 1, d: 29 })
  })
})

describe('[latest-birth-date] clampToLatestBirthDate', () => {
  it('Given a date whose sixteenth birthday is still ahead, should snap it back to the latest allowed day', () => {
    expect(clampToLatestBirthDate({ y: 2010, m: 11, d: 3 }, NOW)).toEqual({ y: 2010, m: 9, d: 18 })
  })

  it('Given a year past the latest allowed one, should snap it back', () => {
    expect(clampToLatestBirthDate({ y: 2015, m: 0, d: 1 }, NOW)).toEqual({ y: 2010, m: 9, d: 18 })
  })

  it('Given the sixteenth birthday is today, should keep the date', () => {
    expect(clampToLatestBirthDate({ y: 2010, m: 9, d: 18 }, NOW)).toEqual({ y: 2010, m: 9, d: 18 })
  })

  it('Given someone older, should keep the date', () => {
    expect(clampToLatestBirthDate({ y: 1992, m: 2, d: 14 }, NOW)).toEqual({ y: 1992, m: 2, d: 14 })
  })
})
