import { describe, expect, it, vi } from 'vitest'

vi.mock('../../../common/components', () => ({}))
vi.mock('../../language', () => ({}))
vi.mock('./journey-sky', () => ({ skyFromEntry: () => ({}) }))

import { type Models } from '@tides/models'
import { DIARY_MAX_LABELS, excerptOf, toDiaryDay, type DiaryViewDeps } from './diary-day-view'

const deps: DiaryViewDeps = {
  t: (key, args) => (args ? `${key}:${Object.values(args).join('|')}` : key),
  language: 'en',
  localisedMoodWords: ['Low', 'Heavy', 'Even', 'Good', 'Bright'],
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
  capturedAt: new Date(2026, 9, 15, 9).toISOString(),
  createdAt: new Date(2026, 9, 15, 9).toISOString(),
  updatedAt: new Date(2026, 9, 15, 9).toISOString(),
  ...overrides,
})

const label = (key: string, index: number): Models.LabelSummary => ({
  labelId: `label-${index}`,
  kind: 'theme',
  key,
  display: null,
})

describe('[toDiaryDay]', () => {
  it('Given a reading title, should keep the day key and expose the words as the excerpt', () => {
    const day = toDiaryDay(
      entry({ reflection: 'Llego sin ganas', diaryCard: { localDayKey: '2026-10-15', title: 'A quiet door', labels: [] } }),
      deps,
    )

    expect(day.excerpt).toBe('Llego sin ganas')
    expect(day.title).toBe('A quiet door')
    expect(day.dayKey).toBe('2026-10-15')
  })

  it('Given a row from an older cache without diaryCard, should render with a clamped first-words excerpt and no title', () => {
    const long = 'word '.repeat(80)
    const day = toDiaryDay(entry({ reflection: long }), deps)

    expect(day.excerpt).not.toBeNull()
    expect(day.excerpt!.length).toBeLessThanOrEqual(160)
    expect(day.labels).toEqual([])
    expect(day.title).toBeNull()
  })

  it('Given a blank title, should expose none', () => {
    const day = toDiaryDay(entry({ diaryCard: { localDayKey: null, title: '  ', labels: [] } }), deps)

    expect(day.title).toBeNull()
  })

  it('Given a label of an unknown kind, should leave it out and keep the kind of the others', () => {
    const unknown: Models.LabelSummary = { labelId: 'x', kind: 'mood', key: 'work', display: null }
    const day = toDiaryDay(entry({ diaryCard: { localDayKey: null, title: null, labels: [label('work', 1), unknown] } }), deps)

    expect(day.labels.map((item) => item.kind)).toEqual(['theme'])
  })

  it('Given no words, should show the mood word alone', () => {
    const day = toDiaryDay(entry(), deps)

    expect(day.excerpt).toBeNull()
    expect(day.mood).toBe('Good')
  })

  it('Given more than three labels from a misbehaving server, should still show three', () => {
    const labels = ['work', 'money', 'home', 'body'].map(label)
    const day = toDiaryDay(entry({ diaryCard: { localDayKey: null, title: null, labels } }), deps)

    expect(day.labels).toHaveLength(DIARY_MAX_LABELS)
  })

  it('Given a label kind or theme key this build does not know, should hide it', () => {
    const day = toDiaryDay(
      entry({ diaryCard: { localDayKey: null, title: null, labels: [label('not-a-theme', 1), label('work', 2)] } }),
      deps,
    )

    expect(day.labels.map((item) => item.labelId)).toEqual(['label-2'])
  })

  it('Given today, should prefix the eyebrow with Today', () => {
    expect(toDiaryDay(entry(), deps).eyebrow.startsWith('journey.date.today-suffix')).toBe(true)
  })
})

describe('[excerptOf]', () => {
  it('Given line breaks and runs of spaces, should flatten them', () => {
    expect(excerptOf('one\n\n  two')).toBe('one two')
  })

  it('Given only whitespace, should return null', () => {
    expect(excerptOf('  \n ')).toBeNull()
  })

  describe('when the persisted civil day differs from capturedAt in the device zone', () => {
    const travelled = (localDayKey: string, capturedAt: Date, now: Date) =>
      toDiaryDay(
        entry({
          capturedAt: capturedAt.toISOString(),
          diaryCard: { localDayKey, title: null, labels: [] },
        }),
        { ...deps, now },
      )

    it('Given localDayKey 29 Oct and a capturedAt on 30 Oct here, should show 29 Oct and group under 29 Oct', () => {
      const day = travelled('2026-10-29', new Date(2026, 9, 30, 1), new Date(2026, 9, 31, 12))

      expect(day.dayKey).toBe('2026-10-29')
      expect(day.a11yDate).toBe('journey.date.weekday.short.4 29 you.birth.date.month.short.oct')
      expect(day.eyebrow).toBe('journey.date.weekday.short.4 29 you.birth.date.month.short.oct')
    })

    it('Given the card civil day is yesterday, should say yesterday even if capturedAt reads as today here', () => {
      const day = travelled('2026-10-29', new Date(2026, 9, 30, 1), new Date(2026, 9, 30, 12))

      expect(day.eyebrow.startsWith('journey.date.yesterday-suffix')).toBe(true)
      expect(day.isToday).toBe(false)
    })

    it('Given the card civil day is today but capturedAt reads as yesterday here, should say today', () => {
      const day = travelled('2026-10-30', new Date(2026, 9, 29, 23), new Date(2026, 9, 30, 12))

      expect(day.isToday).toBe(true)
    })

    it('Given a civil day in last week but capturedAt inside this week, should bucket by the civil day', () => {
      const day = travelled('2026-10-25', new Date(2026, 9, 26, 1), new Date(2026, 9, 28, 12))

      expect(day.weekBucket).toBe('lastWeek')
    })

    it('Given no localDayKey, should fall back to capturedAt', () => {
      const day = travelled(null as unknown as string, new Date(2026, 9, 30, 9), new Date(2026, 9, 30, 12))

      expect(day.isToday).toBe(true)
      expect(day.weekBucket).toBe('thisWeek')
    })
  })
})
