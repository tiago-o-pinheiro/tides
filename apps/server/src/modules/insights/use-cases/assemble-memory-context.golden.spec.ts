import { describe, expect, it } from 'vitest'
import { createSeededRng, fnv1a, type SeededRng } from '@tides/awareness-engine'
import {
  computeOpenThreads,
  groupOpenThreads,
  type MemoryFactRecord,
  type MemoryThreadGroup,
} from './assemble-memory-context'

const CASES = 600
const SEED = 'memory-threads-golden-v1'
const NOW = new Date('2026-08-19T00:00:00.000Z')
const DAY_MS = 86_400_000

const KEYWORD_POOL = ['work', 'Work', 'works', 'work!', 'sleep', 'sleeps', 'mother', 'rain', 'a', 's', 'travel', 'Café', 'cafe']
const EMPTY_AFTER_NORMALISING = [[], ['!!'], [' ', '?'], ['']]
const AGE_DAYS = [-2, 0, 0.5, 1, 1.5, 2, 5, 9, 14, 21, 29, 30, 34]
const LABELS = ['the move', 'a worry', 'her call', 'the deadline', 'sleep again']
const FEELINGS = ['tired', 'hopeful', 'uneasy', 'weary']

const pick = <T,>(rng: SeededRng, items: readonly T[]): T => items[rng.nextInt(items.length)] as T

const chance = (rng: SeededRng, probability: number): boolean => rng.next() < probability

type GridCase = { facts: MemoryFactRecord[]; bridge: BridgeKind | null }

type BridgeKind = 'olderFirst' | 'newerFirst' | 'sameInstant' | 'overlapBeatsRecency'

const BRIDGE_KINDS: readonly BridgeKind[] = [
  'olderFirst',
  'newerFirst',
  'sameInstant',
  'overlapBeatsRecency',
]

const fact = (
  rng: SeededRng,
  id: string,
  capturedAt: Date,
  keywords: string[],
  hasThread = true,
): MemoryFactRecord => ({
  moodEntryId: id,
  capturedAt,
  keywords,
  moodSignal: null,
  themes: [],
  openThread: hasThread ? { label: pick(rng, LABELS), feeling: pick(rng, FEELINGS) } : null,
})

const daysAgo = (days: number): Date => new Date(NOW.getTime() - days * DAY_MS)

const buildBridgeFacts = (rng: SeededRng, bridge: BridgeKind): MemoryFactRecord[] => {
  const older = daysAgo(20)
  const newer = daysAgo(12)
  const tied = daysAgo(16)
  const aTime = bridge === 'olderFirst' ? older : bridge === 'newerFirst' ? newer : tied
  const bTime = bridge === 'olderFirst' ? newer : bridge === 'newerFirst' ? older : tied
  const a = fact(rng, 'bridge-a', aTime, ['kiln', 'lamp'])
  const b = fact(rng, 'bridge-b', bTime, ['ferry'])
  const c =
    bridge === 'overlapBeatsRecency'
      ? fact(rng, 'bridge-c', daysAgo(3), ['kiln', 'lamp', 'ferry'])
      : fact(rng, 'bridge-c', daysAgo(3), ['kiln', 'ferry'])
  const bridgeFacts =
    bridge === 'overlapBeatsRecency'
      ? [a, fact(rng, 'bridge-b', daysAgo(10), ['ferry']), c]
      : [a, b, c]
  return chance(rng, 0.5) ? bridgeFacts.reverse() : bridgeFacts
}

const buildRandomFacts = (rng: SeededRng): MemoryFactRecord[] => {
  const count = pick(rng, [0, 1, 2, 3, 4, 5, 6, 7, 9])
  const facts: MemoryFactRecord[] = []
  for (let index = 0; index < count; index++) {
    const tiedWith = facts.length > 0 && chance(rng, 0.2) ? pick(rng, facts) : null
    const capturedAt = tiedWith
      ? new Date(tiedWith.capturedAt.getTime())
      : chance(rng, 0.7)
        ? daysAgo(pick(rng, AGE_DAYS))
        : daysAgo(rng.next() * 35)
    const keywords = chance(rng, 0.2)
      ? pick(rng, EMPTY_AFTER_NORMALISING)
      : Array.from({ length: 1 + rng.nextInt(3) }, () => pick(rng, KEYWORD_POOL))
    facts.push(fact(rng, `f${index}`, capturedAt, keywords, chance(rng, 0.85)))
  }
  return facts
}

