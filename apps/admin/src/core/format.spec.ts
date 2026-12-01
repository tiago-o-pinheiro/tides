import { describe, expect, it } from 'vitest'
import {
  dailySpreadText,
  capitalizeFirst,
  countNoun,
  formatDayRange,
  formatLongDate,
  formatPct,
  formatUsd,
  medianOf,
  numberWord,
  sharePct,
  formatClock,
  formatCount,
  formatDay,
  formatLanguageName,
  joinWithAnd,
  minutesBetween,
  relativeDay,
} from './format'

const now = new Date(2026, 9, 19, 14, 32)

describe('[format]', () => {
  it('Given counts, should group thousands with commas', () => {
    expect(formatCount(0)).toBe('0')
    expect(formatCount(1262)).toBe('1,262')
  })

  it('Given a day this year or earlier, should name it day first and add the year only when it differs', () => {
    expect(formatDay('2026-10-13', now)).toBe('13 Oct')
    expect(formatDay('2025-12-31', now)).toBe('31 Dec 2025')
    expect(formatDay(new Date(2026, 2, 1, 23, 59), now)).toBe('1 Mar')
    expect(formatDay('garbage', now)).toBe('')
  })

  it('Given a time today or on another day, should give the clock and add the day only when it differs', () => {
    expect(formatClock(new Date(2026, 9, 19, 9, 5), now)).toBe('09:05')
    expect(formatClock(new Date(2026, 9, 18, 23, 41), now)).toBe('18 Oct, 23:41')
  })

  it('Given an instant, should count whole minutes since it', () => {
    expect(minutesBetween(new Date(2026, 9, 19, 14, 30, 1), now)).toBe(1)
    expect(minutesBetween(new Date(2026, 9, 19, 14, 31, 30), now)).toBe(0)
  })

  it('Given calendar days back, should read today, yesterday, days, months then years', () => {
    expect(relativeDay(new Date(2026, 9, 19, 0, 1), now)).toBe('today')
    expect(relativeDay(new Date(2026, 9, 18, 23, 59), now)).toBe('yesterday')
    expect(relativeDay(new Date(2026, 9, 16, 15, 0), now)).toBe('3 days ago')
    expect(relativeDay(new Date(2026, 7, 1), now)).toBe('2 months ago')
    expect(relativeDay(new Date(2025, 9, 1), now)).toBe('1 year ago')
  })

  it('Given an instant later than now, should not read as the future', () => {
    expect(relativeDay(new Date(2026, 9, 20, 9, 0), now)).toBe('today')
  })

  it('Given sentence fragments, should capitalise the first letter and join lists with and', () => {
    expect(capitalizeFirst('the account list')).toBe('The account list')
    expect(capitalizeFirst('')).toBe('')
    expect(joinWithAnd(['clients'])).toBe('clients')
    expect(joinWithAnd(['clients', 'flags'])).toBe('clients and flags')
    expect(joinWithAnd(['a', 'b', 'c'])).toBe('a, b and c')
  })

  it('Given a stored language code, should name the language and keep an unknown code as is', () => {
    expect(formatLanguageName('pt-br')).toBe('Portuguese (Brazil)')
    expect(formatLanguageName('ES')).toBe('Spanish')
    expect(formatLanguageName('fr')).toBe('fr')
  })

  it('Given a calendar date, should write it out in full', () => {
    expect(formatLongDate('2027-03-01')).toBe('1 March 2027')
  })

  it('Given a day window, should read from the first day to the last', () => {
    expect(formatDayRange('2026-09-20', '2026-10-19', now)).toBe('20 Sep to 19 Oct')
  })

  it('Given a share, should round it and never print a minus zero or a share of nothing', () => {
    expect(sharePct(1, 4)).toBe(25)
    expect(sharePct(3, 0)).toBeNull()
    expect(formatPct(35.4)).toBe('35%')
    expect(formatPct(2.34, 1)).toBe('2.3%')
    expect(formatPct(-0.2)).toBe('0%')
    expect(formatPct(null)).toBe('')
  })

  it('Given a spend, should keep cents under ten dollars and say when it is under a cent', () => {
    expect(formatUsd(4.1)).toBe('$4.10')
    expect(formatUsd(41.2)).toBe('$41')
    expect(formatUsd(1234.5)).toBe('$1,235')
    expect(formatUsd(0.004)).toBe('under $0.01')
    expect(formatUsd(0)).toBe('$0')
  })

  it('Given small counts in a sentence, should spell them and pluralise the noun', () => {
    expect(numberWord(2)).toBe('two')
    expect(numberWord(12)).toBe('12')
    expect(countNoun(1, 'person', 'people')).toBe('1 person')
    expect(countNoun(1200, 'person', 'people')).toBe('1,200 people')
  })

  it('Given values, should find the middle one, averaging the two middles of an even list', () => {
    expect(medianOf([3, 1, 2])).toBe(2)
    expect(medianOf([4, 1, 2, 3])).toBe(2.5)
    expect(medianOf([])).toBeNull()
  })

  it('Given daily values, should read their spread for a chart label', () => {
    expect(dailySpreadText([12, 40, 31])).toBe('12 to 40 a day')
    expect(dailySpreadText([3, 3])).toBe('3 a day')
    expect(dailySpreadText([])).toBe('nothing counted yet')
    expect(dailySpreadText([0.004, 0.5], formatUsd)).toBe('under $0.01 to $0.50 a day')
  })
})
