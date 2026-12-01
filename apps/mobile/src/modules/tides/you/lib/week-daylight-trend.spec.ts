import { describe, expect, it } from 'vitest'
import { daylightTrend } from '@tides/astro'
import { weekDaylightTrend } from './week-daylight-trend'

const BARCELONA = 41.4
const MONDAY_INDEX = 1

const mondayOf = (year: number, month: number, day: number): Date => {
  const date = new Date(year, month, day, 12)
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7))
  return date
}

const weekDays = (monday: Date): Date[] =>
  Array.from({ length: 7 }, (_, offset) => {
    const day = new Date(monday)
    day.setDate(monday.getDate() + offset)
    day.setHours(12)
    return day
  })

const weeksWhereTheDaysTurn = (year: number): Date[] => {
  const turning: Date[] = []
  for (let week = 0; week < 53; week += 1) {
    const monday = mondayOf(year, 0, 5 + week * 7)
    const trends = new Set(weekDays(monday).map((day) => daylightTrend(day, BARCELONA)))
    if (trends.size > 1) turning.push(monday)
  }
  return turning
}

describe('[weekDaylightTrend]', () => {
  it('Given the year turns its daylight trend several times, should find weeks in which the raw trend changes mid-week', () => {
    expect(weeksWhereTheDaysTurn(2026).length).toBeGreaterThanOrEqual(2)
    expect(MONDAY_INDEX).toBe(1)
  })

  it('Given a week in which the raw trend changes, should answer one trend on every day of it', () => {
    for (const monday of weeksWhereTheDaysTurn(2026)) {
      const answers = new Set(weekDays(monday).map((day) => weekDaylightTrend(day, BARCELONA)))

      expect(answers.size).toBe(1)
    }
  })

  it('Given a week, should read the trend on its Monday morning and not on the day asked', () => {
    const [turning] = weeksWhereTheDaysTurn(2026)
    const monday = new Date(turning!)
    monday.setHours(0, 0, 0, 0)

    expect(weekDaylightTrend(weekDays(turning!)[6]!, BARCELONA)).toBe(
      daylightTrend(monday, BARCELONA),
    )
  })

  it('Given the next week, should be free to answer differently', () => {
    const [turning] = weeksWhereTheDaysTurn(2026)
    const after = new Date(turning!)
    after.setDate(after.getDate() + 7)
    const before = new Date(turning!)
    before.setDate(before.getDate() - 7)

    const answers = new Set([
      weekDaylightTrend(before, BARCELONA),
      weekDaylightTrend(turning!, BARCELONA),
      weekDaylightTrend(after, BARCELONA),
    ])
    expect(answers.size).toBeGreaterThan(1)
  })
})
