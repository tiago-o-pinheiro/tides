import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('../../../common/components', () => ({}))
vi.mock('../../language', () => ({}))
vi.mock('../hooks/journey-sky', () => ({ skyFromEntry: () => ({}) }))

import { type Models } from '@tides/models'
import { captureHourOf, pickImageCell } from '../../../common/lib/image-cell'
import { toDiaryDay, type DiaryViewDeps } from '../hooks/diary-day-view'
import { entryImageCell } from './entry-image-cell'

const words = ['Low', 'Heavy', 'Even', 'Good', 'Bright']

const deps: DiaryViewDeps = {
  t: (key) => key,
  language: 'en',
  localisedMoodWords: words,
  moodFallback: 'a mood',
  now: new Date(2026, 9, 15, 12),
}

const entry = (overrides: Partial<Models.MoodEntry> = {}): Models.MoodEntry => ({
  id: 'e1',
  userId: 'u1',
  intensity: 2,
  moodSlot: 3,
  descriptor: 'Good',
  reflection: '',
  capturedAt: '2026-10-15T20:00:00.000Z',
  captureLocalHour: 22,
  createdAt: new Date(2026, 9, 15, 22).toISOString(),
  updatedAt: new Date(2026, 9, 15, 22).toISOString(),
  ...overrides,
})

describe('[entryImageCell]', () => {
  const originalZone = process.env.TZ

  afterEach(() => {
    if (originalZone === undefined) delete process.env.TZ
    else process.env.TZ = originalZone
  })

  it.each(['Asia/Tokyo', 'America/Los_Angeles'])(
    'Given an entry written at 22:00 and a device now in %s, should keep its night cover',
    (zone) => {
      process.env.TZ = zone
      expect(entryImageCell(entry(), words)).toEqual({ band: 'noche', word: 'inquieto' })
    },
  )

  it('Given an entry with no place so no hour, should pick its cover from the device local hour as 1.3.0 did', () => {
    const { captureLocalHour: _omitted, ...legacy } = entry({ capturedAt: new Date(2026, 9, 15, 15).toISOString() })
    expect(entryImageCell(legacy, words)).toEqual({ band: 'tarde', word: 'inquieto' })
  })

  it('Given a late word-bearing entry, should pick the night cell of its word', () => {
    expect(entryImageCell(entry(), words)).toEqual({ band: 'noche', word: 'inquieto' })
  })

  it('Given a mood-less entry, should pick the sinpalabra cell of its hour', () => {
    const bare = entry({ moodSlot: null, descriptor: '', captureLocalHour: 9 })
    expect(entryImageCell(bare, words)).toEqual({ band: 'dia', word: 'sinpalabra' })
  })

  it('Given an invalid capturedAt, should return null', () => {
    const { captureLocalHour: _omitted, ...legacy } = entry({ capturedAt: 'not a date' })
    expect(entryImageCell(legacy, words)).toBeNull()
  })

  it('Given a different reflection, should keep the same cell', () => {
    expect(entryImageCell(entry({ reflection: 'Una frase larga' }), words)).toEqual(entryImageCell(entry(), words))
  })

  it('Given a re-chosen word, should follow the new word', () => {
    expect(entryImageCell(entry({ moodSlot: 0, descriptor: 'Low' }), words)?.word).toBe('radiante')
  })

  it.each([
    entry(),
    entry({ moodSlot: 4, descriptor: 'Bright', captureLocalHour: 15 }),
    entry({ moodSlot: null, descriptor: '', captureLocalHour: 7 }),
    entry({ moodSlot: null, descriptor: 'unknown word' }),
  ])('Given the same entry, should pick the cell the DayCard path picks', (sample) => {
    const day = toDiaryDay(sample, deps)
    const hour = captureHourOf(day.capturedAt, day.captureLocalHour)
    expect(hour).not.toBeNull()
    expect(entryImageCell(sample, words)).toEqual(
      pickImageCell({ hour: hour ?? 0, colorIdx: day.moodIdx }),
    )
  })
})
