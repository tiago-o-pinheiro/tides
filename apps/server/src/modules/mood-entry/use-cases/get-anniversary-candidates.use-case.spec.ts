import { FormatRegistry } from '@sinclair/typebox'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))

const { moodEntryGetOneSpy } = vi.hoisted(() => ({
  moodEntryGetOneSpy: vi.fn(),
}))

vi.mock('../repositories/mood-entry.repository', () => ({
  MoodEntryInclude: { weatherSnapshot: true },
  MoodEntryRepository: class {
    getOne = moodEntryGetOneSpy
  },
}))

import { GetAnniversaryCandidatesUseCase } from './get-anniversary-candidates.use-case'

const row = (id: string, capturedAt: string) => ({
  id,
  userId: 'user-1',
  intensity: 3,
  moodSlot: null,
  descriptor: 'steady',
  reflection: 'a calm day',
  capturedAt: new Date(capturedAt),
  moonPhase: null,
  moonSign: null,
  astroSnapshot: null,
  localDayKey: capturedAt.slice(0, 10),
  safetyFlag: false,
  createdAt: new Date(capturedAt),
  updatedAt: new Date(capturedAt),
  weatherSnapshot: null,
})

const ALL_THREE_WINDOWS = {
  weekFrom: '2026-09-01T22:00:00.000Z',
  weekTo: '2026-09-02T22:00:00.000Z',
  monthFrom: '2026-08-08T22:00:00.000Z',
  monthTo: '2026-08-09T22:00:00.000Z',
  yearFrom: '2025-09-08T22:00:00.000Z',
  yearTo: '2025-09-09T22:00:00.000Z',
}

const nowInsideThoseWindows = (): void => {
  vi.setSystemTime(new Date('2026-09-09T10:00:00.000Z'))
}

describe('[GetAnniversaryCandidatesUseCase]', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    nowInsideThoseWindows()
    moodEntryGetOneSpy.mockReset()
    moodEntryGetOneSpy.mockResolvedValue(null)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given three windows, should ask the archive once per window and never scan it', async () => {
    await new GetAnniversaryCandidatesUseCase().execute('user-1', ALL_THREE_WINDOWS)

    expect(moodEntryGetOneSpy).toHaveBeenCalledTimes(3)
    for (const call of moodEntryGetOneSpy.mock.calls) {
      const args = call[0] as {
        where: { userId: string; safetyFlag: boolean; capturedAt: { gte: Date; lt: Date } }
        orderBy: { capturedAt: string }
      }
      expect(args.where.userId).toBe('user-1')
      expect(args.where.safetyFlag).toBe(false)
      const spanHours =
        (args.where.capturedAt.lt.getTime() - args.where.capturedAt.gte.getTime()) /
        (60 * 60 * 1000)
      expect(spanHours).toBeLessThanOrEqual(26)
      expect(args.orderBy.capturedAt).toBe('desc')
    }
  })

  it('Given a hit in each window, should return all three encoded on the wire', async () => {
    moodEntryGetOneSpy
      .mockResolvedValueOnce(row('year-entry', '2025-09-09T09:00:00.000Z'))
      .mockResolvedValueOnce(row('month-entry', '2026-08-09T09:00:00.000Z'))
      .mockResolvedValueOnce(row('week-entry', '2026-09-02T09:00:00.000Z'))

    const candidates = await new GetAnniversaryCandidatesUseCase().execute(
      'user-1',
      ALL_THREE_WINDOWS,
    )

    expect(candidates.map((candidate) => candidate.id)).toEqual([
      'year-entry',
      'month-entry',
      'week-entry',
    ])
    expect(candidates[0]?.capturedAt).toBe('2025-09-09T09:00:00.000Z')
  })

  it('Given no entry on any of the three days, should return nothing rather than a nearby day', async () => {
    const candidates = await new GetAnniversaryCandidatesUseCase().execute(
      'user-1',
      ALL_THREE_WINDOWS,
    )

    expect(candidates).toEqual([])
  })

  it('Given no windows at all, should touch the archive not once', async () => {
    const candidates = await new GetAnniversaryCandidatesUseCase().execute('user-1', {})

    expect(candidates).toEqual([])
    expect(moodEntryGetOneSpy).not.toHaveBeenCalled()
  })

  it('Given one row answering two windows, should carry it only once', async () => {
    const shared = row('shared-entry', '2026-08-09T09:00:00.000Z')
    moodEntryGetOneSpy.mockResolvedValue(shared)

    const candidates = await new GetAnniversaryCandidatesUseCase().execute(
      'user-1',
      ALL_THREE_WINDOWS,
    )

    expect(candidates).toHaveLength(1)
  })

  it('Given civil day keys alone, should select by the persisted day key, not by instants', async () => {
    await new GetAnniversaryCandidatesUseCase().execute('user-1', {
      weekDay: '2026-09-02',
      monthDay: '2026-08-09',
      yearDay: '2025-09-09',
    })

    expect(moodEntryGetOneSpy).toHaveBeenCalledTimes(3)
    const wheres = moodEntryGetOneSpy.mock.calls.map(
      (call) => (call[0] as { where: Record<string, unknown> }).where,
    )
    expect(wheres.map((where) => where.localDayKey)).toEqual([
      '2025-09-09',
      '2026-08-09',
      '2026-09-02',
    ])
    for (const where of wheres) {
      expect(where.userId).toBe('user-1')
      expect(where.safetyFlag).toBe(false)
      expect(where.capturedAt).toBeUndefined()
    }
  })

  it('Given a key with its instants, should also admit legacy rows with no persisted key', async () => {
    await new GetAnniversaryCandidatesUseCase().execute('user-1', {
      weekDay: '2026-09-02',
      weekFrom: ALL_THREE_WINDOWS.weekFrom,
      weekTo: ALL_THREE_WINDOWS.weekTo,
    })

    const where = (moodEntryGetOneSpy.mock.calls[0]?.[0] as { where: { OR: unknown[] } }).where
    expect(where.OR).toEqual([
      { localDayKey: '2026-09-02' },
      {
        localDayKey: null,
        capturedAt: {
          gte: new Date(ALL_THREE_WINDOWS.weekFrom),
          lt: new Date(ALL_THREE_WINDOWS.weekTo),
        },
      },
    ])
  })

  it('Given a Madrid entry just after midnight asked from Los Angeles, should carry its persisted day key on the civil-day path only', async () => {
    const madridAfterMidnight = {
      ...row('travel-entry', '2026-09-01T22:30:00.000Z'),
      localDayKey: '2026-09-02',
    }
    moodEntryGetOneSpy.mockResolvedValueOnce(madridAfterMidnight)

    const civil = await new GetAnniversaryCandidatesUseCase().execute('user-1', {
      weekDay: '2026-09-02',
    })

    expect(civil[0]?.diaryCard?.localDayKey).toBe('2026-09-02')
    expect(civil[0]?.capturedAt).toBe('2026-09-01T22:30:00.000Z')

    moodEntryGetOneSpy.mockReset()
    moodEntryGetOneSpy.mockResolvedValueOnce(madridAfterMidnight)
    const instants = await new GetAnniversaryCandidatesUseCase().execute('user-1', {
      weekFrom: ALL_THREE_WINDOWS.weekFrom,
      weekTo: ALL_THREE_WINDOWS.weekTo,
    })

    expect(instants[0]?.diaryCard).toBeUndefined()
  })
})
