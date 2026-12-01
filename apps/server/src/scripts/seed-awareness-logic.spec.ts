import { describe, it, expect } from 'vitest'
import { type Observation } from '@tides/awareness-engine'
import {
  awarenessStory,
  describeSurfaced,
  evaluateSelfChecks,
  pickAssociationsRunDay,
  MEMORY_KEYWORDS_PER_ENTRY,
  MEMORY_THEMES_PER_ENTRY,
  RECENT_HEAVIER_OFFSET,
  planMemoryFacts,
  type AwarenessSeedEntry,
} from './seed-awareness-logic'

const USER = 'awareness-user'

const entries: AwarenessSeedEntry[] = Array.from({ length: 120 }, (_, index) => ({
  id: `entry-${index}`,
  localDayKey: `2026-${String(1 + Math.floor(index / 28)).padStart(2, '0')}-${String(1 + (index % 28)).padStart(2, '0')}`,
  offsetDays: 119 - index,
  intensity: 1 + (index % 5),
}))

describe('[awarenessStory]', () => {
  it('Given an offset inside the recent fortnight, should add the recent offset, else nothing', () => {
    expect(awarenessStory.scoreOffset(0)).toBe(RECENT_HEAVIER_OFFSET)
    expect(awarenessStory.scoreOffset(13)).toBe(RECENT_HEAVIER_OFFSET)
    expect(awarenessStory.scoreOffset(14)).toBe(0)
  })
})

describe('[planMemoryFacts]', () => {
  const planned = planMemoryFacts(USER, entries)

  it('Given the same inputs, should plan identical facts', () => {
    expect(planMemoryFacts(USER, entries)).toEqual(planned)
  })

  it('Given any entry, should cap themes at 3 and keywords at 5, one fact per entry', () => {
    expect(planned).toHaveLength(entries.length)
    for (const fact of planned) {
      expect(fact.themes.length).toBeLessThanOrEqual(MEMORY_THEMES_PER_ENTRY)
      expect(fact.keywords.length).toBeLessThanOrEqual(MEMORY_KEYWORDS_PER_ENTRY)
    }
  })

  it('Given the recent fortnight, should carry sleep more often than the baseline', () => {
    const rate = (from: number, to: number) => {
      const slice = planned.filter((_, index) => entries[index]!.offsetDays >= from && entries[index]!.offsetDays <= to)
      return slice.filter((fact) => fact.themes.includes('sleep')).length / slice.length
    }
    expect(rate(0, 13)).toBeGreaterThan(rate(14, 119))
  })

  it('Given the thread offsets, should put each thread on distinct entries and leave the rest null', () => {
    const threads = planned.filter((fact) => fact.openThread !== null)
    expect(threads).toHaveLength(9)
    expect(threads.filter((fact) => fact.openThread!.label === 'the move to the new flat')).toHaveLength(6)
    expect(threads.filter((fact) => fact.openThread!.label === "my sister's visit")).toHaveLength(3)
    const offsets = threads
      .filter((fact) => fact.openThread!.label === "my sister's visit")
      .map((fact) => entries.find((entry) => entry.id === fact.moodEntryId)!.offsetDays)
      .sort((a, b) => b - a)
    expect(offsets).toEqual([20, 9, 2])
  })
})

describe('[evaluateSelfChecks]', () => {
  it('Given no observations, should fail all three checks and say nothing matched', () => {
    const checks = evaluateSelfChecks([])
    expect(checks.map((check) => check.passed)).toEqual([false, false, false])
    expect(checks[0]!.observed).toBe('no matching observation')
  })

  it('Given the three expected observations, should pass all three', () => {
    const period = { recent: { after: 'a', through: 'b' }, baseline: { after: 'c', through: 'a' } }
    const heuristic = {
      basis: 'heuristic',
      strength: 0.6,
      level: 'moderate',
      components: { sampleAdequacy: 1, effect: 1, consistency: 1, recency: 1 },
    } as const
    const observations = [
      { id: 's', type: 'shift', signal: 'mood.weight', direction: 'higher', period, confidence: heuristic, evidence: [] },
      { id: 'l', type: 'label-shift', signal: 'memory.theme', label: 'sleep', direction: 'more', period, confidence: heuristic, evidence: [] },
      { id: 'a', type: 'association', test: 'label:memory.theme:work:mood.weight', direction: 'higher', detail: null },
    ] as unknown as Observation[]
    expect(evaluateSelfChecks(observations).map((check) => check.passed)).toEqual([true, true, true])
  })
})

describe('[pickAssociationsRunDay]', () => {
  it('Given several association days, should return the last one', () => {
    const days = [
      { dayKey: '2026-10-01', ranAssociations: true },
      { dayKey: '2026-10-02', ranAssociations: false },
      { dayKey: '2026-10-03', ranAssociations: true },
      { dayKey: '2026-10-04', ranAssociations: false },
    ]
    expect(pickAssociationsRunDay(days)).toBe('2026-10-03')
  })

  it('Given no association day, should fall back to the last day', () => {
    expect(pickAssociationsRunDay([{ dayKey: '2026-10-01', ranAssociations: false }])).toBe('2026-10-01')
  })

  it('Given no days, should return null', () => {
    expect(pickAssociationsRunDay([])).toBeNull()
  })
})

describe('[describeSurfaced]', () => {
  it('Given an impression, should name template, evidence count and state', () => {
    expect(
      describeSurfaced({ sentence: { template: 'shift.heavier' }, evidence: { count: 14 }, state: 'unverified' }),
    ).toBe('shift.heavier (14 entries, unverified)')
  })
})
