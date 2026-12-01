import { describe, expect, it } from 'vitest'
import {
  groupOpenThreads,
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

describe('[groupOpenThreads] full grouping, unsliced', () => {
  it('Given a single thread with three occurrences, should return one group with all occurrence ids newest-first and threadKey = earliest id', () => {
    const facts = [
      fact({
        moodEntryId: 'e-old',
        keywords: ['job loss'],
        capturedAt: daysAgo(30),
        openThread: { label: 'old label', feeling: 'tired' },
      }),
      fact({
        moodEntryId: 'e-mid',
        keywords: ['job loss'],
        capturedAt: daysAgo(15),
        openThread: { label: 'mid label', feeling: 'weary' },
      }),
      fact({
        moodEntryId: 'e-new',
        keywords: ['job loss'],
        capturedAt: daysAgo(9),
        openThread: { label: 'new label', feeling: 'drained' },
      }),
    ]

    const groups = groupOpenThreads(facts, NOW)

    expect(groups).toHaveLength(1)
    expect(groups[0]?.threadKey).toBe('e-old')
    expect(groups[0]?.occurrenceEntryIds).toEqual(['e-new', 'e-mid', 'e-old'])
    expect(groups[0]?.occurrenceCount).toBe(3)
  })

  it('Given two unrelated threads, should return both groups sorted newest-occurrence-first', () => {
    const facts = [
      fact({
        moodEntryId: 'older-thread',
        keywords: ['a place'],
        capturedAt: daysAgo(20),
        openThread: { label: 'a place', feeling: 'worry' },
      }),
      fact({
        moodEntryId: 'newer-thread',
        keywords: ['a friend'],
        capturedAt: daysAgo(9),
        openThread: { label: 'a friend', feeling: 'hope' },
      }),
    ]

    const groups = groupOpenThreads(facts, NOW)

    expect(groups).toHaveLength(2)
    expect(groups[0]?.threadKey).toBe('newer-thread')
    expect(groups[1]?.threadKey).toBe('older-thread')
  })

  it('Given more than MEMORY_THREADS_MAX qualifying groups, should still return every group unsliced', () => {
    const facts = [
      fact({
        moodEntryId: 'thread-1',
        keywords: ['one'],
        capturedAt: daysAgo(8),
        openThread: { label: 'one', feeling: 'a' },
      }),
      fact({
        moodEntryId: 'thread-2',
        keywords: ['two'],
        capturedAt: daysAgo(9),
        openThread: { label: 'two', feeling: 'b' },
      }),
      fact({
        moodEntryId: 'thread-3',
        keywords: ['three'],
        capturedAt: daysAgo(10),
        openThread: { label: 'three', feeling: 'c' },
      }),
    ]

    const groups = groupOpenThreads(facts, NOW)

    expect(groups).toHaveLength(3)
  })
})
