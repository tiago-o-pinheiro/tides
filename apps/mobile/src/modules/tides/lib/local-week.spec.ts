import { describe, expect, it } from 'vitest'
import { currentLocalWeek, inclusiveLocalWeek, localWeekKey, weekKeyFromIso } from './local-week'

const midday = (year: number, month: number, day: number) => new Date(year, month, day, 12, 0, 0)

describe('[currentLocalWeek]', () => {
  it('Given any day, should open on Monday and close on the following Monday', () => {
    const { weekStart, weekEnd } = currentLocalWeek(midday(2026, 8, 9))

    expect(weekStart.getDate()).toBe(7)
    expect(weekEnd.getDate()).toBe(14)
  })
})

describe('[inclusiveLocalWeek]', () => {
  it('Given the exclusive end, should hand back the Sunday the week actually ends on', () => {
    const { weekStart, weekEnd } = inclusiveLocalWeek(currentLocalWeek(midday(2026, 8, 9)))

    expect(weekStart.getDate()).toBe(7)
    expect(weekEnd.getDate()).toBe(13)
    expect(weekEnd.getMonth()).toBe(8)
  })

  it('Given an exclusive end that has already opened the next month, should stay in the month the week ends in', () => {
    const { weekEnd } = inclusiveLocalWeek(currentLocalWeek(midday(2026, 4, 27)))

    expect(weekEnd.getMonth()).toBe(4)
    expect(weekEnd.getDate()).toBe(31)
  })

  it('should leave the week it was handed untouched', () => {
    const week = currentLocalWeek(midday(2026, 8, 9))
    inclusiveLocalWeek(week)

    expect(week.weekEnd.getDate()).toBe(14)
  })

  it('should keep the key on the Monday the week opens', () => {
    const week = inclusiveLocalWeek(currentLocalWeek(midday(2026, 8, 9)))

    expect(localWeekKey(week.weekStart)).toBe('2026-09-07')
  })
})

describe('[weekKeyFromIso]', () => {
  it('Given a timestamp of Monday local early morning, should give that Monday key', () => {
    const iso = new Date(2026, 10, 9, 0, 30).toISOString()

    expect(weekKeyFromIso(iso, new Date())).toBe('2026-11-09')
  })

  it('Given a Monday local instant that is still Sunday in UTC, should give the Monday key', () => {
    const iso = new Date(2026, 10, 9, 0, 5).toISOString()

    expect(weekKeyFromIso(iso, new Date())).toBe('2026-11-09')
  })

  it('Given a midweek timestamp, should give the Monday of that local week', () => {
    const iso = new Date(2026, 10, 11, 15, 0).toISOString()

    expect(weekKeyFromIso(iso, new Date())).toBe('2026-11-09')
  })

  it('Given a date key already, should return it unchanged', () => {
    expect(weekKeyFromIso('2026-11-09', new Date())).toBe('2026-11-09')
  })

  it('Given no value, should use the week of now', () => {
    expect(weekKeyFromIso(undefined, new Date(2026, 10, 12, 12))).toBe('2026-11-09')
  })
})
