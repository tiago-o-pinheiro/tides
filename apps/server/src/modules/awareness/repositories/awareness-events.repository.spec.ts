import { HYPOTHESIS_DEFAULTS } from '@tides/awareness-engine'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const findMany = vi.hoisted(() => vi.fn())

vi.mock('../../../services/db/prisma', () => ({ prisma: { moodEntry: { findMany } } }))

const { AWARENESS_LOOKBACK_DAYS, awarenessLookbackStart, loadAwarenessEvents, loadEvidenceEntries } = await import(
  './awareness-events.repository'
)

const row = (overrides: Record<string, unknown> = {}) => ({
  id: 'e1',
  capturedAt: new Date('2026-10-04T17:00:00.000Z'),
  localDayKey: '2026-10-04',
  moodSlot: 3,
  descriptor: 'restless',
  safetyFlag: false,
  memoryFact: null,
  ...overrides,
})

beforeEach(() => {
  findMany.mockReset().mockResolvedValue([])
})

describe('[awareness events repository]', () => {
  it('Given the lookback, should be the longest detector window and no more', () => {
    expect(AWARENESS_LOOKBACK_DAYS).toBe(HYPOTHESIS_DEFAULTS.historicalCapDays)
    expect(AWARENESS_LOOKBACK_DAYS).toBe(180)
  })

  it('Given a clock, should start the lookback exactly 180 days earlier', () => {
    expect(awarenessLookbackStart(new Date('2026-10-18T12:00:00.000Z')).toISOString()).toBe('2026-04-21T12:00:00.000Z')
  })

  it('Given a since bound, should read only the user own entries captured at or after it', async () => {
    const since = new Date('2026-04-21T12:00:00.000Z')

    await loadAwarenessEvents('user-1', since)

    expect(findMany.mock.calls[0]?.[0]).toMatchObject({
      where: { userId: 'user-1', capturedAt: { gte: since } },
      orderBy: { capturedAt: 'asc' },
    })
  })

  it('Given the select, should never read the reflection text', async () => {
    await loadAwarenessEvents('user-1', new Date(0))

    expect(Object.keys(findMany.mock.calls[0]?.[0].select).sort()).toEqual(
      ['capturedAt', 'descriptor', 'id', 'localDayKey', 'memoryFact', 'moodSlot', 'safetyFlag'],
    )
  })

  it('Given rows including a safety-flagged one, should count all rows but return events for the rest', async () => {
    findMany.mockResolvedValue([row({ id: 'a' }), row({ id: 'b', safetyFlag: true })])

    const result = await loadAwarenessEvents('user-1', new Date(0))

    expect(result.entryCount).toBe(2)
    expect(result.events.map((event) => event.id)).toEqual(['a'])
  })

  it('Given evidence ids, should read them in one query that excludes flagged entries and other users', async () => {
    findMany.mockResolvedValue([row({ id: 'a' }), row({ id: 'b', localDayKey: null, capturedAt: new Date('2026-10-05T23:30:00.000Z') })])

    const entries = await loadEvidenceEntries('user-1', ['a', 'b'])

    expect(findMany).toHaveBeenCalledTimes(1)
    expect(findMany.mock.calls[0]?.[0].where).toEqual({ userId: 'user-1', id: { in: ['a', 'b'] }, safetyFlag: false })
    expect(entries).toEqual([
      { id: 'a', day: '2026-10-04' },
      { id: 'b', day: '2026-10-05' },
    ])
  })

  it('Given no evidence ids, should not query', async () => {
    expect(await loadEvidenceEntries('user-1', [])).toEqual([])
    expect(findMany).not.toHaveBeenCalled()
  })
})
