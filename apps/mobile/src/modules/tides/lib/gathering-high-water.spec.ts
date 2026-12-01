import { describe, expect, it, vi, beforeEach } from 'vitest'
import { type Models } from '@tides/models'

const state = vi.hoisted(() => ({
  currentUserId: null as string | null,
  store: new Map<string, string>(),
  available: true,
}))

const mocks = vi.hoisted(() => ({
  isAvailableAsync: vi.fn<() => Promise<boolean>>(),
  getItemAsync: vi.fn<(key: string) => Promise<string | null>>(),
  setItemAsync: vi.fn<(key: string, value: string) => Promise<void>>(),
}))

vi.mock('expo-secure-store', () => ({
  isAvailableAsync: mocks.isAvailableAsync,
  getItemAsync: mocks.getItemAsync,
  setItemAsync: mocks.setItemAsync,
}))

vi.mock('../../../core/services/cache', () => ({
  getPersistedCacheUserId: () => state.currentUserId,
}))

const DAY_MS = 86_400_000

const entry = (dayOffset: number, phase?: string): Models.MoodEntry =>
  ({
    capturedAt: new Date(Date.UTC(2026, 5, 1) - dayOffset * DAY_MS).toISOString(),
    moonPhase: phase !== undefined ? { phase } : null,
  }) as unknown as Models.MoodEntry

const buildEntries = (count: number, phase?: string): Models.MoodEntry[] =>
  Array.from({ length: count }, (_, i) => entry(i, phase))

const flush = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0))

beforeEach(() => {
  vi.clearAllMocks()
  vi.resetModules()
  state.currentUserId = null
  state.store = new Map()
  state.available = true
  mocks.isAvailableAsync.mockImplementation(async () => state.available)
  mocks.getItemAsync.mockImplementation(async (key) => state.store.get(key) ?? null)
  mocks.setItemAsync.mockImplementation(async (key, value) => {
    state.store.set(key, value)
  })
})

describe('[mergeHighWater] monotonicity', () => {
  it('Given a smaller follow-up entry set, should never lower the max count', async () => {
    const { mergeHighWater, EMPTY_HIGH_WATER } = await import('./gathering-high-water')
    const afterSixteen = mergeHighWater(EMPTY_HIGH_WATER, buildEntries(16))
    expect(afterSixteen.maxEntryCount).toBe(16)

    const afterTruncation = mergeHighWater(afterSixteen, buildEntries(15))
    expect(afterTruncation.maxEntryCount).toBe(16)
  })

  it('Given a follow-up set that drops the oldest entry, should keep the earliest capturedAt', async () => {
    const { mergeHighWater, EMPTY_HIGH_WATER } = await import('./gathering-high-water')
    const full = mergeHighWater(EMPTY_HIGH_WATER, [entry(30), entry(2), entry(1), entry(0)])
    const truncated = mergeHighWater(full, [entry(2), entry(1), entry(0)])
    expect(truncated.minCapturedAt).toBe(full.minCapturedAt)
    expect(truncated.minCapturedAt).toBe(entry(30).capturedAt)
  })

  it('Given phase buckets seen earlier that vanish from a later set, should keep the union', async () => {
    const { mergeHighWater, EMPTY_HIGH_WATER } = await import('./gathering-high-water')
    const withFull = mergeHighWater(EMPTY_HIGH_WATER, [entry(0, 'full'), entry(1, 'new')])
    expect([...withFull.phaseBucketsSeen].sort()).toEqual(['dark', 'full'])

    const laterNoPhase = mergeHighWater(withFull, [entry(0), entry(1)])
    expect([...laterNoPhase.phaseBucketsSeen].sort()).toEqual(['dark', 'full'])
  })

  it('Given gibbous phases, should never add a phase bucket', async () => {
    const { mergeHighWater, EMPTY_HIGH_WATER } = await import('./gathering-high-water')
    const merged = mergeHighWater(EMPTY_HIGH_WATER, [
      entry(0, 'waxingGibbous'),
      entry(1, 'waningGibbous'),
    ])
    expect(merged.phaseBucketsSeen).toEqual([])
  })
})

describe('[mergeHighWater] seed migration from cache', () => {
  it('Given an empty record, should derive facts directly from the cache snapshot', async () => {
    const { mergeHighWater, EMPTY_HIGH_WATER } = await import('./gathering-high-water')
    const seeded = mergeHighWater(EMPTY_HIGH_WATER, [entry(10, 'full'), entry(0, 'new')])
    expect(seeded.maxEntryCount).toBe(2)
    expect(seeded.minCapturedAt).toBe(entry(10).capturedAt)
    expect([...seeded.phaseBucketsSeen].sort()).toEqual(['dark', 'full'])
  })
})

