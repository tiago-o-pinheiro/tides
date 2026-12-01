import { describe, expect, it, vi, beforeEach } from 'vitest'
import {
  assembleMemoryContext,
  computeOpenThreads,
  readFactRow,
  renderedThreadPhrases,
  type MemoryContext,
  type MemoryFactRecord,
} from './assemble-memory-context'

const NOW = new Date('2026-08-19T00:00:00.000Z')
const DAY_MS = 24 * 60 * 60 * 1000
const daysAgo = (n: number): Date => new Date(NOW.getTime() - n * DAY_MS)

const fact = (overrides: Partial<MemoryFactRecord> = {}): MemoryFactRecord => ({
  moodEntryId: 'entry-default',
  capturedAt: daysAgo(1),
  keywords: [],
  moodSignal: null,
  themes: [],
  openThread: null,
  ...overrides,
})

describe('[computeOpenThreads]', () => {
  it('Given 0 facts, should return empty', () => {
    expect(computeOpenThreads([], NOW)).toEqual([])
  })

  it('Given exactly 1 fact with a thread, should still surface its open thread', () => {
    const facts = [fact({ openThread: { label: 'a place', feeling: 'worry' }, capturedAt: daysAgo(3) })]

    expect(computeOpenThreads(facts, NOW)).toEqual([
      { label: 'a place', feeling: 'worry', ageInDays: 3, occurrenceCount: 1 },
    ])
  })

  it('Given the same thread surfacing in three facts sharing a keyword, with different label wordings, should emit one thread whose ageInDays comes from the earliest, whose wording comes from the latest, and whose occurrenceCount is 3', () => {
    const facts = [
      fact({
        moodEntryId: 'e1',
        keywords: ['work'],
        capturedAt: daysAgo(10),
        openThread: { label: 'old label', feeling: 'tired' },
      }),
      fact({
        moodEntryId: 'e2',
        keywords: ['work'],
        capturedAt: daysAgo(5),
        openThread: { label: 'mid label', feeling: 'weary' },
      }),
      fact({
        moodEntryId: 'e3',
        keywords: ['work'],
        capturedAt: daysAgo(1),
        openThread: { label: 'new label', feeling: 'drained' },
      }),
    ]

    expect(computeOpenThreads(facts, NOW)).toEqual([
      { label: 'new label', feeling: 'drained', ageInDays: 10, occurrenceCount: 3 },
    ])
  })

  it('Given 3 distinct threads with no keyword overlap, should return the 2 most recently seen', () => {
    const facts = [
      fact({ moodEntryId: 'e1', keywords: ['a'], capturedAt: daysAgo(1), openThread: { label: 'A', feeling: 'x' } }),
      fact({ moodEntryId: 'e2', keywords: ['b'], capturedAt: daysAgo(5), openThread: { label: 'B', feeling: 'y' } }),
      fact({ moodEntryId: 'e3', keywords: ['c'], capturedAt: daysAgo(10), openThread: { label: 'C', feeling: 'z' } }),
    ]

    expect(computeOpenThreads(facts, NOW)).toEqual([
      { label: 'A', feeling: 'x', ageInDays: 1, occurrenceCount: 1 },
      { label: 'B', feeling: 'y', ageInDays: 5, occurrenceCount: 1 },
    ])
  })

  it('Given two facts that share only a theme (no keyword overlap), should never group them — themes never establish identity', () => {
    const facts = [
      fact({
        moodEntryId: 'e1',
        themes: ['sleep'],
        capturedAt: daysAgo(8),
        openThread: { label: 'first', feeling: 'tired' },
      }),
      fact({
        moodEntryId: 'e2',
        themes: ['sleep'],
        capturedAt: daysAgo(2),
        openThread: { label: 'second', feeling: 'worn' },
      }),
    ]

    expect(computeOpenThreads(facts, NOW)).toEqual([
      { label: 'second', feeling: 'worn', ageInDays: 2, occurrenceCount: 1 },
      { label: 'first', feeling: 'tired', ageInDays: 8, occurrenceCount: 1 },
    ])
  })

  it('Given a fact carrying themes but no keywords, should always be a singleton even when another fact shares its theme', () => {
    const facts = [
      fact({
        moodEntryId: 'e1',
        keywords: [],
        themes: ['work'],
        capturedAt: daysAgo(4),
        openThread: { label: 'theme only', feeling: 'flat' },
      }),
      fact({
        moodEntryId: 'e2',
        keywords: ['work'],
        themes: ['work'],
        capturedAt: daysAgo(1),
        openThread: { label: 'keyword too', feeling: 'sharp' },
      }),
    ]

    const result = computeOpenThreads(facts, NOW)

    expect(result).toHaveLength(2)
    expect(result.find((t) => t.label === 'theme only')?.occurrenceCount).toBe(1)
  })

  it('Given a bridging fact that shares one keyword with each of two otherwise-unrelated groups, should not transitively merge those two groups', () => {
    const factA = fact({
      moodEntryId: 'a',
      keywords: ['sleep'],
      capturedAt: daysAgo(10),
      openThread: { label: 'the insomnia', feeling: 'tired' },
    })
    const factC = fact({
      moodEntryId: 'c',
      keywords: ['work'],
      capturedAt: daysAgo(6),
      openThread: { label: 'the deadline', feeling: 'dread' },
    })
    const factB = fact({
      moodEntryId: 'b',
      keywords: ['sleep', 'work'],
      capturedAt: daysAgo(2),
      openThread: { label: 'both at once', feeling: 'overwhelmed' },
    })

    // factA (sleep) and factC (work) share nothing directly — a naive
    // transitive closure over the sleep/work edges factB carries would merge
    // all three. The greedy walk instead ties factB between factA's group
    // and factC's group (1 shared keyword each) and resolves the tie toward
    // the group with the more recent latest fact (factC's), so factB joins
    // factC — factA is never pulled in.
    const result = computeOpenThreads([factA, factC, factB], NOW)

    expect(result).toEqual([
      { label: 'both at once', feeling: 'overwhelmed', ageInDays: 6, occurrenceCount: 2 },
      { label: 'the insomnia', feeling: 'tired', ageInDays: 10, occurrenceCount: 1 },
    ])
  })

  it('Given "nightmares" in one fact and "nightmare" in another, should fold the trivial plural and group them', () => {
    const facts = [
      fact({
        moodEntryId: 'e1',
        keywords: ['nightmares'],
        capturedAt: daysAgo(9),
        openThread: { label: 'the recurring dream', feeling: 'unsettled' },
      }),
      fact({
        moodEntryId: 'e2',
        keywords: ['nightmare'],
        capturedAt: daysAgo(1),
        openThread: { label: 'the same dream again', feeling: 'unsettled' },
      }),
    ]

    expect(computeOpenThreads(facts, NOW)).toEqual([
      { label: 'the same dream again', feeling: 'unsettled', ageInDays: 9, occurrenceCount: 2 },
    ])
  })
})

