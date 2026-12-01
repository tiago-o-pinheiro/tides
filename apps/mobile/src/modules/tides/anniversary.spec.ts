import { describe, expect, it } from 'vitest'
import { type Models } from '@tides/models'
import { anniversaryTargetWindows, findAnniversary } from './anniversary'

const NOW = new Date(2026, 5, 15, 12, 0, 0)

const isoDaysBefore = (n: number): string =>
  new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate() - n, 9, 0, 0).toISOString()

const isoYearsBefore = (n: number): string =>
  new Date(NOW.getFullYear() - n, NOW.getMonth(), NOW.getDate(), 9, 0, 0).toISOString()

type EntryOverrides = Partial<Models.MoodEntry> & { id: string; capturedAt: string }

const entry = (over: EntryOverrides): Models.MoodEntry => ({
  userId: 'u1',
  intensity: 3,
  moodSlot: 2,
  descriptor: 'calm',
  reflection: 'a memory worth returning',
  createdAt: over.capturedAt,
  updatedAt: over.capturedAt,
  ...over,
})

describe('[findAnniversary]', () => {
  it('Given an entry exactly one year ago, should surface it as a year anniversary', () => {
    const match = findAnniversary([entry({ id: 'a', capturedAt: isoYearsBefore(1) })], NOW)
    expect(match?.period).toBe('year')
    expect(match?.entry.id).toBe('a')
  })

  it('Given an entry exactly one week ago, should surface it as a week anniversary', () => {
    const match = findAnniversary([entry({ id: 'a', capturedAt: isoDaysBefore(7) })], NOW)
    expect(match?.period).toBe('week')
  })

  it('Given an unloaded travel candidate carrying its persisted day key, should match by that key rather than its instant', () => {
    const weekAgoKey = `2026-06-${String(NOW.getDate() - 7).padStart(2, '0')}`
    const instantOnPreviousDay = new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate() - 8, 15, 30, 0).toISOString()
    const match = findAnniversary(
      [entry({ id: 'travel', capturedAt: instantOnPreviousDay, diaryCard: { localDayKey: weekAgoKey, title: null, labels: [] } })],
      NOW,
    )
    expect(match?.period).toBe('week')
    expect(findAnniversary([entry({ id: 'travel', capturedAt: instantOnPreviousDay })], NOW)).toBeNull()
  })

  it('Given no matching entries, should return null', () => {
    const match = findAnniversary([entry({ id: 'a', capturedAt: isoDaysBefore(3) })], NOW)
    expect(match).toBeNull()
  })

  it('Given a safety-flagged entry exactly one year ago, should never surface it', () => {
    const match = findAnniversary(
      [entry({ id: 'a', capturedAt: isoYearsBefore(1), safetyFlag: true })],
      NOW,
    )
    expect(match).toBeNull()
  })

  it('Given only a safety-flagged week match and a clean year match, should surface the clean one', () => {
    const match = findAnniversary(
      [
        entry({ id: 'flagged-week', capturedAt: isoDaysBefore(7), safetyFlag: true }),
        entry({ id: 'clean-year', capturedAt: isoYearsBefore(1) }),
      ],
      NOW,
    )
    expect(match?.entry.id).toBe('clean-year')
    expect(match?.period).toBe('year')
  })
})

describe('[findAnniversary] a day kept with no mood', () => {
  it('Given a mood-less entry that holds her words, should still surface it', () => {
    const match = findAnniversary(
      [entry({ id: 'words', capturedAt: isoYearsBefore(1), moodSlot: null, descriptor: '' })],
      NOW,
    )
    expect(match?.entry.id).toBe('words')
  })

  it('Given a mood-less entry with no words, should not surface it, since it holds nothing of hers to give back', () => {
    const match = findAnniversary(
      [entry({ id: 'blank', capturedAt: isoYearsBefore(1), moodSlot: null, descriptor: '', reflection: '  ' })],
      NOW,
    )
    expect(match).toBeNull()
  })

  it('Given a blank mood-less year and a kept week, should surface the week', () => {
    const match = findAnniversary(
      [
        entry({ id: 'blank-year', capturedAt: isoYearsBefore(1), moodSlot: null, descriptor: '', reflection: '' }),
        entry({ id: 'kept-week', capturedAt: isoDaysBefore(7) }),
      ],
      NOW,
    )
    expect(match?.entry.id).toBe('kept-week')
    expect(match?.period).toBe('week')
  })

  it('Given a mood with no words, should still surface it as before', () => {
    const match = findAnniversary(
      [entry({ id: 'mood-only', capturedAt: isoYearsBefore(1), reflection: '' })],
      NOW,
    )
    expect(match?.entry.id).toBe('mood-only')
  })
})

