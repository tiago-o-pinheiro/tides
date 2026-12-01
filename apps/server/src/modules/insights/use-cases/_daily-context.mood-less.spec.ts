import { describe, expect, it } from 'vitest'
import { patternLine } from '../../../services/ai/daily-prompt-lines'
import { computePattern, type DailyCurrentEntry, type DailyHistoryRow } from './_daily-context'

const DAY_MS = 86_400_000
const NOW = new Date('2026-10-04T17:40:00.000Z')
const OPTIONS = { clientTimeZone: 'Europe/Madrid', partOfDay: 'evening' as const }

const daysAgo = (days: number): Date => new Date(NOW.getTime() - days * DAY_MS)

const row = (days: number, overrides: Partial<DailyHistoryRow> = {}): DailyHistoryRow => ({
  capturedAt: daysAgo(days),
  localDayKey: null,
  descriptor: 'other',
  moodSlot: 2,
  intensity: 3,
  reflection: 'a quiet one',
  weatherSnapshot: null,
  memoryFact: null,
  ...overrides,
})

const moodLessRow = (days: number): DailyHistoryRow =>
  row(days, { descriptor: '', moodSlot: null, intensity: 3, reflection: 'Llamé a mi hermana.' })

const current = (overrides: Partial<DailyCurrentEntry> = {}): DailyCurrentEntry => ({
  capturedAt: NOW,
  localDayKey: '2026-10-04',
  descriptor: 'grateful',
  moodSlot: 1,
  intensity: 4,
  reflection: 'slept badly, long day',
  weatherSnapshot: null,
  ...overrides,
})

describe('[computePattern] an entry kept with no mood', () => {
  it('Given today kept with no mood, should carry no trend drawn from its placeholder degree', () => {
    const pattern = computePattern(
      current({ descriptor: '', moodSlot: null, intensity: 3 }),
      [row(1, { intensity: 5 }), row(2, { intensity: 5 }), row(3, { intensity: 5 })],
      OPTIONS,
    )

    expect(pattern).toBeNull()
  })

  it('Given a mood-less entry among the last three, should let only entries with a mood vote on the trend', () => {
    const pattern = computePattern(
      current({ intensity: 4 }),
      [moodLessRow(1), row(2, { intensity: 2 }), row(3, { intensity: 2 }), row(4, { intensity: 5 })],
      OPTIONS,
    )

    expect(pattern).toBeNull()
  })

  it('Given only two earlier entries with a mood beside a mood-less one, should carry no trend', () => {
    const pattern = computePattern(
      current({ intensity: 4 }),
      [moodLessRow(1), row(2, { intensity: 2 }), row(3, { intensity: 2 })],
      OPTIONS,
    )

    expect(pattern).toBeNull()
  })

  it('Given a mood-less entry and three earlier entries with a mood felt less strongly, should read the trend from those three', () => {
    const pattern = computePattern(
      current({ intensity: 2 }),
      [moodLessRow(1), row(2, { intensity: 1 }), row(3, { intensity: 1 }), row(4, { intensity: 1 })],
      OPTIONS,
    )

    expect(pattern?.intensityTrend).toBe('less')
  })

  it('Given three earlier entries with a mood and none without, should carry the same trend line as before', () => {
    const pattern = computePattern(
      current({ intensity: 4 }),
      [row(1, { intensity: 2 }), row(2, { intensity: 2 }), row(3, { intensity: 2 })],
      OPTIONS,
    )

    expect(pattern).toEqual({ sameWord: null, intensityTrend: 'less', monthKeyword: null })
    expect(patternLine(pattern, 'en')).toBe(
      'Their own recent pattern: the last three entries were felt less strongly than this one',
    )
  })
})