describe('[readFactRow]', () => {
  it('Given a fact row whose keywords JSON is a string and whose openThread is missing feeling, should degrade to keywords: [], openThread: null', () => {
    const row = {
      moodEntryId: 'entry-1',
      moodEntry: { capturedAt: new Date('2026-08-01T00:00:00.000Z') },
      keywords: 'not-an-array',
      moodSignal: null,
      themes: [],
      openThread: { label: 'a place' },
    }

    expect(readFactRow(row)).toEqual({
      moodEntryId: 'entry-1',
      capturedAt: new Date('2026-08-01T00:00:00.000Z'),
      keywords: [],
      moodSignal: null,
      themes: [],
      openThread: null,
    })
  })

  it('Given a row with no resolvable capturedAt, should return null', () => {
    expect(readFactRow({ moodEntryId: 'entry-1', moodEntry: {} })).toBeNull()
    expect(readFactRow(null)).toBeNull()
    expect(readFactRow('nope')).toBeNull()
  })
})

const recentForUserMock = vi.fn()

vi.mock('../repositories/user-memory-fact.repository', () => ({
  UserMemoryFactRepository: class {
    recentForUser = recentForUserMock
  },
}))

describe('[assembleMemoryContext]', () => {
  beforeEach(() => {
    recentForUserMock.mockReset()
  })

  it('Given the fact repository resolves, should query facts with createdAt >= now-35d and a take', async () => {
    recentForUserMock.mockResolvedValueOnce([])

    await assembleMemoryContext('user-1', NOW)

    expect(recentForUserMock).toHaveBeenCalledWith(
      'user-1',
      new Date(NOW.getTime() - 35 * DAY_MS),
      60,
    )
  })

  it('Given the fact query rejects, should return the empty context and not throw', async () => {
    recentForUserMock.mockRejectedValueOnce(new Error('db down'))

    const result = await assembleMemoryContext('user-1', NOW)

    expect(result).toEqual({ openThreads: [] })
  })

  it('Given a fact whose capturedAt is 33 days old, should exclude it from the window even though the DB filter admitted it', async () => {
    recentForUserMock.mockResolvedValueOnce([
      {
        moodEntryId: 'entry-old',
        moodEntry: { capturedAt: daysAgo(33) },
        keywords: ['sleep'],
        moodSignal: 'steady-and-quiet',
        themes: [],
        openThread: { label: 'the old thing', feeling: 'tired' },
      },
      {
        moodEntryId: 'entry-recent',
        moodEntry: { capturedAt: daysAgo(1) },
        keywords: ['work'],
        moodSignal: 'steady-and-quiet',
        themes: [],
        openThread: null,
      },
    ])

    const result = await assembleMemoryContext('user-1', NOW)

    expect(result.openThreads).toEqual([])
  })

  it("Given a fact captured after the entry's capturedAt (late outbox replay), should exclude it even though the DB filter admitted it", async () => {
    recentForUserMock.mockResolvedValueOnce([
      {
        moodEntryId: 'entry-after',
        moodEntry: { capturedAt: new Date(NOW.getTime() + 5 * DAY_MS) },
        keywords: ['sleep'],
        moodSignal: 'steady-and-quiet',
        themes: [],
        openThread: { label: 'the later thing', feeling: 'tired' },
      },
      {
        moodEntryId: 'entry-before',
        moodEntry: { capturedAt: daysAgo(2) },
        keywords: ['work'],
        moodSignal: 'steady-and-quiet',
        themes: [],
        openThread: null,
      },
    ])

    const result = await assembleMemoryContext('user-1', NOW)

    expect(result.openThreads).toEqual([])
  })

  it("Given now is set to a past entry's capturedAt (late outbox replay), should compute thread age relative to that day, not real time", async () => {
    recentForUserMock.mockResolvedValueOnce([
      {
        moodEntryId: 'entry-thread',
        moodEntry: { capturedAt: daysAgo(6) },
        keywords: ['work'],
        moodSignal: null,
        themes: [],
        openThread: { label: 'the deadline', feeling: 'dread' },
      },
    ])

    const result = await assembleMemoryContext('user-1', NOW)

    expect(result.openThreads).toEqual([
      { label: 'the deadline', feeling: 'dread', ageInDays: 6, occurrenceCount: 1 },
    ])
  })

  it('Given a fact exists for the dispatched entry id, should exclude its thread/keywords from the context via excludeMoodEntryId', async () => {
    recentForUserMock.mockResolvedValueOnce([
      {
        moodEntryId: 'entry-self',
        moodEntry: { capturedAt: NOW },
        keywords: ['work'],
        moodSignal: 'steady-and-quiet',
        themes: [],
        openThread: { label: "today's own thing", feeling: 'calm' },
      },
      {
        moodEntryId: 'entry-other',
        moodEntry: { capturedAt: daysAgo(3) },
        keywords: ['work'],
        moodSignal: 'steady-and-quiet',
        themes: [],
        openThread: null,
      },
    ])

    const result = await assembleMemoryContext('user-1', NOW, { excludeMoodEntryId: 'entry-self' })

    expect(result.openThreads).toEqual([])
  })
})

describe('[renderedThreadPhrases]', () => {
  const context = (threadCount: number): MemoryContext => ({
    openThreads: Array.from({ length: threadCount }, (_, index) => ({
      label: `thread ${index}`,
      feeling: `feeling ${index}`,
      ageInDays: index + 1,
      occurrenceCount: 1,
    })),
  })

  it('Given no threads, should return nothing', () => {
    expect(renderedThreadPhrases({ openThreads: [] })).toEqual([])
  })

  it('Given threads, should return each label and feeling', () => {
    expect(renderedThreadPhrases(context(2))).toEqual([
      'thread 0',
      'feeling 0',
      'thread 1',
      'feeling 1',
    ])
  })

  it('Given more threads than the screens compare against, should return only the two most recent', () => {
    expect(renderedThreadPhrases(context(5))).toEqual(['thread 0', 'feeling 0', 'thread 1', 'feeling 1'])
  })
})