describe('[findAnniversary] local-day boundaries', () => {
  const atLocalHour = (daysBefore: number, hour: number, minute: number): string =>
    new Date(
      NOW.getFullYear(),
      NOW.getMonth(),
      NOW.getDate() - daysBefore,
      hour,
      minute,
      0,
    ).toISOString()

  it('Given an entry written just before local midnight a week ago, should still read as that day', () => {
    const match = findAnniversary(
      [entry({ id: 'late', capturedAt: atLocalHour(7, 23, 30) })],
      NOW,
    )

    expect(match?.period).toBe('week')
  })

  it('Given an entry written just after local midnight the following day, should not read as the week target', () => {
    const match = findAnniversary(
      [entry({ id: 'early', capturedAt: atLocalHour(6, 0, 30) })],
      NOW,
    )

    expect(match).toBeNull()
  })

  it('Given several entries on the target day, should return the latest one', () => {
    const match = findAnniversary(
      [
        entry({ id: 'morning', capturedAt: atLocalHour(7, 8, 0) }),
        entry({ id: 'evening', capturedAt: atLocalHour(7, 21, 0) }),
      ],
      NOW,
    )

    expect(match?.entry.id).toBe('evening')
  })
})

describe('[findAnniversary] persisted civil day', () => {
  const withCivilDay = (id: string, localDayKey: string, capturedAt: string) =>
    entry({ id, capturedAt, diaryCard: { localDayKey, title: null, labels: [] } })

  it('Given a week-old civil day whose capturedAt reads a day later here, should still match by the civil day', () => {
    const weekAgoKey = '2026-06-08'
    const capturedNextDayHere = new Date(2026, 5, 9, 1).toISOString()
    const match = findAnniversary([withCivilDay('a', weekAgoKey, capturedNextDayHere)], NOW)
    expect(match?.period).toBe('week')
  })

  it('Given a civil day that is not a week ago but capturedAt reads exactly a week ago here, should not match', () => {
    const match = findAnniversary([withCivilDay('a', '2026-06-09', isoDaysBefore(7))], NOW)
    expect(match).toBeNull()
  })

  it('Given a civil day equal to today but capturedAt reading yesterday here, should skip it as today', () => {
    const match = findAnniversary([withCivilDay('a', '2026-06-15', isoDaysBefore(7))], NOW)
    expect(match).toBeNull()
  })
})

describe('[anniversaryTargetWindows]', () => {
  const windows = anniversaryTargetWindows(NOW)
  const byPeriod = (period: string) => windows.find((window) => window.period === period)

  it('Given a date, should name the civil day key of each target', () => {
    expect(byPeriod('week')?.dayKey).toBe('2026-06-08')
    expect(byPeriod('month')?.dayKey).toBe('2026-05-15')
    expect(byPeriod('year')?.dayKey).toBe('2025-06-15')
  })

  it('Given a date, should name a window for each period, longest first', () => {
    expect(windows.map((window) => window.period)).toEqual(['year', 'month', 'week'])
  })

  it('Given a window, should open at the local midnight of its target day', () => {
    const week = byPeriod('week')
    const opensAt = new Date(week!.from)
    const target = new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate() - 7)

    expect(opensAt.getFullYear()).toBe(target.getFullYear())
    expect(opensAt.getMonth()).toBe(target.getMonth())
    expect(opensAt.getDate()).toBe(target.getDate())
    expect(opensAt.getHours()).toBe(0)
    expect(opensAt.getMinutes()).toBe(0)
  })

  it('Given a window, should close at the next local midnight, whatever that day is worth', () => {
    for (const window of windows) {
      const opensAt = new Date(window.from)
      const closesAt = new Date(window.to)
      const hours = (closesAt.getTime() - opensAt.getTime()) / (60 * 60 * 1000)

      expect(closesAt.getHours()).toBe(0)
      expect(hours).toBeGreaterThanOrEqual(23)
      expect(hours).toBeLessThanOrEqual(25)
    }
  })

  it('Given a window, should cover exactly the day findAnniversary is looking for', () => {
    for (const window of windows) {
      const insideTheWindow = new Date(
        (new Date(window.from).getTime() + new Date(window.to).getTime()) / 2,
      )
      const match = findAnniversary(
        [entry({ id: window.period, capturedAt: insideTheWindow.toISOString() })],
        NOW,
      )

      expect(match?.period).toBe(window.period)
    }
  })
})
