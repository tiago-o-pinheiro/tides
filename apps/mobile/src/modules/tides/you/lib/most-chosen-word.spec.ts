import { describe, expect, it } from 'vitest'
import { type Models } from '@tides/models'
import { mostChosenSlot } from './most-chosen-word'

const now = new Date(2026, 10, 3, 15)

const at = (daysAgo: number, hour = 10): string => new Date(2026, 10, 3 - daysAgo, hour).toISOString()

const sample = (moodSlot: number | null, capturedAt: string, id = capturedAt): Models.AffectFieldEntry => ({
  id,
  capturedAt,
  intensity: 3,
  moodSlot,
})

describe('[mostChosenSlot]', () => {
  it('Given no entries, should return null', () => {
    expect(mostChosenSlot([], now, 30)).toBeNull()
  })

  it('Given only unplaced entries, should return null', () => {
    expect(mostChosenSlot([sample(null, at(1))], now, 30)).toBeNull()
  })

  it('Given a clear majority, should return that slot', () => {
    const entries = [sample(2, at(1)), sample(2, at(2)), sample(4, at(3))]
    expect(mostChosenSlot(entries, now, 30)).toBe(2)
  })

  it('Given a tie, should return the slot with the latest capture', () => {
    const entries = [sample(1, at(5)), sample(3, at(1)), sample(1, at(6)), sample(3, at(7))]
    expect(mostChosenSlot(entries, now, 30)).toBe(3)
  })

  it('Given null slots among placed ones, should ignore them', () => {
    const entries = [sample(null, at(1)), sample(null, at(2)), sample(null, at(3)), sample(0, at(4))]
    expect(mostChosenSlot(entries, now, 30)).toBe(0)
  })

  it('Given the 30th local day including today, should count it, and the 31st not', () => {
    expect(mostChosenSlot([sample(1, at(29, 0))], now, 30)).toBe(1)
    expect(mostChosenSlot([sample(1, at(30, 23))], now, 30)).toBeNull()
  })

  it('Given an entry later today, should count it', () => {
    expect(mostChosenSlot([sample(4, at(0, 23))], now, 30)).toBe(4)
  })

  it('Given an entry after today, should not count it', () => {
    expect(mostChosenSlot([sample(4, at(-1, 1))], now, 30)).toBeNull()
  })

  it('Given an invalid capturedAt, should skip it', () => {
    expect(mostChosenSlot([sample(2, 'nope')], now, 30)).toBeNull()
  })
})