describe('[gathering-high-water] store round-trip and isolation', () => {
  it('Given records written for a user, should read them back monotonically after truncation', async () => {
    const mod = await import('./gathering-high-water')
    state.currentUserId = 'user-a'

    mod.recordGatheringHighWater(buildEntries(16))
    expect(mod.readGatheringFacts().count).toBe(16)

    mod.recordGatheringHighWater(buildEntries(15))
    expect(mod.readGatheringFacts().count).toBe(16)
  })

  it('Given a persisted record, should hydrate it into the in-memory facts', async () => {
    state.store.set(
      'tides.gatheringHighWater.user-a',
      JSON.stringify({
        maxEntryCount: 42,
        minCapturedAt: entry(90).capturedAt,
        phaseBucketsSeen: ['thin', 'full'],
      }),
    )
    const mod = await import('./gathering-high-water')
    state.currentUserId = 'user-a'

    await mod.hydrateGatheringHighWater()
    const facts = mod.readGatheringFacts()
    expect(facts.count).toBe(42)
    expect(facts.minCapturedAt).toBe(entry(90).capturedAt)
    expect([...facts.phaseBuckets].sort()).toEqual(['full', 'thin'])
  })

  it("Given two users, should never let one user's record leak into the other", async () => {
    const mod = await import('./gathering-high-water')

    state.currentUserId = 'user-a'
    mod.recordGatheringHighWater(buildEntries(16))

    state.currentUserId = 'user-b'
    expect(mod.readGatheringFacts().count).toBe(0)
    mod.recordGatheringHighWater(buildEntries(3))
    expect(mod.readGatheringFacts().count).toBe(3)

    state.currentUserId = 'user-a'
    expect(mod.readGatheringFacts().count).toBe(16)

    await flush()
    const writtenKeys = mocks.setItemAsync.mock.calls.map(([key]) => key)
    expect(writtenKeys).toContain('tides.gatheringHighWater.user-a')
    expect(writtenKeys).toContain('tides.gatheringHighWater.user-b')
    expect(state.store.get('tides.gatheringHighWater.user-b')).not.toContain('"maxEntryCount":16')
  })

  it('Given no active user, should read empty facts and record nothing', async () => {
    const mod = await import('./gathering-high-water')
    state.currentUserId = null
    mod.recordGatheringHighWater(buildEntries(5))
    expect(mocks.setItemAsync).not.toHaveBeenCalled()
    expect(mod.readGatheringFacts()).toEqual({ count: 0, minCapturedAt: null, phaseBuckets: [] })
  })
})

describe('[gathering-high-water] hydration race safety', () => {
  it('Given a record call fires while hydrate is in flight, should persist the monotonic merge once hydrate resolves', async () => {
    state.store.set(
      'tides.gatheringHighWater.user-a',
      JSON.stringify({
        maxEntryCount: 5,
        minCapturedAt: entry(10).capturedAt,
        phaseBucketsSeen: ['thin'],
      }),
    )
    let releaseRead: () => void = () => {}
    mocks.getItemAsync.mockImplementation(
      (key) =>
        new Promise<string | null>((resolve) => {
          releaseRead = () => resolve(state.store.get(key) ?? null)
        }),
    )
    const mod = await import('./gathering-high-water')
    state.currentUserId = 'user-a'

    const hydratePromise = mod.hydrateGatheringHighWater()
    mod.recordGatheringHighWater(buildEntries(8, 'full'))
    expect(mod.readGatheringFacts().count).toBe(0)

    await flush()
    releaseRead()
    await hydratePromise

    const facts = mod.readGatheringFacts()
    expect(facts.count).toBe(8)
    expect(facts.minCapturedAt).toBe(entry(10).capturedAt)
    expect([...facts.phaseBuckets].sort()).toEqual(['full', 'thin'])
    expect(state.store.get('tides.gatheringHighWater.user-a')).toContain('"maxEntryCount":8')
  })

  it('Given two concurrent hydrate calls for the same user, should read disk exactly once and converge on the same record', async () => {
    state.store.set(
      'tides.gatheringHighWater.user-a',
      JSON.stringify({
        maxEntryCount: 9,
        minCapturedAt: entry(20).capturedAt,
        phaseBucketsSeen: ['half'],
      }),
    )
    const mod = await import('./gathering-high-water')
    state.currentUserId = 'user-a'

    await Promise.all([mod.hydrateGatheringHighWater(), mod.hydrateGatheringHighWater()])

    expect(mocks.getItemAsync).toHaveBeenCalledTimes(1)
    expect(mod.readGatheringFacts()).toEqual({
      count: 9,
      minCapturedAt: entry(20).capturedAt,
      phaseBuckets: ['half'],
    })
  })

  it('Given an account switch mid-hydration, should never cross-pollinate the switched-away and the new user', async () => {
    let releaseReadA: () => void = () => {}
    mocks.getItemAsync.mockImplementation((key) => {
      if (key !== 'tides.gatheringHighWater.user-a') {
        return Promise.resolve(state.store.get(key) ?? null)
      }
      return new Promise<string | null>((resolve) => {
        releaseReadA = () => resolve(state.store.get(key) ?? null)
      })
    })

    const mod = await import('./gathering-high-water')
    state.currentUserId = 'user-a'
    const hydrateA = mod.hydrateGatheringHighWater()

    state.currentUserId = 'user-b'
    mod.recordGatheringHighWater(buildEntries(4))
    expect(mod.readGatheringFacts().count).toBe(4)

    await flush()
    releaseReadA()
    await hydrateA

    state.currentUserId = 'user-a'
    expect(mod.readGatheringFacts().count).toBe(0)

    state.currentUserId = 'user-b'
    expect(mod.readGatheringFacts().count).toBe(4)
  })
})

describe('[gathering-high-water] storage unavailability', () => {
  it('Given SecureStore is unavailable, should still expose facts from the in-memory mirror', async () => {
    state.available = false
    const mod = await import('./gathering-high-water')
    state.currentUserId = 'user-a'

    mod.recordGatheringHighWater(buildEntries(7))
    expect(mod.readGatheringFacts().count).toBe(7)
  })
})
