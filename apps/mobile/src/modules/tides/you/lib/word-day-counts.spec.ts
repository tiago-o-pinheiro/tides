import { describe, expect, it } from 'vitest'
import { type Models } from '@tides/models'
import { countDistinctWordDays, wordDayCounts } from './word-day-counts'

const now = new Date(2026, 10, 3, 15)

const at = (daysAgo: number, hour = 10): string => new Date(2026, 10, 3 - daysAgo, hour).toISOString()

const sample = (moodSlot: number | null, capturedAt: string, id = capturedAt): Models.AffectFieldEntry => ({
  id,
  capturedAt,
  intensity: 3,
  moodSlot,
})

describe('[wordDayCounts]', () => {
  it('Given no entries, should return no rows', () => {
    expect(wordDayCounts([], now, 30)).toEqual([])
  })

  it('Given two entries of one word on the same day, should count one day', () => {
    const rows = wordDayCounts([sample(2, at(1, 8)), sample(2, at(1, 20))], now, 30)
    expect(rows).toHaveLength(1)
    expect(rows[0]).toMatchObject({ slot: 2, days: 1 })
  })

  it('Given two words on one day, should count the day once for each', () => {
    const rows = wordDayCounts([sample(1, at(1, 8)), sample(4, at(1, 20))], now, 30)
    expect(rows.map(({ slot, days }) => [slot, days])).toEqual([
      [4, 1],
      [1, 1],
    ])
  })

  it('Given different days, should sort by days descending', () => {
    const rows = wordDayCounts([sample(1, at(5)), sample(3, at(1)), sample(3, at(2)), sample(3, at(3))], now, 30)
    expect(rows.map(({ slot, days }) => [slot, days])).toEqual([
      [3, 3],
      [1, 1],
    ])
  })

  it('Given equal days, should put the most recent word first', () => {
    const rows = wordDayCounts([sample(1, at(5)), sample(1, at(6)), sample(3, at(1)), sample(3, at(7))], now, 30)
    expect(rows.map(({ slot }) => slot)).toEqual([3, 1])
  })

  it('Given null slots and invalid dates, should skip them', () => {
    const rows = wordDayCounts([sample(null, at(1)), sample(2, 'not-a-date'), sample(5, at(2))], now, 30)
    expect(rows.map(({ slot }) => slot)).toEqual([5])
  })

  it('Given the 30th local day and the 31st, should count only the 30th', () => {
    const rows = wordDayCounts([sample(2, at(29)), sample(4, at(30))], now, 30)
    expect(rows.map(({ slot }) => slot)).toEqual([2])
  })
})

describe('[countDistinctWordDays]', () => {
  it('Given no entries, should count zero days', () => {
    expect(countDistinctWordDays([], now, 30)).toBe(0)
  })

  it('Given two words on one day, should count that day once', () => {
    expect(countDistinctWordDays([sample(1, at(1, 8)), sample(4, at(1, 20))], now, 30)).toBe(1)
  })

  it('Given words on three different days, should count three days', () => {
    expect(countDistinctWordDays([sample(1, at(0)), sample(1, at(2)), sample(3, at(5))], now, 30)).toBe(3)
  })

  it('Given entries without a word, outside the window or with an invalid date, should skip them', () => {
    const entries = [sample(null, at(1)), sample(2, at(40)), sample(2, 'not a date'), sample(2, at(3))]
    expect(countDistinctWordDays(entries, now, 30)).toBe(1)
  })
})
