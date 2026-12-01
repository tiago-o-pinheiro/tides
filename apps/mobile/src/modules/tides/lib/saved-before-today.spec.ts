import { describe, expect, it } from 'vitest'
import { type Models } from '@tides/models'
import { savedBeforeToday } from './saved-before-today'

const NOW = new Date(2026, 9, 15, 0, 30)

const entryAt = (capturedAt: Date): Models.MoodEntry =>
  ({ id: capturedAt.toISOString(), capturedAt: capturedAt.toISOString() }) as Models.MoodEntry

describe('[savedBeforeToday]', () => {
  it('Given an entry from the last minute of yesterday, should count it as an earlier save', () => {
    expect(savedBeforeToday([entryAt(new Date(2026, 9, 14, 23, 59))], NOW)).toBe(true)
  })

  it('Given entries only from today, should not count them', () => {
    expect(savedBeforeToday([entryAt(new Date(2026, 9, 15, 0, 1))], NOW)).toBe(false)
  })

  it('Given an empty list, should find no earlier save', () => {
    expect(savedBeforeToday([], NOW)).toBe(false)
  })

  it('Given nothing is known yet, should find no earlier save', () => {
    expect(savedBeforeToday(null, NOW)).toBe(false)
  })
})
