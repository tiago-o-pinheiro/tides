import { describe, expect, it } from 'vitest'
import { type AffectEntryRow } from './affect-map.types'
import { sortChronologically } from './chronology'

const row = (id: string, capturedAt: string): AffectEntryRow => ({
  id,
  capturedAt,
  intensity: 3,
  moodSlot: 2,
})

describe('[sortChronologically]', () => {
  it('Given an unordered archive, should walk it oldest first', () => {
    const rows = [
      row('c', '2026-03-01T20:00:00.000Z'),
      row('a', '2026-01-01T20:00:00.000Z'),
      row('b', '2026-02-01T20:00:00.000Z'),
    ]
    expect(sortChronologically(rows).map((entry) => entry.id)).toEqual(['a', 'b', 'c'])
  })

  it('Given the same instant twice, should settle on the id so the field never reshuffles', () => {
    const rows = [
      row('b', '2026-01-01T20:00:00.000Z'),
      row('a', '2026-01-01T20:00:00.000Z'),
    ]
    expect(sortChronologically(rows).map((entry) => entry.id)).toEqual(['a', 'b'])
    expect(sortChronologically([...rows].reverse()).map((entry) => entry.id)).toEqual(['a', 'b'])
  })

  it('Given an unreadable timestamp, should fall back to the id rather than scatter', () => {
    const rows = [row('b', 'not-a-date'), row('a', 'also-not-a-date')]
    expect(sortChronologically(rows).map((entry) => entry.id)).toEqual(['a', 'b'])
  })

  it('Given an archive, should not mutate the caller-s array', () => {
    const rows = [
      row('c', '2026-03-01T20:00:00.000Z'),
      row('a', '2026-01-01T20:00:00.000Z'),
    ]
    sortChronologically(rows)
    expect(rows.map((entry) => entry.id)).toEqual(['c', 'a'])
  })
})