const grid: GridCase[] = (() => {
  const rng = createSeededRng(SEED)
  return Array.from({ length: CASES }, (_, index) => {
    const bridge = index % 4 === 0 ? BRIDGE_KINDS[(index / 4) % BRIDGE_KINDS.length] ?? null : null
    const facts = bridge ? buildBridgeFacts(rng, bridge) : buildRandomFacts(rng)
    if (bridge && chance(rng, 0.5)) facts.push(...buildRandomFacts(rng).slice(0, 3))
    return { facts, bridge }
  })
})()

const grouped = grid.map(({ facts }) => groupOpenThreads(facts, NOW))
const computed = grid.map(({ facts }) => computeOpenThreads(facts, NOW))

const EXPECTED_HASH = 125059084

const groupContaining = (groups: MemoryThreadGroup[], id: string): MemoryThreadGroup | undefined =>
  groups.find((group) => group.occurrenceEntryIds.includes(id))

describe('[groupOpenThreads / computeOpenThreads golden]', () => {
  it('Given the seeded grid, should cover at least 400 cases', () => {
    expect(grid.length).toBeGreaterThanOrEqual(400)
  })

  it('Given the seeded grid, should reach every grouping branch', () => {
    const allGroups = grouped.flat()
    const coverage = {
      noGroups: grouped.filter((groups) => groups.length === 0).length,
      singleFactGroups: allGroups.filter((g) => g.occurrenceCount === 1).length,
      multiFactGroups: allGroups.filter((g) => g.occurrenceCount >= 2).length,
      groupsOfThreeOrMore: allGroups.filter((g) => g.occurrenceCount >= 3).length,
      keywordlessFacts: grid.filter(({ facts }) =>
        facts.some((f) => f.openThread !== null && f.keywords.every((k) => !/[\p{L}\p{N}]/u.test(k))),
      ).length,
      factsWithoutThread: grid.filter(({ facts }) => facts.some((f) => f.openThread === null)).length,
      tiedCapturedAt: grid.filter(({ facts }) => {
        const times = facts.map((f) => f.capturedAt.getTime())
        return new Set(times).size < times.length
      }).length,
      futureFactClampedToOneDay: allGroups.filter((g) => g.mostRecentAgeInDays === 1).length,
      multipleGroups: grouped.filter((groups) => groups.length >= 2).length,
    }
    for (const [branch, hits] of Object.entries(coverage)) {
      expect(hits, branch).toBeGreaterThanOrEqual(5)
    }
  })

  it('Given bridging facts, should keep both groups apart and join the winner of each tie rule', () => {
    const joined: Record<BridgeKind, { a: number; b: number }> = {
      olderFirst: { a: 0, b: 0 },
      newerFirst: { a: 0, b: 0 },
      sameInstant: { a: 0, b: 0 },
      overlapBeatsRecency: { a: 0, b: 0 },
    }
    grid.forEach(({ bridge }, index) => {
      if (bridge === null) return
      const groups = grouped[index] as MemoryThreadGroup[]
      const groupC = groupContaining(groups, 'bridge-c')
      expect(groupC).toBeDefined()
      const withA = groupC?.occurrenceEntryIds.includes('bridge-a') ?? false
      const withB = groupC?.occurrenceEntryIds.includes('bridge-b') ?? false
      expect(withA && withB).toBe(false)
      if (withA) joined[bridge].a += 1
      if (withB) joined[bridge].b += 1
    })
    for (const kind of BRIDGE_KINDS) {
      expect(joined[kind].a + joined[kind].b, kind).toBeGreaterThanOrEqual(5)
    }
    expect(joined.olderFirst.b).toBeGreaterThanOrEqual(5)
    expect(joined.olderFirst.a).toBe(0)
    expect(joined.newerFirst.a).toBeGreaterThanOrEqual(5)
    expect(joined.newerFirst.b).toBe(0)
    expect(joined.overlapBeatsRecency.a).toBeGreaterThanOrEqual(5)
    expect(joined.overlapBeatsRecency.b).toBe(0)
  })

  it('Given the seeded grid, should reach every computeOpenThreads length', () => {
    const coverage = {
      none: computed.filter((threads) => threads.length === 0).length,
      one: computed.filter((threads) => threads.length === 1).length,
      two: computed.filter((threads) => threads.length === 2).length,
      truncatedFromMore: grouped.filter((groups) => groups.length > 2).length,
    }
    for (const [branch, hits] of Object.entries(coverage)) {
      expect(hits, branch).toBeGreaterThanOrEqual(5)
    }
    expect(computed.every((threads) => threads.length <= 2)).toBe(true)
  })

  it('Given the seeded grid, should keep every output byte-identical to the captured baseline', () => {
    expect(fnv1a(JSON.stringify({ grouped, computed }))).toBe(EXPECTED_HASH)
  })
})
