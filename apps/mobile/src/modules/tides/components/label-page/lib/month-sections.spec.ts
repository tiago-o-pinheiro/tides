import { describe, expect, it } from 'vitest'
import { type Models } from '@tides/models'
import { monthSectionsOf } from './month-sections'

const row = (moodEntryId: string, localDayKey: string | null, capturedAt = '2026-01-01T12:00:00.000Z'): Models.LabelPageRow => ({
  moodEntryId,
  capturedAt,
  localDayKey,
  moodSlot: null,
  descriptor: '',
  intensity: 3,
  span: 'quote',
})

describe('[monthSectionsOf]', () => {
  it('Given rows newest first, should group neighbours of the same month and keep the order', () => {
    const sections = monthSectionsOf([row('a', '2026-10-20'), row('b', '2026-10-03'), row('c', '2026-09-30')])

    expect(sections.map((section) => [section.monthIndex, section.year, section.rows.map((r) => r.moodEntryId)])).toEqual([
      [9, 2026, ['a', 'b']],
      [8, 2026, ['c']],
    ])
  })

  it('Given the same month in two years, should keep them apart', () => {
    const sections = monthSectionsOf([row('a', '2026-10-01'), row('b', '2025-10-01')])

    expect(sections.map((section) => section.year)).toEqual([2026, 2025])
  })

  it('Given a row with no local day, should fall back to its captured time', () => {
    const sections = monthSectionsOf([row('a', null, '2026-03-15T12:00:00.000Z')])

    expect(sections[0]?.monthIndex).toBe(2)
  })

  it('Given a row with an unreadable date, should skip it', () => {
    expect(monthSectionsOf([row('a', null, 'nope')])).toEqual([])
  })
})
